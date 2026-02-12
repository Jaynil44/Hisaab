import experss from 'express'
import { createGroup, deleteGroup, getGroupById, getMyGroups, leaveGroup, removeMemberFromGroup, getGroupByInviteCode, joinGroupViaInvite } from '../controllers/group.controller.js';
import protectRoute from '../middlewares/authBypass.js';

const groupRouter = experss.Router();

groupRouter.use(protectRoute);
groupRouter.get('/invite/:inviteCode', getGroupByInviteCode);//used
groupRouter.post('/join', joinGroupViaInvite);//used
groupRouter.post('/create', createGroup);//used
groupRouter.get('/my-groups', getMyGroups);//used
groupRouter.get('/:groupId', getGroupById);//used
groupRouter.patch('/remove-member', removeMemberFromGroup);
groupRouter.delete('/delete', deleteGroup);
groupRouter.post('/leave', leaveGroup);//used
// ToDo : total transaction api
export default groupRouter;