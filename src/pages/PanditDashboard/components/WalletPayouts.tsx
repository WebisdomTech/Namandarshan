import React from "react";
import { Wallet, ArrowUpRight, ArrowDownRight, Clock, Building2, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

interface WalletPayoutsProps {
  balance: number;
  totalEarnings: number;
  completedEarnings: number;
  onRecharge: () => void;
}

export const WalletPayouts = ({ balance, totalEarnings, completedEarnings, onRecharge }: WalletPayoutsProps) => {
  const pendingSettlement = totalEarnings - completedEarnings;

  return (
    <div className="space-y-8">
      
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Wallet & Payouts</h2>
        <p className="text-slate-500 mt-1 font-medium">Manage your balance and track your earnings settlement.</p>
      </div>

      {/* Main Balances */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Available Balance (Rechargeable Wallet) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Wallet size={120} />
          </div>
          <div className="relative z-10">
            <p className="text-sm font-medium text-slate-400">Available Balance</p>
            <h3 className="text-4xl font-black mt-2">₹{balance.toFixed(2)}</h3>
            <p className="text-xs text-slate-400 mt-2 max-w-[200px]">
              This balance is used for penalties or platform fees if applicable.
            </p>
            <button 
              onClick={onRecharge}
              className="mt-6 w-full bg-white text-slate-900 hover:bg-slate-100 font-bold py-3 rounded-xl transition-colors"
            >
              Recharge Wallet
            </button>
          </div>
        </motion.div>

        {/* Lifetime Earnings */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-slate-500">Lifetime Earnings</p>
              <div className="p-2 bg-emerald-50 text-emerald-500 rounded-lg">
                <ArrowUpRight size={16} />
              </div>
            </div>
            <h3 className="text-3xl font-black text-slate-900">₹{totalEarnings.toFixed(2)}</h3>
            <p className="text-xs font-medium text-slate-500 mt-2">
              Total gross earnings from all sessions.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-500" />
            <span className="text-sm font-semibold text-slate-700">
              ₹{completedEarnings.toFixed(2)} settled
            </span>
          </div>
        </motion.div>

        {/* Pending Settlement */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-slate-500">Pending Settlement</p>
              <div className="p-2 bg-orange-50 text-orange-500 rounded-lg">
                <Clock size={16} />
              </div>
            </div>
            <h3 className="text-3xl font-black text-slate-900">₹{pendingSettlement.toFixed(2)}</h3>
            <p className="text-xs font-medium text-slate-500 mt-2">
              Earnings waiting to be cleared by admin.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100">
            <button className="text-sm font-bold text-orange-600 hover:text-orange-700 transition-colors">
              View Settlement Policy &rarr;
            </button>
          </div>
        </motion.div>

      </div>

      {/* Payout Details (Static Mockup for Redesign) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 mt-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Payout Method</h3>
            <p className="text-sm text-slate-500 mt-1">Your earnings will be transferred to this account.</p>
          </div>
          <button className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold rounded-xl transition-colors">
            Update Details
          </button>
        </div>

        <div className="flex items-start gap-4 p-5 border border-slate-200 rounded-xl bg-slate-50">
          <div className="p-3 bg-white rounded-xl shadow-sm">
            <Building2 className="w-6 h-6 text-slate-400" />
          </div>
          <div>
            <p className="font-bold text-slate-900">HDFC Bank</p>
            <p className="text-sm text-slate-500 mt-0.5">Account ending in •••• 4092</p>
            <div className="flex items-center gap-2 mt-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                <CheckCircle2 size={12} />
                Verified
              </span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
