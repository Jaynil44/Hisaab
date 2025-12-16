import mongoose from 'mongoose'

const userSchema = mongoose.Schema({
    clerkId : {//clerk id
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
    }
}, {timestamps : true});

const userModel = mongoose.model('User', userSchema);

export default userModel;
//just creating, most prolly ill delete it cos i might not need it actually!!