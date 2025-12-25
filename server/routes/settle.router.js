import express from 'express'
import userInGroup from '../middlewares/expenseMiddleware.js';
const settleRouter = express.Router();

// settleRouter.use(userInGroup);
settleRouter.post('/create-settlement', userInGroup, );
settleRouter.get('/all-settlements/:groupId', userInGroup, );
settleRouter.delete('/undo-settlement/:settleId', );//there will be undo button in settlement history
                                            //  click it to cancle the settlement.

export default settleRouter;

//in get and delete methods we dont have body 
//so must pass id as params!!
//structure => 
// axios.get(url, [config])
// axios.delete(url, [config])