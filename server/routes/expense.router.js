import { requireAuth } from '@clerk/express';
import experss from 'express'
import { addMemberToGroup, createGroup, deleteGroup, getGroupById, getMyGroups, leaveGroup, removeMemberFromGroup } from '../controllers/group.controller.js';

const groupRouter = experss.Router();

groupRouter.post('/create', requireAuth(), createGroup);
groupRouter.get('/my-groups', requireAuth(), getMyGroups);
groupRouter.get('/:id', requireAuth(), getGroupById);
groupRouter.patch('/add-member', requireAuth(), addMemberToGroup);
groupRouter.patch('/remove-member', requireAuth(), removeMemberFromGroup);
groupRouter.delete('/delete', requireAuth(), deleteGroup);
groupRouter.post('/leave', requireAuth(), leaveGroup);

export default groupRouter;