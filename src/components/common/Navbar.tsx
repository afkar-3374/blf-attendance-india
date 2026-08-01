import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { QrCodeModal } from './QrCodeModal';
import { Shield, Sun, Moon, LogOut, HeartHandshake, User as UserIcon, Star, Share2, Download } from 'lucide-react';

interface NavbarProps {
  currentTab: 'dashboard' | 'admin';
  setCurrentTab: (tab: 'dashboard' | 'admin') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { canInstall, installPWA } = usePWAInstall();

  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-white dark:bg-slate-900 text-black dark:text-white border-b-[3px] border-black transition-colors duration-200">
      
      {/* Top Announcement Marquee Bar */}
      <div className="bg-black text-white py-1.5 overflow-hidden border-b border-black text-[11px] sm:text-xs font-mono font-bold tracking-wider">
        <div className="animate-marquee whitespace-nowrap flex items-center gap-6">
          <span className="flex items-center gap-2 uppercase text-amber-300">
            BLF PROGRAM MANAGER : AKSHAYA <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          </span>
          <span>★</span>
          <span className="uppercase text-teal-300">UPCOMING: NATIONAL NUTRITIONAL CONCLAVE 2026 (NUTRITIONCONCLAVE.ORG)</span>
          <span>★</span>
          <span className="uppercase text-sky-300">DEVELOPED BY MOHAMMED AFKAR M A (ELECTROSPARKZZ)</span>
          <span>★</span>
          <span className="uppercase">BETTER LIFE FOUNDATION INDIA</span>
          <span>★</span>
          <span className="flex items-center gap-2 uppercase text-amber-300">
            BLF PROGRAM MANAGER : AKSHAYA <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          </span>
          <span>★</span>
          <span className="uppercase text-teal-300">UPCOMING: NATIONAL NUTRITIONAL CONCLAVE 2026 (NUTRITIONCONCLAVE.ORG)</span>
        </div>
      </div>

      {/* Main Navbar Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-8 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2">
        
        {/* Official Brand Logo */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-[2px] sm:border-[2.5px] border-black bg-white p-0.5 sm:p-1 shadow-[2px_2px_0px_0px_#000] sm:shadow-[3px_3px_0px_0px_#000] flex items-center justify-center overflow-hidden">
              {!logoError ? (
                <img
                  src="/logo.png"
                  alt="Better Life Foundation India Logo"
                  className="w-full h-full object-contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="w-full h-full rounded-full border border-dashed border-slate-400 flex items-center justify-center text-teal-600 font-black text-xs text-center leading-none">
                  <HeartHandshake className="w-5 h-5 sm:w-6 sm:h-6 text-teal-600" />
                </div>
              )}
            </div>
          </div>
          <div>
            <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400 block leading-tight">
              Better Life Foundation India
            </span>
            <h1 className="font-black text-base sm:text-xl tracking-tight italic text-black dark:text-white uppercase leading-none">
              ATTENDANCE PORTAL
            </h1>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          
          {/* PWA Direct Install App Button */}
          {canInstall && (
            <button
              onClick={installPWA}
              className="neo-pill-btn neo-pill-teal py-1 px-2.5 sm:px-3 text-[10px] sm:text-xs animate-bounce"
              title="Install Better Life Foundation Attendance App on Home Screen"
            >
              <Download className="w-3.5 h-3.5" />
              <span>INSTALL APP</span>
            </button>
          )}

          {/* Share & QR Code Button */}
          <button
            onClick={() => setIsQrModalOpen(true)}
            className="neo-pill-btn py-1 px-2.5 sm:px-3 text-[10px] sm:text-xs bg-white text-black dark:bg-slate-800 dark:text-white"
            title="Share Page & Scan QR Code"
          >
            <Share2 className="w-3.5 h-3.5 text-[#3b82f6]" />
            <span>SHARE & QR</span>
          </button>

          {/* Admin Role Switcher */}
          {user && user.role === 'admin' && (
            <div className="flex border-[2px] border-black rounded-full bg-white dark:bg-slate-800 p-0.5 shadow-[2px_2px_0px_0px_#000]">
              <button
                onClick={() => setCurrentTab('dashboard')}
                className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase transition-all ${
                  currentTab === 'dashboard'
                    ? 'bg-black text-white'
                    : 'text-black dark:text-white'
                }`}
              >
                User View
              </button>
              <button
                onClick={() => setCurrentTab('admin')}
                className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase transition-all flex items-center gap-1 ${
                  currentTab === 'admin'
                    ? 'bg-[#2563eb] text-white'
                    : 'text-black dark:text-white'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Admin
              </button>
            </div>
          )}

          {/* User Badge */}
          {user && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border-[2px] border-black bg-white dark:bg-slate-800 shadow-[2px_2px_0px_0px_#000]">
              {user.profilePhoto ? (
                <img src={user.profilePhoto} alt={user.fullName} className="w-6 h-6 rounded-full border border-black object-cover" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-[#2563eb] text-white flex items-center justify-center font-black text-[10px]">
                  <UserIcon className="w-3.5 h-3.5" />
                </div>
              )}
              <div className="text-left leading-none">
                <div className="text-xs font-black text-black dark:text-white">{user.fullName}</div>
                <div className="text-[9px] font-mono font-bold text-slate-500 dark:text-slate-400">{user.userId}</div>
              </div>
            </div>
          )}

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border-[2px] border-black bg-amber-300 dark:bg-slate-800 text-black dark:text-amber-400 shadow-[2px_2px_0px_0px_#000] flex items-center justify-center hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-900" />}
          </button>

          {/* Logout */}
          {user && (
            <button
              onClick={logout}
              className="neo-pill-btn bg-rose-500 text-white py-1 px-2.5 sm:px-3 text-[10px] sm:text-xs hover:bg-rose-600"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          )}

        </div>

      </div>

      <QrCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
      />
    </header>
  );
};
