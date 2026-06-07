import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';

const Layout = () => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="relative flex h-screen w-full bg-themeBase text-themeText overflow-hidden transition-colors duration-500">
      {/* Animated Background Mesh — works in both dark & light */}
      <div className="absolute inset-0 pointer-events-none bg-mesh opacity-50 z-0" />
      
      {/* Main Content Area */}
      <Sidebar />
      <main className="relative z-10 flex-1 flex flex-col min-h-screen overflow-hidden">
        <div className="flex-1 overflow-auto custom-scrollbar">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
