import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './UpdatePayments.css';

const URL = "http://localhost:5000/payments";

function UpdatePayments() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        userName: '',
        amount: '',
        paymentMethod: '',
        bankName: '',
        accountNo: '',
        receipt: null
    });
    const [receiptFile, setReceiptFile] = useState(null);

    // Fetch payment data by ID
    useEffect(() => {
        const fetchPayment = async () => {
            try {
                const response = await axios.get(`${URL}/${id}`);
                const payment = response.data.payment;
                setFormData({
                    userName: payment.userName || '',
                    amount: payment.amount || '',
                    paymentMethod: payment.paymentMethod || '',
                    bankName: payment.bankName || '',
                    accountNo: payment.accountNo || '',
                    receipt: payment.receipt || null
                });
                setLoading(false);
            } catch (err) {
                console.error('Error fetching payment:', err);
                setError('Failed to load payment data');
                setLoading(false);
            }
        };

        if (id) {
            fetchPayment();
        }
    }, [id]);

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'receipt' && files) {
            setReceiptFile(files[0]);
            setFormData(prev => ({
                ...prev,
                [name]: files[0]
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            const submitData = new FormData();
            submitData.append('userName', formData.userName);
            submitData.append('amount', formData.amount);
            submitData.append('paymentMethod', formData.paymentMethod);
            submitData.append('bankName', formData.bankName);
            submitData.append('accountNo', formData.accountNo);
            
            if (receiptFile instanceof File) {
                submitData.append('receipt', receiptFile);
            } else {
                submitData.append('receipt', formData.receipt);
            }
            
            await axios.put(`${URL}/${id}`, submitData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            alert('Payment updated successfully!');
            // Navigate back to the page the user came from
            const fromPage = location.state?.from || '/allPayments';
            navigate(fromPage);
        } catch (err) {
            console.error('Error updating payment:', err);
            setError('Failed to update payment');
            setLoading(false);
        }
    };

    

    return (
        <div className="update-payment-container">
            <div className="header">
                <h1>Update Payment</h1>
                <button onClick={() => {
                    const fromPage = location.state?.from || '/allPayments';
                    navigate(fromPage);
                }} className="back-btn">
                    ← Back to Payments
                </button>
            </div>

            <form onSubmit={handleSubmit} className="payment-form">
                <div className="form-group">
                    <label htmlFor="userName">User Name:</label>
                    <input
                        type="text"
                        id="userName"
                        name="userName"
                        value={formData.userName}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="amount">Amount:</label>
                    <input
                        type="number"
                        id="amount"
                        name="amount"
                        value={formData.amount}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="paymentMethod">Payment Method:</label>
                    <select
                        id="paymentMethod"
                        name="paymentMethod"
                        value={formData.paymentMethod}
                        onChange={handleChange}
                        required
                    >
                        <option value="">-- Select Payment Method --</option>
                        <option value="Card">Card</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="PayPal">PayPal</option>
                    </select>
                </div>

                {formData.paymentMethod === "Bank Transfer" && (
                    <>
                        <div className="form-group">
                            <label htmlFor="bankName">Bank Name:</label>
                            <input
                                type="text"
                                id="bankName"
                                name="bankName"
                                value={formData.bankName}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="accountNo">Account Number:</label>
                            <input
                                type="text"
                                id="accountNo"
                                name="accountNo"
                                value={formData.accountNo}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </>
                )}

                <div className="form-group">
                    <label htmlFor="receipt">Upload Receipt:</label>
                    <input
                        type="file"
                        id="receipt"
                        name="receipt"
                        onChange={handleChange}
                        accept="image/*,.pdf"
                    />
                    {receiptFile && (
                        <p className="file-info">New file: {receiptFile.name}</p>
                    )}
                    {!receiptFile && formData.receipt && (
                        <p className="file-info">Current: {formData.receipt}</p>
                    )}
                </div>

                <div className="form-actions">
                    <button type="button" onClick={() => {
                        const fromPage = location.state?.from || '/allPayments';
                        navigate(fromPage);
                    }} className="cancel-btn">
                        Cancel
                    </button>
                    <button type="submit" className="submit-btn" disabled={loading}>
                        {loading ? 'Updating...' : 'Update Payment'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default UpdatePayments;