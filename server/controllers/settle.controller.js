import Group from "../models/Group.js";
import Message from "../models/Message.js";
import Settle from "../models/Settle.js";
import simplifyDebt from "../utilities/simplifyDebtsAlgo.js";

const createSettlement = async (req, res) => {
    try {
        const {groupId, receiverId, amount} = req.body;
        const {userId} = req.auth();

        if(!groupId || !receiverId || !amount){
            return res.status(400).json({
                success : false, 
                message : 'Missing required Fields'
            })
        }
        const currSettle = {
            groupId, 
            paidBy : userId, 
            paidTo : receiverId, 
            amount
        }

        const finalSettle = await Settle.create(currSettle);

        await simplifyDebt(groupId);
        
        return res.status(201).json({
            success : true, 
            message : 'settle Created Succesfully'
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}

const allSettlements = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {groupId} = req.params;

        if(!groupId){
            return res.status(400).json({
                success : false, 
                message : 'missing required fields'
            })
        }
        const userAllSettlements = await Settle.find({
            groupId
        })

        return res.status(200).json({
            success : true, 
            userAllSettlements
        })

    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}
//most prolly ill not need this below controller!
const undoSettlement = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {settleId} = req.params;

        const currSettle = await Settle.findOne({
            _id : settleId, 
            paidBy : userId
        })

        if(!currSettle){
            return res.status(400).json({
                success : false, 
                message : 'No settlement found!!'
            })
        }

        const {groupId} = currSettle;
        const currGroup = await Group.findOne({
            _id : groupId, 
            members : userId
        })

        if(!currGroup){
            return res.status(403).json({
                success : false, 
                message : 'Invalid Group or User not Authorised'
            })
        }

        const deletedSettlement = await Settle.deleteOne({
            _id : settleId, 
            paidBy : userId
        })
        
        await simplifyDebt(groupId);
        
        return res.status(200).json({
            success : true, 
            message : 'Settlement deleted successfully!!'
        })
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}

export {
    createSettlement, 
    allSettlements, 
    undoSettlement
}