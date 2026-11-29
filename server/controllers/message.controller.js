import { success } from "zod";
import Message from "../models/Message.js";
import Group from "../models/Group.js";

const getGroupChats = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {groupId} = req.params;
        const group = await Group.findOne({
            _id : groupId,
            members : userId
        });
        if(!group){
            return res.status(404).json({
                success : false, 
                message : "Group not found"
            })
        }
        const groupChats = await Message.find({ groupId });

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