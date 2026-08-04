import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getApiUrl, readJsonResponse } from "@/utils/api";
import { toast } from "sonner";
import {
  IndianRupee,
  Users,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Search,
  RefreshCw,
  Wallet,
  Send,
  X,
  FileText,
  UserPlus,
} from "lucide-react";

interface PanditEarningSummary {
  panditId: string;
  panditName: string;
  email: string;
  pricePerMinute: number;
  status: string;
  totalBookings: number;
  completedBookings: number;
  totalMinutes: number;
  grossEarnings: number;
  totalPaidOut: number;
  pendingPayout: number;
}

interface PayoutRecord {
  payoutId: string;
  panditId: string;
  panditName: string;
  amount: number;
  paymentMethod: string;
  referenceId: string;
  notes: string;
  paidBy: string;
  paidAt: string | null;
}

const PanditEarnings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [totals, setTotals] = useState({
    totalGrossEarnings: 0,
    totalPaidOut: 0,
    totalPendingPayout: 0,
    totalPandits: 0,
  });
  const [pandits, setPandits] = useState<PanditEarningSummary[]>([]);
  const [payoutHistory, setPayoutHistory] = useState<PayoutRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPandit, setSelectedPandit] = useState<PanditEarningSummary | null>(null);
  const [payoutAmount, setPayoutAmount] = useState<number | "">("");
  const [paymentMethod, setPaymentMethod] = useState("bank_transfer");
  const [referenceId, setReferenceId] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmittingPayout, setIsSubmittingPayout] = useState(false);

  const [showAddPanditModal, setShowAddPanditModal] = useState(false);
  const [isAddingPandit, setIsAddingPandit] = useState(false);
  const [newPandit, setNewPandit] = useState({
    name: "",
    email: "",
    expertise: "",
    pricePerMinute: "",
    experienceYears: "",
    bio: "",
    languages: "",
  });

  const fetchEarningsData = async () => {
    setLoading(true);
    try {
      const response = await fetch(getApiUrl("/api/pandit-dashboard/admin/payouts"));
      const data = await readJsonResponse<any>(response);
      if (data.success) {
        setTotals(data.totals || {
          totalGrossEarnings: 0,
          totalPaidOut: 0,
          totalPendingPayout: 0,
          totalPandits: 0,
        });
        setPandits(data.pandits || []);
        setPayoutHistory(data.payoutHistory || []);
      } else {
        toast.error(data.message || "Failed to load admin earnings.");
      }
    } catch (error) {
      console.error("Error fetching admin earnings:", error);
      toast.error("Network error while loading admin earnings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEarningsData();
  }, []);

  const openPayoutModal = (pandit: PanditEarningSummary) => {
    setSelectedPandit(pandit);
    setPayoutAmount(pandit.pendingPayout > 0 ? pandit.pendingPayout : "");
    setPaymentMethod("bank_transfer");
    setReferenceId("");
    setNotes("");
  };

  const handleRecordPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPandit || !payoutAmount || Number(payoutAmount) <= 0) {
      toast.error("Please enter a valid payout amount.");
      return;
    }

    setIsSubmittingPayout(true);
    try {
      const response = await fetch(getApiUrl("/api/pandit-dashboard/admin/payouts"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          panditId: selectedPandit.panditId,
          panditName: selectedPandit.panditName,
          amount: Number(payoutAmount),
          paymentMethod,
          referenceId,
          notes,
        }),
      });

      const data = await readJsonResponse<any>(response);
      if (response.ok && data.success) {
        toast.success(`Payout of ₹${payoutAmount} recorded for ${selectedPandit.panditName}`);
        setSelectedPandit(null);
        fetchEarningsData();
      } else {
        toast.error(data.message || "Failed to record payout.");
      }
    } catch (error) {
      console.error("Error recording payout:", error);
      toast.error("Error processing payout request.");
    } finally {
      setIsSubmittingPayout(false);
    }
  };

  const handleAddPandit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPandit.name || !newPandit.email) {
      toast.error("Name and email are required.");
      return;
    }
    
    setIsAddingPandit(true);
    try {
      const response = await fetch(getApiUrl("/api/pandit-dashboard/pandits"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPandit),
      });
      const data = await readJsonResponse<any>(response);
      if (response.ok && data.success) {
        toast.success(`Pandit ${newPandit.name} added successfully!`);
        setShowAddPanditModal(false);
        setNewPandit({ name: "", email: "", expertise: "", pricePerMinute: "", experienceYears: "", bio: "", languages: "" });
        fetchEarningsData();
      } else {
        toast.error(data.message || "Failed to add pandit.");
      }
    } catch (error) {
      console.error("Error adding pandit:", error);
      toast.error("Error connecting to server.");
    } finally {
      setIsAddingPandit(false);
    }
  };

  const filteredPandits = pandits.filter(
    (p) =>
      p.panditName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 pt-32 max-w-7xl">
        {/* Header Title Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-sm text-orange-600 font-semibold uppercase tracking-wider mb-1">
              <span>Admin Management</span>
              <span>•</span>
              <span>Pandit Finance</span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Pandit Earnings & Payout Dashboard
            </h1>
            <p className="text-slate-600 mt-1">
              Track consultation revenue per pandit, calculate pending payouts, and process payment records.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchEarningsData}
              disabled={loading}
              className="inline-flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-4 py-2.5 rounded-xl font-medium shadow-sm hover:bg-slate-50 transition active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh Data
            </button>
            <button
              onClick={() => setShowAddPanditModal(true)}
              className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-medium shadow-sm hover:bg-emerald-700 transition active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              Add Pandit
            </button>
            <Link
              to="/pandit-dashboard"
              className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-xl font-medium shadow hover:bg-slate-800 transition active:scale-95"
            >
              Pandit Dashboard
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-slate-500">Gross Consultation Earnings</span>
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <IndianRupee className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-bold text-slate-900">
              ₹{totals.totalGrossEarnings.toLocaleString("en-IN")}
            </div>
            <p className="text-xs text-slate-500 mt-2">Total platform revenue generated by pandits</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-slate-500">Total Paid Out</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-bold text-emerald-700">
              ₹{totals.totalPaidOut.toLocaleString("en-IN")}
            </div>
            <p className="text-xs text-slate-500 mt-2">Disbursed to pandits via recorded payouts</p>
          </div>

          <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-amber-100">Pending Payout Balance</span>
              <div className="w-10 h-10 rounded-xl bg-white/20 text-white flex items-center justify-center backdrop-blur-sm">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-bold text-white">
              ₹{totals.totalPendingPayout.toLocaleString("en-IN")}
            </div>
            <p className="text-xs text-amber-100 mt-2">Outstanding balance owed to pandits</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-slate-500">Registered Pandits</span>
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-bold text-slate-900">{totals.totalPandits}</div>
            <p className="text-xs text-slate-500 mt-2">Active consultation providers</p>
          </div>
        </div>

        {/* Pandit Earnings Table */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden mb-10">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Pandit Revenue & Payout Ledger</h2>
              <p className="text-sm text-slate-500">View individual pandit balances and record new payouts.</p>
            </div>

            <div className="relative min-w-[260px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search pandit by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-4 px-6">Pandit</th>
                  <th className="py-4 px-6">Rate (₹/min)</th>
                  <th className="py-4 px-6">Consultations</th>
                  <th className="py-4 px-6">Gross Earnings</th>
                  <th className="py-4 px-6">Paid Out</th>
                  <th className="py-4 px-6">Pending Payout</th>
                  <th className="py-4 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-orange-500" />
                      Loading earnings summary...
                    </td>
                  </tr>
                ) : filteredPandits.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No pandit records found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredPandits.map((pandit) => (
                    <tr key={pandit.panditId} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-900">{pandit.panditName}</div>
                        <div className="text-xs text-slate-400">{pandit.email || pandit.panditId}</div>
                      </td>
                      <td className="py-4 px-6 font-medium text-slate-700">₹{pandit.pricePerMinute}/min</td>
                      <td className="py-4 px-6">
                        <span className="font-semibold text-slate-900">{pandit.completedBookings}</span>
                        <span className="text-slate-400 text-xs block">({pandit.totalMinutes} mins total)</span>
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-900">
                        ₹{pandit.grossEarnings.toLocaleString("en-IN")}
                      </td>
                      <td className="py-4 px-6 text-emerald-700 font-semibold">
                        ₹{pandit.totalPaidOut.toLocaleString("en-IN")}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${
                            pandit.pendingPayout > 0
                              ? "bg-amber-100 text-amber-800 border border-amber-200"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          ₹{pandit.pendingPayout.toLocaleString("en-IN")}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => openPayoutModal(pandit)}
                          className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition active:scale-95"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Pay Pandit
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Payout History */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-orange-500" />
              Payout Transaction History
            </h2>
            <p className="text-sm text-slate-500">Log of disbursements recorded by platform administrators.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-4 px-6">Payout ID</th>
                  <th className="py-4 px-6">Pandit</th>
                  <th className="py-4 px-6">Amount</th>
                  <th className="py-4 px-6">Method</th>
                  <th className="py-4 px-6">Reference / UTR</th>
                  <th className="py-4 px-6">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {payoutHistory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No payouts recorded yet. Click "Pay Pandit" above to process a payment.
                    </td>
                  </tr>
                ) : (
                  payoutHistory.map((payout) => (
                    <tr key={payout.payoutId} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 px-6 font-mono text-xs text-slate-500">{payout.payoutId}</td>
                      <td className="py-4 px-6 font-semibold text-slate-900">{payout.panditName}</td>
                      <td className="py-4 px-6 font-bold text-emerald-700">₹{payout.amount.toLocaleString("en-IN")}</td>
                      <td className="py-4 px-6 uppercase text-xs font-semibold text-slate-600">
                        {payout.paymentMethod.replace("_", " ")}
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-500">{payout.referenceId || "N/A"}</td>
                      <td className="py-4 px-6 text-xs text-slate-500">
                        {payout.paidAt ? new Date(payout.paidAt).toLocaleString("en-IN") : "N/A"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Add Pandit Modal */}
      {showAddPanditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-xl font-bold text-slate-900">Add New Pandit</h3>
              <button
                onClick={() => setShowAddPanditModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <form id="addPanditForm" onSubmit={handleAddPandit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Display Name <span className="text-red-500">*</span></label>
                    <input
                      required
                      type="text"
                      value={newPandit.name}
                      onChange={(e) => setNewPandit({ ...newPandit, name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      placeholder="e.g. Pandit Shastri"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Email Address <span className="text-red-500">*</span></label>
                    <input
                      required
                      type="email"
                      value={newPandit.email}
                      onChange={(e) => setNewPandit({ ...newPandit, email: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      placeholder="pandit@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Expertise</label>
                  <input
                    type="text"
                    value={newPandit.expertise}
                    onChange={(e) => setNewPandit({ ...newPandit, expertise: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    placeholder="e.g. Vedic Astrology, Tarot"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Price per Minute (₹)</label>
                    <input
                      type="number"
                      min="1"
                      value={newPandit.pricePerMinute}
                      onChange={(e) => setNewPandit({ ...newPandit, pricePerMinute: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      placeholder="15"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Experience (Years)</label>
                    <input
                      type="number"
                      min="0"
                      value={newPandit.experienceYears}
                      onChange={(e) => setNewPandit({ ...newPandit, experienceYears: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      placeholder="10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Languages</label>
                  <input
                    type="text"
                    value={newPandit.languages}
                    onChange={(e) => setNewPandit({ ...newPandit, languages: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    placeholder="Hindi, English (comma separated)"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Bio</label>
                  <textarea
                    rows={3}
                    value={newPandit.bio}
                    onChange={(e) => setNewPandit({ ...newPandit, bio: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
                    placeholder="Short description about the pandit..."
                  />
                </div>
              </form>
            </div>
            
            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddPanditModal(false)}
                className="px-5 py-2.5 rounded-xl font-medium text-slate-700 hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button
                form="addPanditForm"
                type="submit"
                disabled={isAddingPandit}
                className="px-5 py-2.5 rounded-xl font-medium bg-emerald-600 hover:bg-emerald-700 text-white transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isAddingPandit ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    Add Pandit
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payout Processing Modal */}
      {selectedPandit && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-slate-100">
            <button
              onClick={() => setSelectedPandit(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Record Payout</h3>
                <p className="text-xs text-slate-500">For {selectedPandit.panditName}</p>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
              <div className="text-xs text-amber-800 font-medium">Pending Payout Balance</div>
              <div className="text-2xl font-extrabold text-amber-900 mt-0.5">
                ₹{selectedPandit.pendingPayout.toLocaleString("en-IN")}
              </div>
            </div>

            <form onSubmit={handleRecordPayout} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Payout Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value ? Number(e.target.value) : "")}
                  placeholder="Enter amount to pay"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                >
                  <option value="bank_transfer">Direct Bank Transfer</option>
                  <option value="upi">UPI / GPay / PhonePe</option>
                  <option value="imps">IMPS</option>
                  <option value="neft">NEFT</option>
                  <option value="cash">Cash</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Reference / Transaction UTR No.
                </label>
                <input
                  type="text"
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                  placeholder="e.g. UTR123456789"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Remarks / Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Monthly payout for July consultations"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPandit(null)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingPayout}
                  className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-semibold shadow-md transition disabled:opacity-50"
                >
                  {isSubmittingPayout ? "Processing..." : "Confirm Payout"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default PanditEarnings;
