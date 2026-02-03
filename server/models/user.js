import mongoose from 'mongoose'
//redundant
const userSchema = new mongoose.Schema({
    _id : {//clerk id
        type : String,
        required : true
    }, 
    userName: {
        type : String,
        required : true
    }, 
    email : {
        type : String,
        // required : true
    }, 
    thumbnailUrl : {
        type : String,
        // required : true
    }, 
    
},{_id : false} ,{timestamps : true});

const User = mongoose.model('User', userSchema);

export default User;
//just creating, most prolly ill delete it cos i might not need it actually!!