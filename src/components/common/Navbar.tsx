import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { isSupabaseConnected } from '../../services/supabase';
import { SupabaseConfigModal } from './SupabaseConfigModal';
import { QrCodeModal } from './QrCodeModal';
import { Shield, Sun, Moon, LogOut, HeartHandshake, User as UserIcon, Database, Star, Share2 } from 'lucide-react';

interface NavbarProps {
  currentTab: 'dashboard' | 'admin';
  setCurrentTab: (tab: 'dashboard' | 'admin') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const { user, logout, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [dbConnected, setDbConnected] = useState(() => isSupabaseConnected());

  const handleConfigSaved = () => {
    setDbConnected(isSupabaseConnected());
    refreshUser();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white dark:bg-slate-900 border-b-[3px] border-black">
      
      {/* Top Black Announcement Marquee Bar with User Requested Credits */}
      <div className="bg-black text-white py-1.5 overflow-hidden border-b border-black text-xs font-mono font-bold tracking-wider">
        <div className="animate-marquee whitespace-nowrap flex items-center gap-6">
          <span className="flex items-center gap-2 uppercase">
            PROGRAM MANAGER : AKSHAYA <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          </span>
          <span>★</span>
          <span className="uppercase text-teal-300">PAGE MADE BY MOHAMMED AFKAR M A</span>
          <span>★</span>
          <span className="uppercase text-amber-300">TEAM ELECTROSPARKZZ</span>
          <span>★</span>
          <span className="uppercase">BETTER LIFE FOUNDATION INDIA ATTENDANCE SYSTEM</span>
          <span>★</span>
          <span className="flex items-center gap-2 uppercase">
            PROGRAM MANAGER : AKSHAYA <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          </span>
          <span>★</span>
          <span className="uppercase text-teal-300">PAGE MADE BY MOHAMMED AFKAR M A</span>
          <span>★</span>
          <span className="uppercase text-amber-300">TEAM ELECTROSPARKZZ</span>
        </div>
      </div>

      {/* Main Navbar Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between">
        
        {/* Brand Circular Badge Logo */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-[2.5px] border-black bg-white p-1 shadow-[3px_3px_0px_0px_#000] flex items-center justify-center">
              <div className="w-full h-full rounded-full border border-dashed border-slate-400 flex items-center justify-center text-teal-600 font-black text-xs text-center leading-none">
                <HeartHandshake className="w-6 h-6 text-teal-600" />
              </div>
            </div>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 block">
              Better Life Foundation India
            </span>
            <h1 className="font-black text-xl tracking-tight italic text-black dark:text-white uppercase leading-none">
              ATTENDANCE PORTAL
            </h1>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          
          {/* Share & QR Code Button */}
          <button
            onClick={() => setIsQrModalOpen(true)}
            className="neo-pill-btn py-1.5 px-3 text-[10px] bg-white text-black"
            title="Share Page & Scan QR Code"
          >
            <Share2 className="w-3.5 h-3.5 text-[#3b82f6]" />
            <span>SHARE & QR</span>
          </button>

          {/* Supabase Status Button */}
          <button
            onClick={() => setIsSupabaseModalOpen(true)}
            className={`hidden sm:flex neo-pill-btn py-1.5 px-3 text-[10px] ${
              dbConnected ? 'bg-emerald-400 text-black' : 'bg-slate-100 text-black'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>{dbConnected ? 'Supabase Live' : 'Setup DB'}</span>
          </button>

          {/* Admin Role Switcher */}
          {user && user.role === 'admin' && (
            <div className="flex border-[2px] border-black rounded-full bg-white dark:bg-slate-800 p-0.5 shadow-[2px_2px_0px_0px_#000]">
              <button
                onClick={() => setCurrentTab('dashboard')}
                className={`px-3 py-1 rounded-full text-xs font-black uppercase transition-all ${
                  currentTab === 'dashboard'
                    ? 'bg-black text-white'
                    : 'text-black dark:text-white'
                }`}
              >
                User View
              </button>
              <button
                onClick={() => setCurrentTab('admin')}
                className={`px-3 py-1 rounded-full text-xs font-black uppercase transition-all flex items-center gap-1 ${
                  currentTab === 'admin'
                    ? 'bg-[#3b82f6] text-white'
                    : 'text-black dark:text-white'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Admin Panel
              </button>
            </div>
          )}

          {/* User Badge */}
          {user && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border-[2px] border-black bg-white dark:bg-slate-800 shadow-[2px_2px_0px_0px_#000]">
              {user.profilePhoto ? (
                <img src={user.profilePhoto} alt={user.fullName} className="w-6 h-6 rounded-full border border-black object-cover" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-[#3b82f6] text-white flex items-center justify-center font-black text-[10px]">
                  <UserIcon className="w-3.5 h-3.5" />
                </div>
              )}
              <div className="text-left leading-none">
                <div className="text-xs font-black text-black dark:text-white">{user.fullName}</div>
                <div className="text-[9px] font-mono font-bold text-slate-500">{user.userId}</div>
              </div>
            </div>
          )}

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full border-[2px] border-black bg-white dark:bg-slate-800 shadow-[2px_2px_0px_0px_#000] flex items-center justify-center hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>

          {/* Logout */}
          {user && (
            <button
              onClick={logout}
              className="neo-pill-btn bg-rose-500 text-white py-1.5 px-3 text-[10px] hover:bg-rose-600"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          )}

        </div>

      </div>

      <SupabaseConfigModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConfigSaved={handleConfigSaved}
      />

      <QrCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
      />
    </header>
  );
};
