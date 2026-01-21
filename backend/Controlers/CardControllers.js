const Card = require("../Model/CardModel");

// Get all cards for a user
const getUserCards = async (req, res, next) => {
    const userId = req.params.userId;
    
    let cards;
    
    try {
        cards = await Card.find({ userId: userId, isActive: true });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error fetching user cards" });
    }
    
    if (!cards) {
        return res.status(404).json({ message: "No cards found for this user" });
    }
    
    return res.status(200).json({ cards });
};

// Add new card
const addCard = async (req, res, next) => {
    const { userId, cardholderName, cardNumber, expiryDate, cvv, cardNickname } = req.body;
    
    // Validate incoming data
    const errors = [];
    if (!userId || !String(userId).trim()) {
        errors.push('userId is required');
    }
    if (!cardholderName || !cardholderName.trim()) {
        errors.push('cardholderName is required');
    } else if (cardholderName.trim().length < 2) {
        errors.push('cardholderName must be at least 2 characters');
    } else if (!/^[a-zA-Z\s]+$/.test(cardholderName.trim())) {
        errors.push('cardholderName can only contain letters and spaces');
    }
    if (!cardNumber || !cardNumber.trim()) {
        errors.push('cardNumber is required');
    } else {
        const cleanedCardNumber = cardNumber.replace(/\s/g, '');
        if (!/^\d{13,19}$/.test(cleanedCardNumber)) {
            errors.push('cardNumber must be 13-19 digits');
        }
    }
    if (!expiryDate || !expiryDate.trim()) {
        errors.push('expiryDate is required');
    } else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryDate.trim())) {
        errors.push('expiryDate must be in MM/YY format');
    } else {
        const [month, year] = expiryDate.split('/');
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;
        
        if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
            errors.push('Card has expired');
        }
    }
    if (!cvv || !cvv.trim()) {
        errors.push('cvv is required');
    } else if (!/^\d{3,4}$/.test(cvv.trim())) {
        errors.push('cvv must be 3-4 digits');
    }
    
    if (errors.length > 0) {
        return res.status(400).json({ message: 'Validation failed', errors });
    }
    
    let card;
    
    try {
        card = new Card({
            userId,
            cardholderName: cardholderName.trim(),
            cardNumber: cardNumber.trim(),
            expiryDate: expiryDate.trim(),
            cvv: cvv.trim(),
            cardNickname: cardNickname?.trim() || `${cardholderName.trim()}'s Card`
        });
        await card.save();
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error saving card" });
    }
    
    if (!card) {
        return res.status(500).json({ message: "Unknown error creating card" });
    }
    
    return res.status(200).json({ card });
};

// Get card by ID
const getCardById = async (req, res, next) => {
    const id = req.params.id;
    
    let card;
    
    try {
        card = await Card.findById(id);
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error fetching card" });
    }
    
    if (!card) {
        return res.status(404).json({ message: "Card not found" });
    }
    
    return res.status(200).json({ card });
};

// Update card
const updateCard = async (req, res, next) => {
    const id = req.params.id;
    const { cardholderName, cardNumber, expiryDate, cvv, cardNickname } = req.body;
    
    // Validate incoming data
    const errors = [];
    if (cardholderName && cardholderName.trim()) {
        if (cardholderName.trim().length < 2) {
            errors.push('cardholderName must be at least 2 characters');
        } else if (!/^[a-zA-Z\s]+$/.test(cardholderName.trim())) {
            errors.push('cardholderName can only contain letters and spaces');
        }
    }
    if (cardNumber && cardNumber.trim()) {
        const cleanedCardNumber = cardNumber.replace(/\s/g, '');
        if (!/^\d{13,19}$/.test(cleanedCardNumber)) {
            errors.push('cardNumber must be 13-19 digits');
        }
    }
    if (expiryDate && expiryDate.trim()) {
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryDate.trim())) {
            errors.push('expiryDate must be in MM/YY format');
        } else {
            const [month, year] = expiryDate.split('/');
            const currentDate = new Date();
            const currentYear = currentDate.getFullYear() % 100;
            const currentMonth = currentDate.getMonth() + 1;
            
            if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
                errors.push('Card has expired');
            }
        }
    }
    if (cvv && cvv.trim()) {
        if (!/^\d{3,4}$/.test(cvv.trim())) {
            errors.push('cvv must be 3-4 digits');
        }
    }
    
    if (errors.length > 0) {
        return res.status(400).json({ message: 'Validation failed', errors });
    }
    
    let card;
    
    try {
        card = await Card.findByIdAndUpdate(id, {
            cardholderName: cardholderName?.trim(),
            cardNumber: cardNumber?.trim(),
            expiryDate: expiryDate?.trim(),
            cvv: cvv?.trim(),
            cardNickname: cardNickname?.trim()
        }, { new: true });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error updating card" });
    }
    
    if (!card) {
        return res.status(404).json({ message: "Card not found" });
    }
    
    return res.status(200).json({ card });
};

// Delete card (soft delete)
const deleteCard = async (req, res, next) => {
    const id = req.params.id;
    
    let card;
    
    try {
        card = await Card.findByIdAndUpdate(id, { isActive: false }, { new: true });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error deleting card" });
    }
    
    if (!card) {
        return res.status(404).json({ message: "Card not found" });
    }
    
    return res.status(200).json({ message: "Card deleted successfully" });
};

exports.getUserCards = getUserCards;
exports.addCard = addCard;
exports.getCardById = getCardById;
exports.updateCard = updateCard;
exports.deleteCard = deleteCard;
