import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    groupId: {
      type : String, 
      required : true
    },

    senderId: {
      type: String, // clerkUserId
      required: true
    },

    content: {
      type: String,
      required: true
    }
  },
  { timestamps: true }
);

const Message = mongoose.model('Message', messageSchema);
export default Message;
