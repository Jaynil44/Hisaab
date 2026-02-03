import mongoose from 'mongoose'
import { nanoid } from 'nanoid';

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
    simplifiedDebts : [debtSchema], 
    inviteCode : {
        type : String, 
        required : true, 
        unique : true, 
        default : () => nanoid(14)
    }
}, {timestamps : true});

const Group = mongoose.model('Group', groupSchema);

export default Group;