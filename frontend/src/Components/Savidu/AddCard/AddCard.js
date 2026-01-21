import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AddCard.css';

function AddCard() {
    const [inputs, setInputs] = useState({
        cardNickname: '',
        cardholderName: '',
        cardNumber: '',
        expiryDate: '',
        cvv: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [cards, setCards] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [currentCardId, setCurrentCardId] = useState(null);
    const [validationErrors, setValidationErrors] = useState({});
    const navigate = useNavigate();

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

    useEffect(() => {
        // Fetch saved cards from the server
        const fetchCards = async () => {
            try {
                const userId = getUserId();
                
                if (!userId) {
                    setError('User not logged in. Please log in to view your cards.');
                    return;
                }
                
                console.log('Using userId:', userId);
                const response = await axios.get(`http://localhost:5000/cards/user/${userId}`);
                console.log('fetchCards response:', response.data);
                // normalize response to array
                const data = response.data;
                const list = Array.isArray(data) ? data : (Array.isArray(data.cards) ? data.cards : []);
                setCards(list);
            } catch (err) {
                console.error('fetchCards error:', err);
                setError('Failed to fetch cards. Please try again later.');
            }
        };

        fetchCards();
    }, []);

    // Validation functions
    const validateCardNumber = (cardNumber) => {
        const cleaned = cardNumber.replace(/\s/g, '');
        if (!cleaned) return 'Card number is required';
        if (!/^\d{13,19}$/.test(cleaned)) return 'Card number must be 13-19 digits';
        return null;
    };

    const validateExpiryDate = (expiryDate) => {
        if (!expiryDate) return 'Expiry date is required';
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryDate)) return 'Expiry date must be in MM/YY format';
        
        const [month, year] = expiryDate.split('/');
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;
        
        if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
            return 'Card has expired';
        }
        return null;
    };

    const validateCVV = (cvv) => {
        if (!cvv) return 'CVV is required';
        if (!/^\d{3,4}$/.test(cvv)) return 'CVV must be 3-4 digits';
        return null;
    };

    const validateCardholderName = (name) => {
        if (!name || !name.trim()) return 'Cardholder name is required';
        if (name.trim().length < 2) return 'Cardholder name must be at least 2 characters';
        if (!/^[a-zA-Z\s]+$/.test(name.trim())) return 'Cardholder name can only contain letters and spaces';
        return null;
    };

    const validateForm = () => {
        const errors = {};
        
        const cardNumberError = validateCardNumber(inputs.cardNumber);
        if (cardNumberError) errors.cardNumber = cardNumberError;
        
        const expiryError = validateExpiryDate(inputs.expiryDate);
        if (expiryError) errors.expiryDate = expiryError;
        
        const cvvError = validateCVV(inputs.cvv);
        if (cvvError) errors.cvv = cvvError;
        
        const nameError = validateCardholderName(inputs.cardholderName);
        if (nameError) errors.cardholderName = nameError;
        
        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleChangeCard = (e) => {
        const { name, value } = e.target;
        let processedValue = value;
        
        // Format card number with spaces
        if (name === 'cardNumber') {
            const cleaned = value.replace(/\s/g, '');
            if (cleaned.length <= 16) {
                processedValue = cleaned.replace(/(.{4})/g, '$1 ').trim();
            }
        }
        
        // Format expiry date
        if (name === 'expiryDate') {
            const cleaned = value.replace(/\D/g, '');
            if (cleaned.length <= 4) {
                if (cleaned.length >= 2) {
                    processedValue = cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
                } else {
                    processedValue = cleaned;
                }
            }
        }
        
        // Only allow digits for CVV
        if (name === 'cvv') {
            processedValue = value.replace(/\D/g, '');
        }
        
        setInputs(prevInputs => ({
            ...prevInputs,
            [name]: processedValue
        }));
        
        // Clear validation error for this field
        if (validationErrors[name]) {
            setValidationErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const handleChangeName = (e) => {
        const { value } = e.target;
        setInputs(prevInputs => ({
            ...prevInputs,
            cardholderName: value
        }));
        
        // Clear validation error for this field
        if (validationErrors.cardholderName) {
            setValidationErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors.cardholderName;
                return newErrors;
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        
        // Validate form before submission
        if (!validateForm()) {
            setLoading(false);
            return;
        }
        
        try {
            const userId = getUserId();
            
            if (!userId) {
                setError('User not logged in. Please log in to save cards.');
                setLoading(false);
                return;
            }
            // prepare payload, strip spaces from card number
            const payload = { ...inputs, userId, cardNumber: String(inputs.cardNumber || '').replace(/\s+/g, '') };
            let res;
            if (isEditing && currentCardId) {
                res = await axios.put(`http://localhost:5000/cards/${currentCardId}`, payload);
                console.log('update card response:', res.data);
                const updated = res.data && (res.data.card || res.data);
                if (updated) {
                    setCards(prev => prev.map(c => (c._id === updated._id ? updated : c)));
                } else {
                    // fallback: refetch
                    const r = await axios.get(`http://localhost:5000/cards/user/${userId}`);
                    setCards(Array.isArray(r.data) ? r.data : (Array.isArray(r.data.cards) ? r.data.cards : []));
                }
            } else {
                res = await axios.post('http://localhost:5000/cards', payload);
                console.log('create card response:', res.data);
                const created = res.data && (res.data.card || res.data);
                if (created) {
                    setCards(prev => [created, ...(Array.isArray(prev) ? prev : [])]);
                } else {
                    // fallback: refetch
                    const r = await axios.get(`http://localhost:5000/cards/user/${userId}`);
                    setCards(Array.isArray(r.data) ? r.data : (Array.isArray(r.data.cards) ? r.data.cards : []));
                }
            }
            setInputs({
                cardNickname: '',
                cardholderName: '',
                cardNumber: '',
                expiryDate: '',
                cvv: ''
            });
            setIsEditing(false);
            setCurrentCardId(null);
        } catch (err) {
            console.error('handleSubmit error:', err, err?.response?.data);
            const serverMsg = err?.response?.data?.message || err?.message;
            setError(serverMsg || 'Failed to save card. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (card) => {
        setInputs({
            cardNickname: card.cardNickname || '',
            cardholderName: card.cardholderName,
            cardNumber: card.cardNumber,
            expiryDate: card.expiryDate,
            cvv: card.cvv
        });
        setIsEditing(true);
        setCurrentCardId(card._id);
    };

    const handleDelete = async (cardId) => {
        if (window.confirm('Are you sure you want to delete this card?')) {
            try {
                const res = await axios.delete(`http://localhost:5000/cards/${cardId}`);
                console.log('delete response:', res.data);
                // remove from state immediately
                setCards(prev => (Array.isArray(prev) ? prev.filter(c => c._id !== cardId) : []));
            } catch (err) {
                setError('Failed to delete card. Please try again later.');
            }
        }
    };

    return (
        <div className="add-card">
            <div className="page-header">
                <div >
                    <div className="header-info">
                        <h1 className="page-title">Add New Card</h1>
                        <p className="page-subtitle">Save your card details for future payments</p>
                    </div>
                </div>
            </div>
            <div className="existing-cards-container">
                <h2 className="section-title">Your Saved Cards</h2>
                {error && <div className="error-message">{error}</div>}
                <div className="cards-grid">
                    {Array.isArray(cards) && cards.length > 0 ? (
                        cards.map(card => (
                            <div key={card._id} className="saved-card">
                                <div className="card-header">
                                    <h3>{card.cardNickname || `${card.cardholderName}'s Card`}</h3>
                                </div>
                                <div className="card-body">
                                    <p className="card-number">•••• •••• •••• {card.cardNumber.slice(-4)}</p>
                                    <p className="card-holder">{card.cardholderName}</p>
                                    <p className="card-expiry">Expires: {card.expiryDate}</p>
                                </div>
                                <div className="card-actions">
                                    <button type="button" className="edit-btn" onClick={() => handleEdit(card)}>Edit</button>
                                    <button type="button" className="delete-btn" onClick={() => handleDelete(card._id)}>Delete</button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="no-cards-message">No saved cards found. Add your first card below!</div>
                    )}
                </div>
            </div>
            <div className="form-container">
                <div className="form-card">
                    <form onSubmit={handleSubmit} className="card-form">
                        <h2 className="form-title">{isEditing ? 'Edit Card' : 'Add New Card'}</h2>
                        <div className="form-grid">
                            <div className="form-group">
                                <label className="form-label"><span className="label-icon">🏷️</span>Card Nickname (Optional)</label>
                                <input 
                                    type="text" 
                                    name="cardNickname" 
                                    value={inputs.cardNickname} 
                                    onChange={handleChangeCard} 
                                    className={`form-input ${validationErrors.cardNickname ? 'error' : ''}`} 
                                    placeholder="e.g., My Visa Card" 
                                />
                                {validationErrors.cardNickname && <span className="error-text">{validationErrors.cardNickname}</span>}
                            </div>
                            <div className="form-group">
                                <label className="form-label"><span className="label-icon">👤</span>Cardholder Name</label>
                                <input 
                                    type="text" 
                                    name="cardholderName" 
                                    value={inputs.cardholderName} 
                                    onChange={handleChangeName} 
                                    className={`form-input ${validationErrors.cardholderName ? 'error' : ''}`} 
                                    placeholder="Name on card" 
                                    required 
                                />
                                {validationErrors.cardholderName && <span className="error-text">{validationErrors.cardholderName}</span>}
                            </div>
                            <div className="form-group full-width">
                                <label className="form-label"><span className="label-icon">💳</span>Card Number</label>
                                <input 
                                    type="text" 
                                    name="cardNumber" 
                                    value={inputs.cardNumber} 
                                    onChange={handleChangeCard} 
                                    className={`form-input ${validationErrors.cardNumber ? 'error' : ''}`} 
                                    placeholder="1234 5678 9012 3456" 
                                    maxLength="19" 
                                    required 
                                />
                                {validationErrors.cardNumber && <span className="error-text">{validationErrors.cardNumber}</span>}
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label"><span className="label-icon">📅</span>Expiry Date</label>
                                    <input 
                                        type="text" 
                                        name="expiryDate" 
                                        value={inputs.expiryDate} 
                                        onChange={handleChangeCard} 
                                        className={`form-input ${validationErrors.expiryDate ? 'error' : ''}`} 
                                        placeholder="MM/YY" 
                                        maxLength="5" 
                                        required 
                                    />
                                    {validationErrors.expiryDate && <span className="error-text">{validationErrors.expiryDate}</span>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label"><span className="label-icon">🔒</span>CVV</label>
                                    <input 
                                        type="text" 
                                        name="cvv" 
                                        value={inputs.cvv} 
                                        onChange={handleChangeCard} 
                                        className={`form-input ${validationErrors.cvv ? 'error' : ''}`} 
                                        placeholder="123" 
                                        maxLength="4" 
                                        required 
                                    />
                                    {validationErrors.cvv && <span className="error-text">{validationErrors.cvv}</span>}
                                </div>
                            </div>
                        </div>
                        <div className="form-actions">
                            <div className="action-buttons">
                                <button type="button" onClick={() => navigate('/homePayment')} className="Hbutton">
                                    <span className="Hbutton-content">Back to Payment</span>
                                </button>
                            </div>
                            <button type="submit" className='svbutton' disabled={loading}>
                                <span >{loading ? 'Saving...' : (isEditing ? 'Update Card' : 'Save Card')}</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default AddCard;
