import React from 'react';
import GroupPage from './GroupPage';
import WelcomeScreen from './WelcRightPage';

const RightPanel = ({ openGroup, onCreateGroup }) => {
  
  // 1. If no group is selected (openGroup is null), show the Welcome/Brand screen
  if (!openGroup) {
    return (
      <div className="h-full w-full">
        <WelcomeScreen onCreateGroup={onCreateGroup} />
      </div>
    );
  }

  // 2. If a group is selected, show the specific Group Dashboard
  return (
    <div className="h-full w-full">
      <GroupPage group={openGroup} />
    </div>
  );
};

export default RightPanel;