import React, { useEffect, useState } from 'react';
import { Outlet, useNavigate, useParams } from 'react-router-dom';
import DashboardNavbar from './DashboardNavbar';
import Sidebar from '../pages/Sidebar'; 
import CreateGroupPop from '../pages/AddGroup'; // <--- 1. Import the Modal (Check path)
import { useAppContext } from '../context/AuthContext';
import axios from 'axios';

const DashboardLayout = () => {

  const [userGroups, setUserGroups] = useState([]); // Initialize as empty array
  const [isModalOpen, setIsModalOpen] = useState(false); // <--- 2. State for Modal visibility
  
  const { backendUrl, getToken } = useAppContext();
  const navigate = useNavigate();
  const { groupId } = useParams();

  const fetchUserGroups = async () => {
    try {
      const token = await getToken();
      const { data } = await axios.get(
        backendUrl + '/api/group/my-groups', 
        { headers: { Authorization: `Bearer ${token}` } }
      );
  
      if (data.success) {
        setUserGroups(data.myGroups);
      }
    } catch (error) {
      console.log('Error fetching user groups:', error);
    }
  };

  // <--- 3. Function to handle the Group Creation API call
  const handleCreateGroup = async (newGroupData) => {
    try {               
      console.log(newGroupData);
        const token = await getToken();//lol always use await while fetching tocken

        const {data} = await axios.post(
            `${backendUrl}/api/group/create`, 
            newGroupData, 
            {headers : {Authorization : `Bearer ${token}`}}
        )

        if(data.success){
            alert('group created succesfully'); //later on replace this with toast.
            fetchUserGroups();
            navigate(`/dashboard/${data.group._id}`);
        }
    } catch (error) {
        alert(error);
        console.log('error while creating Group : => ', error); //toast here too!
    }
  };

  useEffect(() => {
    fetchUserGroups();
  }, []);


  const handleSelectGroup = (group) => {
    navigate(`/dashboard/${group._id}`); 
  };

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
             groups={userGroups}
             selectedGroupId={groupId} 
             onSelectGroup={handleSelectGroup}
             onCreateGroup={() => setIsModalOpen(true)} // <--- 4. Hook up the button
           />
        </div>

        <main className="flex-1 flex flex-col relative overflow-hidden">
          <Outlet 
            fetchUserGroups={fetchUserGroups}
          />
        </main>
        
      </div>

      {/* 5. Render the Modal (Fixed Overlay) */}
      <CreateGroupPop 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateGroup}
      />

    </div>
  );
};

export default DashboardLayout;