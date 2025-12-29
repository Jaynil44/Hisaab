import mongoose from 'mongoose'

const debtSchema = new mongoose.Schema({
    from : {
        type : String,
        required : true
    }, 
    to : {
        type : String,
        required : true
    }, 
    amount : {
        type : Number, 
        min : 0, 
        required : true
    }, 
    _id : false
}, {timestamps : true});

const groupSchema =new mongoose.Schema({
    createdBy : {
        type : String, 
        required : true
    },
    groupTitle : {
        type : String, 
        required : true
    },
    members : [{
        type : String
    }] , 
    currency : {
        type : String, 
        required : true
    }, 
    simplifiedDebts : [debtSchema]
}, {timestamps : true});

const Group = mongoose.model('Group', groupSchema);

export default Group;