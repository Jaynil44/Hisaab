import React, { useState } from 'react';
import { X, Check, Users, DollarSign } from 'lucide-react';

// Common currencies for the dropdown
//can change this to all the contries later if needed
const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
];

const CreateGroupPop = ({ isOpen, onClose, onSubmit }) => {
  const [groupTitle, setGroupTitle] = useState('');
  const [currency, setCurrency] = useState('₹'); // Default to INR
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!groupTitle.trim()) return;
    setIsSubmitting(true);
    // console.log('till here');
    const newGroupData = {
        groupTitle,
        currency
    };
    
    if(onSubmit){
      // console.log('till here2');
        await onSubmit(newGroupData);
      // console.log('till here3');
    }

    setCurrency('');
    setGroupTitle('');
    onClose();
  };

  return (
    // 1. BACKDROP OVERLAY
    // fixed inset-0 covers the whole screen. 
    // bg-black/50 gives the dim effect. 
    // backdrop-blur-sm creates the blur effect on the content behind it.
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity">
      
      {/* 2. MODAL CARD */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden transform transition-all scale-100">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800">Create New Group</h2>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Input: Group Title */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1">
              <Users className="w-3 h-3" /> Group Name
            </label>
            <input 
              type="text" 
              value={groupTitle}
              onChange={(e) => setGroupTitle(e.target.value)}
              placeholder="e.g. Goa Trip 2026, Apartment Rent"
              className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all font-medium text-gray-800"
              autoFocus
            />
          </div>

          {/* Input: Currency Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1">
              <DollarSign className="w-3 h-3" /> Currency
            </label>
            <div className="grid grid-cols-2 gap-3">
              {CURRENCIES.map((curr) => (
                <div 
                  key={curr.code}
                  onClick={() => setCurrency(curr.symbol)}
                  className={`cursor-pointer rounded-lg border p-3 flex items-center gap-3 transition-all ${
                    currency === curr.symbol 
                      ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' 
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                     currency === curr.code ? 'bg-blue-200 text-blue-700' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {curr.symbol}
                  </div>
                  <div>
                    <p className={`text-sm font-bold ${currency === curr.code ? 'text-blue-900' : 'text-gray-700'}`}>
                      {curr.code}
                    </p>
                    <p className="text-[10px] text-gray-500">{curr.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-2">
            <button 
              type="submit" 
              disabled={!groupTitle.trim() || isSubmitting}
              className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
                !groupTitle.trim() || isSubmitting
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                  : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-500/30'
              }`}
            >
              {isSubmitting ? (
                <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></span>
              ) : (
                <>
                  <Check className="w-5 h-5" /> Create Group
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateGroupPop;