import React, { useContext } from 'react';
import GoalTree from './GoalTree';
import { ThemeContext } from './ThemeContext';
const Dashboard = ({ user }) => {
  const {theme} = useContext(ThemeContext)
  return (
    <div className={`min-h-screen ${theme ==='light' ? 'bg-gray-100':'bg-gray-800' }p-4`}>
      <div className={`mb-1 p-4 text-xl font-semibold ${theme ==='light' ? 'text-gray-700 ':'text-gray-100'}`}>
        Welcome, {user.username}
      </div>
      <GoalTree user={user} goalPath={[]} />
    </div>
  );
};

export default Dashboard;
