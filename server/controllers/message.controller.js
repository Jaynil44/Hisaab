import { success } from "zod";
import Message from "../models/Message.js";

const getGroupChats = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {groupId} = req.params;

        const groupChats = await Message.find({senderId : userId, groupId});

        return res.status(200).json({
            success : true, 
            groupChats
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}

export {getGroupChats};