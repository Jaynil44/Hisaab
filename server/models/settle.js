import mongoose from 'mongoose'

const settleSchema =new mongoose.Schema({
    groupId : {
        type : mongoose.Schema.Types.ObjectId, 
        ref : 'Group',
        required : true
    },
    paidBy : {
        type : String, 
        required : true
    } , 
    paidTo : {
        type : String, 
        required : true
    }, 
    amount : {
        type : Number, 
        required : true, 
        min : 0
    }, 
    // currency : {//redundant
    //     type : String, 
    //     required: true
    // }, 
}, {timestamps : true});

const Settle = mongoose.model('Settle', settleSchema);

export default Settle;