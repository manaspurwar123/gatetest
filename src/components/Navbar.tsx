import React from 'react';
import { GraduationCap, FileUp, BarChart3, Shield, Sparkles, BookOpen, Clock, Calculator } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: any) => void;
}

export default function Navbar({ currentView, onNavigate }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      {/* Top Banner Ticker */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
            <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
              GATE 2026 Ready
            </span>
            <span className="text-blue-100 font-medium text-xs truncate">
              ⚡ Upload any GATE PDF question paper & convert to live CBT mock exam!
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-slate-300 text-xs shrink-0">
            <span className="flex items-center gap-1"><Calculator className="w-3.5 h-3.5 text-blue-400" /> Virtual Calculator</span>
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-emerald-400" /> Real CBT Timer</span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div 
          onClick={() => onNavigate('student')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-slate-900 font-sans">GATE Prep <span className="text-blue-600">AI</span></span>
              <span className="text-[10px] font-semibold bg-blue-100 text-blue-700 px-1.5 py-0.2 rounded border border-blue-200 uppercase">CBT</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium hidden sm:block">Computer Based Mock Test & AI PDF Portal</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
          <button
            onClick={() => onNavigate('student')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              currentView === 'student'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Mock Tests
          </button>

          <button
            onClick={() => onNavigate('admin')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              currentView === 'admin'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <FileUp className="w-4 h-4 text-emerald-600" />
            AI PDF Extractor & Admin
          </button>
        </nav>

        {/* Action Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate(currentView === 'admin' ? 'student' : 'admin')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all shadow-sm ${
              currentView === 'admin'
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            <Shield className="w-4 h-4" />
            {currentView === 'admin' ? 'Go to Student Portal' : 'Admin & PDF Upload'}
          </button>
        </div>
      </div>
    </header>
  );
}
