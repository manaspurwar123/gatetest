import React from 'react';
import { GraduationCap, Sparkles, CheckCircle, Shield, Calculator, Clock, FileText } from 'lucide-react';

export default function Footer({ onNavigate }: { onNavigate: (page: string) => void }) {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Col 1: Platform Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                <GraduationCap className="w-6 h-6" />
              </div>
              <span className="font-extrabold text-xl text-white">GATE Prep <span className="text-blue-400">AI</span></span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Official GATE Computer Based Test (CBT) simulator with real-time scientific calculator, AI PDF question paper parser, and instant subject performance analytics.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">Quick Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('student')} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  🎓 Live Mock Tests
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  📄 Upload Question Paper PDF
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  ⚙️ Admin Test Manager
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Key Features */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">CBT System Features</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-blue-400" /> GATE Scientific Calculator (+/- log exp sin cos)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-blue-400" /> Exam Rules (0 Negative Marking for TCS NQT)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-blue-400" /> Question Palette & Review Flags
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-blue-400" /> Instant PDF Extractor
              </li>
            </ul>
          </div>

          {/* Col 4: Branches Covered */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">Supported Engineering Branches</h4>
            <div className="flex flex-wrap gap-1.5">
              {['CS & IT', 'Mechanical (ME)', 'Electrical (EE)', 'ECE', 'Civil (CE)', 'Data Science (DA)', 'General Aptitude'].map((branch) => (
                <span key={branch} className="bg-slate-800 text-slate-300 text-[11px] px-2.5 py-1 rounded-md border border-slate-700/80">
                  {branch}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} GATE Prep AI. Designed for GATE Aspirants. All CBT simulator workflows preserved.</p>
          <div className="flex items-center gap-4">
            <span className="text-slate-400 font-medium">Computer-Based Test Simulator v2.5</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
