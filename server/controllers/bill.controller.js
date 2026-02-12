import { uploadOnCloudinary } from "../config/cloudinary.js";
import {GoogleGenAI} from '@google/genai'
import Bill from "../models/Bill.model.js";
import Expense from "../models/Expense.model.js";
import {z} from 'zod'
import {zodToJsonSchema} from 'zod-to-json-schema'
import simplifyDebt from "../utilities/simplifyDebtsAlgo.js";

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

//for getting the structured output from the gemini Response!!
const getGeminiSchema = () => {
    const jsonSchema = {
            type: "OBJECT",
            properties: {
                totalAmount: {
                    type: "NUMBER",
                    description: "The total amount of the bill",
                },
                items: {
                    type: "ARRAY",
                    description: "List of purchased items",
                    items: {
                        type: "OBJECT",
                        properties: {
                            itemName: {
                                type: "STRING",
                                description: "Name of the product",
                            },
                            itemPrice: {
                                type: "NUMBER",
                                description: "Price per unit",
                            },
                            quantity: {
                                type: "NUMBER",
                                description: "Quantity purchased",
                            },
                        },
                        required: ["itemName", "itemPrice", "quantity"],
                    },
                },
            },
            required: ["totalAmount", "items"],
        };
    return jsonSchema;
}
//ok tested!
const billToResponse = async (req, res) => {
    try {
        const localFilePath = req.file.path;
        const { groupId, paidBy } = req.body;
        const uploadedBy = req.auth().userId;

        if(!localFilePath){
            return res.status(404).json({
                success : false, 
                message : 'file not found'
            })
        }
        const imageUrl = (await uploadOnCloudinary(localFilePath)).secure_url;
        const imagePart = await urlToPart(imageUrl);

        const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);
        const geminiSchema = getGeminiSchema();
        const prompt = 'Extract the data from this image.';

        const response = await ai.models.generateContent({
            model : "gemini-3-flash-preview",
            contents : [{
                parts : [
                    {text : prompt}, 
                    imagePart
                ] 
            }], 
            config: {
                responseMimeType: "application/json",
                responseSchema: geminiSchema,
            },
        })

        const data = JSON.parse(response.text);

        const responseToFrontend = {
            groupId, 
            imageUrl, 
            items : data.items, 
            uploadedBy, 
            paidBy, 
            totalAmount : data.totalAmount  
        }
        return res.status(200).json({
            success : true, 
            response : responseToFrontend
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}

const uploadBill = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {imageUrl, groupId, items, paidBy, totalAmount, description} = req.body;
        //uploaded by == userId
        // upload to bill and expense doc
        const expenseMap = {};
        for(let i=0; i<items.length; i++){
            //items[i].splits -> iterate
            for(let j=0; j<items[i].splits.length; j++){
                const currUser = items[i].splits[j].userId;
                const currAmt = items[i].splits[j].amount;
                if(!expenseMap[currUser]){
                    expenseMap[currUser] = 0;
                }
                expenseMap[currUser] += currAmt;
            }
        }

        const billUpload = await Bill.create({
            groupId, 
            description, 
            imageUrl, 
            items, 
            uploadedBy : userId, 
            paidBy, 
            totalAmount
        })

        const splitsArr = [];
        for(const key in expenseMap){
            splitsArr.push({userId : key, amount : expenseMap[key]});
        }

        // console.log(splitsArr);

        const expenseUpload = await Expense.create({
            groupId, 
            paidBy, 
            description, 
            totalAmount, 
            splits : splitsArr
        })
        
        await simplifyDebt(groupId);//call this algo everytime an expense is added || settlement is done

        return res.status(200).json({
            success : true, 
            billUpload, 
            expenseUpload
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
}

export {billToResponse, uploadBill};