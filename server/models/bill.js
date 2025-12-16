import mongoose from "mongoose";

const itemSchema = mongoose.Schema({
    itemName : {
        type : String, 
        required : true
    }, 
    amount : {
        type : Number, 
        required : true
    }, 
    split : [{
        userId : {
            type : String, 
            required : true
        }, 
        amount : {
            type: Number, 
            required: true
        }, 
        _id: false
    }]
}, {_id : false});

const billSchema = mongoose.Schema({
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Group'
    },
    imageUrl : {
        type :  String ,
        required : true
    }, 
    items : [itemSchema],
    uploadedBy : {
        type :  String ,
        required : true
    } ,
    currency: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed'],
      default: 'pending'
    }
}, { timestamps: true });

const billModel = mongoose.model('Bill', billSchema);
export default billModel;