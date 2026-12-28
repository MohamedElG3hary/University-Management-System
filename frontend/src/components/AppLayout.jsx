import React from 'react';
import Sidebar from './Sidebar';

export default function AppLayout({ children }) {
  return (
    <div className="container">
      <Sidebar />
      <main className="main-content page-fade">{children}</main>
    </div>
  );
}
