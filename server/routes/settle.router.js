import express from 'express'
const settleRouter = express.Router();

settleRouter.post('/create-settlement', );
settleRouter.get('/all-settlements/:id', );
settleRouter.delete('/undo-settlement/:id', );

export default settleRouter;

//in get and delete methods we dont have body 
//so must pass id as params!!
//structure => 
// axios.get(url, [config])
// axios.delete(url, [config])