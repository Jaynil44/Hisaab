import React, { useState, useEffect, useMemo } from 'react';
import { Camera, Upload, X, Check, Search, Plus, Trash2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppContext } from '../context/AuthContext';
import axios from 'axios';

const AddExpensePage = ({  onSubmit }) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState('MANUAL'); 
  const [isProcessing, setIsProcessing] = useState(false);

  // --- GLOBAL FORM STATE ---
  const [description, setDescription] = useState('');
  const [payerId, setPayerId] = useState(''); 
  const [payerSearch, setPayerSearch] = useState('');
  const [showPayerOptions, setShowPayerOptions] = useState(false);
  const [groupMembers, setGroupMembers] = useState([]); 

  // --- ITEMS STATE ---
  // --- ITEMS STATE ---
  const [items, setItems] = useState([
    { id: 123, name: 'Expense', price: 0, quantity: 1, splitDetails: {} } 
  ]);
  const [imageUrl, setImageUrl] = useState(''); // Store uploaded image URL

  // --- HELPER: Payer Search Filter ---
  const filteredMembers = useMemo(() => {
    return groupMembers.filter(m => 
      m.name.toLowerCase().includes(payerSearch.toLowerCase())
    );
  }, [payerSearch, groupMembers]);

  const handlePayerSelect = (member) => {
    setPayerId(member.id);
    setPayerSearch(member.name);
    setShowPayerOptions(false);
  };

  // --- LOGIC: OCR Integration ---
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsProcessing(true);
    
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('groupId', groupId);
      formData.append('paidBy', payerId || (groupMembers[0]?.id)); // Default to first member if none selected

      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/bill/upload-bill`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        const { items: extractedItems, imageUrl: uploadedUrl, totalAmount, paidBy } = data.response;
        
        setImageUrl(uploadedUrl);
        setDescription('Bill Scan ' + new Date().toLocaleDateString());
        
        // Update Payer if returned (though we sent it, might be good to confirm)
        if (paidBy) {
            const payer = groupMembers.find(m => m.id === paidBy);
            if (payer) {
                setPayerId(payer.id);
                setPayerSearch(payer.name);
            }
        }

        // Map extracted items
        const mappedItems = extractedItems.map((item, index) => ({
          id: `ocr_${index}_${Date.now()}`,
          name: item.itemName,
          price: item.itemPrice,
          quantity: item.quantity || 1, 
          splitType: 'EQUAL', 
          shares: groupMembers.reduce((acc, m) => ({...acc, [m.id]: true}), {}) // Default: All split equal
        }));
        
        setItems(mappedItems);
      }
    } catch (error) {
       console.error("Error uploading bill:", error);
       alert("Failed to process bill. Please try again.");
    } finally {
       setIsProcessing(false);
    }
  };

  const {groupId} = useParams();
  const {getToken, backendUrl} = useAppContext();
  
  const getGroupMembers = async () => {
    try {
      const token = await getToken();

      const {data} = await axios.get(
        `${backendUrl}/api/group/${groupId}`,
        {headers: {Authorization: `Bearer ${token}`}}
      )

      if(data.success && data.group.members.length > 0){

        const usersResp = await axios.post(
            `${backendUrl}/api/user/batch`,
            { userIds: data.group.members },
          );
        
        if(usersResp.data.success){
            setGroupMembers(usersResp.data.users);
        }
      }
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    getGroupMembers();
  }, []);
  // --- LOGIC: Item Management ---
  const updateItem = (id, field, value) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const deleteItem = (id) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const addItem = () => {
    setItems(prev => [...prev, {
      id: Date.now(),
      name: '',
      price: 0,
      quantity: 1, 
      splitType: 'EQUAL',
      shares: groupMembers.reduce((acc, m) => ({...acc, [m.id]: true}), {})
    }]);
  };

  // Helper for Total Calculation
  const getRowTotal = (item) => (Number(item.price) || 0) * (Number(item.quantity) || 1);

  // --- LOGIC: Split Calculation Helper ---
  const calculateItemSplits = (item) => {
    // console.log("Item:", item);
    const totalItemPrice = getRowTotal(item);
    const splits = [];

    if (item.splitType === 'EQUAL') {
      // Find selected users
      const selectedUserIds = Object.keys(item.shares).filter(uid => item.shares[uid]);
      const count = selectedUserIds.length;
      if (count === 0) return []; // No one selected

      const splitAmount = Math.round((totalItemPrice / count) * 100) / 100; // Round to 2 decimals
      // Note: Rounding might cause slight mismatch with total, backend validates sum. 
      // Ideally distribute remainder, but for now simple division.
      
      selectedUserIds.forEach(userId => {
        splits.push({ userId, amount: splitAmount });
      });
    } else {
      // UNEQUAL
      Object.keys(item.shares).forEach(userId => {
        const amount = parseFloat(item.shares[userId]) || 0;
        if (amount > 0) {
            splits.push({ userId, amount });
        }
      });
    }
    return splits;
  };

  // --- LOGIC: Final Submission ---
  const handleVerifyAndSubmit = async () => {
    if(!payerId) { alert("Please select a payer"); return; }
    if(!description) { alert("Please enter a description"); return; }

    try {
        const token = await getToken();
        // Calculate splits for all items first
        const processedItems = items.map(item => ({
            ...item,
            calculatedSplits: calculateItemSplits(item)
        }));

        // --- SCENARIO A: MANUAL MODE (Single Expense) ---
        if (mode === 'MANUAL') {
            const item = processedItems[0]; // Take first item
            const totalAmount = getRowTotal(item);
            
            // Validate Splits Sum matches Total (Frontend Check)
            const splitSum = item.calculatedSplits.reduce((acc, curr) => acc + curr.amount, 0);
            if (Math.abs(splitSum - totalAmount) > 1) { // 1 tolerance for rounding
                alert(`Splits mismatch for ${item.name || 'Expense'}. Total: ${totalAmount.toFixed(2)}, Splits: ${splitSum.toFixed(2)}`);
                return;
            }

            const payload = {
                paidBy : payerId,
                groupId,
                description,
                totalAmount,
                splits: item.calculatedSplits
            };
           console.log("Manual Payload:", payload);

            const { data } = await axios.post(
                `${backendUrl}/api/expense/create-expense`, // Note: Check route path match
                payload,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (data.success) {
                alert("Expense Added Successfully!");
                navigate(-1);
            }

        } else {
            // --- SCENARIO B: UPLOAD MODE (Bill + Multi Items) ---
            // Need to map to structure expected by /api/bill/save-bill
            // Expected: { imageUrl, groupId, items: [{itemName, amount, splits:[]}], paidBy, totalAmount, description }
            
            const billItems = processedItems.map(item => ({
                itemName: item.name,
                amount: getRowTotal(item),
                splits: item.calculatedSplits // Array of {userId, amount}
            }));

            const grandTotal = billItems.reduce((acc, item) => acc + item.amount, 0);

            const payload = {
                imageUrl, // Must be set from upload step
                groupId,
                description,
                paidBy: payerId,
                totalAmount: grandTotal,
                items: billItems
            };

            console.log("Bill Payload:", payload);
            
            const { data } = await axios.post(
                `${backendUrl}/api/bill/save-bill`,
                payload,
                 { headers: { Authorization: `Bearer ${token}` } }
            );

             if (data.success) {
                alert("Bill Saved Successfully!");
                navigate(-1);
            }
        }

    } catch (error) {
        console.error("Submission Error:", error);
        alert(error.response?.data?.message || "Error submitting expense");
    }
  };

  const renderSplitControls = (item) => (
    <div className="mt-2 p-3 bg-gray-50 rounded-md border border-gray-200 text-sm">
      <div className="flex gap-2 mb-2">
        <button 
          onClick={() => updateItem(item.id, 'splitType', 'EQUAL')}
          className={`px-3 py-1 rounded-full text-xs ${item.splitType === 'EQUAL' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
        >
          Equally
        </button>
        <button 
          onClick={() => updateItem(item.id, 'splitType', 'UNEQUAL')}
          className={`px-3 py-1 rounded-full text-xs ${item.splitType === 'UNEQUAL' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
        >
          Unequally
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
        {groupMembers.map(member => (
          <div key={member.id} className="flex items-center justify-between p-2 bg-white border rounded">
            <span className="flex items-center gap-2 truncate">
              <img src={member.avatar} alt="" className="w-5 h-5 rounded-full" />
              <span className="truncate text-xs">{member.name}</span>
            </span>
            
            {item.splitType === 'EQUAL' ? (
              <input 
                type="checkbox"
                checked={!!item.shares?.[member.id]}
                onChange={(e) => {
                  const newShares = { ...item.shares, [member.id]: e.target.checked };
                  updateItem(item.id, 'shares', newShares);
                }}
                className="w-4 h-4 text-blue-600"
              />
            ) : (
              <div className="flex items-center gap-1">
                <span className="text-gray-500 text-xs">$</span>
                <input 
                  type="number"
                  placeholder="0"
                  className="w-16 p-1 border rounded text-right text-xs"
                  value={item.shares?.[member.id] || ''}
                  onChange={(e) => {
                    const newShares = { ...item.shares, [member.id]: parseFloat(e.target.value) };
                    updateItem(item.id, 'shares', newShares);
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      {item.splitType === 'UNEQUAL' && (
         <div className="mt-2 text-xs text-right text-gray-400">
           Target: ${getRowTotal(item).toFixed(2)}
         </div>
      )}
    </div>
  );
  const onBack = () => {
    navigate(-1);
  }
  return (
    // CHANGED: Removed max-w-md, added w-full h-full and flex column to fill parent
    <div className="w-full h-full bg-white flex flex-col font-sans">
      
      {/* HEADER */}
      <div className="px-6 py-4 border-b flex items-center justify-between bg-white sticky top-0 z-20">
        <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-6 h-6" /></button>
            <h1 className="text-xl font-bold text-gray-800">Add Expense</h1>
        </div>
        <button 
            onClick={handleVerifyAndSubmit} 
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-sm"
        >
            Verify & Save
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
        <div className="max-w-5xl mx-auto space-y-6">
            
            {/* MODE TOGGLE */}
            <div className="flex p-1 bg-white border border-gray-200 rounded-lg w-full max-w-sm mx-auto shadow-sm">
            <button 
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${mode === 'MANUAL' ? 'bg-gray-100 text-blue-700 shadow-inner' : 'text-gray-500 hover:text-gray-700'}`}
                onClick={() => { setMode('MANUAL'); setItems([{ id: Date.now(), name: 'Expense', price: 0, quantity: 1, splitType: 'EQUAL' }]); }}
            >
                Manual Entry
            </button>
            <button 
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${mode === 'UPLOAD' ? 'bg-gray-100 text-blue-700 shadow-inner' : 'text-gray-500 hover:text-gray-700'}`}
                onClick={() => setMode('UPLOAD')}
            >
                Upload Bill
            </button>
            </div>

            {/* MAIN FORM GRID - Splits into 2 cols on large screens */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* LEFT COL: Description & Payer */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Description</label>
                        <input 
                            type="text" 
                            placeholder="What is this for?"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full p-3 bg-gray-50 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                        />
                    </div>

                    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Paid By</label>
                        <div className="flex items-center bg-gray-50 rounded-lg p-3 border border-gray-200 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                            <Search className="w-5 h-5 text-gray-400 mr-2" />
                            <input 
                            type="text" 
                            placeholder="Search member..."
                            value={payerSearch}
                            onFocus={() => setShowPayerOptions(true)}
                            onChange={(e) => { setPayerSearch(e.target.value); setShowPayerOptions(true); }}
                            className="w-full bg-transparent border-none outline-none"
                            />
                        </div>
                        
                        {showPayerOptions && payerSearch && (
                            <div className="absolute top-full left-0 right-0 bg-white shadow-xl rounded-lg mt-1 border border-gray-100 max-h-48 overflow-y-auto z-20">
                            {filteredMembers.map(member => (
                                <div 
                                key={member.id} 
                                onClick={() => handlePayerSelect(member)}
                                className="p-3 hover:bg-gray-50 flex items-center gap-3 cursor-pointer border-b last:border-0"
                                >
                                <img src={member.avatar} alt="" className="w-8 h-8 rounded-full" />
                                <span className="text-sm font-medium">{member.name}</span>
                                </div>
                            ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT COL: Items & Upload */}
                <div className="lg:col-span-2 space-y-4">
                    
                    {/* Upload Box */}
                    {mode === 'UPLOAD' && items.length <= 1 && !isProcessing && (
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center bg-white hover:bg-gray-50 transition-colors cursor-pointer group">
                            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" id="bill-upload" />
                            <label htmlFor="bill-upload" className="cursor-pointer flex flex-col items-center">
                            <div className="p-4 bg-blue-50 rounded-full mb-3 group-hover:scale-110 transition-transform">
                                <Camera className="w-8 h-8 text-blue-600" />
                            </div>
                            <span className="text-lg font-semibold text-gray-700">Upload Receipt Image</span>
                            <p className="text-sm text-gray-400 mt-1">Supports JPG, PNG (Max 5MB)</p>
                            </label>
                        </div>
                    )}

                    {isProcessing && (
                        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
                            <div className="animate-spin w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                            <p className="text-gray-600 font-medium">Analyzing receipt...</p>
                        </div>
                    )}

                    {/* Item List */}
                    {(mode === 'MANUAL' || (mode === 'UPLOAD' && items.length > 0 && !isProcessing)) && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                            <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wide">
                                {mode === 'UPLOAD' ? 'Extracted Items' : 'Expense Details'}
                            </h3>
                            {mode === 'UPLOAD' && (
                                <button onClick={addItem} className="text-sm text-blue-600 font-semibold flex items-center gap-1 hover:text-blue-800">
                                <Plus className="w-4 h-4" /> Add Line Item
                                </button>
                            )}
                        </div>

                        <div className="p-4 space-y-4">
                        {items.map((item) => (
                            <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-all bg-white shadow-sm">
                                <div className="flex gap-4 mb-4 items-start">
                                    <div className="flex-1">
                                        <label className="block text-[10px] text-gray-400 uppercase font-bold mb-1">Item Name</label>
                                        <input 
                                        type="text" 
                                        value={item.name}
                                        placeholder="Enter item name"
                                        onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                                        className="w-full font-medium text-gray-800 border-b border-gray-300 focus:border-blue-500 outline-none pb-1"
                                        />
                                    </div>

                                    <div className="w-20 text-center">
                                        <label className="block text-[10px] text-gray-400 uppercase font-bold mb-1">Qty</label>
                                        <input 
                                            type="number" 
                                            value={item.quantity}
                                            onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
                                            className="w-full text-center font-medium bg-gray-50 rounded border-none focus:ring-2 focus:ring-blue-500 outline-none p-1"
                                        />
                                    </div>

                                    <div className="w-28 text-right">
                                        <label className="block text-[10px] text-gray-400 uppercase font-bold mb-1">Price / Unit</label>
                                        <div className="flex items-center justify-end gap-1">
                                            <span className="text-gray-400">$</span>
                                            <input 
                                            type="number" 
                                            value={item.price}
                                            onChange={(e) => updateItem(item.id, 'price', e.target.value)}
                                            className="w-20 text-right font-bold text-gray-800 border-b border-gray-300 focus:border-blue-500 outline-none pb-1"
                                            />
                                        </div>
                                    </div>

                                    {mode === 'UPLOAD' && (
                                        <button onClick={() => deleteItem(item.id)} className="mt-5 text-gray-400 hover:text-red-500 transition-colors">
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    )}
                                </div>
                                
                                {/* Split Logic Footer */}
                                <div className="pt-3 border-t border-gray-100">
                                    <details className="group">
                                        <summary className="text-sm text-blue-600 cursor-pointer select-none flex items-center justify-between font-medium">
                                        <div className="flex items-center gap-2">
                                            <span>Split: {item.splitType === 'EQUAL' ? 'Equally' : 'Unequally'}</span>
                                            <span className="text-gray-400 text-xs font-normal">(Click to configure)</span>
                                        </div>
                                        <span className="text-gray-900 font-bold bg-gray-100 px-2 py-1 rounded">
                                            ${getRowTotal(item).toFixed(2)}
                                        </span>
                                        </summary>
                                        {renderSplitControls(item)}
                                    </details>
                                </div>
                            </div>
                        ))}
                        </div>
                    </div>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* FOOTER TOTAL */}
      <div className="p-6 border-t bg-white sticky bottom-0 z-30 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
            <div className="text-sm text-gray-500">
                Total includes {items.reduce((acc, item) => acc + Number(item.quantity || 1), 0)} items
            </div>
            <div className="text-right">
                <span className="block text-xs text-gray-500 uppercase font-bold">Grand Total</span>
                <span className="text-2xl font-black text-gray-900">
                    ${items.reduce((sum, item) => sum + getRowTotal(item), 0).toFixed(2)}
                </span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AddExpensePage;