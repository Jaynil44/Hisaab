import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import {clerkMiddleware} from '@clerk/express';
import connectDB from './config/mongoDB.js';
import groupRouter from './routes/group.router.js';
import expenseRouter from './routes/expense.router.js';
import settleRouter from './routes/settle.router.js';
import billRouter from './routes/bill.router.js';
import {app, httpServer, io} from './socket/socket.js';
import { messageRouter } from './routes/message.router.js';
import { clerkWebHooks } from './Webhooks/clerkWebhook.js';
import userRouter from './routes/user.router.js';

dotenv.config();
await connectDB();
//cos argument in the createServer is requestListner , and express app is designed to be an 
//http request listener which is passed the arguments (req, res) from an incoming http request
app.use(cors({
    origin : ['http://localhost:5173'], 
    credentials : true
}));
app.use(express.json());
app.use(clerkMiddleware());

const port = process.env.PORT || 5001;

// app.get('/', (req, res) => res.send("Welcome to HISAAB server!!"));
app.use('/api/group', groupRouter);
app.use('/api/expense', expenseRouter);
app.use('/api/settle', settleRouter);
app.use('/api/bill', billRouter);
app.use('/api/message', messageRouter);
app.use('/api/user', userRouter);
app.post('/clerk', clerkWebHooks);//configuration remaining

httpServer.listen(port, () => {
    console.log(`app listening on port : ${port}`);
})