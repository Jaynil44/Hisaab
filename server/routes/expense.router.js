
import express from 'express'
import userInGroup from '../middlewares/expenseMiddleware.js';
import {
    createExpense, 
    getGroupExpenses,
    getExpenseById, 
    updateExpense, 
    deleteExpense, 
    getMyExpenses, 
    getNetBalance
} from '../controllers/expense.controller.js';
import protectRoute from '../middlewares/testingProxyClerk.js';

const expenseRouter = express.Router();

expenseRouter.use(protectRoute);

expenseRouter.post('/create-expense', userInGroup, createExpense);
expenseRouter.get('/group-expenses', userInGroup, getGroupExpenses);
expenseRouter.get('/:id', userInGroup, getExpenseById);
expenseRouter.patch('/update-expense', userInGroup, updateExpense);
expenseRouter.delete('/delete-expense', userInGroup, deleteExpense);
expenseRouter.get('/my-expenses', getMyExpenses);
expenseRouter.get('/net-balance', userInGroup, getNetBalance);

export default expenseRouter;