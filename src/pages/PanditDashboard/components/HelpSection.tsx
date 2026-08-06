import React from "react";
import { HelpCircle, Mail, Phone, ExternalLink, FileText } from "lucide-react";
import { motion } from "framer-motion";

export const HelpSection = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <HelpCircle size={32} />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">How can we help you?</h2>
        <p className="text-slate-500 mt-2 font-medium">Search our knowledge base or reach out to support.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group cursor-pointer"
        >
          <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <FileText size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Pandit Guidelines</h3>
          <p className="text-sm text-slate-500 mt-2 mb-4 leading-relaxed">
            Read our comprehensive guide on how to handle devotees, manage your schedule, and maximize your earnings on Naman Darshan.
          </p>
          <div className="text-sm font-bold text-orange-600 flex items-center gap-1">
            Read Guidelines <ExternalLink size={14} />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"
        >
          <h3 className="text-lg font-bold text-slate-900 mb-6">Contact Support</h3>
          
          <div className="space-y-4">
            <a href="mailto:support@namandarshan.com" className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-colors">
              <div className="p-2 bg-white rounded-lg shadow-sm text-slate-600"><Mail size={20} /></div>
              <div>
                <p className="font-bold text-slate-900 text-sm">Email Support</p>
                <p className="text-xs text-slate-500">support@namandarshan.com</p>
              </div>
            </a>
            
            <a href="tel:+919876543210" className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-colors">
              <div className="p-2 bg-white rounded-lg shadow-sm text-slate-600"><Phone size={20} /></div>
              <div>
                <p className="font-bold text-slate-900 text-sm">Call Admin</p>
                <p className="text-xs text-slate-500">+91 98765 43210</p>
              </div>
            </a>
          </div>
        </motion.div>

      </div>
    </div>
  );
};
