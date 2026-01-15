import Group from "../models/Group.js"

const createGroup = async (req, res) => {
    try {
        const {groupTitle, members, currency} = req.body;
        const {userId} = req.auth;
        if(!groupTitle || !currency){
            return res.status(400).json({
                success : false, 
                message : 'groupTitle or currency missing!'
            })
        };
        
        const groupUpload = await Group.create({
            groupTitle, 
            members : [userId],
            currency,
            createdBy : userId
        });
        return res.status(201).json({
            success : true, 
            group : groupUpload
        })
    } catch (error) {
        res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}

const getMyGroups = async (req, res) => {
    try {
        const {userId} = req.auth;
        const myGroups = await Group.find({ members: userId });
        return res.status(200).json({
            success : true, 
            myGroups
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}

const getGroupById = async (req, res) => {
    try {
        const {userId} = req.auth;
        const { groupId } = req.params;
        const currGrp = await Group.find({
            _id : groupId, 
            members : userId
        });
        return res.status(200).json({
            success : true, 
            currGrp
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}

//i guess this is wrong!!
const addMemberToGroup = async (req, res) => {
    try {
        const { userId } = req.auth;
        const { groupId, memberId } = req.body;

        const currGroup = await Group.findOne({
            _id: groupId,
            members: { $ne: userId }
        });

        if (!currGroup) {
            return res.status(400).json({
                success: false,
                message: 'Invalid group or user already a member'
            });
        }

        currGroup.members.push(memberIdpoo);
        await currGroup.save();

        return res.status(200).json({
            success: true,
            message: 'Joined group successfully'
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const removeMemberFromGroup = async (req, res) => {
    try {
        const {userId} = req.auth;
        const {groupId, memberId} = req.body;
        const currGroup = await Group.findOne({
            _id : groupId, 
            members : userId
        });
        if(!currGroup || !currGroup.members.includes(memberId)){
            return res.status(403).json({
                success : false, 
                message : 'Invalid group or member!!'
            })
        }
        const createrId = currGroup.createdBy;
        if(createrId != userId){
            return res.status(403).json({
                success : false, 
                message : 'Only admin can remove members!'
            })
        }
        const currGrpMembers = currGroup.members.filter((currId) => (currId != memberId));
        currGroup.members = currGrpMembers;
        await currGroup.save();

        return res.status(200).json({
            success : true, 
            message : 'User Removed Succesfully!!'
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}

const leaveGroup = async (req, res) => {
    try {
        const {userId} = req.auth;
        const {groupId} = req.body;
        const currGroup = await Group.findOne({
            _id : groupId, 
            members : userId
        });
        if(!currGroup){
            return res.status(403).json({
                success : false, 
                message : 'user is not the part of the group!!'
            })
        }
        const currGrpMembers = currGroup.members.filter((currId) => (currId != userId));
        currGroup.members = currGrpMembers;
        await currGroup.save();

        return res.status(200).json({
            success : true, 
            message : 'Group Left Succesfully!'
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}

const deleteGroup = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {groupId} = req.body;
        const currGrp = await Group.findOne({
            _id : groupId, 
            members : userId
        });
        if(!currGrp){
            return res.status(403).json({
                success : false, 
                message : 'user is not the part of the group!!'
            })
        }
        const createrId = currGrp.createdBy;
        if(createrId != userId){
            return res.status(403).json({
                success : false, 
                message : 'You are not Creater of the Group!'
            })
        }
        await Group.findOneAndDelete({
            _id: groupId,
            createdBy: userId
        });

        return res.status(200).json({
            success : true, 
            message : 'Group Deleted Succesfully!!'
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}

export {
    createGroup,
    getMyGroups,
    getGroupById,
    addMemberToGroup,
    removeMemberFromGroup,
    leaveGroup,
    deleteGroup
};
