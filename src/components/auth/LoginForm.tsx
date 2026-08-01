import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { RegisterModal } from './RegisterModal';
import { UserCheck, UserPlus, AlertCircle, Calendar, ArrowUpRight, HeartHandshake, Sparkles, Award, Code, Users, ExternalLink, Globe } from 'lucide-react';

export const LoginForm: React.FC = () => {
  const [userIdInput, setUserIdInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!userIdInput.trim()) {
      setErrorMessage('Please enter your unique User ID.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(userIdInput);
    setIsSubmitting(false);

    if (!result.success && result.message) {
      setErrorMessage(result.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 py-2 sm:py-4 px-2 sm:px-4">
      
      {/* 1. Main Hero Banner */}
      <div className="neo-box-blue p-5 sm:p-10 relative overflow-hidden">
        <div className="space-y-3 sm:space-y-4">
          <div className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest text-blue-100 flex items-center gap-1.5 sm:gap-2">
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
            OFFICIAL PLATFORM • BETTER LIFE FOUNDATION INDIA
          </div>

          <div className="space-y-1 sm:space-y-2">
            <h2 className="text-2xl sm:text-5xl font-black italic tracking-tighter uppercase text-white leading-none">
              BETTER LIFE
            </h2>
            
            <div className="inline-block transform -rotate-1 bg-white border-[2.5px] sm:border-[3px] border-black px-3 sm:px-4 py-0.5 sm:py-1 shadow-[3px_3px_0px_0px_#000] sm:shadow-[4px_4px_0px_0px_#000]">
              <span className="text-xl sm:text-4xl font-black italic tracking-tight text-black uppercase">
                FOUNDATION
              </span>
            </div>

            <h2 className="text-2xl sm:text-5xl font-black italic tracking-tighter uppercase text-white leading-none block">
              INDIA
            </h2>
          </div>

          <div className="flex items-center gap-2 pt-1 sm:pt-2 text-[10px] sm:text-xs font-mono font-extrabold text-blue-100">
            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-white animate-ping" />
            <span>● COMMUNITY PULSE • ACTIVE ATTENDANCE SYSTEM</span>
          </div>
        </div>
      </div>

      {/* 2. Login Form & Registration Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        
        {/* Left: Login Box */}
        <div className="neo-box p-5 sm:p-8 space-y-5 sm:space-y-6 bg-white dark:bg-slate-900">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-black uppercase text-slate-500">SIGN IN PORTAL</span>
            <h3 className="text-xl sm:text-2xl font-black italic uppercase text-black dark:text-white">
              USER ID LOGIN
            </h3>
            <p className="text-xs font-bold text-slate-500">
              No password required. Enter your unique assigned User ID.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-100 border-[2px] border-black text-rose-900 text-xs font-bold flex items-start gap-2 shadow-[2px_2px_0px_0px_#000]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-black dark:text-slate-300 mb-1.5">
                USER ID <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-black">
                  <UserCheck className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={userIdInput}
                  onChange={(e) => setUserIdInput(e.target.value.toUpperCase())}
                  placeholder="e.g. BLF101, BLF102"
                  className="w-full neo-input pl-10 uppercase font-mono font-black text-base sm:text-lg"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full neo-pill-btn neo-pill-primary py-3 text-xs sm:text-sm tracking-wider flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>SIGN IN TO ATTENDANCE</span>
                  <ArrowUpRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-3 sm:pt-4 border-t-[2px] border-black">
            <button
              type="button"
              onClick={() => setIsRegisterOpen(true)}
              className="neo-pill-btn bg-emerald-400 text-black w-full py-2.5 text-xs flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>CREATE NEW USER ID ACCOUNT</span>
            </button>
          </div>

        </div>

        {/* Right: Upcoming Program Preview Card */}
        <div className="neo-box-mint p-5 sm:p-8 flex flex-col justify-between space-y-5 sm:space-y-6">
          
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-[2px] border-black bg-white p-1 flex items-center justify-center overflow-hidden">
                {!logoError ? (
                  <img
                    src="/logo.png"
                    alt="Better Life Foundation Logo"
                    className="w-full h-full object-contain"
                    onError={() => setLogoError(true)}
                  />
                ) : (
                  <HeartHandshake className="w-5 h-5 text-teal-600" />
                )}
              </div>
              <span className="text-[9px] sm:text-[10px] font-mono font-black uppercase tracking-widest text-slate-600">
                BETTER LIFE FOUNDATION INDIA
              </span>
            </div>

            <div className="space-y-1">
              <h4 className="text-lg sm:text-xl font-black uppercase text-black leading-tight">
                UPCOMING PROGRAM:
              </h4>
              <h3 className="text-xl sm:text-3xl font-black uppercase text-[#3b82f6] leading-none">
                NATIONAL NUTRITIONAL CONCLAVE 2026
              </h3>
            </div>

            <div className="flex flex-col gap-1 text-xs font-bold font-mono text-slate-700">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-black" />
                <span>CONCLAVE 2026 • INDIA</span>
              </div>
              <div className="flex items-center gap-2 text-teal-700">
                <Globe className="w-4 h-4 text-teal-700" />
                <a
                  href="https://nutritionconclave.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-teal-900 font-extrabold"
                >
                  nutritionconclave.org
                </a>
              </div>
            </div>
          </div>

          <div>
            <a
              href="https://nutritionconclave.org"
              target="_blank"
              rel="noopener noreferrer"
              className="neo-pill-btn bg-white text-black py-2.5 px-5 text-xs inline-flex items-center gap-2 hover:bg-slate-100"
            >
              <span>VISIT CONCLAVE WEBSITE</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

        </div>

      </div>

      {/* 3. Team ElectroSparkzz & Better Life Foundation Roles Box */}
      <div className="neo-box p-5 sm:p-6 bg-amber-300 border-[3px] border-black text-black shadow-[4px_4px_0px_0px_#000] sm:shadow-[6px_6px_0px_0px_#000] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-black text-white flex items-center justify-center font-black">
              <Award className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300" />
            </div>
            <div>
              <span className="text-[9px] sm:text-[10px] font-mono font-black uppercase tracking-widest block text-slate-800">
                BETTER LIFE FOUNDATION INDIA
              </span>
              <h4 className="text-lg sm:text-xl font-black italic uppercase leading-tight text-black">
                PROGRAM MANAGEMENT & DEV CREDITS
              </h4>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 text-xs font-mono font-black">
            <div className="bg-white border-[2px] border-black px-3 py-1.5 rounded-lg shadow-[2px_2px_0px_0px_#000] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#3b82f6]" />
              <span>BLF PROGRAM MANAGER: AKSHAYA</span>
            </div>
            
            <a
              href="https://afkar-3374.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white border-[2px] border-black px-3 py-1.5 rounded-lg shadow-[2px_2px_0px_0px_#000] flex items-center gap-2 hover:bg-slate-100 transition-colors text-black"
            >
              <Code className="w-4 h-4 text-emerald-600" />
              <span>DEV: MOHAMMED AFKAR M A (ELECTROSPARKZZ)</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-auto sm:ml-0" />
            </a>
          </div>
        </div>
      </div>

      {/* 4. Footer Inspiration & Social Icons */}
      <div className="neo-box p-6 sm:p-8 text-center space-y-5 sm:space-y-6 bg-white dark:bg-slate-900">
        <div className="space-y-1">
          <div className="text-xl sm:text-3xl font-black italic tracking-tight uppercase text-black dark:text-white">
            BE THE CHANGE
          </div>
          <p className="text-xs font-mono font-extrabold uppercase text-slate-500">
            — GANDHI
          </p>
        </div>

        {/* Social Icons */}
        <div className="flex items-center justify-center gap-2.5 sm:gap-3 flex-wrap">
          <a
            href="#instagram"
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 border-[2.5px] border-black text-white flex items-center justify-center shadow-[2.5px_2.5px_0px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_0px_#000] transition-all font-black text-xs"
            title="Instagram"
          >
            IG
          </a>
          <a
            href="#whatsapp"
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-500 border-[2.5px] border-black text-white flex items-center justify-center shadow-[2.5px_2.5px_0px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_0px_#000] transition-all font-black text-xs"
            title="WhatsApp"
          >
            WA
          </a>
          <a
            href="#facebook"
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-600 border-[2.5px] border-black text-white flex items-center justify-center shadow-[2.5px_2.5px_0px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_0px_#000] transition-all font-black text-xs"
            title="Facebook"
          >
            FB
          </a>
          <a
            href="https://afkar-3374.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-sky-600 border-[2.5px] border-black text-white flex items-center justify-center shadow-[2.5px_2.5px_0px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_0px_#000] transition-all font-black text-xs"
            title="GitHub / Website"
          >
            GH
          </a>
          <a
            href="https://nutritionconclave.org"
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-teal-600 border-[2.5px] border-black text-white flex items-center justify-center shadow-[2.5px_2.5px_0px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_0px_#000] transition-all font-black text-xs"
            title="National Nutritional Conclave 2026"
          >
            NC
          </a>
        </div>

        <div className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">
          CONNECT WITH US • BETTER LIFE FOUNDATION INDIA • NUTRITIONCONCLAVE.ORG
        </div>
      </div>

      {/* Modals */}
      <RegisterModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />

    </div>
  );
};
