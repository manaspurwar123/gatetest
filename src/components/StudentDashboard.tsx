import React, { useState, useEffect } from 'react';
import { getTests, getTestAttempts, deleteAttempt } from '../store';
import { Test, TestAttempt } from '../types';
import { Play, FileText, BarChart3, Clock, CheckCircle, Trash2, Trophy, Sparkles, UploadCloud, Search, GraduationCap, Calculator } from 'lucide-react';

export default function StudentDashboard({ onNavigate, onStartTest, onViewResult }: { onNavigate: (page: string) => void, onStartTest: (t: Test) => void, onViewResult: (a: TestAttempt) => void }) {
  const [tests, setTests] = useState<Test[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const refreshData = () => {
    const allTests = getTests().filter(t => t.published);
    setTests(allTests);
    setAttempts(getTestAttempts().sort((a, b) => b.startTime - a.startTime));
  };

  useEffect(() => {
    refreshData();
  }, []);

  const getTestScore = (testId: string) => {
    const attempt = attempts.find(a => a.testId === testId && a.completed);
    return attempt ? attempt.score.toFixed(2) : null;
  };

  const handleDeleteAttempt = (id: string) => {
    deleteAttempt(id);
    refreshData();
  };

  const getRank = (attempt: TestAttempt) => {
    if (!attempt.completed) return '-';
    const allAttempts = getTestAttempts().filter(a => a.testId === attempt.testId && a.completed);
    allAttempts.sort((a, b) => b.score - a.score);
    const rank = allAttempts.findIndex(a => a.id === attempt.id) + 1;
    return `${rank} / ${allAttempts.length}`;
  };

  const filteredTests = tests.filter(test => 
    test.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    test.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
      {/* Website Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-6 md:p-10 mb-10 shadow-xl border border-blue-900/50">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold px-3.5 py-1.5 rounded-full mb-4 backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            Official GATE CBT Simulator & AI Question Engine
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
            Master Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">GATE Exam</span> Preparation
          </h1>

          <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-8">
            Experience real Computer Based Testing (CBT) environment complete with official exam marking rules (0 negative marking for TCS NQT, standard GATE rules), Scientific Calculator, timer, and instant AI PDF paper extraction.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <a 
              href="#available-tests"
              className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              Explore Mock Tests
            </a>

            <button
              onClick={() => onNavigate('admin')}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all backdrop-blur-sm"
            >
              <UploadCloud className="w-4 h-4 text-blue-300" />
              Upload Question Paper PDF
            </button>
          </div>
        </div>

        {/* Hero Features Bar */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4 text-slate-300 text-xs">
          <div className="flex items-center gap-2.5 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400 shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">{tests.length} Active</p>
              <p className="text-slate-400 text-[11px]">Published Mock Papers</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">CBT Ready</p>
              <p className="text-slate-400 text-[11px]">Scientific Calculator</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400 shrink-0">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">{attempts.length} Logged</p>
              <p className="text-slate-400 text-[11px]">Attempt Analytics</p>
            </div>
          </div>
        </div>
      </div>

      {/* Available Tests Section */}
      <div id="available-tests" className="mb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-6 h-6 text-blue-600" />
              Available Practice Mock Tests
            </h2>
            <p className="text-slate-500 text-sm mt-0.5">Select a published exam to begin your computer-based practice test</p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search tests or subjects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            />
          </div>
        </div>
        
        {filteredTests.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center shadow-sm">
            <p className="text-slate-500 font-medium mb-2">No tests found matching your search.</p>
            <p className="text-xs text-slate-400">Try uploading a PDF question paper in Admin or reset search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTests.map(test => {
              const score = getTestScore(test.id);
              return (
                <div key={test.id} className="bg-white border border-slate-200/90 rounded-2xl p-6 hover:shadow-xl hover:border-blue-300 transition-all flex flex-col group">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">{test.title}</h3>
                    <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-md border border-blue-100 shrink-0">
                      CBT
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 font-medium mb-4">{test.subject}</p>
                  
                  <div className="flex items-center gap-4 text-xs text-slate-600 mb-6 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-1.5 font-medium">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {test.durationMinutes} mins
                    </div>
                    <div className="flex items-center gap-1.5 font-medium">
                      <CheckCircle className="w-4 h-4 text-slate-400" />
                      {test.questions.length} Questions
                    </div>
                  </div>
                  
                  <div className="mt-auto pt-2 flex items-center justify-between border-t border-slate-100">
                    {score !== null ? (
                      <div className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                        Score: {score}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 font-medium">Not Attempted</div>
                    )}
                    
                    <button 
                      onClick={() => onStartTest(test)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-colors shadow-sm shadow-blue-500/20"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {score !== null ? 'Retake Exam' : 'Start Practice'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Attempts Section */}
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-purple-600" />
            Performance & Attempt Analytics
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">Review your previous exam attempts, ranks, and detailed solutions</p>
        </div>
        
        {attempts.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center shadow-sm">
            <p className="text-slate-500">You haven't taken any mock tests yet. Select a test above to start practicing!</p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="p-4">Test Name</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Score</th>
                    <th className="p-4">Rank</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attempts.map(attempt => {
                    const test = getTests().find(t => t.id === attempt.testId);
                    if (!test) return null;
                    return (
                      <tr key={attempt.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4 font-semibold text-slate-900 text-sm">{test.title}</td>
                        <td className="p-4 text-xs text-slate-500">{new Date(attempt.startTime).toLocaleDateString()}</td>
                        <td className="p-4">
                          {attempt.completed ? (
                            <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md text-xs border border-emerald-200">
                              {attempt.score.toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md text-xs font-semibold border border-amber-200">
                              Incomplete
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          {attempt.completed ? (
                            <span className="inline-flex items-center gap-1.5 font-bold text-xs text-purple-700 bg-purple-50 px-2.5 py-1 rounded-md border border-purple-200">
                              <Trophy className="w-3.5 h-3.5 text-purple-500" />
                              {getRank(attempt)}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">-</span>
                          )}
                        </td>
                        <td className="p-4 text-right flex items-center justify-end gap-3">
                          {attempt.completed && (
                            <button 
                              onClick={() => onViewResult(attempt)}
                              className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg font-bold text-xs transition-colors border border-blue-200"
                            >
                              View Analysis
                            </button>
                          )}
                          <button 
                            onClick={() => handleDeleteAttempt(attempt.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Attempt"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
