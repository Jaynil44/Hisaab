import Expense from "../models/Expense.model.js";
import Group from "../models/Group.js";
import simplifyDebt from "../utilities/simplifyDebtsAlgo.js";

// Create a new expense
const createExpense = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {paidBy, groupId, description, totalAmount, splits} = req.body;

        if (!paidBy || !groupId || !description || !totalAmount || !splits) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }
        
        const currGrp = await Group.findOne({
            _id: groupId,
            members: { $all: [userId, paidBy] }
        });

        if(!currGrp){
            return res.status(400).json({
                success : false, 
                message : 'Invalid Group or User'
            })
        }

        let splitSum = 0;

        for (const split of splits) {
            if (!split.userId || !split.amount) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid split data'
                });
            }

            if (!currGrp.members.includes(split.userId)) {
                return res.status(400).json({
                    success: false,
                    message: 'Split user not part of group'
                });
            }

            splitSum += split.amount;
        }

        if (Math.abs(splitSum - totalAmount) > 1) {
            //in this case right now i am allowing error of <= 1
            // but in real systems they deal in smaller units (ie. paise)
            //so there is no error
            //if 1000 then do 333.33 each and randomly add 0.01 to one of them
            return res.status(400).json({
                success: false,
                message: 'Split amounts do not sum to total amount'
            });
        }

        const currExpense = {
            paidBy,
            description, 
            groupId, 
            totalAmount, 
            currency : currGrp.currency, 
            splits
        }

        const expenseInst = await Expense.create(currExpense);

        await simplifyDebt(groupId);

        return res.status(201).json({
            success : true, 
            expenseInst
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success : true, 
            message : error.message
        })
    }
};

// Get all expenses of a group
const getGroupExpenses = async (req, res) => {
    try {
        const {groupId} = req.params;
        const {userId} = req.auth(); // only members can check expenses of a group
        //thats why i have to all below things
        const currGroup = await Group.findOne({
            _id : groupId, 
            members : userId
        })

        if(!currGroup){
            return res.status(403).json({
                success : false, 
                message : 'Not authorized or group not found'
            })
        }
        const groupAllExpenses = await Expense.find({
            groupId
        })

        return res.status(200).json({
            success : true, 
            groupAllExpenses
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
};

// Get single expense by ID
const getExpenseById = async (req, res) => {
    try {
        const {expenseId} = req.params;
        const {userId} = req.auth();

        const currExpense = await Expense.findById(expenseId);
        if(!currExpense){
            return res.status(404).json({
                success : false, 
                message : 'Expense not Found'
            })
        }
        const currGrpId = currExpense.groupId;

        const currGrp = await Group.findOne({
            _id : currGrpId, 
            members : userId
        });
        
        if(!currGrp){
            return res.status(403).json({
                success : false, 
                message : 'You are not a member of this group'
            })
        }
        
        return res.status(200).json({
            success : true, 
            currExpense
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
};

//check!
//am not gonna use  this chill!! (just coded fot the future use if any.)
const updateExpense = async (req, res) => {
    try {
        const {expenseId, updatedExpense} = req.body;
        const oldExp = await Expense.findById(expenseId);

        if(!oldExp){
            return res.status(404).json({
                success : false, 
                message : 'expense not found'
            })
        }

        const amountToCheck = (updatedExpense.totalAmount !== undefined) ? updatedExpense.totalAmount : oldExp.totalAmount;
        const splitsToCheck = (updatedExpense.splits !== undefined) ? updatedExpense.splits : oldExp.splits;

        if (updatedExpense.splits || updatedExpense.totalAmount) {
        const sumSplits = splitsToCheck.reduce((acc, curr) => acc + curr.amount, 0);
        
        if (sumSplits !== amountToCheck) {
            return res.status(400).json({ 
                success : false,
                message : `Mismatch: Splits sum to ${sumSplits}, but Total Amount is ${amountToCheck}` 
            });
        }

        const finalExpense = await Expense.findByIdAndUpdate(
            expenseId,
            { ...updates }, 
            { new: true } // Return the updated document
        );

        await simplifyDebt(finalExpense.groupId);

        res.status(200).json({
            success : true, 
            finalExpense
        });
    }
    } catch (error) {
        return res.status(500).json({
            success : false , 
            message : error.message
        })
    }
};

// Delete an expense
const deleteExpense = async (req, res) => {
    try {
        const {expenseId} = req.body;
        const {userId} = req.auth();

        const currExp = await Expense.findOne({
            paidBy : userId, 
            _id : expenseId
        })

        if(!currExp){
            return res.status(403).json({
                success : false, 
                message : 'Expense can be deleted only by one who paid for it.'
            })
        }

        await Expense.deleteOne({ _id: expenseId });

        return res.status(200).json({
            success : true, 
            message : 'Expense deleted successfully'
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
};

// Get expenses created by logged-in user or the ones of which he is a part(in splits)
const getMyExpenses = async (req, res) => {
    try {
        const {userId} = req.auth();
        const myExpenses = await Expense.find({
            $or: [
                { paidBy: userId },
                { "splits.userId": userId }
            ]
        })

        //note: OR (UNION) : => { $or: [cond1, cond2] }
        return res.status(200).json({
            success : true, 
            myExpenses
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
};

// Get expense summary => a(+100), b(-50), c(-50) -> net!
const getNetBalance = async (req, res) => {
    try {
        const {groupId} = req.body;
        const groupAllExpenses = await Expense.find({ groupId });

        const userMap = new Map();

        const addToMap = (id, amount) => {
            const current = userMap.get(id) || 0;
            userMap.set(id, current + amount);
        };

        for (const exp of groupAllExpenses) {
            addToMap(exp.paidBy, exp.totalAmount);

            for (const split of exp.splits) {
                addToMap(split.userId, -split.amount);
            }
        }

        const netBalance = Object.fromEntries(userMap);

        return res.status(200).json({
            success : true, 
            netBalance
        })
    } catch (error) {
        return res.status(500).json({
            success : false, 
            message : error.message
        })
    }
};

export {
    createExpense, 
    getGroupExpenses,
    getExpenseById, 
    updateExpense, 
    deleteExpense, 
    getMyExpenses, 
    getNetBalance
}