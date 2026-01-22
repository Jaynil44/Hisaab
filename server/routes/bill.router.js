import express from 'express'
import multer from 'multer'
import protectRoute from '../middlewares/authBypass.js';
import { billToResponse, uploadBill } from '../controllers/bill.controller.js';
import { upload } from '../middlewares/multer.js';

const billRouter = express.Router();

billRouter.use(protectRoute);
billRouter.post('/upload-bill', upload.single('image') ,billToResponse);//uploading for cloudinary and gemini extraction and getting response
billRouter.post('/save-bill', uploadBill);//saving final edited bill, expense documents

export default billRouter;