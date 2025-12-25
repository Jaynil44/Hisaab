//this algo is the main algo that calculates min settlements per group
//Triggering point : (expense or settle => added or removed)
//call inside all these 4 controllers after main process.

import Expense from "../models/Expense.js";
import Group from "../models/Group.js";
import Settle from "../models/Settle.js";

const calculateNetBalance = async (groupId) => {
    try {
        const [groupAllExpenses, groupAllSettlements] = await Promise.all([
            Expense.find({groupId}), 
            Settle.find({groupId})
        ]);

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

        for(const settle of groupAllSettlements){
            addToMap(settle.paidBy, settle.amount);
            addToMap(settle.paidTo, -settle.amount);
        }

        const netBalance = Object.fromEntries(userMap);

        return netBalance;
    } catch (error) {
        throw error;
    } 
}

class maxHeap{
    constructor(){
        this.heap = [];
    }
    const parent = (i) => {return Math.floor((i - 1) / 2)};
    const lChild = (i) => {return 2*i + 1};
    const rChild = (i) => {return 2*i + 2};

    swap(i1, i2) {
        [this.heap[i1], this.heap[i2]] = [this.heap[i2], this.heap[i1]];
    }

    push(key, val) {
        this.heap.push({ key, val });
        this.heapifyUp(this.heap.length-1);
    }
    peek() {
        return this.heap.length > 0 ? this.heap[0] : null;
    }
    size() {
        return this.heap.length;
    }
    pop(){
        if(this.heap.length == 0) return null;
        const mx = this.heap[0];
        const last = this.heap.pop();
        if(this.heap.length > 0){
            this.heap[0] = last;
            this.heapifyDown(0);
        }
        return mx;
    }
    heapifyUp(idx){
        let par = this.parent(idx);
        if(idx>0 && this.heap[par].val < this.heap[idx].val){
            this.swap(par, idx);
            this.heapifyUp(par);
        }
    }
    heapifyDown(idx){
        let left = this.lChild(idx);
        let right = this.rChild(idx);
        let largest = idx;
        if(left < this.heap.length && this.heap[left].val > this.heap[largest].val){
            largest = left;
        } 
        if(right < this.heap.length && this.heap[right].val > this.heap[largest].val){
            largest = right;
        } 
        if(largest != idx){
            this.swap(idx, largest);
            this.heapifyDown(largest);
        }
    }
}

const simplifyDebt = async (groupId) => {
    // logic here!!
    //check this once more!!
    try {
        const netBalance = await calculateNetBalance(groupId);

        const posPq = new maxHeap();
        const negPq = new maxHeap();
        for(const key in netBalance){
            if(netBalance[key] < 0){
                negPq.push(key, -netBalance[key]);
            }
            else if(netBalance[key] > 0){
                posPq.push(key, netBalance[key]);
            }
        }

        let newDebts = [];
        while(posPq.size() > 0){
            let posPeak = posPq.pop();

            let negTotal = 0;
            while(negTotal < posPeak.val){
                let negPeak = negPeak.pop();
                if(negPeak.val + negTotal < posPeak.val){
                    negTotal += negPeak.val;
                    newDebts.push({
                        from : negPeak.key, 
                        to : posPeak.key, 
                        amount : negPeak.val
                    })
                }
                else{
                    newDebts.push({
                        from : negPeak.key, 
                        to : posPeak.key, 
                        amount : (posPeak.val - negPeak.val)
                    })
                    if(negPeak.val + negTotal != posPeak.val){
                        negPq.push(negPeak.key, negPeak.val - (posPeak.val - negPeak.val));
                    }
                }
            }
        }
        const currGrp = await Group.findById(groupId);
        currGrp.simplifiedDebts = newDebts;
        currGrp.save();
    } catch (error) {
        throw error;
    }
}

export default simplifyDebt;