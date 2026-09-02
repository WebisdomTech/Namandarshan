import React from "react";
import { Bell, Calendar, MessageCircle, Phone, CheckCircle2, IndianRupee } from "lucide-react";
import { motion } from "framer-motion";

export interface BookingNotification {
  bookingId: string;
  mode: string;
  customerName: string;
  durationMinutes: number;
  receivedAt: string;
  unread: boolean;
  status?: string;
}

interface NotificationsSectionProps {
  notifications: BookingNotification[];
  onMarkAllRead?: () => void;
  onClearAll?: () => void;
  onAccept?: (notification: BookingNotification) => void;
  onDecline?: (notification: BookingNotification) => void;
}

export const NotificationsSection = ({ notifications, onMarkAllRead, onClearAll, onAccept, onDecline }: NotificationsSectionProps) => {

  const getIcon = (mode: string) => {
    switch(mode) {
      case 'chat': return <MessageCircle size={20} className="text-blue-500" />;
      case 'call': return <Phone size={20} className="text-emerald-500" />;
      default: return <Bell size={20} className="text-slate-500" />;
    }
  };

  const getBg = (mode: string) => {
    switch(mode) {
      case 'chat': return "bg-blue-50 border-blue-100";
      case 'call': return "bg-emerald-50 border-emerald-100";
      default: return "bg-slate-50 border-slate-100";
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Notifications</h2>
          <p className="text-slate-500 mt-1 font-medium">Stay updated with your bookings and platform news.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={onMarkAllRead}
            className="text-sm font-bold text-orange-600 hover:text-orange-700 transition-colors"
          >
            Mark all as read
          </button>
          <button 
            onClick={onClearAll}
            className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
          >
            Clear all
          </button>
        </div>
      </div>

      <div className="space-y-4 mt-8">
        {notifications.length === 0 ? (
          <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-700">No new notifications</h3>
            <p className="text-slate-500 mt-1">You're all caught up!</p>
          </div>
        ) : (
          notifications.map((n, i) => (
            <motion.div 
              key={n.bookingId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flex items-start gap-4 p-5 rounded-2xl border transition-all ${
                !n.unread 
                  ? 'bg-white border-slate-200 shadow-sm' 
                  : 'bg-white border-orange-200 shadow-md ring-1 ring-orange-500/10'
              }`}
            >
              <div className={`p-3 rounded-xl border shrink-0 ${getBg(n.mode)}`}>
                {getIcon(n.mode)}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <h3 className={`font-bold ${!n.unread ? 'text-slate-700' : 'text-slate-900'}`}>
                    New {n.mode === 'chat' ? 'Chat' : 'Call'} Request
                  </h3>
                  <span className="text-xs font-semibold text-slate-400 whitespace-nowrap">
                    {new Date(n.receivedAt).toLocaleTimeString()}
                  </span>
                </div>
                <p className={`mt-1 text-sm ${!n.unread ? 'text-slate-500' : 'text-slate-700 font-medium'}`}>
                  {n.customerName} has requested a {n.durationMinutes}-minute {n.mode} session.
                </p>
                {n.unread && n.status === "active" && (
                  <div className="mt-4 flex gap-3">
                    <button 
                      onClick={() => onAccept?.(n)}
                      className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors"
                    >
                      Accept
                    </button>
                    <button 
                      onClick={() => onDecline?.(n)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-xs rounded-lg transition-colors"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
              {n.unread && (
                <div className="w-2.5 h-2.5 rounded-full bg-orange-500 shrink-0 mt-2"></div>
              )}
            </motion.div>
          ))
        )}
      </div>

    </div>
  );
};
