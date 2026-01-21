import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import './HomePayment.css';
import axios from 'axios';



function HomePayment() {
    const history = useNavigate();
    const location = useLocation();
    const prefill = (location && location.state) || {};
    
    // Check if username and amount are passed from booking details (should be read-only)
    const isFromBooking = prefill.userName && prefill.amount;
    
    const [inputs,setInputs] = useState({
       userName: prefill.userName || "",
       amount: prefill.amount || "",
       paymentMethod:"",
       bankName:"",
       accountNo:"",
       receipt:"",
       mobileNumber:"",
       cardNumber:"",
       expiryDate:"",
       cvv:"",
       cardholderName:"",
       selectedCardId:"",
       saveCard: false,
       cardNickname: "",
    });
    const [savedCards, setSavedCards] = useState([]);
    const [loadingCards, setLoadingCards] = useState(false);

    // Helper function to get user ID from localStorage
    const getUserId = () => {
        // Try multiple ways to get user ID
        let userId = localStorage.getItem('userId');
        
        // If userId not found, try to get it from userInfo
        if (!userId) {
            const userInfo = localStorage.getItem('userInfo');
            if (userInfo) {
                try {
                    const parsedUserInfo = JSON.parse(userInfo);
                    userId = parsedUserInfo.user?._id || parsedUserInfo.user?.id;
                } catch (e) {
                    console.error('Error parsing userInfo:', e);
                }
            }
        }
        
        return userId;
    };

    // Fetch saved cards when component mounts
    useEffect(() => {
        const fetchSavedCards = async () => {
            const userId = getUserId();
            
            if (!userId) {
                console.error('No user ID found. User not logged in.');
                setLoadingCards(false);
                return;
            }
            
            try {
                setLoadingCards(true);
                console.log('Fetching cards for userId:', userId);
                const response = await axios.get(`http://localhost:5000/cards/user/${userId}`);
                console.log('Cards response:', response.data);
                
                // Handle different response formats
                const cards = response.data.cards || response.data || [];
                setSavedCards(Array.isArray(cards) ? cards : []);
            } catch (err) {
                console.error('Error fetching saved cards:', err);
                setSavedCards([]);
            } finally {
                setLoadingCards(false);
            }
        };
        fetchSavedCards();
    }, []);

    // Handle card selection from saved cards
    const handleCardSelection = (e) => {
        const cardId = e.target.value;
        if (cardId === 'new') {
            // Clear card fields for new card entry
            setInputs(prev => ({
                ...prev,
                selectedCardId: '',
                cardNumber: '',
                expiryDate: '',
                cvv: '',
                cardholderName: '',
                saveCard: false,
                cardNickname: ''
            }));
        } else {
            // Fill form with selected card details
            const selectedCard = savedCards.find(card => card._id === cardId);
            if (selectedCard) {
                setInputs(prev => ({
                    ...prev,
                    selectedCardId: cardId,
                    cardNumber: selectedCard.cardNumber,
                    expiryDate: selectedCard.expiryDate,
                    cvv: selectedCard.cvv,
                    cardholderName: selectedCard.cardholderName,
                    saveCard: false,
                    cardNickname: ''
                }));
            }
        }
    };

    // Save card function
    const saveCard = async () => {
        if (!inputs.cardNumber || !inputs.cardholderName || !inputs.expiryDate || !inputs.cvv) {
            alert('Please fill in all card details before saving');
            return;
        }

        if (!inputs.cardNickname.trim()) {
            alert('Please enter a nickname for this card');
            return;
        }

        try {
            const userId = getUserId();
            
            if (!userId) {
                alert('User not logged in. Please log in to save cards.');
                return;
            }
            const cardData = {
                cardNickname: inputs.cardNickname,
                cardNumber: inputs.cardNumber,
                expiryDate: inputs.expiryDate,
                cvv: inputs.cvv,
                cardholderName: inputs.cardholderName,
                userId: userId
            };

            const response = await axios.post('http://localhost:5000/cards', cardData);
            console.log('Card saved successfully:', response.data);
            
            // Refresh saved cards list
            const cardsResponse = await axios.get(`http://localhost:5000/cards/user/${userId}`);
            setSavedCards(cardsResponse.data.cards || []);
            
            // Clear save card fields
            setInputs(prev => ({
                ...prev,
                saveCard: false,
                cardNickname: ''
            }));
            
            alert('Card saved successfully!');
        } catch (error) {
            console.error('Error saving card:', error);
            alert('Failed to save card. Please try again.');
        }
    };

    const handleChange =(e)=>{
      const { name, value, files } = e.target;
      const nextValue = files ? files[0] : value;

      setInputs((prevState)=> {
        // If payment method changes away from Bank Transfer, clear bank fields and receipt
        if (name === 'paymentMethod' && value !== 'Bank Transfer') {
          return {
            ...prevState,
            paymentMethod: value,
            bankName: '',
            accountNo: '',
            receipt: '',
          };
        }
        // If payment method changes away from Card, clear card fields
        if (name === 'paymentMethod' && value !== 'Card') {
          return {
            ...prevState,
            paymentMethod: value,
            cardNumber: '',
            expiryDate: '',
            cvv: '',
            cardholderName: '',
          };
        }

        return {
          ...prevState,
          [name]: nextValue,
        };
      });
    };
 const handleChangeName = (e) => {
  const { name, value } = e.target;
  // Allow only letters and spaces
  const filteredValue = value.replace(/[^a-zA-Z ]/g, '');
  setInputs({ ...inputs, [name]: filteredValue });
};



const handleChangeMnum = (e) => {
  const { name, value } = e.target;

  // Allow only numbers for mobileNumber field
  if (name === "mobileNumber") {
    const numericValue = value.replace(/[^0-9]/g, ""); // removes non-numeric
    setInputs({ ...inputs, [name]: numericValue });
  } else if (name === "cardNumber") {
    // Format card number with spaces every 4 digits
    const numericValue = value.replace(/[^0-9]/g, "");
    const formattedValue = numericValue.replace(/(\d{4})(?=\d)/g, '$1 ');
    setInputs({ ...inputs, [name]: formattedValue });
  } else if (name === "expiryDate") {
    // Format expiry date as MM/YY
    const numericValue = value.replace(/[^0-9]/g, "");
    let formattedValue = numericValue;
    if (numericValue.length >= 2) {
      formattedValue = numericValue.substring(0, 2) + '/' + numericValue.substring(2, 4);
    }
    setInputs({ ...inputs, [name]: formattedValue });
  } else if (name === "cvv") {
    // Allow only 3-4 digits for CVV
    const numericValue = value.replace(/[^0-9]/g, "").substring(0, 4);
    setInputs({ ...inputs, [name]: numericValue });
  } else {
    setInputs({ ...inputs, [name]: value });
  }
};


    const handleSubmit =async(e)=>{
      e.preventDefault();
      try {
        await sendRequest();
        alert('Payment submitted successfully');
        history('/userPaymentHistory');
      } catch (err) {
        console.error('Payment submission failed:', err);
        const serverMessage = err?.response?.data?.message;
        alert(serverMessage ? `Failed to submit payment: ${serverMessage}` : 'Failed to submit payment. Please try again.');
      }
    }

    const sendRequest = async()=>{
      const formData = new FormData();
      formData.append('userName', inputs.userName);
      formData.append('amount', inputs.amount);
      formData.append('paymentMethod', inputs.paymentMethod);
      formData.append('bankName', inputs.bankName);
      formData.append('accountNo', inputs.accountNo);
      formData.append('mobileNumber', inputs.mobileNumber);
      const userId = getUserId();
      if (!userId) {
        alert('User not logged in. Please log in to make payments.');
        return;
      }
      formData.append('userId', userId); // Add userId
      
      // Add card details if Card payment method
      if (inputs.paymentMethod === 'Card') {
        formData.append('cardNumber', inputs.cardNumber);
        formData.append('expiryDate', inputs.expiryDate);
        formData.append('cvv', inputs.cvv);
        formData.append('cardholderName', inputs.cardholderName);
      }
      
      if (inputs.paymentMethod === 'Bank Transfer') {
        if (inputs.receipt instanceof File) {
          formData.append('receipt', inputs.receipt);
        } else if (inputs.receipt) {
          formData.append('receipt', inputs.receipt);
        }
      }
      
      return await axios.post("http://localhost:5000/payments", formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }).then(res => res.data);
    }


  return (
    <div className="home">
      {/* Professional Header */}
      <div >
        <div className="header-content">
          <div className="header-info">
            <h1 className="page-title">
              Make Payment
            </h1>
            <p className="page-subtitle">Submit your payment securely and efficiently</p>
          </div>
        </div>
      </div>

      {/* Professional Form Container */}
      <div className="form-container">
        <div className="form-card">
          <form onSubmit={handleSubmit} className="payment-form">
            <div className="form-grid">
              {/* User Name Field */}
              <div className="form-group">
                <label className="form-label">
                  <span className="label-icon">👤</span>
                  User Name
                  {isFromBooking && <span className="readonly-indicator"> (Fixed from booking)</span>}
                </label>
                <input
                  type="text"
                  name="userName"
                  value={inputs.userName}
                  onChange={isFromBooking ? undefined : handleChangeName}
                  className={`form-input ${isFromBooking ? 'readonly-input' : ''}`}
                  placeholder="Enter your full name"
                  required
                  readOnly={isFromBooking}
                />
              </div>

              {/* Amount Field */}
              <div className="form-group">
                <label className="form-label">
                  <span className="label-icon">💰</span>
                  Amount
                  {isFromBooking && <span className="readonly-indicator"> (Fixed from booking)</span>}
                </label>
                <div className="input-group">
                  <span className="input-prefix">$</span>
                  <input
                    type="number"
                    name="amount"
                    value={inputs.amount}
                    onChange={isFromBooking ? undefined : handleChange}
                    className={`form-input amount-input ${isFromBooking ? 'readonly-input' : ''}`}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    required
                    readOnly={isFromBooking}
                  />
                </div>
              </div>

              {/* Mobile Number Field */}
              <div className="form-group">
                <label className="form-label">
                  <span className="label-icon">📱</span>
                  Mobile Number
                </label>
                <div className="input-group">
                  <span className="input-prefix"></span>
                  <input
                    type="tel"
                    name="mobileNumber"
                    value={inputs.mobileNumber}
                    onChange={handleChangeMnum}
                    className="form-input mobile-input"
                    placeholder="07xxxxxxxxx"
                    pattern="[0-9]{10,15}"
                    title="Enter 10-15 digit mobile number"
                    required
                  />
                </div>
               
              </div>

              {/* Payment Method Field */}
              <div className="form-group full-width">
                <label className="form-label">
                  <span className="label-icon"></span>
                  Payment Method
                </label>
                <select
                  name="paymentMethod"
                  value={inputs.paymentMethod}
                  onChange={handleChange}
                  className="form-select"
                  required
                >
                  <option value="">-- Select Payment Method --</option>
                  <option value="Card">💳 Debit Card</option>
                  <option value="Bank Transfer">🏦 Bank Transfer</option>
             
                </select>
              </div>

              {/* Conditional Card Details Fields */}
              {inputs.paymentMethod === "Card" && (
                <div className="form-group full-width">
                  <div className="section-header">
                    <h3>Card Details</h3>
                    <div className="section-icon">💳</div>
                  </div>
                  
                  {/* Saved Cards Selection */}
                  {savedCards.length > 0 ? (
                    <div className="form-group full-width">
                      <label className="form-label">
                        <span className="label-icon">💳</span>
                        Select Saved Card ({savedCards.length} cards found)
                      </label>
                      <select
                        name="selectedCardId"
                        value={inputs.selectedCardId}
                        onChange={handleCardSelection}
                        className="form-select"
                      >
                        <option value="new">Enter New Card Details</option>
                        {savedCards.map(card => (
                          <option key={card._id} value={card._id}>
                            {card.cardNickname || `${card.cardholderName}'s Card`} - ****{card.cardNumber.slice(-4)}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="form-group full-width">
                      <div className="no-cards-message">
                        <span className="label-icon">💳</span>
                        No saved cards found. 
                        <Link to="/addCard" className="link-button">Add a card first</Link>
                      </div>
                    </div>
                  )}
                  
                  <div className="form-group">
                    <label className="form-label">
                      <span className="label-icon">👤</span>
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      name="cardholderName"
                      value={inputs.cardholderName}
                      onChange={handleChangeName}
                      className="form-input"
                      placeholder="Name on card"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      <span className="label-icon">💳</span>
                      Card Number
                    </label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={inputs.cardNumber}
                      onChange={handleChangeMnum}
                      className="form-input"
                      placeholder="1234 5678 9012 3456"
                      maxLength="19"
                      required
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">
                        <span className="label-icon">📅</span>
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        name="expiryDate"
                        value={inputs.expiryDate}
                        onChange={handleChangeMnum}
                        className="form-input"
                        placeholder="MM/YY"
                        maxLength="5"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">
                        <span className="label-icon">🔒</span>
                        CVV
                      </label>
                      <input
                        type="text"
                        name="cvv"
                        value={inputs.cvv}
                        onChange={handleChangeMnum}
                        className="form-input"
                        placeholder="123"
                        maxLength="4"
                        required
                      />
                    </div>
                  </div>

                  {/* Save Card Option */}
                  <div className="form-group full-width">
                    <div className="save-card-section">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          name="saveCard"
                          checked={inputs.saveCard}
                          onChange={handleChange}
                          className="checkbox-input"
                        />
                        <span className="checkbox-text">💾 Save this card for future payments</span>
                      </label>
                      
                      {inputs.saveCard && (
                        <div className="card-nickname-section">
                          <label className="form-label">
                            <span className="label-icon">🏷️</span>
                            Card Nickname
                          </label>
                          <input
                            type="text"
                            name="cardNickname"
                            value={inputs.cardNickname}
                            onChange={handleChange}
                            className="form-input"
                            placeholder="e.g., My Visa Card"
                            required={inputs.saveCard}
                          />
                          <button
                            type="button"
                            onClick={saveCard}
                            className="save-card-btn"
                            disabled={!inputs.cardNumber || !inputs.cardholderName || !inputs.expiryDate || !inputs.cvv || !inputs.cardNickname.trim()}
                          >
                            💾 Save Card
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Conditional Bank Transfer Fields */}
              {inputs.paymentMethod === "Bank Transfer" && (
                <div className="bank-details">
                  <div className="section-header">
                    <h3>Bank Transfer Details</h3>
                    <div className="section-icon">🏦</div>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      <span className="label-icon">🏛️</span>
                      Bank Name
                    </label>
                    <input
                      type="text"
                      name="bankName"
                      value={inputs.bankName}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Enter bank name"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      <span className="label-icon">🔢</span>
                      Account Number
                    </label>
                    <input
                      type="number"
                      name="accountNo"
                      value={inputs.accountNo}
                      onChange={handleChangeMnum}
                      className="form-input"
                      placeholder="Enter account number"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Receipt Upload Field - only for Bank Transfer */}
              {inputs.paymentMethod === "Bank Transfer" && (
                <div className="form-group full-width">
                  <label className="form-label">
                    <span className="label-icon">📄</span>
                    Upload Receipt
                  </label>
                  <div className="file-upload-container">
                    <input
                      type="file"
                      name="receipt"
                      onChange={handleChange}
                      accept="image/*,.pdf"
                      className="file-input"
                      id="receipt-upload"
                      required={inputs.paymentMethod === 'Bank Transfer'}
                    />
                    <label htmlFor="receipt-upload" className="file-upload-label">
                      <div className="upload-icon">📁</div>
                      <div className="upload-text">
                        <span className="upload-title">Choose file or drag & drop</span>
                        <span className="upload-subtitle">PNG, JPG, PDF </span>
                      </div>
                    </label>
                    {inputs.receipt && inputs.receipt instanceof File && (
                      <div className="file-preview">
                        <div className="file-icon">📄</div>
                        <div className="file-info">
                          <span className="file-name">{inputs.receipt.name}</span>
                          <span className="file-size">
                            {(inputs.receipt.size / 1024 / 1024).toFixed(2)} MB
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Professional Action Buttons */}
            <div className="form-actions">
              <div className="action-buttons">
  
              </div>
              <button type="submit" className="sbutton">
                <span className="sbutton-content">Submit Payment</span>
                
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default HomePayment;
