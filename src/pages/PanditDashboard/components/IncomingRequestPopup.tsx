import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Phone, X, Check } from 'lucide-react';
import { BookingNotification } from './NotificationsSection';

interface IncomingRequestPopupProps {
  request: BookingNotification | null;
  onAccept: (req: BookingNotification) => void;
  onDecline: (req: BookingNotification) => void;
}

export const IncomingRequestPopup = ({ request, onAccept, onDecline }: IncomingRequestPopupProps) => {
  return (
    <AnimatePresence>
      {request && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-white rounded-[2rem] shadow-2xl p-8 w-full max-w-sm border border-orange-100 overflow-hidden relative"
          >
            {/* Pulsing background effect */}
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-400 to-orange-600" />
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-orange-100 rounded-full blur-3xl opacity-50 animate-pulse" />
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-100 rounded-full blur-3xl opacity-50 animate-pulse" style={{ animationDelay: '1s' }} />
            
            <div className="relative z-10 flex flex-col items-center text-center">
              <motion.div 
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
                className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-xl ${
                  request.mode === 'chat' ? 'bg-gradient-to-br from-blue-400 to-blue-600 shadow-blue-500/30' : 'bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-emerald-500/30'
                }`}
              >
                {request.mode === 'chat' ? (
                  <MessageCircle className="w-12 h-12 text-white" />
                ) : (
                  <Phone className="w-12 h-12 text-white" />
                )}
              </motion.div>
              
              <span className="px-4 py-1.5 bg-orange-50 text-orange-700 text-xs font-black uppercase tracking-widest rounded-full mb-4 border border-orange-200">
                Incoming {request.mode}
              </span>
              
              <h2 className="text-2xl font-black text-slate-900 mb-2">{request.customerName}</h2>
              <p className="text-slate-500 font-medium mb-10 text-sm">
                is requesting a {request.durationMinutes}-minute consultation
              </p>
              
              <div className="flex gap-4 w-full">
                <button
                  onClick={() => onDecline(request)}
                  className="flex-1 flex flex-col items-center justify-center gap-3 py-4 rounded-3xl bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-all font-bold group border border-slate-200"
                >
                  <div className="w-14 h-14 rounded-full bg-white border border-slate-200 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                    <X className="w-6 h-6" />
                  </div>
                  Decline
                </button>
                <button
                  onClick={() => onAccept(request)}
                  className="flex-1 flex flex-col items-center justify-center gap-3 py-4 rounded-3xl bg-emerald-50/50 text-emerald-600 hover:bg-emerald-50 transition-all font-bold group border border-emerald-100"
                >
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/30">
                    <Check className="w-7 h-7" strokeWidth={3} />
                  </div>
                  Accept
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
