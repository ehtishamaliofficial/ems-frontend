import React from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden font-sans transition-colors duration-200 bg-surface-primary text-content-primary">
      {/* Shared Persistent Application Sidebar */}
      <Sidebar />

      {/* Main Workspace Container */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        {/* Shared Persistent Top Header */}
        <Header />

        {/* Dynamic Workspace Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 sm:p-8 transition-colors duration-200 bg-surface-primary">
          {children}
        </main>
      </div>
    </div>
  );
}
