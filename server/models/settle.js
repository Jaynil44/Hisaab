import mongoose from 'mongoose'

const settleSchema = mongoose.Schema({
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
        required : true
    }, 
    currency : {
        type : String, 
        required: true
    }, 
}, {timestamps : true});

const Settle = mongoose.model('Settle', settleSchema);

export default Settle;