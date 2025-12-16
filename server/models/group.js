import mongoose from 'mongoose'

const groupSchema = mongoose.Schema({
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

const groupModel = mongoose.model('Group', groupSchema);

export default groupModel;