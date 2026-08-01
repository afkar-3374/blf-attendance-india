import React, { useState, useEffect } from 'react';
import { getSavedSupabaseConfig, saveSupabaseConfig, isSupabaseConnected } from '../../services/supabase';
import { Database, CheckCircle2, AlertTriangle, X, Save, Key, Link as LinkIcon } from 'lucide-react';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({ isOpen, onClose, onConfigSaved }) => {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      const config = getSavedSupabaseConfig();
      setUrl(config.url);
      setAnonKey(config.anonKey);
      setIsConnected(isSupabaseConnected());
      setMessage('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !anonKey.trim()) {
      saveSupabaseConfig('', '');
      setIsConnected(false);
      setMessage('Supabase connection cleared. Using local storage fallback.');
    } else {
      saveSupabaseConfig(url, anonKey);
      setIsConnected(true);
      setMessage('Supabase configuration saved! Connected to live backend database.');
    }

    onConfigSaved();
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
      <div className="glass-card w-full max-w-lg p-6 sm:p-8 relative shadow-2xl border-teal-500/30">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white shadow-lg shadow-teal-500/20">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 dark:text-white">
                Supabase Database Connection
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Connect live Supabase database for real-time attendance tracking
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

        {/* Status Indicator */}
        <div className={`mt-4 p-3 rounded-xl border text-xs font-semibold flex items-center gap-2.5 ${
          isConnected
            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
        }`}>
          {isConnected ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Status: Connected to Supabase Database</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Status: Local Mode (Enter Supabase credentials below to activate live backend)</span>
            </>
          )}
        </div>

        {message && (
          <div className="mt-3 p-3 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 text-teal-700 dark:text-teal-300 text-xs font-bold">
            {message}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <LinkIcon className="w-3.5 h-3.5 text-teal-500" />
              Supabase Project URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://xyzcompany.supabase.co"
              className="w-full glass-input text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-teal-500" />
              Supabase Anon API Key
            </label>
            <input
              type="text"
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR..."
              className="w-full glass-input text-xs font-mono"
            />
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Note: Execute the provided <code className="font-bold text-teal-500">supabase_schema.sql</code> script in your Supabase SQL Editor to create the required tables.
          </p>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/60 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Close
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-xs font-bold shadow flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" /> Save & Reconnect
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
