import React from "react";
import { Calendar, Clock, Settings2 } from "lucide-react";
import { motion } from "framer-motion";

export const ScheduleSection = () => {
  return (
    <div className="space-y-8">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Schedule & Availability</h2>
          <p className="text-slate-500 mt-1 font-medium">Manage when you are available for calls and chats.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl transition-colors">
          <Settings2 size={16} />
          Advanced Rules
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {['Morning', 'Afternoon', 'Evening', 'Night'].map((time, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-orange-50 text-orange-500 rounded-xl">
                <Clock size={20} />
              </div>
              <h3 className="font-bold text-slate-900">{time}</h3>
            </div>
            
            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-orange-200 cursor-pointer transition-colors bg-slate-50">
                <span className="text-sm font-semibold text-slate-700">Chat</span>
                <div className="w-10 h-5 bg-orange-500 rounded-full p-0.5">
                  <div className="w-4 h-4 bg-white rounded-full translate-x-5 shadow-sm"></div>
                </div>
              </label>
              
              <label className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-orange-200 cursor-pointer transition-colors bg-slate-50">
                <span className="text-sm font-semibold text-slate-700">Call</span>
                <div className="w-10 h-5 bg-slate-200 rounded-full p-0.5">
                  <div className="w-4 h-4 bg-white rounded-full shadow-sm"></div>
                </div>
              </label>
            </div>
          </motion.div>
        ))}

      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 flex items-start gap-6">
        <div className="p-4 bg-slate-50 rounded-2xl shrink-0 hidden sm:block">
          <Calendar size={32} className="text-slate-400" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">Vacation Mode</h3>
          <p className="text-sm text-slate-500 mb-4 max-w-2xl">
            Going on a break? Turn on vacation mode to hide your profile from devotee searches and prevent new bookings while keeping your account active.
          </p>
          <button className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-xl transition-colors">
            Enable Vacation Mode
          </button>
        </div>
      </div>

    </div>
  );
};
