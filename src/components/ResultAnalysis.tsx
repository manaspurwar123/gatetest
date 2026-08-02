import React from 'react';
import { Test, TestAttempt } from '../types';
import { ArrowLeft, CheckCircle, XCircle, MinusCircle, Award, Target, Clock, Info } from 'lucide-react';
import FormattedText from './FormattedText';

export default function ResultAnalysis({ attempt, test, onBack }: { attempt: TestAttempt, test: Test, onBack: () => void }) {
  const isTCSPaper = (test.title + ' ' + test.subject + ' ' + test.id).toLowerCase().includes('tcs');
  const maxScore = test.questions.reduce((acc, q) => acc + q.positiveMarks, 0);
  const percentage = maxScore > 0 ? (attempt.score / maxScore) * 100 : 0;
  
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  test.questions.forEach(q => {
    const a = attempt.questionAttempts[q.id];
    if (!a || (a.status !== 'answered' && a.status !== 'answered-marked')) {
      unattemptedCount++;
      return;
    }

    let isCorrect = false;
    if (q.type === 'MCQ') {
      if (a.selectedOptions.length === 1 && a.selectedOptions[0].toString() === q.correctAnswer) isCorrect = true;
    } else if (q.type === 'MSQ') {
      const correctOpts = q.correctAnswer.split(',').sort().join(',');
      const selectedOpts = [...a.selectedOptions].sort().join(',');
      if (correctOpts === selectedOpts && a.selectedOptions.length > 0) isCorrect = true;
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

    if (isCorrect) correctCount++;
    else incorrectCount++;
  });

  const accuracy = correctCount + incorrectCount > 0 ? (correctCount / (correctCount + incorrectCount)) * 100 : 0;
  const timeTaken = attempt.endTime ? Math.floor((attempt.endTime - attempt.startTime) / 1000) : 0;
  const timeMinutes = Math.floor(timeTaken / 60);

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 lg:p-8">
      <button onClick={onBack} className="flex items-center gap-2 text-blue-600 font-medium hover:underline mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Test Scorecard</h1>
          <p className="text-gray-500 text-lg">{test.title}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-blue-50 rounded-xl p-6 text-center border border-blue-100">
            <Award className="w-8 h-8 text-blue-600 mx-auto mb-3" />
            <div className="text-sm text-gray-500 font-medium mb-1">Total Score</div>
            <div className="text-3xl font-bold text-blue-700">{attempt.score.toFixed(2)} <span className="text-lg text-blue-500">/ {maxScore}</span></div>
          </div>
          
          <div className="bg-green-50 rounded-xl p-6 text-center border border-green-100">
            <Target className="w-8 h-8 text-green-600 mx-auto mb-3" />
            <div className="text-sm text-gray-500 font-medium mb-1">Accuracy</div>
            <div className="text-3xl font-bold text-green-700">{accuracy.toFixed(1)}%</div>
          </div>

          <div className="bg-purple-50 rounded-xl p-6 text-center border border-purple-100">
            <CheckCircle className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <div className="text-sm text-gray-500 font-medium mb-1">Attempted</div>
            <div className="text-3xl font-bold text-purple-700">{correctCount + incorrectCount} <span className="text-lg text-purple-500">/ {test.questions.length}</span></div>
          </div>

          <div className="bg-orange-50 rounded-xl p-6 text-center border border-orange-100">
            <Clock className="w-8 h-8 text-orange-600 mx-auto mb-3" />
            <div className="text-sm text-gray-500 font-medium mb-1">Time Taken</div>
            <div className="text-3xl font-bold text-orange-700">{timeMinutes} <span className="text-lg text-orange-500">mins</span></div>
          </div>
        </div>

        <div className="flex justify-center gap-8 text-sm font-medium border-t border-gray-100 pt-8">
          <div className="flex items-center gap-2 text-green-600"><CheckCircle className="w-5 h-5" /> {correctCount} Correct (+{attempt.totalPositive.toFixed(2)})</div>
          <div className="flex items-center gap-2 text-red-500"><XCircle className="w-5 h-5" /> {incorrectCount} Incorrect (-{attempt.totalNegative.toFixed(2)})</div>
          <div className="flex items-center gap-2 text-gray-400"><MinusCircle className="w-5 h-5" /> {unattemptedCount} Unattempted</div>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-gray-800 mb-6">Detailed Solutions</h2>
      
      <div className="space-y-6">
        {test.questions.map((q, idx) => {
          const a = attempt.questionAttempts[q.id];
          const isAttempted = a && (a.status === 'answered' || a.status === 'answered-marked');
          
          let isCorrect = false;
          let userResponse = 'Not Attempted';

          if (isAttempted) {
            if (q.type === 'MCQ') {
              if (a.selectedOptions.length === 1 && a.selectedOptions[0].toString() === q.correctAnswer) isCorrect = true;
              userResponse = a.selectedOptions.map(o => String.fromCharCode(65 + o)).join(', ');
            } else if (q.type === 'MSQ') {
              const correctOpts = q.correctAnswer.split(',').sort().join(',');
              const selectedOpts = [...a.selectedOptions].sort().join(',');
              if (correctOpts === selectedOpts && a.selectedOptions.length > 0) isCorrect = true;
              userResponse = a.selectedOptions.map(o => String.fromCharCode(65 + o)).sort().join(', ');
            } else if (q.type === 'NAT') {
              const ans = parseFloat(a.numericAnswer || '');
              if (!isNaN(ans)) {
                if (q.correctAnswer.includes(':')) {
                  const [min, max] = q.correctAnswer.split(':').map(Number);
                  if (ans >= min && ans <= max) isCorrect = true;
                } else {
                  if (ans === parseFloat(q.correctAnswer)) isCorrect = true;
                }
                userResponse = ans.toString();
              }
            }
          }

          return (
            <div key={q.id} className={`border rounded-xl p-6 ${isAttempted ? (isCorrect ? 'border-green-200 bg-green-50/30' : 'border-red-200 bg-red-50/30') : 'border-gray-200 bg-white'}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-lg">Q{idx + 1}</span>
                  <span className="text-sm font-medium text-gray-500">{q.type}</span>
                  {q.section && (
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-md">
                      {q.section}
                    </span>
                  )}
                  {a && a.timeSpentSeconds !== undefined && (
                    <span className="text-sm text-gray-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {Math.floor(a.timeSpentSeconds / 60)}m {a.timeSpentSeconds % 60}s
                    </span>
                  )}
                </div>
                {isAttempted ? (
                  isCorrect ? (
                    <span className="flex items-center gap-1 text-green-600 font-bold bg-green-100 px-3 py-1 rounded-lg"><CheckCircle className="w-4 h-4" /> +{q.positiveMarks}</span>
                  ) : (
                    (isTCSPaper ? 0 : q.negativeMarks) > 0 ? (
                      <span className="flex items-center gap-1 text-red-500 font-bold bg-red-100 px-3 py-1 rounded-lg"><XCircle className="w-4 h-4" /> -{isTCSPaper ? 0 : q.negativeMarks}</span>
                    ) : (
                      <span className="flex items-center gap-1 text-slate-600 font-bold bg-slate-100 px-3 py-1 rounded-lg"><XCircle className="w-4 h-4 text-slate-400" /> 0 Marks (No Penalty)</span>
                    )
                  )
                ) : (
                  <span className="text-gray-400 font-medium bg-gray-100 px-3 py-1 rounded-lg">0 marks</span>
                )}
              </div>
              
              <div className="text-lg text-gray-800 mb-6 font-medium">
                <FormattedText text={q.text} />
              </div>
              
              {(q.type === 'MCQ' || q.type === 'MSQ') && q.options && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                  {q.options.map((opt, i) => {
                    const isCorrectOption = q.type === 'MCQ' ? q.correctAnswer === i.toString() : q.correctAnswer.split(',').includes(i.toString());
                    const isSelectedOption = isAttempted && a.selectedOptions.includes(i);
                    
                    let optionClass = "border-gray-200 bg-white text-gray-600";
                    if (isCorrectOption) optionClass = "border-green-500 bg-green-50 text-green-800 font-bold ring-1 ring-green-500";
                    else if (isSelectedOption && !isCorrectOption) optionClass = "border-red-300 bg-red-50 text-red-700";
                    
                    return (
                      <div key={i} className={`p-3 border rounded-lg flex items-start gap-3 ${optionClass}`}>
                        <span className="font-bold w-6 flex-shrink-0">{String.fromCharCode(65 + i)}.</span>
                        <div className="flex-1">
                          <FormattedText text={opt} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
              
              {q.type === 'NAT' && (
                <div className="flex gap-6 mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div>
                    <span className="block text-sm text-gray-500 font-medium mb-1">Your Answer</span>
                    <span className={`text-lg font-bold ${isAttempted ? (isCorrect ? 'text-green-600' : 'text-red-500') : 'text-gray-400'}`}>{userResponse}</span>
                  </div>
                  <div>
                    <span className="block text-sm text-gray-500 font-medium mb-1">Correct Answer</span>
                    <span className="text-lg font-bold text-green-600">{q.correctAnswer}</span>
                  </div>
                </div>
              )}
              
              {q.solution && (
                <div className="mt-4 p-5 bg-blue-50/50 rounded-xl border border-blue-100">
                  <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                    <Info className="w-5 h-5" /> Solution Explanation
                  </h4>
                  <div className="text-gray-700">
                    <FormattedText text={q.solution} />
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  );
}
