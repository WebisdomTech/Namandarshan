import React from "react";
import { MessageCircle, Phone, Clock, Calendar as CalendarIcon, UserRound, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export interface RecentBooking {
  bookingId: string;
  astrologerId: string;
  astrologerName: string;
  customerName: string;
  customerEmail?: string;
  concern?: string;
  mode: "chat" | "call";
  durationMinutes: number;
  earnings: number;
  paymentStatus: string;
  status: string;
  bookedAt: string | null;
}

interface BookingsSectionProps {
  bookings: RecentBooking[];
  mode: "chat" | "call";
}

export const BookingsSection = ({ bookings, mode }: BookingsSectionProps) => {
  const navigate = useNavigate();
  
  // Filter bookings by mode
  const filteredBookings = bookings.filter(b => b.mode === mode);
  
  // Sort by most recent first
  const sortedBookings = [...filteredBookings].sort((a, b) => {
    return new Date(b.bookedAt || 0).getTime() - new Date(a.bookedAt || 0).getTime();
  });

  const handleJoinSession = (booking: RecentBooking) => {
    if (booking.mode === "chat") {
      navigate("/astro-chat", {
        state: {
          roomId: booking.bookingId,
          bookingId: booking.bookingId,
          customerName: booking.customerName,
          durationMinutes: booking.durationMinutes
        }
      });
    } else {
      navigate("/astro-call", {
        state: {
          roomId: booking.bookingId,
          bookingId: booking.bookingId,
          customerName: booking.customerName,
          durationMinutes: booking.durationMinutes
        }
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight capitalize">{mode} Requests</h2>
          <p className="text-slate-500 mt-1 font-medium">Manage your {mode} consultation history and active sessions.</p>
        </div>
      </div>

      <div className="space-y-4 mt-8">
        {sortedBookings.length === 0 ? (
          <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl">
            {mode === 'chat' ? (
              <MessageCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            ) : (
              <Phone className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            )}
            <h3 className="text-xl font-bold text-slate-700">No {mode} bookings yet</h3>
            <p className="text-slate-500 mt-2">When devotees book a {mode} with you, they will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sortedBookings.map((b, i) => (
              <motion.div 
                key={b.bookingId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${mode === 'chat' ? 'bg-blue-50 text-blue-500' : 'bg-emerald-50 text-emerald-500'}`}>
                      {mode === 'chat' ? <MessageCircle size={20} /> : <Phone size={20} />}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{b.customerName}</h3>
                      <p className="text-xs font-semibold text-slate-500 capitalize">{b.status} • {b.durationMinutes} mins</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-400">
                    {b.bookedAt ? new Date(b.bookedAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                
                {b.concern && (
                  <div className="mb-5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Concern</p>
                    <p className="text-sm text-slate-700 italic">"{b.concern}"</p>
                  </div>
                )}
                
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-slate-400">Earnings</span>
                    <span className="text-sm font-bold text-emerald-600">₹{b.earnings.toFixed(2)}</span>
                  </div>
                  
                  {b.status === "active" || b.status === "in_progress" || b.status === "pending" ? (
                    <button 
                      onClick={() => handleJoinSession(b)}
                      className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-xl shadow-sm shadow-orange-500/20 flex items-center gap-2 transition-colors"
                    >
                      Join {mode === 'chat' ? 'Chat' : 'Call'} <ArrowRight size={16} />
                    </button>
                  ) : (
                    <span className="px-3 py-1 bg-slate-100 text-slate-500 text-xs font-bold rounded-lg capitalize">
                      {b.status.replace('_', ' ')}
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
