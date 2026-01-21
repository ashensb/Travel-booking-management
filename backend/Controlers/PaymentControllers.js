const Payment = require("../Model/PaymentModel");

//data display
const getAllPayments = async (req , res, next) =>{

    let Payments;

    try{
        Payments = await Payment.find();
    }catch (err) {
        console.log(err);
    }
    // not found
    if(!Payments){
        return res.status(404).json({message : "User not found"});
    }
    //Display all payments
    return res.status(200).json({payments: Payments});
};

//data Insert
const addPayments = async(req, res, next )=> {

    const {userName, amount, paymentMethod, bankName, accountNo, userId, mobileNumber, cardNumber, expiryDate, cvv, cardholderName}= req.body;
    
    // Validate incoming data early and return helpful errors
    const errors = [];
    if (!userName || typeof userName !== 'string' || !userName.trim()) {
        errors.push('userName is required');
    }
    if (amount === undefined || amount === null || isNaN(Number(amount)) || Number(amount) <= 0) {
        errors.push('amount must be a positive number');
    }
    const allowedMethods = ["Card", "Bank Transfer", "PayPal"];
    if (!paymentMethod || !allowedMethods.includes(paymentMethod)) {
        errors.push(`paymentMethod must be one of: ${allowedMethods.join(', ')}`);
    }
    if (!mobileNumber || typeof mobileNumber !== 'string' || !mobileNumber.trim()) {
        errors.push('mobileNumber is required');
    }

    // For Bank Transfer, require bankName, accountNo and a receipt (file or value)
    if (paymentMethod === 'Bank Transfer') {
        if (!bankName || !bankName.trim()) errors.push('bankName is required for Bank Transfer');
        if (!accountNo || !accountNo.toString().trim()) errors.push('accountNo is required for Bank Transfer');
    }
    
    // For Card, require card details
    if (paymentMethod === 'Card') {
        if (!cardNumber || !cardNumber.trim()) errors.push('cardNumber is required for Card payment');
        if (!expiryDate || !expiryDate.trim()) errors.push('expiryDate is required for Card payment');
        if (!cvv || !cvv.trim()) errors.push('cvv is required for Card payment');
        if (!cardholderName || !cardholderName.trim()) errors.push('cardholderName is required for Card payment');
    }

    if (!userId || !String(userId).trim()) {
        errors.push('userId is required');
    }

    // Handle file upload
    let receipt = '';
    if (req.file) {
        receipt = req.file.filename; // Store the filename
    } else if (req.body.receipt) {
        receipt = req.body.receipt; // Fallback to text input
    }

    if (paymentMethod === 'Bank Transfer' && !receipt) {
        errors.push('receipt is required for Bank Transfer');
    }

    if (errors.length > 0) {
        return res.status(400).json({ message: 'Validation failed', errors });
    }

    let payments ;

    try{
        payments = new Payment({
            userName: userName.trim(),
            amount: Number(amount),
            paymentMethod,
            bankName,
            accountNo,
            receipt,
            userId,
            mobileNumber,
            cardNumber,
            expiryDate,
            cvv,
            cardholderName,
            status: "Pending"
        });
        await payments.save();
    }catch (err){
        console.log(err);
        return res.status(500).json({message: "Error saving payment"});
    }
    //not insert users
    if(!payments) {
        return res.status(500).json({message : "Unknown error creating payment"});
    }
    return res.status(200).json({payments});
};

//get by ID
const getById = async (req, res, next ) => {
    const id = req.params.id;

    let payment;

    try{
        payment = await Payment.findById(id);
    }catch(err) {
        console.log(err);
    }
    //not avilable payments
    if(!payment) {
        return res.status(404).json({message : "Payments not available"});

    }
    return res.status(200).json({payment});
}

