/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminDashboard from './components/AdminDashboard';
import StudentDashboard from './components/StudentDashboard';
import TestEngine from './components/TestEngine';
import ResultAnalysis from './components/ResultAnalysis';
import { Test, TestAttempt } from './types';
import { getTests } from './store';
import { INITIAL_TESTS } from './data/initialTests';

export default function App() {
  const [currentView, setCurrentView] = useState<'student' | 'admin' | 'test' | 'result'>('student');
  const [activeTest, setActiveTest] = useState<Test | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<TestAttempt | null>(null);

  const handleStartTest = (test: Test) => {
    setActiveTest(test);
    setCurrentView('test');
  };

  const handleTestComplete = (attempt: TestAttempt) => {
    setActiveAttempt(attempt);
    setCurrentView('result');
  };

  const handleViewResult = (attempt: TestAttempt) => {
    const tests = getTests();
    let test = tests.find((t: Test) => t.id === attempt.testId);
    
    // Fallback search in initial tests if test was not found in active list
    if (!test) {
      test = INITIAL_TESTS.find((t: Test) => t.id === attempt.testId);
    }

    if (test) {
      setActiveTest(test);
      setActiveAttempt(attempt);
      setCurrentView('result');
    } else {
      // Construct a safe fallback test structure if test was deleted
      const fallbackTest: Test = {
        id: attempt.testId,
        title: 'Completed Test',
        subject: 'General Practice',
        durationMinutes: 60,
        published: true,
        createdAt: attempt.startTime,
        questions: []
      };
      setActiveTest(fallbackTest);
      setActiveAttempt(attempt);
      setCurrentView('result');
    }
  };

  // If in active test engine mode, present full screen CBT interface
  if (currentView === 'test' && activeTest) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100">
        <TestEngine test={activeTest} onComplete={handleTestComplete} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased selection:bg-blue-500 selection:text-white">
      {/* Top Navbar Header */}
      <Navbar currentView={currentView} onNavigate={setCurrentView} />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentView === 'admin' && (
          <AdminDashboard onNavigate={setCurrentView} />
        )}
        
        {currentView === 'student' && (
          <StudentDashboard 
            onNavigate={setCurrentView} 
            onStartTest={handleStartTest}
            onViewResult={handleViewResult}
          />
        )}

        {currentView === 'result' && activeTest && activeAttempt && (
          <ResultAnalysis 
            test={activeTest} 
            attempt={activeAttempt} 
            onBack={() => setCurrentView('student')} 
          />
        )}
      </main>

      {/* Website Footer */}
      <Footer onNavigate={setCurrentView} />
    </div>
  );
}
