import express from 'express'
import multer from 'multer'
import protectRoute from '../middlewares/authBypass';

const billRouter = express.Router();

billRouter.use(protectRoute);
billRouter.post('/upload-bill', );//uploading for cloudinary and gemini extraction and getting response
billRouter.post('/save-bill', );//saving final edited bill, expense documents

export default billRouter;