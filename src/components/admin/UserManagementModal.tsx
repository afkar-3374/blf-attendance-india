import React, { useState, useEffect } from 'react';
import type { User, UserStatus, UserRole } from '../../types/attendance';
import { createUser, updateUser } from '../../services/storage';
import { UserPlus, X, Save } from 'lucide-react';

interface UserManagementModalProps {
  userToEdit: User | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const DEPARTMENTS = [
  'Rural Development',
  'Women Empowerment',
  'Healthcare',
  'Child Education',
  'Disaster Relief',
  'Management',
  'Finance & Accounts',
  'Field Operations'
];

export const UserManagementModal: React.FC<UserManagementModalProps> = ({
  userToEdit,
  isOpen,
  onClose,
  onSuccess
}) => {
  const [userId, setUserId] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [designation, setDesignation] = useState('');
  const [address, setAddress] = useState('');
  const [dateJoined, setDateJoined] = useState(() => new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<UserStatus>('Active');
  const [role, setRole] = useState<UserRole>('user');
  const [profilePhoto, setProfilePhoto] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (userToEdit) {
      setUserId(userToEdit.userId);
      setFullName(userToEdit.fullName);
      setPhone(userToEdit.phone);
      setDepartment(userToEdit.department);
      setDesignation(userToEdit.designation);
      setAddress(userToEdit.address);
      setDateJoined(userToEdit.dateJoined);
      setStatus(userToEdit.status);
      setRole(userToEdit.role);
      setProfilePhoto(userToEdit.profilePhoto || '');
    } else {
      setUserId('');
      setFullName('');
      setPhone('');
      setDepartment(DEPARTMENTS[0]);
      setDesignation('');
      setAddress('');
      setDateJoined(new Date().toISOString().split('T')[0]);
      setStatus('Active');
      setRole('user');
      setProfilePhoto('');
    }
    setErrorMsg('');
  }, [userToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!userId.trim() || !fullName.trim() || !phone.trim() || !designation.trim()) {
      setErrorMsg('Please fill in all required user details.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (userToEdit) {
        await updateUser(userToEdit.id, {
          fullName,
          phone,
          department,
          designation,
          address,
          dateJoined,
          status,
          role,
          profilePhoto
        });
      } else {
        await createUser({
          userId: userId.trim().toUpperCase(),
          fullName,
          phone,
          department,
          designation,
          address,
          dateJoined,
          status,
          role,
          profilePhoto
        });
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400">
              <UserPlus className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                {userToEdit ? `Edit User (${userToEdit.userId})` : 'Create New User'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Better Life Foundation India • User Directory Management
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* User ID */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Custom User ID <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value.toUpperCase())}
                placeholder="e.g. BLF006"
                disabled={!!userToEdit}
                className="w-full glass-input uppercase font-mono font-bold text-sm"
                required
              />
              <p className="text-[10px] text-slate-400 mt-1">Must be unique across the foundation.</p>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ramesh Chandra"
                className="w-full glass-input text-sm"
                required
              />
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full glass-input text-sm"
                required
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Department <span className="text-rose-500">*</span>
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full glass-input text-sm font-semibold"
                required
              >
                {DEPARTMENTS.map(d => (
                  <option key={d} value={d} className="dark:bg-slate-900">{d}</option>
                ))}
              </select>
            </div>

            {/* Designation */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Designation <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. Field Specialist"
                className="w-full glass-input text-sm"
                required
              />
            </div>

            {/* Date Joined */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Date Joined <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={dateJoined}
                onChange={(e) => setDateJoined(e.target.value)}
                className="w-full glass-input text-sm font-mono"
                required
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Status <span className="text-rose-500">*</span>
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as UserStatus)}
                className="w-full glass-input text-sm font-bold"
              >
                <option value="Active" className="text-emerald-600 font-bold dark:bg-slate-900">Active</option>
                <option value="Inactive" className="text-rose-600 font-bold dark:bg-slate-900">Inactive</option>
              </select>
            </div>

            {/* System Role */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                System Access Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full glass-input text-sm font-bold"
              >
                <option value="user" className="dark:bg-slate-900">Staff User</option>
                <option value="admin" className="dark:bg-slate-900">Administrator</option>
              </select>
            </div>

            {/* Address */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Full Residential / Office Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Address details..."
                className="w-full glass-input text-sm"
              />
            </div>

            {/* Profile Photo URL */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Profile Photo Image URL <span className="text-slate-400">(Optional)</span>
              </label>
              <input
                type="url"
                value={profilePhoto}
                onChange={(e) => setProfilePhoto(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full glass-input text-sm"
              />
            </div>

          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/60 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-xs shadow-lg shadow-teal-500/20 transition-all flex items-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{userToEdit ? 'Save Changes' : 'Create User'}</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
