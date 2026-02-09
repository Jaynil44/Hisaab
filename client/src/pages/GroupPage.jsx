import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; 
import { 
  Users, Receipt, MoreVertical, DollarSign, UserPlus, 
  ArrowUpRight, ArrowDownLeft, Wallet, Bell, MessageSquare, Trash2, Link
} from 'lucide-react';
import { useUser } from "@clerk/clerk-react";

import { DUMMY_GROUPS, DUMMY_ACTIVITIES, CURRENT_USER } from '../assets/dummy';
import { useAppContext } from '../context/AuthContext';
import axios from 'axios';

const GroupPage = ({fetchUserGroups}) => {
  const { groupId } = useParams();
  const navigate = useNavigate(); 
  const { user } = useUser(); 
  const [settlementTab, setSettlementTab] = useState('owings');
  const [group, setGroup] = useState({});
  const [groupActivities, setGroupActivities] = useState([]);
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
      const {data} = await axios.get(
        `${backendUrl}/api/group/${groupId}/recent-activity`, 
        {headers : {Authorization : `Bearer ${token}`}}
      )

      if(data.success){
        setGroupActivities(data.activityStream);
      }
    } catch (error) {
      //display error here with toast
      console.log('error while fetching recent activities : => ', error);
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
                 <span className="text-3xl font-bold">{CURRENCY}{Math.abs(netAmount)}</span>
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
             <div className="flex border-b border-gray-100">
               <button onClick={() => setSettlementTab('owings')} className={`flex-1 py-4 text-sm font-semibold transition-colors relative ${settlementTab === 'owings' ? 'text-orange-600 bg-orange-50/50' : 'text-gray-500 hover:bg-gray-50'}`}>
                 My Owings
                 {settlementTab === 'owings' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-orange-500"></span>}
               </button>
               <button onClick={() => setSettlementTab('lentings')} className={`flex-1 py-4 text-sm font-semibold transition-colors relative ${settlementTab === 'lentings' ? 'text-green-600 bg-green-50/50' : 'text-gray-500 hover:bg-gray-50'}`}>
                 My Lentings
                 {settlementTab === 'lentings' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-green-500"></span>}
               </button>
             </div>
             <div className="flex-1 overflow-y-auto divide-y divide-gray-50 custom-scrollbar">
               {settlementTab === 'owings' && (
                 <>
                   {myOwings.map((debt, index) => (
                     <div key={index} className="p-4 flex items-center justify-between hover:bg-orange-50/30 transition-colors">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 font-bold text-sm">
                             {memberMap[debt.to]?.avatar ? <img src={memberMap[debt.to].avatar} alt="" className="w-full h-full rounded-full object-cover" /> : (memberMap[debt.to]?.name?.charAt(0).toUpperCase() || debt.to.charAt(0).toUpperCase())}
                           </div>
                           <div>
                             <p className="text-sm font-medium text-gray-900">Pay {memberMap[debt.to]?.name || debt.to}</p>
                             <p className="text-xs text-orange-500 font-medium">Due: {CURRENCY}{debt.amount}</p>
                           </div>
                        </div>
                        <button className="px-4 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors shadow-sm flex items-center gap-1"><Wallet size={12} /> Settle</button>
                     </div>
                   ))}
                   {myOwings.length === 0 && <div className="p-8 text-center text-gray-400 text-sm">You don't owe anyone!</div>}
                 </>
               )}
               {settlementTab === 'lentings' && (
                 <>
                   {myLentings.map((debt, index) => (
                     <div key={index} className="p-4 flex items-center justify-between hover:bg-green-50/30 transition-colors">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-sm">
                             {memberMap[debt.from]?.avatar ? <img src={memberMap[debt.from].avatar} alt="" className="w-full h-full rounded-full object-cover" /> : (memberMap[debt.from]?.name?.charAt(0).toUpperCase() || debt.from.charAt(0).toUpperCase())}
                           </div>
                           <div>
                             <p className="text-sm font-medium text-gray-900">{memberMap[debt.from]?.name || debt.from} owes you</p>
                             <p className="text-xs text-green-600 font-medium">Pending: {CURRENCY}{debt.amount}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-1 text-xs font-medium text-gray-400 bg-gray-100 px-3 py-1.5 rounded-lg"><Bell size={12} /> Pending</div>
                     </div>
                   ))}
                   {myLentings.length === 0 && <div className="p-8 text-center text-gray-400 text-sm">No one owes you money.</div>}
                 </>
               )}
             </div>
          </div>

          {/* B2. RECENT ACTIVITY */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col h-[350px]">
             <div className="px-5 py-4 border-b border-gray-100"><h3 className="font-bold text-gray-800">Recent Activity</h3></div>
             <div className="flex-1 overflow-y-auto divide-y divide-gray-100 custom-scrollbar">
               {groupActivities.map(item => (
                 <div key={item._id} className="p-4 flex items-center gap-4 hover:bg-gray-50/80 transition-colors">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.type === 'settlement' ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-600'}`}>
                       {item.type === 'settlement' ? <DollarSign size={20} /> : <Receipt size={20} />}
                    </div>
                    <div className="flex-1 min-w-0">
                       <p className="text-sm font-medium text-gray-900 truncate">{item.desc}</p>
                       <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5"><span>{item.by}</span><span>•</span><span>{item.date}</span></div>
                    </div>
                    <div className={`text-right ${item.type === 'settlement' ? 'text-green-600' : 'text-gray-900'}`}>
                       <span className="block font-bold text-sm">{item.type === 'settlement' ? 'Paid' : ''} {CURRENCY}{item.amount}</span>
                    </div>
                 </div>
               ))}
               {groupActivities.length === 0 && <div className="p-8 text-center text-gray-400 text-sm">No recent activity</div>}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupPage;