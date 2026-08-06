import React from "react";
import { IndianRupee, MessageCircle, Phone, Star, Clock, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { DashboardTotals } from "../../../../temple-whisperer-co-77f0e080/shared/types";

interface DashboardHeroProps {
  panditName: string;
  totals: DashboardTotals;
  availabilityStatus: "online" | "busy" | "offline";
  onChangeStatus: (status: "online" | "busy" | "offline") => void;
  setActiveTab: (tab: string) => void;
}

export const DashboardHero = ({ 
  panditName, 
  totals, 
  availabilityStatus,
  onChangeStatus,
  setActiveTab
}: DashboardHeroProps) => {

  const statCards = [
    {
      title: "Today's Earnings",
      value: `₹${totals.earnings.toFixed(2)}`,
      icon: <IndianRupee size={24} className="text-emerald-500" />,
      bg: "bg-emerald-50",
      border: "border-emerald-100"
    },
    {
      title: "Active Chats",
      value: totals.activeBookings.toString(),
      icon: <MessageCircle size={24} className="text-blue-500" />,
      bg: "bg-blue-50",
      border: "border-blue-100"
    },
    {
      title: "Chat Sessions",
      value: totals.chatBookings.toString(),
      icon: <MessageCircle size={24} className="text-indigo-500" />,
      bg: "bg-indigo-50",
      border: "border-indigo-100"
    },
    {
      title: "Call Sessions",
      value: totals.callBookings.toString(),
      icon: <Phone size={24} className="text-orange-500" />,
      bg: "bg-orange-50",
      border: "border-orange-100"
    },
    {
      title: "Completion Rate",
      value: totals.totalBookings > 0 
        ? `${Math.round((totals.completedBookings / totals.totalBookings) * 100)}%` 
        : "N/A",
      icon: <Star size={24} className="text-yellow-500" />,
      bg: "bg-yellow-50",
      border: "border-yellow-100"
    },
    {
      title: "Total Minutes",
      value: totals.totalMinutes.toString(),
      icon: <Clock size={24} className="text-purple-500" />,
      bg: "bg-purple-50",
      border: "border-purple-100"
    }
  ];

  const quickActions = [
    { label: "View Active Chats", icon: <MessageCircle size={18} />, tab: "chats" },
    { label: "Withdraw Earnings", icon: <IndianRupee size={18} />, tab: "payouts" },
    { label: "Edit Profile", icon: <Star size={18} />, tab: "settings" },
    { label: "My Schedule", icon: <Clock size={18} />, tab: "schedule" },
  ];

  return (
    <div className="space-y-8">
      
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Good Morning,</h1>
        <h2 className="text-4xl font-extrabold text-orange-500 tracking-tight mt-1">Pandit {panditName}</h2>
        <p className="text-slate-500 mt-2 font-medium">Here's what's happening today.</p>
      </div>

      {/* Status Controller */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Current Status</h3>
          <p className="text-sm text-slate-500 mt-1">Manage your availability for devotees.</p>
        </div>
        
        <div className="flex items-center bg-slate-100 p-1.5 rounded-xl">
          <button
            onClick={() => onChangeStatus('online')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all duration-200 ${
              availabilityStatus === 'online' 
                ? 'bg-white text-emerald-600 shadow-sm ring-1 ring-slate-900/5' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
          >
            <span className="relative flex h-2.5 w-2.5">
              {availabilityStatus === 'online' && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${availabilityStatus === 'online' ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
            </span>
            Online
          </button>
          
          <button
            onClick={() => onChangeStatus('busy')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all duration-200 ${
              availabilityStatus === 'busy' 
                ? 'bg-white text-orange-600 shadow-sm ring-1 ring-slate-900/5' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${availabilityStatus === 'busy' ? 'bg-orange-500' : 'bg-slate-400'}`}></span>
            </span>
            Busy
          </button>
          
          <button
            onClick={() => onChangeStatus('offline')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all duration-200 ${
              availabilityStatus === 'offline' 
                ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/5' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${availabilityStatus === 'offline' ? 'bg-slate-900' : 'bg-slate-400'}`}></span>
            </span>
            Offline
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div>
        <h3 className="text-xl font-bold text-slate-900 mb-4">Today's Overview</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {statCards.map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`p-5 rounded-2xl border ${stat.border} ${stat.bg} shadow-sm hover:shadow-md transition-shadow`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-white rounded-xl shadow-sm">{stat.icon}</div>
              </div>
              <p className="text-sm font-semibold text-slate-600">{stat.title}</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{stat.value}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-xl font-bold text-slate-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, i) => (
            <button
              key={i}
              onClick={() => setActiveTab(action.tab)}
              className="flex items-center justify-between p-5 bg-white border border-slate-200 rounded-2xl hover:border-orange-200 hover:shadow-md group transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-50 text-orange-500 rounded-xl group-hover:bg-orange-500 group-hover:text-white transition-colors">
                  {action.icon}
                </div>
                <span className="font-bold text-slate-700 group-hover:text-slate-900">{action.label}</span>
              </div>
              <ArrowRight size={18} className="text-slate-300 group-hover:text-orange-500 transition-colors" />
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
