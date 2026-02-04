import express from 'express';
import { getUsersBatch } from '../controllers/user.controller.js';

const userRouter = express.Router();

userRouter.post('/batch', getUsersBatch);

export default userRouter;
