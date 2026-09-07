import React, { useState } from "react";
import { 
  LayoutDashboard, MessageCircle, Phone, Calendar, 
  Wallet, IndianRupee, Star, BarChart3, Bell, Settings, HelpCircle, LogOut,
  Menu, X
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
  badge?: number;
}

const SidebarItem = ({ icon, label, isActive, onClick, badge }: SidebarItemProps) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${
      isActive 
        ? "bg-orange-50 text-orange-600 font-semibold" 
        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
    }`}
  >
    <div className="flex items-center gap-3">
      <div className={`${isActive ? "text-orange-500" : "text-slate-400 group-hover:text-slate-600"}`}>
        {icon}
      </div>
      <span>{label}</span>
    </div>
    {badge !== undefined && badge > 0 && (
      <span className="bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full text-xs font-bold">
        {badge}
      </span>
    )}
  </button>
);

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  walletBalance: number;
  unreadNotifications: number;
  onLogout: () => void;
  panditName: string;
  isVerified?: boolean;
  activeRange?: string;
  onRangeChange?: (range: string) => void;
}

export const DashboardLayout = ({
  children,
  activeTab,
  setActiveTab,
  walletBalance,
  unreadNotifications,
  onLogout,
  panditName,
  isVerified = true,
  activeRange = '30d',
  onRangeChange
}: DashboardLayoutProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const TABS = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { id: "chats", label: "Chats", icon: <MessageCircle size={20} /> },
    { id: "calls", label: "Call Requests", icon: <Phone size={20} /> },
    { id: "schedule", label: "Schedule", icon: <Calendar size={20} /> },
    { id: "wallet", label: "Wallet", icon: <Wallet size={20} /> },
    { id: "payouts", label: "Payouts", icon: <IndianRupee size={20} /> },
    { id: "reviews", label: "Reviews", icon: <Star size={20} /> },
    { id: "analytics", label: "Analytics", icon: <BarChart3 size={20} /> },
    { id: "notifications", label: "Notifications", icon: <Bell size={20} />, badge: unreadNotifications },
    { id: "settings", label: "Settings", icon: <Settings size={20} /> },
    { id: "help", label: "Help", icon: <HelpCircle size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex font-sans">
      
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 fixed h-full bg-white border-r border-slate-200 z-30">
        <div className="p-6">
          <div className="flex items-center gap-2">
            <img src="/naman_logo.png" alt="Naman Darshan" className="w-8 h-8 rounded" />
            <span className="font-bold text-xl tracking-tight text-slate-900">Naman Darshan</span>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
          {TABS.map((tab) => (
            <SidebarItem
              key={tab.id}
              icon={tab.icon}
              label={tab.label}
              isActive={activeTab === tab.id}
              badge={tab.badge}
              onClick={() => setActiveTab(tab.id)}
            />
          ))}
        </div>

        <div className="p-4 border-t border-slate-100">
          <SidebarItem
            icon={<LogOut size={20} />}
            label="Logout"
            isActive={false}
            onClick={onLogout}
          />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-72 flex flex-col min-h-screen w-full lg:w-[calc(100%-18rem)] max-w-full">
        
        {/* Header */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 h-20 flex items-center justify-between">
          
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                {panditName}
                {isVerified && (
                  <svg className="w-5 h-5 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                  </svg>
                )}
              </h1>
              <p className="text-sm font-medium text-slate-500 hidden sm:block">Pandit Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            
            <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {['7D', '30D', '90D', 'All'].map(filter => {
                const value = filter.toLowerCase();
                const isActive = activeRange === value;
                return (
                  <button 
                    key={filter} 
                    onClick={() => onRangeChange?.(value)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${isActive ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>

            <button 
              className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition"
              onClick={() => setActiveTab('notifications')}
            >
              <Bell size={20} />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-orange-500 rounded-full border-2 border-white"></span>
              )}
            </button>

            <div className="flex items-center gap-3 pl-3 sm:pl-6 border-l border-slate-200">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Wallet</span>
                <span className="text-sm font-bold text-slate-900">₹{walletBalance}</span>
              </div>
              <button 
                onClick={() => setActiveTab('wallet')}
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm shadow-orange-200 transition-colors"
              >
                Recharge
              </button>
            </div>
            
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm"
            />
            <motion.aside 
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-72 bg-white shadow-2xl z-50 flex flex-col lg:hidden"
            >
              <div className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src="/naman_logo.png" alt="Naman Darshan" className="w-8 h-8 rounded" />
                  <span className="font-bold text-xl text-slate-900">Naman Darshan</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-600">
                  <X size={20} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
                {TABS.map((tab) => (
                  <SidebarItem
                    key={tab.id}
                    icon={tab.icon}
                    label={tab.label}
                    isActive={activeTab === tab.id}
                    badge={tab.badge}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setIsMobileMenuOpen(false);
                    }}
                  />
                ))}
              </div>
              
              <div className="p-4 border-t border-slate-100">
                <SidebarItem
                  icon={<LogOut size={20} />}
                  label="Logout"
                  isActive={false}
                  onClick={onLogout}
                />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
