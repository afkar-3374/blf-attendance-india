import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { createUser } from '../../services/storage';
import { UserPlus, X, CheckCircle2, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEPARTMENTS = [
  'Rural Development',
  'Women Empowerment',
  'Healthcare',
  'Child Education',
  'Disaster Relief',
  'Management',
  'Field Operations'
];

export const RegisterModal: React.FC<RegisterModalProps> = ({ isOpen, onClose }) => {
  const { login } = useAuth();

  const [userId, setUserId] = useState(() => `BLF${Math.floor(100 + Math.random() * 900)}`);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [designation, setDesignation] = useState('Field Officer');
  const [address, setAddress] = useState('');
  const [dateJoined] = useState(() => new Date().toISOString().split('T')[0]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!userId.trim() || !fullName.trim() || !phone.trim() || !designation.trim()) {
      setErrorMsg('Please fill in all required registration fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newUser = await createUser({
        userId: userId.trim().toUpperCase(),
        fullName: fullName.trim(),
        phone: phone.trim(),
        department,
        designation: designation.trim(),
        address: address.trim(),
        dateJoined,
        status: 'Active',
        role: 'user',
        profilePhoto: ''
      });

      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      
      await login(newUser.userId);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateId = () => {
    setUserId(`BLF${Math.floor(100 + Math.random() * 900)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="neo-box w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative bg-white dark:bg-slate-900 shadow-[8px_8px_0px_0px_#000]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b-[2.5px] border-black">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-400 border-[2px] border-black flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-black italic uppercase text-black dark:text-white">
                CREATE NEW USER ACCOUNT
              </h3>
              <p className="text-xs font-mono font-bold text-slate-500">
                Better Life Foundation India • Attendance Directory
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border-[2px] border-black bg-slate-100 flex items-center justify-center hover:bg-slate-200"
          >
            <X className="w-4 h-4 text-black" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3.5 rounded-xl bg-rose-200 border-[2px] border-black text-rose-900 text-xs font-black shadow-[2px_2px_0px_0px_#000]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* User ID Field with Auto-Generator */}
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-black uppercase text-black dark:text-slate-300">
                  CUSTOM USER ID <span className="text-rose-600">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleGenerateId}
                  className="text-[11px] font-black text-[#3b82f6] hover:underline flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" /> AUTO-GENERATE ID
                </button>
              </div>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value.toUpperCase())}
                placeholder="e.g. BLF101, BLF102"
                className="w-full neo-input uppercase font-mono font-black text-xl text-[#3b82f6]"
                required
              />
              <p className="text-[10px] font-mono font-bold text-slate-500 mt-1">
                Unique credential for daily sign in. Save your User ID.
              </p>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-black uppercase text-black dark:text-slate-300 mb-1">
                FULL NAME <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full neo-input text-sm"
                required
              />
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-black uppercase text-black dark:text-slate-300 mb-1">
                PHONE NUMBER <span className="text-rose-600">*</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full neo-input text-sm font-mono"
                required
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-xs font-black uppercase text-black dark:text-slate-300 mb-1">
                DEPARTMENT <span className="text-rose-600">*</span>
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full neo-input text-sm font-bold"
                required
              >
                {DEPARTMENTS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Designation */}
            <div>
              <label className="block text-xs font-black uppercase text-black dark:text-slate-300 mb-1">
                DESIGNATION <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. Field Officer, Coordinator"
                className="w-full neo-input text-sm"
                required
              />
            </div>

            {/* Address */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-black uppercase text-black dark:text-slate-300 mb-1">
                FIELD OFFICE / RESIDENTIAL ADDRESS
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="City, District, State..."
                className="w-full neo-input text-sm"
              />
            </div>

          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t-[2.5px] border-black">
            <button
              type="button"
              onClick={onClose}
              className="neo-pill-btn bg-white text-black py-2 px-4 text-xs"
            >
              CANCEL
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="neo-pill-btn neo-pill-teal py-2 px-5 text-xs flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>REGISTER & LOG IN</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
