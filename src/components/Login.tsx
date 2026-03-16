import React from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { LogIn, Palette, Sparkles } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-50" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-50" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-white/80 backdrop-blur-xl p-12 rounded-[2.5rem] shadow-2xl border border-white max-w-md w-full text-center"
      >
        <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-lg shadow-indigo-200 rotate-3">
          <Palette className="text-white" size={40} />
        </div>
        
        <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">
          سوان غاليري
          <span className="block text-lg font-medium text-slate-500 mt-2">نظام إدارة الطلبات الفني</span>
        </h1>

        <p className="text-slate-600 mb-10 leading-relaxed">
          مرحباً بك مجدداً! يرجى تسجيل الدخول للوصول إلى لوحة التحكم الخاصة بك ومتابعة الإبداع.
        </p>

        <button 
          onClick={login}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-5 px-8 rounded-2xl transition-all flex items-center justify-center gap-4 shadow-xl shadow-slate-200 group"
        >
          <LogIn className="group-hover:translate-x-1 transition-transform" size={24} />
          تسجيل الدخول بواسطة جوجل
        </button>

        <div className="mt-12 flex items-center justify-center gap-2 text-xs text-slate-400 font-medium uppercase tracking-widest">
          <Sparkles size={14} />
          Powered by Swan Gallery Tech
        </div>
      </motion.div>
    </div>
  );
}
