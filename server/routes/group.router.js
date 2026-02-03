import experss from 'express'
import { createGroup, deleteGroup, getGroupById, getMyGroups, getRecentActivity, leaveGroup, removeMemberFromGroup, getGroupByInviteCode, joinGroupViaInvite } from '../controllers/group.controller.js';
import protectRoute from '../middlewares/authBypass.js';

const groupRouter = experss.Router();

groupRouter.use(protectRoute);
groupRouter.get('/invite/:inviteCode', getGroupByInviteCode);
groupRouter.post('/join', joinGroupViaInvite);
groupRouter.post('/create', createGroup);
groupRouter.get('/my-groups', getMyGroups);
groupRouter.get('/:groupId', getGroupById);
groupRouter.patch('/remove-member', removeMemberFromGroup);
groupRouter.delete('/delete', deleteGroup);
groupRouter.post('/leave', leaveGroup);
groupRouter.get('/:groupId/recent-activity', getRecentActivity);//havnt checked, just written in controller
//total transaction api
export default groupRouter;