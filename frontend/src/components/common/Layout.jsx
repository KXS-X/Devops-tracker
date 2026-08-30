import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { NotificationToastStack } from './NotificationToast';

export function Layout() {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <main style={{ flex: 1, minHeight: 'calc(100vh - 68px)', overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>
      <NotificationToastStack />
    </div>
  );
}