//update user details
const updatePayment = async(req,res,next)=> {

    const id = req.params.id;
    const {userName, amount, paymentMethod, bankName, accountNo, mobileNumber, status} = req.body;

    // Handle file upload
    let receipt = req.body.receipt; // Default to existing receipt
    if (req.file) {
        receipt = req.file.filename; // Store the new filename
    }

    // Build update object
    const updateData = {};
    if (userName !== undefined) updateData.userName = userName;
    if (amount !== undefined) updateData.amount = amount;
    if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod;
    if (bankName !== undefined) updateData.bankName = bankName;
    if (accountNo !== undefined) updateData.accountNo = accountNo;
    if (receipt !== undefined) updateData.receipt = receipt;
    if (mobileNumber !== undefined) updateData.mobileNumber = mobileNumber;
    if (status !== undefined) updateData.status = status;

    let payments ;

    try{
        payments = await Payment.findByIdAndUpdate(id, updateData, {new: true});
    }catch(err) {
        console.log(err);
        return res.status(500).json({message: "Error updating payment"});
    }

    //not avilable payments
    if(!payments) {
        return res.status(404).json({message : "Payment not found"});
    }
    return res.status(200).json({payment: payments});
};
//DELETE USER
const deletePayment =async (req,res,next) => {
    const id = req.params.id;

    let payment;

    try{
        payment = await Payment.findByIdAndDelete (id)
    }catch (err) {
        console.log(err);
    }

    //not avilable users
    if(!payment) {
        return res.status(404).json({message : "Unable to delete payment details"});

    }
    return res.status(200).json({payment});

};

// Get payments by user ID
const getUserPayments = async (req, res, next) => {
    const userId = req.params.userId;
    const userName = req.query.userName; // optional fallback for legacy rows
    
    let payments;
    
    try {
        const query = userName
            ? { $or: [ { userId: userId }, { userName: userName } ] }
            : { userId: userId };
        payments = await Payment.find(query).sort({ createdAt: -1 });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error fetching user payments" });
    }
    
    if (!payments) {
        return res.status(404).json({ message: "No payments found for this user" });
    }
    
    return res.status(200).json({ payments });
};

// Update payment status (Admin only)
const updatePaymentStatus = async (req, res, next) => {
    const id = req.params.id;
    const { status } = req.body;
    
    if (!["Approved", "Rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status. Must be 'Approved' or 'Rejected'" });
    }
    
    let payment;
    
    try {
        payment = await Payment.findByIdAndUpdate(
            id,
            { status: status },
            { new: true }
        );
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error updating payment status" });
    }
    
    if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
    }
    
    return res.status(200).json({ payment });
};

// Update payment (User only - only if status is Pending)
const updateUserPayment = async (req, res, next) => {
    const id = req.params.id;
    const { userName, amount, paymentMethod, bankName, accountNo, mobileNumber } = req.body;
    
    // Check if payment exists and is still Pending
    let existingPayment;
    try {
        existingPayment = await Payment.findById(id);
    } catch (err) {
        return res.status(500).json({ message: "Error finding payment" });
    }
    
    if (!existingPayment) {
        return res.status(404).json({ message: "Payment not found" });
    }
    
    if (existingPayment.status !== "Pending") {
        return res.status(400).json({ message: "Cannot update payment. Status is not Pending" });
    }
    
    // Handle file upload
    let receipt = req.body.receipt; // Default to existing receipt
    if (req.file) {
        receipt = req.file.filename; // Store the new filename
    }
    
    let payment;
    
    try {
        payment = await Payment.findByIdAndUpdate(id, {
            userName: userName,
            amount: amount,
            paymentMethod: paymentMethod,
            bankName: bankName,
            accountNo: accountNo,
            receipt: receipt,
            mobileNumber: mobileNumber
        }, { new: true });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error updating payment" });
    }
    
    return res.status(200).json({ payment });
};

// Delete user payment (User only - only if status is Pending)
const deleteUserPayment = async (req, res, next) => {
    const id = req.params.id;
    
    // Check if payment exists and is still Pending
    let existingPayment;
    try {
        existingPayment = await Payment.findById(id);
    } catch (err) {
        return res.status(500).json({ message: "Error finding payment" });
    }
    
    if (!existingPayment) {
        return res.status(404).json({ message: "Payment not found" });
    }
    
    if (existingPayment.status !== "Pending") {
        return res.status(400).json({ message: "Cannot delete payment. Status is not Pending" });
    }
    
    let payment;
    
    try {
        payment = await Payment.findByIdAndDelete(id);
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error deleting payment" });
    }
    
    return res.status(200).json({ payment });
};

exports.getAllPayments= getAllPayments;
exports.addPayments= addPayments;
exports.getById = getById;
exports.updatePayment=updatePayment;
exports.deletePayment =deletePayment;
exports.getUserPayments = getUserPayments;
exports.updatePaymentStatus = updatePaymentStatus;
exports.updateUserPayment = updateUserPayment;
exports.deleteUserPayment = deleteUserPayment;