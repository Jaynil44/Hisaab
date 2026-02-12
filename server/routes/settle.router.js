import express from 'express'
import userInGroup from '../middlewares/expenseMiddleware.js';
import protectRoute from '../middlewares/authBypass.js';
import { allSettlements, createSettlement, undoSettlement } from '../controllers/settle.controller.js';
const settleRouter = express.Router();

settleRouter.use(protectRoute);
settleRouter.post('/create-settlement', userInGroup, createSettlement);
settleRouter.get('/all-settlements/:groupId', userInGroup, allSettlements);
//i dont think ill need this below controller!!
settleRouter.delete('/undo-settlement/:settleId', undoSettlement);//there will be undo button in settlement history
                                            //  click it to cancle the settlement.

export default settleRouter;

//in get and delete methods we dont have body 
//so must pass id as params!!
//structure => 
// axios.get(url, [config])
// axios.delete(url, [config])