import React, { useEffect } from 'react';
import { Outlet, useNavigate, useParams } from 'react-router-dom';
import DashboardNavbar from './DashboardNavbar';
import Sidebar from '../pages/Sidebar'; // Adjusted to match your previous import path
import { DUMMY_GROUPS } from '../assets/dummy'; // Importing the shared data source

const DashboardLayout = () => {
  const navigate = useNavigate();
  const { groupId } = useParams(); // To highlight the active group in Sidebar

  // useEffect(()=> {
    const handleSelectGroup = (group) => {
      navigate(`/dashboard/${group._id}`); // This changes URL -> Updates Outlet
    };
  // }, [groupId])

  return (
    <div className="flex flex-col h-screen w-full bg-gray-50 text-gray-900 overflow-hidden font-sans">
      
      {/* 1. Navbar (Always Visible) */}
      <header className="h-16 shrink-0 z-50">
         <DashboardNavbar />
      </header>

      <div className="flex flex-1 min-h-0">
        
        {/* 2. Sidebar (Always Visible) */}
        <div className="shrink-0 hidden md:block h-full">
           <Sidebar 
             groups={DUMMY_GROUPS}
             selectedGroupId={groupId} 
             onSelectGroup={handleSelectGroup}
             onCreateGroup={() => console.log("Open Modal")}
           />
        </div>

        {/* 3. The Magic Part: OUTLET */}
        <main className="flex-1 flex flex-col relative overflow-hidden">
          {/* React Router will replace this <Outlet /> with either:
              1. <WelcomePage /> (if at /dashboard)
              2. <GroupPage />   (if at /dashboard/123)
              3. <AddExpense />  (if at /dashboard/123/add_expense)
              4. <GroupChat />   (if at /dashboard/123/group_chat)
          */}
          <Outlet />
        </main>
        
      </div>
    </div>
  );
};

export default DashboardLayout;