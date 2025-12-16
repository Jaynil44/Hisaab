import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
    paidBy: {
      type: String, // clerkUserId
      required: true
    },

    description: {
      type: String,
      required: true
    },

    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Group'
    },

    totalAmount: {
      type: Number,
      required: true
    },

    currency: {
      type: String,
      required: true
    },

    splits: [
      {
        userId: {
          type: String, 
          required: true
        },
        amount: {
          type: Number,
          required: true
        },
        _id: false
      }
    ]
  },  { timestamps: true });

const Expense = mongoose.model('Expense', expenseSchema);
export default Expense;
