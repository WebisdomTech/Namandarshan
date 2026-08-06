import React, { useRef } from "react";
import { Camera, Image as ImageIcon, Lock, UploadCloud, X } from "lucide-react";
import { motion } from "framer-motion";

export interface ProfileFormState {
  displayName: string;
  expertise: string;
  bio: string;
  languages: string;
  modes: Array<"chat" | "call">;
  pricePerMinute: string | number;
  experienceYears: string | number;
  status: "online" | "busy" | "offline";
  availabilityStatus: "online" | "busy" | "offline";
  avatar: string;
  isActive: boolean;
}

interface ProfileCardsProps {
  form: ProfileFormState;
  onChange: (field: string, value: any) => void;
  onUploadImage: (file: File) => Promise<void>;
  isUploading: boolean;
}

export const ProfileCards = ({ form, onChange, onUploadImage, isUploading }: ProfileCardsProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void onUploadImage(file);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* CARD 1: Basic Profile Info */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8"
      >
        <h3 className="text-xl font-bold text-slate-900 mb-6">Profile Information</h3>
        
        <div className="flex flex-col sm:flex-row gap-8">
          
          {/* Avatar Uploader */}
          <div className="flex flex-col items-center gap-4">
            <div 
              className="relative w-32 h-32 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center bg-slate-50 overflow-hidden group cursor-pointer hover:border-orange-500 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              {form.avatar ? (
                <>
                  <img src={form.avatar} alt="Profile" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="text-white w-8 h-8" />
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center text-slate-400 group-hover:text-orange-500 transition-colors">
                  <ImageIcon size={32} />
                  <span className="text-xs font-semibold mt-1">Upload</span>
                </div>
              )}
              
              {isUploading && (
                <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                  <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
            </div>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/jpeg,image/png,image/webp" 
              onChange={handleFileChange}
            />
            
            {form.avatar && (
              <button 
                onClick={() => onChange("avatar", "")}
                className="text-xs font-semibold text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-md transition-colors"
              >
                Remove Photo
              </button>
            )}
          </div>

          {/* Form Fields */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700">Display Name</label>
              <input 
                type="text" 
                value={form.displayName}
                onChange={(e) => onChange("displayName", e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-sm font-medium"
                placeholder="E.g. Pandit Ramakant Mishra"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Experience (Years)</label>
              <input 
                type="number" 
                value={form.experienceYears}
                onChange={(e) => onChange("experienceYears", e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-sm font-medium"
                placeholder="E.g. 15"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Languages</label>
              <input 
                type="text" 
                value={form.languages}
                onChange={(e) => onChange("languages", e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-sm font-medium"
                placeholder="Hindi, Sanskrit, English"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700">Expertise</label>
              <input 
                type="text" 
                value={form.expertise}
                onChange={(e) => onChange("expertise", e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-sm font-medium"
                placeholder="Vedic Astrology, Vastu, Marriage"
              />
            </div>
          </div>
        </div>

        {/* Bio Textarea */}
        <div className="mt-8 space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-700">Biography / About You</label>
            <span className="text-xs font-medium text-slate-400">
              {form.bio.length} characters
            </span>
          </div>
          <textarea 
            value={form.bio}
            onChange={(e) => onChange("bio", e.target.value)}
            className="w-full px-4 py-3 min-h-[120px] rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-sm font-medium resize-y"
            placeholder="Write a professional bio about your astrological journey and expertise..."
          />
        </div>
      </motion.div>

      {/* CARD 2: Consultation & Platform Settings */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8"
      >
        <h3 className="text-xl font-bold text-slate-900 mb-6">Consultation Settings</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Fee Locked Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex items-start gap-4">
            <div className="p-3 bg-white rounded-xl shadow-sm">
              <Lock className="w-6 h-6 text-slate-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Consultation Fee</p>
              <p className="text-2xl font-black text-slate-900 mt-1">
                ₹{form.pricePerMinute} <span className="text-sm font-semibold text-slate-500">/ min</span>
              </p>
              <p className="text-xs font-medium text-slate-500 mt-2">
                This rate is locked by CRM administrators. Contact support to request a change.
              </p>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-4">
            <label className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-orange-200 transition-colors">
              <div>
                <p className="font-bold text-slate-900">Chat Enabled</p>
                <p className="text-xs font-medium text-slate-500 mt-0.5">Allow users to book chat sessions.</p>
              </div>
              <div className={`w-12 h-6 rounded-full p-1 transition-colors ${form.modes.includes('chat') ? 'bg-orange-500' : 'bg-slate-200'}`}
                onClick={(e) => {
                  e.preventDefault();
                  const modes = form.modes.includes('chat') 
                    ? form.modes.filter(m => m !== 'chat')
                    : [...form.modes, 'chat' as const];
                  onChange("modes", modes);
                }}
              >
                <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${form.modes.includes('chat') ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </div>
            </label>

            <label className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-orange-200 transition-colors">
              <div>
                <p className="font-bold text-slate-900">Visible to Devotees</p>
                <p className="text-xs font-medium text-slate-500 mt-0.5">Show your profile in the public directory.</p>
              </div>
              <div className={`w-12 h-6 rounded-full p-1 transition-colors ${form.isActive ? 'bg-emerald-500' : 'bg-slate-200'}`}
                onClick={(e) => {
                  e.preventDefault();
                  onChange("isActive", !form.isActive);
                }}
              >
                <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${form.isActive ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </div>
            </label>
          </div>

        </div>
      </motion.div>

      {/* CARD 3: Documents (Static Placeholder for now as per original UI) */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 flex items-center justify-center min-h-[200px]"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <UploadCloud className="w-8 h-8 text-blue-500" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Document Verification</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Upload your certificates and ID proofs to get the verified badge on your profile.
          </p>
          <button className="mt-4 px-6 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-slate-800 transition-colors">
            Upload Documents
          </button>
        </div>
      </motion.div>

    </div>
  );
};
