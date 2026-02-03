import React from 'react';
import { Plus, Users, Settings } from 'lucide-react'; 
// import axios from 'axios';
// import { useAppContext } from '@/context/AuthContext';


const Sidebar = ({ groups, selectedGroupId, onSelectGroup, onCreateGroup }) => {
  
  return (
    <aside className="h-full w-72 bg-gray-900 text-gray-300 flex flex-col border-r border-gray-800 shrink-0 transition-all duration-300">
      
      {/* 1. Primary Action: Create Group */}
      <div className="p-4 pt-6">
        <button
          onClick={onCreateGroup}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 rounded-xl transition-all shadow-lg shadow-indigo-900/20 group"
        >
          <div className="p-1 bg-white/20 rounded-md group-hover:bg-white/30 transition-colors">
            <Plus size={18} className="text-white" />
          </div>
          <span>Create New Group</span>
        </button>
      </div>

      {/* 2. Navigation Label */}
      <div className="px-6 py-2">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
          Your Groups
        </p>
      </div>

      {/* 3. Scrollable Group List */}
      <div className="flex-1 overflow-y-auto px-3 space-y-1 custom-scrollbar pb-4">
        {groups && groups.map((group) => {
          
          // Logic: Check if the current group ID matches the one in the URL
          const isSelected = selectedGroupId === group._id;
          
          return (
            <div
              key={group._id} 
              onClick={() => onSelectGroup(group)}
              className={`
                group flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-all duration-200 border border-transparent
                ${isSelected 
                  ? 'bg-gray-800 text-white border-gray-700/50 shadow-sm' 
                  : 'hover:bg-gray-800/50 hover:text-gray-100'
                }
              `}
            >
              {/* Icon / Avatar Placeholder */}
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-colors shrink-0
                ${isSelected ? 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white' : 'bg-gray-700 text-gray-400 group-hover:bg-gray-600'}
              `}>
                {/* Take the first letter of the group title as the avatar */}
                {group.groupTitle.charAt(0).toUpperCase()}
              </div>

              {/* Text Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <span className={`font-medium truncate text-sm ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                    {group.groupTitle}
                  </span>
                </div>
                
                {/* Meta Info: Member count & Currency */}
                <p className="text-xs text-gray-500 truncate group-hover:text-gray-400 flex items-center gap-1">
                   <Users size={10} />
                   {group.members ? group.members.length : 0} members
                   <span>•</span>
                   <span className="font-mono">{group.currency}</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. User Footer */}
      <div className="p-4 border-t border-gray-800 mt-auto">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer group">
          <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden border border-gray-600 shrink-0">
             <Users size={18} className="text-gray-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">My Profile</p>
            <p className="text-xs text-gray-500 truncate">Account Settings</p>
          </div>
          <Settings size={18} className="text-gray-500 group-hover:text-white transition-colors" />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;