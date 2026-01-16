import mongoose from "mongoose";

const itemSchema = new mongoose.Schema({
    itemName : {
        type : String, 
        required : true
    }, 
    amount : {
        type : Number, 
        required : true, 
        min : 0
    }, 
    split : [{
        userId : {
            type : String, 
            required : true
        }, 
        amount : {
            type: Number, 
            required: true, 
            min : 0
        }, 
        _id: false
    }]
}, {_id : false});

const billSchema = new mongoose.Schema({
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Group'
    },
    description: { type: String },
    imageUrl : {
        type :  String ,
        required : true
    }, 
    items : [itemSchema],
    uploadedBy : {
        type :  String ,
        required : true
    } ,
    paidBy: { 
        type: String, 
        required: true 
    },

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    }
}, { timestamps: true });

const Bill = mongoose.model('Bill', billSchema);
export default Bill;