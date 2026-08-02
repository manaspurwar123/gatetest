import React, { useState, useEffect } from 'react';
import { Test, Question, TestAttempt, QuestionAttempt, AnswerStatus } from '../types';
import { saveAttempt } from '../store';
import { Clock, Info, AlertTriangle, Check, ArrowRight, ArrowLeft, Calculator } from 'lucide-react';
import FormattedText from './FormattedText';
import ScientificCalculator from './ScientificCalculator';

export default function TestEngine({ test, onComplete }: { test: Test, onComplete: (attempt: TestAttempt) => void }) {
  if (!test || !test.questions || test.questions.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200 max-w-md w-full">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">No Questions Available</h2>
          <p className="text-slate-600 mb-6 text-sm">
            "{test?.title || 'This test'}" does not have any questions added yet. Please ask the administrator to add questions or load a mock test.
          </p>
          <button 
            onClick={() => onComplete({
              id: crypto.randomUUID(),
              testId: test?.id || '',
              studentId: 'student-1',
              startTime: Date.now(),
              endTime: Date.now(),
              questionAttempts: {},
              score: 0,
              totalPositive: 0,
              totalNegative: 0,
              completed: false
            })}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Student Portal
          </button>
        </div>
      </div>
    );
  }

  const [endTime] = useState(Date.now() + test.durationMinutes * 60 * 1000);
  const [timeLeft, setTimeLeft] = useState(test.durationMinutes * 60);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  
  const [attempt, setAttempt] = useState<TestAttempt>({
    id: crypto.randomUUID(),
    testId: test.id,
    studentId: 'student-1',
    startTime: Date.now(),
    questionAttempts: {},
    score: 0,
    totalPositive: 0,
    totalNegative: 0,
    completed: false
  });

  useEffect(() => {
    // Initialize question attempts
    const initialAttempts: Record<string, QuestionAttempt> = {};
    test.questions.forEach(q => {
      initialAttempts[q.id] = {
        questionId: q.id,
        status: 'not-visited',
        selectedOptions: [],
        timeSpentSeconds: 0
      };
    });
    // Mark first as not answered (visited)
    if (test.questions.length > 0) {
      initialAttempts[test.questions[0].id].status = 'not-answered';
    }
    
    setAttempt(prev => ({ ...prev, questionAttempts: initialAttempts }));
  }, [test]);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit(true);
      return;
    }
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
      setTimeLeft(remaining);
      
      // Auto-save attempt periodically
      setAttempt(prev => {
        if (remaining % 30 === 0) saveAttempt(prev); // Auto-save every 30 seconds
        return prev;
      });

      // Update time spent on current question
      if (test.questions[currentIndex]) {
        const qId = test.questions[currentIndex].id;
        setAttempt(prev => ({
          ...prev,
          questionAttempts: {
            ...prev.questionAttempts,
            [qId]: {
              ...prev.questionAttempts[qId],
              timeSpentSeconds: (prev.questionAttempts[qId]?.timeSpentSeconds || 0) + 1
            }
          }
        }));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, currentIndex, endTime]);

  const currentQ = test.questions[currentIndex];
  const currentAttempt = currentQ ? attempt.questionAttempts[currentQ.id] : null;

  const navigateTo = (index: number) => {
    if (index < 0 || index >= test.questions.length) return;
    
    // Mark next as visited if it was not visited
    const nextQId = test.questions[index].id;
    setAttempt(prev => {
      const nextAttempt = prev.questionAttempts[nextQId];
      if (nextAttempt && nextAttempt.status === 'not-visited') {
        return {
          ...prev,
          questionAttempts: {
            ...prev.questionAttempts,
            [nextQId]: { ...nextAttempt, status: 'not-answered' }
          }
        };
      }
      return prev;
    });
    
    setCurrentIndex(index);
  };

  const handleOptionToggle = (optIndex: number) => {
    if (!currentQ || !currentAttempt) return;
    
    let newSelected = [...currentAttempt.selectedOptions];
    
    if (currentQ.type === 'MCQ') {
      newSelected = [optIndex];
    } else if (currentQ.type === 'MSQ') {
      if (newSelected.includes(optIndex)) {
        newSelected = newSelected.filter(i => i !== optIndex);
      } else {
        newSelected.push(optIndex);
      }
    }
    
    setAttempt(prev => ({
      ...prev,
      questionAttempts: {
        ...prev.questionAttempts,
        [currentQ.id]: {
          ...prev.questionAttempts[currentQ.id],
          selectedOptions: newSelected,
          // Do not change status yet, status changes on Save or Mark
        }
      }
    }));
  };

  const handleNumericInput = (val: string) => {
    if (!currentQ || !currentAttempt) return;
    
    setAttempt(prev => ({
      ...prev,
      questionAttempts: {
        ...prev.questionAttempts,
        [currentQ.id]: {
          ...prev.questionAttempts[currentQ.id],
          numericAnswer: val
        }
      }
    }));
  };

  const clearResponse = () => {
    if (!currentQ || !currentAttempt) return;
    setAttempt(prev => ({
      ...prev,
      questionAttempts: {
        ...prev.questionAttempts,
        [currentQ.id]: {
          ...prev.questionAttempts[currentQ.id],
          selectedOptions: [],
          numericAnswer: '',
          status: 'not-answered'
        }
      }
    }));
  };

  const saveAndNext = () => {
    if (!currentQ || !currentAttempt) return;
    
    const hasAnswer = currentAttempt.selectedOptions.length > 0 || (currentAttempt.numericAnswer !== undefined && currentAttempt.numericAnswer !== '');
    
    setAttempt(prev => ({
      ...prev,
      questionAttempts: {
        ...prev.questionAttempts,
        [currentQ.id]: {
          ...prev.questionAttempts[currentQ.id],
          status: hasAnswer ? 'answered' : 'not-answered'
        }
      }
    }));
    
    navigateTo(currentIndex + 1);
  };

  const markForReviewAndNext = () => {
    if (!currentQ || !currentAttempt) return;
    
    const hasAnswer = currentAttempt.selectedOptions.length > 0 || (currentAttempt.numericAnswer !== undefined && currentAttempt.numericAnswer !== '');
    
    setAttempt(prev => ({
      ...prev,
      questionAttempts: {
        ...prev.questionAttempts,
        [currentQ.id]: {
          ...prev.questionAttempts[currentQ.id],
          status: hasAnswer ? 'answered-marked' : 'marked'
        }
      }
    }));
    
    navigateTo(currentIndex + 1);
  };

  const isTCSPaper = (test.title + ' ' + test.subject + ' ' + test.id).toLowerCase().includes('tcs');

  function calculateFinalScore(finalAttempt: TestAttempt) {
    let totalPositive = 0;
    let totalNegative = 0;

    test.questions.forEach(q => {
      const a = finalAttempt.questionAttempts[q.id];
      if (!a || (a.status !== 'answered' && a.status !== 'answered-marked')) return;

      let isCorrect = false;

      if (q.type === 'MCQ') {
        if (a.selectedOptions.length === 1 && a.selectedOptions[0].toString() === q.correctAnswer) {
          isCorrect = true;
        }
      } else if (q.type === 'MSQ') {
        const correctOpts = q.correctAnswer.split(',').sort().join(',');
        const selectedOpts = [...a.selectedOptions].sort().join(',');
        if (correctOpts === selectedOpts && a.selectedOptions.length > 0) {
          isCorrect = true;
        }
      } else if (q.type === 'NAT') {
        const ans = parseFloat(a.numericAnswer || '');
        if (!isNaN(ans)) {
          if (q.correctAnswer.includes(':')) {
            const [min, max] = q.correctAnswer.split(':').map(Number);
            if (ans >= min && ans <= max) isCorrect = true;
          } else {
            if (ans === parseFloat(q.correctAnswer)) isCorrect = true;
          }
        }
      }

      if (isCorrect) {
        totalPositive += q.positiveMarks;
      } else {
        totalNegative += isTCSPaper ? 0 : q.negativeMarks;
      }
    });

    return {
      score: totalPositive - totalNegative,
      totalPositive,
      totalNegative
    };
  };

  function handleSubmit(force = false) {
    if (force || window.confirm("Are you sure you want to submit the test?")) {
      const finalScores = calculateFinalScore(attempt);
      const completedAttempt = {
        ...attempt,
        ...finalScores,
        endTime: Date.now(),
        completed: true
      };
      saveAttempt(completedAttempt);
      onComplete(completedAttempt);
    }
  }

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const counts = {
    'answered': 0,
    'not-answered': 0,
    'not-visited': 0,
    'marked': 0,
    'answered-marked': 0
  };
  
  Object.values(attempt.questionAttempts).forEach((a: any) => {
    counts[a.status as AnswerStatus]++;
  });

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-blue-800 text-white p-3 flex justify-between items-center shadow-md z-10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button 
            onClick={() => {
              onComplete({ ...attempt, completed: false });
            }}
            className="bg-blue-900/80 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors border border-blue-700 shrink-0"
            title="Exit Test"
          >
            <ArrowLeft className="w-4 h-4" />
            Exit
          </button>
          <h1 className="text-base md:text-xl font-bold truncate pr-2">{test.title}</h1>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setIsCalcOpen(prev => !prev)}
            className={`flex items-center gap-1.5 px-3 md:px-4 py-1.5 rounded-full border text-xs md:text-sm font-bold transition-all shadow-sm ${
              isCalcOpen 
                ? 'bg-cyan-500 text-white border-cyan-400 ring-2 ring-cyan-300' 
                : 'bg-blue-900/90 hover:bg-blue-700 text-cyan-200 border-blue-600'
            }`}
            title="Toggle Scientific Calculator"
          >
            <Calculator className="w-4 h-4 text-cyan-300" />
            <span>Calculator</span>
          </button>
          <div className="flex items-center gap-2 bg-blue-900 px-3 md:px-4 py-1.5 rounded-full border border-blue-700">
            <Clock className="w-4 h-4 text-blue-300" />
            <span className={`font-mono text-sm md:text-lg font-bold ${timeLeft < 300 ? 'text-red-400' : 'text-white'}`}>
              Time Left: {formatTime(timeLeft)}
            </span>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          <div className="flex-1 overflow-y-auto p-6 lg:p-8">
            {currentQ && currentAttempt && (
              <div className="max-w-4xl">
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-gray-800">Question {currentIndex + 1}</h2>
                    {currentQ.section && (
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-md border border-blue-100">
                        {currentQ.section}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2 md:gap-3">
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm font-bold rounded-full">{currentQ.type}</span>
                    <span className="px-3 py-1 bg-green-50 text-green-700 text-sm font-bold rounded-full flex items-center gap-1">
                      <Check className="w-3 h-3" /> +{currentQ.positiveMarks}
                    </span>
                    {(isTCSPaper ? 0 : currentQ.negativeMarks) > 0 ? (
                      <span className="px-3 py-1 bg-red-50 text-red-700 text-sm font-bold rounded-full flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> -{isTCSPaper ? 0 : currentQ.negativeMarks}
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs md:text-sm font-bold rounded-full flex items-center gap-1 border border-emerald-200">
                        <Check className="w-3 h-3 text-emerald-600" /> No Negative Marking
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-lg text-gray-800 mb-8 font-medium leading-relaxed">
                  <FormattedText text={currentQ.text} />
                </div>

                {(currentQ.type === 'MCQ' || currentQ.type === 'MSQ') && currentQ.options && (
                  <div className="space-y-3 mt-4">
                    {currentQ.options.map((opt, idx) => {
                      const isSelected = currentAttempt.selectedOptions.includes(idx);
                      return (
                        <div 
                          key={idx}
                          onClick={() => handleOptionToggle(idx)}
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-4 ${isSelected ? 'border-blue-500 bg-blue-50 shadow-sm' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'}`}
                        >
                          <div className={`w-6 h-6 rounded-full mt-0.5 flex flex-shrink-0 items-center justify-center border ${isSelected ? 'border-blue-500 bg-blue-500 text-white' : 'border-gray-400 text-transparent'}`}>
                            {isSelected && <Check className="w-4 h-4" />}
                          </div>
                          <span className="font-bold text-gray-500 w-5 flex-shrink-0 mt-0.5">{String.fromCharCode(65 + idx)}.</span>
                          <div className="text-gray-800 text-base font-medium flex-1">
                            <FormattedText text={opt} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {currentQ.type === 'NAT' && (
                  <div className="mt-8">
                    <label className="block text-sm font-bold text-gray-700 mb-3">Enter your numerical answer:</label>
                    <div className="flex items-center gap-3 flex-wrap">
                      <input 
                        type="number"
                        step="any"
                        value={currentAttempt.numericAnswer || ''}
                        onChange={e => handleNumericInput(e.target.value)}
                        className="w-full max-w-sm border-2 border-gray-300 rounded-xl px-4 py-3 text-lg focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                        placeholder="0.00"
                      />
                      <button
                        type="button"
                        onClick={() => setIsCalcOpen(true)}
                        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 px-4 py-3 rounded-xl font-bold text-sm shadow transition-all border border-slate-700"
                      >
                        <Calculator className="w-4 h-4 text-cyan-400" />
                        Open Calculator
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Bar */}
          <div className="bg-white border-t border-gray-200 p-4 flex justify-between items-center shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="flex gap-3">
              <button 
                onClick={markForReviewAndNext}
                className="px-5 py-2.5 bg-yellow-50 hover:bg-yellow-100 text-yellow-700 border border-yellow-200 font-bold rounded-lg transition-colors"
              >
                Mark for Review & Next
              </button>
              <button 
                onClick={clearResponse}
                className="px-5 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200 font-bold rounded-lg transition-colors"
              >
                Clear Response
              </button>
            </div>
            
            <button 
              onClick={saveAndNext}
              className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm flex items-center gap-2 transition-colors"
            >
              Save & Next <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Sidebar - Palette */}
        <div className="w-80 bg-gray-50 border-l border-gray-200 flex flex-col shrink-0">
          <div className="p-4 bg-white border-b border-gray-200 shrink-0">
            <h3 className="font-bold text-gray-800 mb-3">Question Palette</h3>
            <div className="grid grid-cols-2 gap-y-2 gap-x-1 text-xs font-medium text-gray-600">
              <div className="flex items-center gap-2"><div className="w-6 h-6 rounded bg-green-500 text-white flex items-center justify-center font-bold text-[10px]">{counts['answered']}</div> Answered</div>
              <div className="flex items-center gap-2"><div className="w-6 h-6 rounded bg-red-500 text-white flex items-center justify-center font-bold text-[10px]">{counts['not-answered']}</div> Not Answered</div>
              <div className="flex items-center gap-2"><div className="w-6 h-6 rounded bg-gray-300 text-gray-600 flex items-center justify-center font-bold text-[10px]">{counts['not-visited']}</div> Not Visited</div>
              <div className="flex items-center gap-2"><div className="w-6 h-6 rounded bg-purple-500 text-white flex items-center justify-center font-bold text-[10px]">{counts['marked']}</div> Marked</div>
              <div className="flex items-center gap-2 col-span-2"><div className="w-6 h-6 rounded bg-purple-500 text-white flex items-center justify-center font-bold text-[10px] relative"><div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>{counts['answered-marked']}</div> Answered & Marked</div>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4">
            <h4 className="text-sm font-bold text-gray-700 mb-3">Section 1</h4>
            <div className="grid grid-cols-5 gap-2">
              {test.questions.map((q, idx) => {
                const status = attempt.questionAttempts[q.id]?.status || 'not-visited';
                let bgClass = 'bg-gray-300 text-gray-700'; // not-visited
                if (status === 'answered') bgClass = 'bg-green-500 text-white';
                if (status === 'not-answered') bgClass = 'bg-red-500 text-white';
                if (status === 'marked') bgClass = 'bg-purple-500 text-white';
                if (status === 'answered-marked') bgClass = 'bg-purple-500 text-white'; // needs green dot
                
                const isCurrent = currentIndex === idx;
                
                return (
                  <button
                    key={q.id}
                    onClick={() => navigateTo(idx)}
                    className={`relative w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm transition-all
                      ${bgClass} ${isCurrent ? 'ring-4 ring-blue-300 shadow-md transform scale-110' : 'hover:opacity-80'}`}
                  >
                    {idx + 1}
                    {status === 'answered-marked' && (
                      <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="p-4 bg-white border-t border-gray-200 shrink-0">
            <button 
              onClick={handleSubmit}
              className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg shadow-sm transition-colors"
            >
              Submit Test
            </button>
          </div>
        </div>
      </div>

      {/* Floating Scientific Calculator Modal */}
      <ScientificCalculator 
        isOpen={isCalcOpen} 
        onClose={() => setIsCalcOpen(false)} 
        onInsertAnswer={currentQ?.type === 'NAT' ? (val) => handleNumericInput(val) : undefined} 
      />
    </div>
  );
}
