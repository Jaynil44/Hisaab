import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; 
import { 
  Users, Receipt, MoreVertical, DollarSign, UserPlus, 
  ArrowUpRight, ArrowDownLeft, Wallet, Bell, MessageSquare, Trash2, Link, Check
} from 'lucide-react';
import { useUser } from "@clerk/clerk-react";

import { useAppContext } from '../context/AuthContext';
import axios from 'axios';

const GroupPage = ({fetchUserGroups}) => {
  const { groupId } = useParams();
  const navigate = useNavigate(); 
  const { user } = useUser(); 
  const [settlementTab, setSettlementTab] = useState('owings');
  const [group, setGroup] = useState({});
  // Activity States
  const [activityTab, setActivityTab] = useState('expenses');
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [recentSettlements, setRecentSettlements] = useState([]);
  const [memberMap, setMemberMap] = useState({});

  const {getToken, backendUrl} = useAppContext();
  
  const fetchCurrentGroup = async () => {
    const token = await getToken();
    try {
      const {data} = await axios.get(
        `${backendUrl}/api/group/${groupId}`, 
        {headers : {Authorization : `Bearer ${token}`}}
      )

      if(data.success){
        setGroup(data.group);
      }
    } catch (error) {
      //display error here with toast
      console.log('error while fetching current group : => ', error);
    }
  }

  const getRecentActivities = async () => {
    const token = await getToken();
    try {
      const [expensesRes, settlementsRes] = await Promise.all([
        axios.get(`${backendUrl}/api/expense/group-expenses/${groupId}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${backendUrl}/api/settle/all-settlements/${groupId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (expensesRes.data.success) {
        // Sort expenses by createdAt desc
        const sortedExpenses = expensesRes.data.groupAllExpenses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        console.log('expenses : => ', expensesRes.data.groupAllExpenses);
        setRecentExpenses(sortedExpenses);
      }

      if (settlementsRes.data.success) {
        // Sort settlements by createdAt desc
        const sortedSettlements = settlementsRes.data.userAllSettlements.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        console.log('settlements : => ', settlementsRes.data.userAllSettlements);
        setRecentSettlements(sortedSettlements);
      }

    } catch (error) {
      console.log('error while fetching activities:', error);
    }
  }

  const fetchMemberDetails = async () => {
    if (!group?.members || group.members.length === 0) return;

    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/user/batch`,
        { userIds: group.members },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        const map = {};
        data.users.forEach(u => {
          map[u.id] = u;
        });
        setMemberMap(map);
      }
    } catch (error) {
      console.error("Error fetching member details:", error);
    }
  };

  const handleSettle = async (receiverId, amount) => {
    if(!window.confirm(`Are you sure you want to settle ${CURRENCY}${amount}?`)) return;

    try {
        const token = await getToken();
        // Endpoint: /api/settle/create-settlement
        // Body: { groupId, receiverId, amount }
        const { data } = await axios.post(
            `${backendUrl}/api/settle/create-settlement`,
            { groupId, receiverId, amount }, 
            { headers: { Authorization: `Bearer ${token}` } }
        );

        if (data.success) {
            alert('Settlement successful!');
            fetchCurrentGroup();      // Refresh debts
            getRecentActivities();    // Refresh feed
        }
    } catch (error) {
        console.error("Settlement Error:", error);
        alert(error.response?.data?.message || "Settlement failed");
    }
  };

  const handleLeaveGroup = async () => {
    if (!window.confirm("Are you sure you want to leave this group?")) {
      return;
    }

    try {
      const token = await getToken();
      // Using /leave endpoint as requested
      const { data } = await axios.post(`${backendUrl}/api/group/leave`, 
        { groupId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        navigate('/dashboard'); 
      }
    } catch (error) {
       console.error("Error leaving group:", error);
       alert(error.response?.data?.message || "Failed to leave group");
    }
  };




  const handleInviteMember = () => {
    if (!group.inviteCode) return alert("No invite code found!");
    
    const inviteLink = `${window.location.origin}/join/${group.inviteCode}`;
    navigator.clipboard.writeText(inviteLink);
    alert("Invite link copied to clipboard!, send it to your friends to join the group");//this should be toast notification
  }

  useEffect(() => {
    fetchCurrentGroup();
    getRecentActivities();
  }, [groupId]);
  
  useEffect(() => {
    if (group?.members?.length > 0) {
      fetchMemberDetails();
    }
  }, [group]);
  

  if (!group) return <div className="p-10 text-center text-gray-500">Group not found</div>;

  const CURRENCY = group.currency;

  const myOwings = group && group.simplifiedDebts ? group.simplifiedDebts.filter(d => d.from === user.id) : [];
  const myLentings = group && group.simplifiedDebts ?  group.simplifiedDebts.filter(d => d.to === user.id) : [];

  const totalOwe = myOwings.reduce((acc, curr) => acc + curr.amount, 0);
  const totalOwed = myLentings.reduce((acc, curr) => acc + curr.amount, 0);
  const netAmount = totalOwed - totalOwe;
  const netStatus = netAmount >= 0 ? 'owed' : 'owe';

  return (
    <div className="h-full flex flex-col bg-gray-50/50">
      
      {/* --- HEADER --- */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 shrink-0 shadow-sm z-10 flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">{group.groupTitle}</h1>
          <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
             <span className="flex items-center gap-1">
               <Users size={14} /> {group?.members?.length} members
             </span>
             <span>•</span>
             <span className="flex items-center gap-1">
               <Receipt size={14} /> Total Spent: {CURRENCY}45,000
             </span>
          </div>
        </div>
        
        <div className="flex gap-2">
          {/* Header Actions */}
          <button 
             onClick={handleLeaveGroup}
             className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
             title="Leave Group"
           >
             <Trash2 size={20} />
           </button>

          <button 
             onClick={handleInviteMember}
             className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
             title="Copy Invite Link"
          >
            <UserPlus size={20} />
          </button>
          
          <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
            <MoreVertical size={20} />
          </button>
        </div>
      </header>

      {/* --- CONTENT --- */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        
        {/* A. DASHBOARD GRID (3 COLUMNS) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* 1. My Position Card */}
          <div className={`
            p-5 rounded-2xl border flex flex-col justify-between h-40 relative overflow-hidden shadow-sm
            ${netStatus === 'owed' 
              ? 'bg-green-600 border-green-700 text-white' 
              : 'bg-orange-600 border-orange-700 text-white'}
          `}>
             <div className="z-10">
               <p className="text-white/80 font-medium text-sm uppercase tracking-wide">My Net Position</p>
               <div className="flex items-baseline gap-1 mt-1">
                 <span className="text-3xl font-bold">{CURRENCY}{Math.abs(netAmount).toFixed(2)}</span>
                 <span className="text-sm font-medium opacity-90">
                   {netStatus === 'owed' ? 'to receive' : 'to pay'}
                 </span>
               </div>
             </div>
             <div className="absolute -right-4 -bottom-4 opacity-20 transform rotate-12">
               {netStatus === 'owed' ? <ArrowDownLeft size={100} /> : <ArrowUpRight size={100} />}
             </div>
          </div>

          {/* 2. OPEN GROUP CHAT BUTTON (New) */}
          <button 
             onClick={() => navigate('group_chat')}
             className="h-40 flex flex-col items-center justify-center gap-3 bg-white border border-gray-200 hover:border-blue-300 hover:shadow-md hover:bg-blue-50/10 rounded-2xl p-4 transition-all group text-center"
          >
             <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
               <MessageSquare size={24} />
             </div>
             <div>
               <span className="block text-lg font-bold text-gray-800 group-hover:text-blue-700 transition-colors">Group Chat</span>
               <span className="text-xs text-gray-500">Discuss expenses</span>
             </div>
          </button>

          {/* 3. ADD EXPENSE BUTTON */}
          <button 
             onClick={() => navigate('add_expense')}
             className="h-40 flex flex-col items-center justify-center gap-3 bg-white border border-gray-200 hover:border-indigo-300 hover:shadow-md hover:bg-indigo-50/10 rounded-2xl p-4 transition-all group text-center"
          >
             <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
               <Receipt size={24} />
             </div>
             <div>
               <span className="block text-lg font-bold text-gray-800 group-hover:text-indigo-700 transition-colors">Add Expense</span>
               <span className="text-xs text-gray-500">Split a new bill</span>
             </div>
          </button>

        </div>

        {/* B. LISTS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* B1. SETTLEMENTS */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[350px]">
             
             {/* Header */}
             <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/30">
                <h3 className="font-bold text-gray-800">
                    {netAmount === 0 ? "Settlements" : (netStatus === 'owed' ? "People Owe You" : "People You Owe")}
                </h3>
                {netAmount !== 0 && (
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${netStatus === 'owed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                        {netStatus === 'owed' ? 'Incoming' : 'Outgoing'}
                    </span>
                )}
             </div>

             <div className="flex-1 overflow-y-auto divide-y divide-gray-50 custom-scrollbar">
               
               {/* SCENARIO 1: YOU ARE OWED MONEY */}
               {netStatus === 'owed' && netAmount !== 0 && (
                 <>
                   {myLentings.map((debt, index) => (
                     <div key={index} className="p-4 flex items-center justify-between hover:bg-green-50/30 transition-colors">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-sm">
                             {memberMap[debt.from]?.avatar ? <img src={memberMap[debt.from].avatar} alt="" className="w-full h-full rounded-full object-cover" /> : (memberMap[debt.from]?.name?.charAt(0).toUpperCase() || debt.from.charAt(0).toUpperCase())}
                           </div>
                           <div>
                             <p className="text-sm font-medium text-gray-900">{memberMap[debt.from]?.name || debt.from} owes you</p>
                             <p className="text-xs text-green-600 font-medium">Pending: {CURRENCY}{Number(debt.amount).toFixed(2)}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-1 text-xs font-medium text-gray-400 bg-gray-100 px-3 py-1.5 rounded-lg"><Bell size={12} /> Pending</div>
                     </div>
                   ))}
                   {myLentings.length === 0 && <div className="p-8 text-center text-gray-400 text-sm">No one owes you money.</div>}
                 </>
               )}

               {/* SCENARIO 2: YOU OWE MONEY */}
               {netStatus === 'owe' && netAmount !== 0 && (
                 <>
                   {myOwings.map((debt, index) => (
                     <div key={index} className="p-4 flex items-center justify-between hover:bg-orange-50/30 transition-colors">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 font-bold text-sm">
                             {memberMap[debt.to]?.avatar ? <img src={memberMap[debt.to].avatar} alt="" className="w-full h-full rounded-full object-cover" /> : (memberMap[debt.to]?.name?.charAt(0).toUpperCase() || debt.to.charAt(0).toUpperCase())}
                           </div>
                           <div>
                             <p className="text-sm font-medium text-gray-900">Pay {memberMap[debt.to]?.name || debt.to}</p>
                             <p className="text-xs text-orange-500 font-medium">Due: {CURRENCY}{Number(debt.amount).toFixed(2)}</p>
                           </div>
                        </div>
                        <button 
                            onClick={() => handleSettle(debt.to, debt.amount)}
                            className="px-4 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors shadow-sm flex items-center gap-1"
                        >
                            <Wallet size={12} /> Settle
                        </button>
                     </div>
                   ))}
                   {myOwings.length === 0 && <div className="p-8 text-center text-gray-400 text-sm">You don't owe anyone!</div>}
                 </>
               )}

               {/* SCENARIO 3: SETTLED UP */}
               {netAmount === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-3 p-8">
                        <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-2">
                             <Check size={32} />
                        </div>
                        <p className="text-sm font-medium text-gray-600">You are all settled up!</p>
                        <p className="text-xs text-gray-400 max-w-[200px] text-center">No outstanding debts or credits in this group.</p>
                    </div>
               )}

             </div>
          </div>

          {/* B2. RECENT ACTIVITY */}
          {/* B2. RECENT ACTIVITY */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col h-[350px]">
             
             {/* Header with Tabs */}
             <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-gray-800">Recent Activity</h3>
                <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
                    <button 
                        onClick={() => setActivityTab('expenses')}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${activityTab === 'expenses' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Expenses
                    </button>
                    <button 
                         onClick={() => setActivityTab('settlements')}
                         className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${activityTab === 'settlements' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Settlements
                    </button>
                </div>
             </div>

             {/* Content Slider */}
             <div className="flex-1 overflow-hidden relative">
                <div className="h-full flex gap-4 overflow-x-auto p-4 custom-scrollbar snap-x items-center">
                    
                    {/* EXPENSES TAB */}
                    {activityTab === 'expenses' && (
                        recentExpenses.length > 0 ? (
                            recentExpenses.map(item => (
                                <div key={item._id} className="snap-start flex-shrink-0 w-64 bg-white rounded-xl border border-gray-200 shadow-sm p-4 hover:shadow-md transition-shadow relative overflow-hidden group h-48 flex flex-col justify-between">
                                    <div className="absolute top-0 right-0 p-2 rounded-bl-xl bg-red-50 text-red-500">
                                        <Receipt size={16} />
                                    </div>

                                    <div>
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="w-8 h-8 rounded-full bg-gray-100 overflow-hidden">
                                                 {memberMap[item.paidBy]?.avatar ? (
                                                     <img src={memberMap[item.paidBy].avatar} alt="" className="w-full h-full object-cover" />
                                                 ) : (
                                                     <div className="w-full h-full flex items-center justify-center font-bold text-xs text-gray-500">
                                                         {(memberMap[item.paidBy]?.name || 'U').charAt(0)}
                                                     </div>
                                                 )}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                <span className="font-semibold text-gray-900 block">{memberMap[item.paidBy]?.name || 'Unknown'}</span>
                                                <span>paid</span>
                                            </div>
                                        </div>
                                        
                                        <h4 className="font-bold text-gray-800 line-clamp-2 leading-tight" title={item.description}>
                                            {item.description}
                                        </h4>
                                    </div>

                                    <div className="mt-2">
                                        <div className="text-xl font-black text-gray-900">
                                            {CURRENCY}{Number(item.totalAmount).toFixed(2)}
                                        </div>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {new Date(item.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm border-2 border-dashed border-gray-100 rounded-xl m-4">No recent expenses</div>
                        )
                    )}

                    {/* SETTLEMENTS TAB */}
                    {activityTab === 'settlements' && (
                         recentSettlements.length > 0 ? (
                            recentSettlements.map(item => (
                                <div key={item._id} className="snap-start flex-shrink-0 w-64 bg-white rounded-xl border border-gray-200 shadow-sm p-4 hover:shadow-md transition-shadow relative overflow-hidden group h-48 flex flex-col justify-between">
                                    <div className="absolute top-0 right-0 p-2 rounded-bl-xl bg-green-50 text-green-600">
                                        <DollarSign size={16} />
                                    </div>

                                    <div>
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="w-8 h-8 rounded-full bg-gray-100 overflow-hidden">
                                                 {memberMap[item.paidBy]?.avatar ? (
                                                     <img src={memberMap[item.paidBy].avatar} alt="" className="w-full h-full object-cover" />
                                                 ) : (
                                                     <div className="w-full h-full flex items-center justify-center font-bold text-xs text-gray-500">
                                                         {(memberMap[item.paidBy]?.name || 'U').charAt(0)}
                                                     </div>
                                                 )}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                <span className="font-semibold text-gray-900 block">{memberMap[item.paidBy]?.name || 'Unknown'}</span>
                                                <span>paid to <span className="font-bold">{memberMap[item.paidTo]?.name || 'Unknown'}</span></span>
                                            </div>
                                        </div>
                                        
                                        <h4 className="font-bold text-gray-800">
                                            Settlement
                                        </h4>
                                    </div>

                                    <div className="mt-2">
                                        <div className="text-xl font-black text-green-600">
                                            {CURRENCY}{Number(item.amount).toFixed(2)}
                                        </div>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {new Date(item.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm border-2 border-dashed border-gray-100 rounded-xl m-4">No recent settlements</div>
                        )
                    )}

                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupPage;