import express from 'express'
import protectRoute from '../middlewares/authBypass.js';
import userInGroup from '../middlewares/expenseMiddleware.js';
import { getGroupChats } from '../controllers/message.controller.js';

const messageRouter = express.Router();
messageRouter.use(protectRoute);

//issue here, i wont be able to display the userName along with his message.
messageRouter.get('/get_all_chats/:groupId', userInGroup, getGroupChats);

export {messageRouter};