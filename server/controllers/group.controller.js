import Group from "../models/Group.js";
import Expense from '../models/Expense.model.js'
import mongoose from "mongoose";

const createGroup = async (req, res) => {
    try {
        const { groupTitle, currency } = req.body;
        const { userId } = req.auth();
        if (!groupTitle || !currency) {
            return res.status(400).json({
                success: false,
                message: "groupTitle or currency missing!",
            });
        }

        const groupUpload = await Group.create({
            groupTitle,
            members: [userId],
            currency,
            createdBy: userId,
            simplifiedDebts: [],
        });
        return res.status(201).json({
            success: true,
            group: groupUpload,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getMyGroups = async (req, res) => {
    try {
        const { userId } = req.auth();
        const myGroups = await Group.find({ members: userId });
        return res.status(200).json({
            success: true,
            myGroups,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getGroupById = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { groupId } = req.params;
        const currGrp = await Group.findOne({
            _id: groupId,
            members: userId,
        });
        return res.status(200).json({
            success: true,
            group : currGrp,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

//i guess this wont be used in any future case but lets see.
const removeMemberFromGroup = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { groupId, memberId } = req.body;
        const currGroup = await Group.findOne({
            _id: groupId,
            members: userId,
        });
        if (!currGroup || !currGroup.members.includes(memberId)) {
            return res.status(403).json({
                success: false,
                message: "Invalid group or member!!",
            });
        }
        const createrId = currGroup.createdBy;
        if (createrId != userId) {
            return res.status(403).json({
                success: false,
                message: "Only admin can remove members!",
            });
        }
        const currGrpMembers = currGroup.members.filter(
            (currId) => currId != memberId,
        );
        currGroup.members = currGrpMembers;
        await currGroup.save();

        return res.status(200).json({
            success: true,
            message: "User Removed Succesfully!!",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const leaveGroup = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { groupId } = req.body;
        const currGroup = await Group.findOne({
            _id: groupId,
            members: userId,
        });
        if (!currGroup) {
            return res.status(403).json({
                success: false,
                message: "user is not the part of the group!!",
            });
        }
        const currGrpMembers = currGroup.members.filter(
            (currId) => currId != userId,
        );
        currGroup.members = currGrpMembers;
        await currGroup.save();

        return res.status(200).json({
            success: true,
            message: "Group Left Succesfully!",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const deleteGroup = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { groupId } = req.body;
        const currGrp = await Group.findOne({
            _id: groupId,
            members: userId,
        });
        if (!currGrp) {
            return res.status(403).json({
                success: false,
                message: "user is not the part of the group!!",
            });
        }
        const createrId = currGrp.createdBy;
        if (createrId != userId) {
            return res.status(403).json({
                success: false,
                message: "You are not Creater of the Group!",
            });
        }
        await Group.findOneAndDelete({
            _id: groupId,
            createdBy: userId,
        });
        return res.status(200).json({
            success: true,
            message: "Group Deleted Succesfully!!",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getGroupByInviteCode = async (req, res) => {
    try {
        const { inviteCode } = req.params;
        const group = await Group.findOne({ inviteCode }).select('groupTitle members inviteCode');

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found or invalid invite code",
            });
        }

        return res.status(200).json({
            success: true,
            group: {
                groupTitle: group.groupTitle,
                memberCount: group.members.length,
                inviteCode: group.inviteCode,
                id: group._id
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const joinGroupViaInvite = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { inviteCode } = req.body;

        const group = await Group.findOne({ inviteCode });

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found or invalid invite code",
            });
        }

        if (group.members.includes(userId)) {
            return res.status(200).json({
                success: true,
                message: "Already a member",
                groupId: group._id
            });
        }

        group.members.push(userId);
        await group.save();

        return res.status(200).json({
            success: true,
            message: "Joined group successfully",
            groupId: group._id
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

//not sure about this api, just written it as of now
// const getRecentActivity = async (req, res) => {
//     try {
//         const { groupId } = req.params; // Or req.params.groupId depending on your route

//         if (!groupId) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Group ID is required",
//             });
//         }

//         const groupObjectId = new mongoose.Types.ObjectId(groupId);

//         const activityStream = await Expense.aggregate([
//             // ---------------------------------------------------------
//             // 1. START WITH EXPENSES
//             // ---------------------------------------------------------
//             {
//                 $match: { groupId: groupObjectId },
//             },
//             {
//                 $addFields: {
//                     type: "expense",
//                     // Map 'paidBy' to a common field 'actorId' for the generic lookup later
//                     actorId: "$paidBy",
//                 },
//             },

//             // ---------------------------------------------------------
//             // 2. UNION WITH SETTLEMENTS
//             // ---------------------------------------------------------
//             {
//                 $unionWith: {
//                     coll: "settles", // <--- Ensure this matches your MongoDB collection name (lowercase plural)
//                     pipeline: [
//                         { $match: { groupId: groupObjectId } },
//                         {
//                             $addFields: {
//                                 type: "settlement",
//                                 // Map 'from' (the person paying) to the common 'actorId'
//                                 actorId: "$from",
//                             },
//                         },
//                     ],
//                 },
//             },

//             // ---------------------------------------------------------
//             // 3. SORT COMBINED LIST (Most Recent First)
//             // ---------------------------------------------------------
//             {
//                 $sort: { createdAt: -1 },
//             },

//             // ---------------------------------------------------------
//             // 4. POPULATE USER DETAILS
//             // ---------------------------------------------------------
//             // Now both expenses and settlements have an 'actorId' field.
//             // We look up the User collection to get the name/avatar of that actor.
//             {
//                 $lookup: {
//                     from: "users", // Your Users collection name
//                     localField: "actorId",
//                     foreignField: "_id",
//                     as: "actorDetails",
//                 },
//             },
//             // $lookup returns an array, we take the first item
//             {
//                 $unwind: {
//                     path: "$actorDetails",
//                     preserveNullAndEmptyArrays: true,
//                 },
//             },

//             // ---------------------------------------------------------
//             // 5. PROJECT (CLEANUP)
//             // ---------------------------------------------------------
//             {
//                 $project: {
//                     _id: 1,
//                     type: 1,
//                     createdAt: 1,

//                     // Expense specific fields
//                     description: 1,
//                     amount: 1,

//                     // Settlement specific fields (if any differ)
//                     // usually amount is same, maybe 'to' field

//                     // Formatted User Info
//                     sender: {
//                         name: "$actorDetails.name",
//                         avatar: "$actorDetails.avatar",
//                         id: "$actorDetails._id",
//                     },
//                 },
//             },
//         ]);

//         return res.status(200).json({
//             success: true,
//             activity: activityStream,
//         });
//     } catch (error) {
//         console.error("Error fetching activity:", error);
//         return res.status(500).json({
//             success: false,
//             message: error.message,
//         });
//     }
// };

export {
    createGroup,
    getMyGroups,
    getGroupById,
    removeMemberFromGroup,
    leaveGroup,
    deleteGroup,
    // getRecentActivity,
    getGroupByInviteCode,
    joinGroupViaInvite
};
