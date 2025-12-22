import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import {clerkMiddleware} from '@clerk/express' 
import connectDB from './config/mongoDB.js';

dotenv.config();

await connectDB();
const app = express();

app.use(cors({
    origin : 'http://localhost:3000', 
    credentials : true
}));
app.use(express.json());
app.use(clerkMiddleware());

const port = process.env.PORT || 5000;

app.get('/', (req, res) => res.send("Welcome to HISAAB server!!"));

app.listen(port, () => {
    console.log(`app listening on port ${port}`);
})
