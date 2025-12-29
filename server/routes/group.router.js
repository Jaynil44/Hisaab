import experss from 'express'
import { addMemberToGroup, createGroup, deleteGroup, getGroupById, getMyGroups, leaveGroup, removeMemberFromGroup } from '../controllers/group.controller.js';
import protectRoute from '../middlewares/testingProxyClerk.js';

const groupRouter = experss.Router();

groupRouter.use(protectRoute);
groupRouter.post('/create', createGroup);
groupRouter.get('/my-groups', getMyGroups);
groupRouter.get('/:id', getGroupById);
groupRouter.patch('/add-member', addMemberToGroup);
groupRouter.patch('/remove-member', removeMemberFromGroup);
groupRouter.delete('/delete', deleteGroup);
groupRouter.post('/leave', leaveGroup);

export default groupRouter;