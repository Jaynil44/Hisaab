import { uploadOnCloudinary } from "../config/cloudinary";
import {GoogleGenAI} from '@google/genai'
import Bill from "../models/Bill.model.js";

async function urlToPart(url, mimeType = "image/jpeg") {
    const response = await fetch(url);
    const buffer = await response.arrayBuffer();
    return {
        inlineData: {
            data: Buffer.from(buffer).toString("base64"),
            mimeType: mimeType,
        },
    };
}

const billToResponse = async (req, res) => {
    try {
        const localFilePath = req.file;
        const { groupId, paidBy } = req.body;
        const uploadedBy = req.auth.userId;

        if(!localFilePath){
            return res.status(404).json({
                success : false, 
                message : 'file not found'
            })
        }
        const imageUrl = (await uploadOnCloudinary(localFilePath)).secure_url;
        const imagePart = await urlToPart(imageurl);

        const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);
        const geminiSchema = Bill.jsonSchema();//convert mongoose schema => json schema
        const prompt = 'ggsdsfvsf';

        const response = await ai.models.generateContent({
            model : "gemini-3-pro",
            contents : [{
                parts : [
                    {text : prompt}, 
                    imagePart
                ] 
            }], 
            config: {
                responseMimeType: "application/json",
                responseSchema: geminiSchema,//look upon this schema
            },
        })

        const data = JSON.parse(response.text());

        const totalAmount = 0;
        for(const key in data){
            totalAmount += data[key]
        }

        const responseToFrontend = {
            groupId, 
            imageUrl, 
            items : data, 
            uploadedBy, 
            paidBy, 
            totalAmount  
        }
        return res.status(200).json({
            success : true, 
            response : responseToFrontend
        })
    } catch (error) {
        return res.status().json({
            success : false, 
            message : error.message
        })
    }
}

const uploadBill = async (req, res) => {
    try {
        const {userId} = req.auth;
        const image = req.file;
        const {} = req.body;
    } catch (error) {
        
    }
}

export {billToResponse, uploadBill};