const Booking = require("../Model/bookingModel");

//data display
const getAllBooking = async (req, res, next) => {
     let bookings;
        // Get all bookings
     try{
        bookings = await Booking.find();
     }catch(err){
        console.log(err);
     }

     // not bookings
     if(!bookings){
        return res.status(404).json({message:"Booking not found"})
     }

    const formattedBookings = bookings.map((booking) => {
        const formattedDate = booking.date ? new Date(booking.date).toISOString().split("T")[0]: '-'
        
        return {
            id: booking.id,
            name: booking.name,
            email: booking.email,
            date: formattedDate,
            phone: booking.phone,
            visitors: booking.visitors,
            vehicle: booking.vehicle,
            request: booking.request,
            packageName: booking.packageName,
            packagePrice: booking.packagePrice,
            packageId: booking.packageId
        };
    });

     //Display all booking 
     return res.status(200).json({bookings: formattedBookings});
     
};

// data insert
const addBooking = async (req, res, next) =>{
    const {name,email,date,phone,visitors,vehicle,request, packageName, packagePrice, packageId} = req.body;

    let booking = null;

    try{
        booking = new Booking({name,email,date,phone,visitors,vehicle,request, packageName, packagePrice, packageId});
        
        await booking.save();

        return res.status(201).json({booking});
    }catch(err){
        console.error('Add booking error:', err);
        return res.status(500).json({ message: 'Failed to create booking', error: err.message });
    }

    // Check booking is inserted correctly
    if (!booking){
        return res.status(404).json({message:"unable to add bookings"});
    }

    

};

//get by id
const getById = async (req, res,next)=>{

    const id = req.params.id;

    let booking;

    try{
        booking = await Booking.findById(id);
    }catch(err){
        console.log(err);
    }
    
     //not availlable bookings
    if(!booking){
        return res.status(404).json({message:"Booking not available"});
    }
     return res.status(200).json({booking});
};

//update data booking
const updateBooking = async(req, res, next ) => {

    const id = req.params.id;
    
    const { name, email, date, phone, visitors,vehicle, request} = req.body;

    let booking;

    try{
        booking = await Booking.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true, context: "query" }
        );

        if (!booking){
            return res.status(404).json({message:"unable to update booking details"});
        } 

        return res.status(200).json({booking});
    }catch(err){
        console.log(err);
        return res.status(500).json({ message: "Update failed" });
    }

    //   //not availlable bookings
    

};

// delete booking
    const deleteBooking = async(req, res, next)=>{

    const id = req.params.id;
    let bookings;

    try{
        bookings = await Booking.findByIdAndDelete(id)
    }catch(err){
        console.log(err);
    }

     //not availlable bookings
    if(!bookings){
        return res.status(404).json({message:"unable to delete booking details"});
    }
     return res.status(200).json({bookings});



};

exports.getAllBooking = getAllBooking;
exports.addBooking = addBooking;
exports.getById = getById;
exports.updateBooking =  updateBooking;
exports.deleteBooking = deleteBooking;

