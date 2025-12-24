import Group from "../models/Group.js";

const userInGroup = async (req, res, next) => {
    try {
        const {userId} = req.auth();
        const {groupId} = req.body || req.params;

        const currGroup = await Group.findOne({
            _id : groupId, 
            members : userId
        })

        if(!currGroup){
            return res.status(403).json({
                success : false, 
                message : 'Invalid Group or User'
            })
        }
        next();
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}

export default userInGroup;