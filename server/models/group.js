import mongoose from 'mongoose'

const groupSchema = mongoose.Schema({
    createdBy : {
        type : string, 
        required : true
    }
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
    }
}, {timestamps : true});

const Group = mongoose.model('Group', groupSchema);

export default Group;