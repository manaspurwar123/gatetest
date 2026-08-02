import React, { useState, useEffect } from 'react';
import { getTests, saveTest, deleteTest } from '../store';
import { INITIAL_TESTS } from '../data/initialTests';
import { Test, Question, QuestionType } from '../types';
import { Plus, Upload, Edit, Trash2, CheckCircle, Clock, BookOpen, AlertCircle, BarChart3, Loader2, FileText, Zap } from 'lucide-react';
import FormattedText from './FormattedText';

export default function AdminDashboard({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [tests, setTests] = useState<Test[]>([]);
  const [view, setView] = useState<'list' | 'create' | 'edit'>('list');
  const [currentTest, setCurrentTest] = useState<Test | null>(null);

  useEffect(() => {
    setTests(getTests());
  }, [view]);

  useEffect(() => {
    fetch('/api/config')
      .then(r => r.json())
      .then(d => setGeminiConfigured(Boolean(d.geminiConfigured)))
      .catch(() => setGeminiConfigured(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage tests and extract questions from PDFs</p>
        </div>
        <button
          onClick={() => onNavigate('student')}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors"
        >
          Switch to Student
        </button>
      </div>

      {view === 'list' && (
        <TestList
          tests={tests}
          onCreate={() => {
            setCurrentTest({
              id: crypto.randomUUID(),
              title: '',
              subject: '',
              durationMinutes: 180,
              questions: [],
              published: false,
              createdAt: Date.now()
            });
            setView('create');
          }}
          onLoadTCSNQT={() => {
            const tcsTemplate = INITIAL_TESTS[0];
            const newTest: Test = {
              ...tcsTemplate,
              id: crypto.randomUUID(),
              title: 'TCS NQT National Qualifier Test - Full Mock 2026',
              createdAt: Date.now(),
              published: true,
              questions: tcsTemplate.questions.map(q => ({ ...q, id: crypto.randomUUID() }))
            };
            saveTest(newTest);
            setTests(getTests());
            setCurrentTest(newTest);
            setView('edit');
          }}
          onLoadGATE={() => {
            const gateTemplate = INITIAL_TESTS[1] || INITIAL_TESTS[0];
            const newTest: Test = {
              ...gateTemplate,
              id: crypto.randomUUID(),
              title: 'GATE CS 2026 Grand Mock Test',
              createdAt: Date.now(),
              published: true,
              questions: gateTemplate.questions.map(q => ({ ...q, id: crypto.randomUUID() }))
            };
            saveTest(newTest);
            setTests(getTests());
            setCurrentTest(newTest);
            setView('edit');
          }}
          onEdit={(test) => {
            setCurrentTest(test);
            setView('edit');
          }}
          onTogglePublish={(test) => {
            const updated = { ...test, published: !test.published };
            saveTest(updated);
            setTests(getTests());
          }}
          onDelete={(id) => {
            deleteTest(id);
            setTests(getTests());
          }}
        />
      )}

      {(view === 'create' || view === 'edit') && currentTest && (
        <TestEditor
          test={currentTest}
          onSave={(test) => {
            saveTest(test);
            setCurrentTest(test);
            setTests(getTests());
          }}
          onBack={() => setView('list')}
        />
      )}
    </div>
  );
}

function TestList({
  tests,
  onCreate,
  onLoadTCSNQT,
  onLoadGATE,
  onEdit,
  onTogglePublish,
  onDelete
}: {
  tests: Test[],
  onCreate: () => void,
  onLoadTCSNQT: () => void,
  onLoadGATE: () => void,
  onEdit: (test: Test) => void,
  onTogglePublish: (test: Test) => void,
  onDelete: (id: string) => void
}) {
  return (
    <div className="bg-white shadow rounded-xl p-6 border border-gray-100">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Your Tests</h2>
          <p className="text-xs text-gray-500 mt-0.5">Manage mock tests, load sample question sets, or create custom exams</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onLoadTCSNQT}
            className="bg-purple-600 hover:bg-purple-700 text-white px-3.5 py-2 rounded-lg font-semibold text-xs md:text-sm flex items-center gap-1.5 transition-colors shadow-sm"
            title="Create full TCS NQT Mock test with 15 questions"
          >
            <Zap className="w-4 h-4 fill-white" />
            Load TCS NQT Mock
          </button>

          <button
            onClick={onLoadGATE}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg font-semibold text-xs md:text-sm flex items-center gap-1.5 transition-colors shadow-sm"
            title="Create full GATE CS Mock test"
          >
            <Zap className="w-4 h-4 fill-white" />
            Load GATE Mock
          </button>

          <button
            onClick={onCreate}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold text-xs md:text-sm flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Create Blank Test
          </button>
        </div>
      </div>

      {tests.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-900">No tests yet</h3>
          <p className="text-gray-500 mt-1">Create your first GATE mock test to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map(test => (
            <div key={test.id} className="border border-gray-200 rounded-xl p-5 hover:border-blue-400 hover:shadow-md transition-all group flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2 gap-2">
                  <h3 className="font-bold text-lg text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">{test.title || 'Untitled Test'}</h3>
                  <button
                    onClick={() => onTogglePublish(test)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-full cursor-pointer transition-colors flex-shrink-0 ${test.published ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-amber-100 text-amber-800 hover:bg-amber-200'}`}
                    title={test.published ? "Click to Unpublish" : "Click to Publish"}
                  >
                    {test.published ? '✓ Published' : '• Draft'}
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-4">{test.subject || 'No subject'}</p>

                <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {test.durationMinutes} mins
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" />
                    {test.questions.length} Qs
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-gray-100">
                <button
                  onClick={() => onEdit(test)}
                  className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 py-2 rounded-lg font-medium flex justify-center items-center gap-2 transition-colors text-sm"
                >
                  <Edit className="w-4 h-4" />
                  Edit / Manage
                </button>

                <button
                  onClick={() => onTogglePublish(test)}
                  className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors border ${test.published
                    ? 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200'
                    : 'bg-green-50 hover:bg-green-100 text-green-700 border-green-200'
                    }`}
                  title={test.published ? "Unpublish Test" : "Publish Test"}
                >
                  {test.published ? 'Unpublish' : 'Publish'}
                </button>

                <button
                  onClick={() => onDelete(test.id)}
                  className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-3 rounded-lg font-medium flex justify-center items-center transition-colors text-sm"
                  title="Delete Test"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TestEditor({ test, onSave, onBack }: { test: Test, onSave: (t: Test) => void, onBack: () => void }) {
  const [title, setTitle] = useState(test.title);
  const [subject, setSubject] = useState(test.subject);
  const [duration, setDuration] = useState(test.durationMinutes.toString());
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [extractedTextFromPdf, setExtractedTextFromPdf] = useState('');
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  const handleSaveMetadata = () => {
    onSave({
      ...test,
      title: title.trim() || 'Untitled Test',
      subject: subject.trim(),
      durationMinutes: parseInt(duration) || 180,
    });
  };

  const handleParseExtractedText = async () => {
    if (!extractedTextFromPdf.trim()) return;
    // Put the extracted text into the paste modal for review, then invoke extract
    setPastedText(extractedTextFromPdf);
    setShowPasteModal(true);
    setExtractedTextFromPdf('');
  };

  const handleBackWithSave = () => {
    onSave({
      ...test,
      title: title.trim() || 'Untitled Test',
      subject: subject.trim(),
      durationMinutes: parseInt(duration) || 180,
    });
    onBack();
  };

  const handleLoadTCSNQTSample = () => {
    const tcsMock = INITIAL_TESTS[0];
    const newQuestions = tcsMock.questions.map(q => ({
      ...q,
      id: crypto.randomUUID()
    }));
    const newTitle = 'TCS NQT National Qualifier Test - Full Mock 2026';
    const newSubject = 'TCS NQT (Foundation + Advanced)';
    const newDuration = '90';

    setTitle(newTitle);
    setSubject(newSubject);
    setDuration(newDuration);

    const updatedTest: Test = {
      ...test,
      title: newTitle,
      subject: newSubject,
      durationMinutes: 90,
      questions: newQuestions,
      published: true
    };
    onSave(updatedTest);
    setSuccessMsg('Successfully loaded 15 TCS NQT questions into this test and set status to Published!');
  };

  const handleLoadGATESample = () => {
    const gateMock = INITIAL_TESTS[1] || INITIAL_TESTS[0];
    const newQuestions = gateMock.questions.map(q => ({
      ...q,
      id: crypto.randomUUID()
    }));
    const newTitle = 'GATE CS 2026 Grand Mock Test';
    const newSubject = 'Computer Science & IT';
    const newDuration = '180';

    setTitle(newTitle);
    setSubject(newSubject);
    setDuration(newDuration);

    const updatedTest: Test = {
      ...test,
      title: newTitle,
      subject: newSubject,
      durationMinutes: 180,
      questions: newQuestions,
      published: true
    };
    onSave(updatedTest);
    setSuccessMsg('Successfully loaded GATE CS questions into this test!');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    setError('');
    setSuccessMsg('');

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const base64Data = (event.target?.result as string).split(',')[1];

          const response = await fetch('/api/extract', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileData: base64Data,
              mimeType: file.type || 'application/pdf'
            })
          });

          if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.error || `Failed to extract questions (Status: ${response.status})`);
          }

          const data = await response.json();
          if (!data.questions || data.questions.length === 0) {
            const extracted = data.extractedText || '';
            if (extracted) {
              // Surface the extracted text so admin can review and re-parse it
              setExtractedTextFromPdf(extracted);
              setError('Failed to extract questions. Extracted text is available to parse manually.');
              setIsExtracting(false);
              return;
            }
            throw new Error('No questions found in the document.');
          }

          const cleanFileName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
          const updatedTitle = (!title || title.trim() === '') ? `PDF Test: ${cleanFileName}` : title;
          const updatedSubject = (!subject || subject.trim() === '') ? 'PDF Extracted Paper' : subject;

          const isTCS = (updatedTitle + ' ' + updatedSubject + ' ' + file.name).toLowerCase().includes('tcs');

          const extractedQuestions = data.questions.map((q: any) => ({
            ...q,
            id: crypto.randomUUID(),
            positiveMarks: parseFloat(q.positiveMarks) || 1,
            negativeMarks: isTCS ? 0 : (parseFloat(q.negativeMarks) || 0),
          }));

          setTitle(updatedTitle);
          setSubject(updatedSubject);

          const updatedTest: Test = {
            ...test,
            title: updatedTitle,
            subject: updatedSubject,
            published: true, // Auto publish so student can immediately take PDF test!
            questions: extractedQuestions
          };

          saveTest(updatedTest);
          onSave(updatedTest);

          setSuccessMsg(`Successfully extracted ${extractedQuestions.length} questions from "${file.name}" and published the test! You can now take it from the Student Portal.`);
          setIsExtracting(false);
        } catch (err: any) {
          setError(err.message || 'Error parsing file.');
          setIsExtracting(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setError(err.message || 'Error reading file.');
      setIsExtracting(false);
    }

    // Reset file input
    e.target.value = '';
  };

  const handleTextExtract = async () => {
    if (!pastedText.trim()) return;
    setIsExtracting(true);
    setError('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isText: true,
          text: pastedText
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Failed to extract questions (Status: ${response.status})`);
      }

      const data = await response.json();
      if (!data.questions || data.questions.length === 0) {
        throw new Error('No questions found in the text.');
      }

      const updatedTitle = (!title || title.trim() === '') ? 'Pasted Text Question Paper' : title;
      const updatedSubject = (!subject || subject.trim() === '') ? 'Text Extracted Paper' : subject;

      const isTCS = (updatedTitle + ' ' + updatedSubject + ' ' + pastedText).toLowerCase().includes('tcs');

      const extractedQuestions = data.questions.map((q: any) => ({
        ...q,
        id: crypto.randomUUID(),
        positiveMarks: parseFloat(q.positiveMarks) || 1,
        negativeMarks: isTCS ? 0 : (parseFloat(q.negativeMarks) || 0),
      }));

      setTitle(updatedTitle);
      setSubject(updatedSubject);

      const updatedTest: Test = {
        ...test,
        title: updatedTitle,
        subject: updatedSubject,
        published: true, // Auto-publish so student can immediately take it!
        questions: extractedQuestions
      };

      saveTest(updatedTest);
      onSave(updatedTest);

      setSuccessMsg(`Successfully extracted ${extractedQuestions.length} questions from text and published the test!`);
      setShowPasteModal(false);
      setPastedText('');
      setIsExtracting(false);
    } catch (err: any) {
      setError(err.message || 'Error extracting from text.');
      setIsExtracting(false);
    }
  };

  const handleDeleteQuestion = (id: string) => {
    onSave({
      ...test,
      questions: test.questions.filter(q => q.id !== id)
    });
    setSuccessMsg('Question deleted successfully!');
  };

  const handlePublishToggle = () => {
    const nextStatus = !test.published;
    const finalTitle = title.trim() || 'Untitled Test';
    const updatedTest = {
      ...test,
      title: finalTitle,
      subject: subject.trim(),
      durationMinutes: parseInt(duration) || 180,
      published: nextStatus
    };

    onSave(updatedTest);

    if (nextStatus) {
      setSuccessMsg(`"${finalTitle}" has been PUBLISHED! It is now visible to students on their portal.`);
    } else {
      setSuccessMsg(`"${finalTitle}" is now saved as a DRAFT (unpublished).`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <button onClick={handleBackWithSave} className="text-blue-600 font-semibold hover:underline flex items-center gap-1 text-sm">
          &larr; Save & Back to tests
        </button>

        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 text-xs font-bold rounded-full ${test.published ? 'bg-green-100 text-green-800 border border-green-300' : 'bg-amber-100 text-amber-800 border border-amber-300'}`}>
            {test.published ? '✓ STATUS: PUBLISHED' : '• STATUS: DRAFT'}
          </span>
          <button
            onClick={handlePublishToggle}
            className={`px-5 py-2 rounded-lg font-bold shadow-sm transition-all flex items-center gap-2 ${test.published
              ? 'bg-amber-500 hover:bg-amber-600 text-white'
              : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
          >
            <CheckCircle className="w-5 h-5" />
            {test.published ? 'Unpublish Test' : 'Publish Test Now'}
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-xl p-6 border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Test Settings</h2>
            <p className="text-xs text-gray-500 mt-0.5">Set the title, subject, and time limit for this exam</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Test Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSaveMetadata}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="e.g. Full Mock Test 1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject / Paper Code</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              onBlur={handleSaveMetadata}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="e.g. CS, ME, EE"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (Minutes)</label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              onBlur={handleSaveMetadata}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-xl p-6 border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Questions ({test.questions.length})</h2>
            <p className="text-sm text-gray-500 mt-1">Upload a PDF to automatically extract questions via AI</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleLoadTCSNQTSample}
              className="bg-purple-100 hover:bg-purple-200 text-purple-800 border border-purple-300 px-3.5 py-2 rounded-lg font-bold text-xs md:text-sm flex items-center gap-1.5 transition-colors"
              title="Quickly fill this test with 15 TCS NQT mock questions"
            >
              <Zap className="w-4 h-4 text-purple-600 fill-purple-600" />
              Load TCS NQT Questions
            </button>

            <button
              onClick={handleLoadGATESample}
              className="bg-indigo-100 hover:bg-indigo-200 text-indigo-800 border border-indigo-300 px-3.5 py-2 rounded-lg font-bold text-xs md:text-sm flex items-center gap-1.5 transition-colors"
              title="Quickly fill this test with GATE CS mock questions"
            >
              <Zap className="w-4 h-4 text-indigo-600 fill-indigo-600" />
              Load GATE Questions
            </button>

            <button
              onClick={() => {
                const isTCS = (title + ' ' + subject + ' ' + test.id).toLowerCase().includes('tcs');
                setEditingQuestion({
                  id: crypto.randomUUID(),
                  type: 'MCQ',
                  text: '',
                  options: ['', '', '', ''],
                  correctAnswer: '0',
                  positiveMarks: 1,
                  negativeMarks: isTCS ? 0 : 0.33,
                  solution: ''
                });
              }}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3.5 py-2 rounded-lg font-medium text-xs md:text-sm transition-colors"
            >
              Add Manually
            </button>

            <button
              onClick={() => setShowPasteModal(true)}
              className="bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 px-3.5 py-2 rounded-lg font-medium text-xs md:text-sm flex items-center gap-1.5 transition-colors"
            >
              <FileText className="w-4 h-4" />
              Paste Text
            </button>

            <label className={`cursor-pointer px-4 py-2 rounded-lg font-bold text-xs md:text-sm flex items-center gap-1.5 transition-colors shadow-sm ${isExtracting ? 'bg-blue-400 text-white cursor-wait' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}>
              {isExtracting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Extracting with AI...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload PDF
                </>
              )}
              <input type="file" accept=".pdf, .txt" onChange={handleFileUpload} className="hidden" disabled={isExtracting} />
            </label>
          </div>
        </div>

        {successMsg && (
          <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 flex-shrink-0 text-green-600" />
              <p className="font-medium text-sm">{successMsg}</p>
            </div>
            <button onClick={() => setSuccessMsg('')} className="text-green-600 text-xs hover:underline font-bold">Dismiss</button>
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Failed to extract questions</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          </div>
        )}
        {geminiConfigured === false && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-3 rounded-lg mb-4">
            <strong>Notice:</strong> Gemini API key is not configured. The extractor will use local heuristics first; for better accuracy enable the GEMINI_API_KEY in your environment.
          </div>
        )}

        {extractedTextFromPdf && (
          <div className="mb-6">
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
              <p className="font-medium">Extracted text (no structured questions found)</p>
              <p className="text-sm text-slate-600 mt-1">You can review this text and parse it manually or edit it before extracting.</p>
              <textarea value={extractedTextFromPdf} readOnly className="w-full mt-3 h-40 p-3 text-sm border border-yellow-100 bg-yellow-25 rounded-md font-mono" />
              <div className="flex gap-3 mt-3">
                <button onClick={handleParseExtractedText} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-bold">Open & Parse</button>
                <button onClick={() => { setExtractedTextFromPdf(''); setError(''); }} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm">Dismiss</button>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {test.questions.length === 0 ? (
            <div className="text-center py-12 px-4 bg-slate-50 rounded-xl border border-dashed border-slate-300">
              <Zap className="w-10 h-10 text-purple-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-800 mb-1">No questions added yet</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
                You can upload a PDF exam paper, paste raw question text, or instantly load our full pre-configured sample question papers.
              </p>

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={handleLoadTCSNQTSample}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-lg font-bold text-sm shadow-md transition-all flex items-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-white" />
                  Load Full TCS NQT Mock (15 Questions)
                </button>

                <button
                  onClick={handleLoadGATESample}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-bold text-sm shadow-md transition-all flex items-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-white" />
                  Load GATE CS Mock Paper
                </button>
              </div>
            </div>
          ) : (
            test.questions.map((q, idx) => {
              const isTCS = (title + ' ' + subject + ' ' + test.id).toLowerCase().includes('tcs');
              const effectiveNeg = isTCS ? 0 : q.negativeMarks;
              return (
                <div key={q.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">Q{idx + 1}</span>
                      <span className="bg-gray-200 text-gray-700 text-xs font-bold px-2 py-1 rounded">{q.type}</span>
                      <span className="text-sm text-gray-500">+{q.positiveMarks} / {effectiveNeg > 0 ? `-${effectiveNeg}` : '0 (No Negative)'}</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setEditingQuestion(q)} className="text-blue-600 hover:text-blue-800 p-1">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteQuestion(q.id)} className="text-red-500 hover:text-red-700 p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="prose prose-sm max-w-none text-gray-800 font-medium">
                    <FormattedText text={q.text} />
                  </div>
                  {(q.type === 'MCQ' || q.type === 'MSQ') && q.options && (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2">
                      {q.options.map((opt, i) => (
                        <div key={i} className={`p-2 rounded border text-sm ${q.correctAnswer.split(',').includes(i.toString()) ? 'bg-green-50 border-green-200 font-medium' : 'bg-white border-gray-200'}`}>
                          <span className="text-gray-400 mr-2 font-bold">{String.fromCharCode(65 + i)}.</span>
                          <div className="inline-block">
                            <FormattedText text={opt} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {q.type === 'NAT' && (
                    <div className="mt-4 p-3 bg-white border border-gray-200 rounded text-sm">
                      <span className="font-medium text-gray-700">Correct Answer / Range:</span> <span className="text-green-600 font-bold">{q.correctAnswer}</span>
                    </div>
                  )}
                  {q.solution && (
                    <div className="mt-4 text-sm bg-blue-50/50 p-3 rounded-lg border border-blue-100">
                      <span className="font-bold text-blue-800 block mb-1">Solution: </span>
                      <FormattedText text={q.solution} />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {showPasteModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-gray-800">Paste Question Paper / Text</h3>
                <p className="text-xs text-gray-500 mt-1">Paste questions from your document, PDF, or notes directly</p>
              </div>
              <button onClick={() => setShowPasteModal(false)} className="text-gray-400 hover:text-gray-600 p-1">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste your questions here...&#10;E.g.&#10;Q1. What is the complexity of binary search?&#10;(A) O(n) (B) O(log n) (C) O(n^2) (D) O(1)&#10;Answer: B&#10;Marks: +1, -0.33"
                className="w-full h-64 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-mono"
              />
              <div className="flex justify-between items-center">
                <button
                  onClick={() => {
                    setPastedText(`Q1. Consider an array A = [2, 5, 8, 12, 16]. What is the index of element 12 using Binary Search?
(A) 1
(B) 2
(C) 3
(D) 4
Answer: B
Marks: +1, -0.33
Explanation: Array indices start from 0: A[0]=2, A[1]=5, A[2]=12, so index is 2.

Q2. Which of the following is/are valid asymptotic notations?
(A) Big-O
(B) Big-Theta
(C) Big-Omega
(D) Small-Delta
Answer: A,B,C
Type: MSQ
Marks: +2, -0

Q3. Let f(n) = 3n + 5. Find the value of f(10).
Answer: 35
Type: NAT
Marks: +1, -0`);
                  }}
                  className="text-xs text-blue-600 hover:underline font-medium"
                >
                  Insert Sample GATE Questions
                </button>
                <div className="flex gap-3">
                  <button onClick={() => setShowPasteModal(false)} className="px-4 py-2 text-gray-600 text-sm font-medium hover:bg-gray-100 rounded-lg">Cancel</button>
                  <button
                    onClick={handleTextExtract}
                    disabled={isExtracting || !pastedText.trim()}
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold rounded-lg shadow-sm flex items-center gap-2 disabled:opacity-50"
                  >
                    {isExtracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                    Extract Questions
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingQuestion && (
        <QuestionEditorModal
          question={editingQuestion}
          onSave={(updatedQ) => {
            const exists = test.questions.find(q => q.id === updatedQ.id);
            if (exists) {
              onSave({
                ...test,
                questions: test.questions.map(q => q.id === updatedQ.id ? updatedQ : q)
              });
            } else {
              onSave({
                ...test,
                questions: [...test.questions, updatedQ]
              });
            }
            setEditingQuestion(null);
          }}
          onClose={() => setEditingQuestion(null)}
        />
      )}
    </div>
  );
}

function QuestionEditorModal({ question, onSave, onClose }: { question: Question, onSave: (q: Question) => void, onClose: () => void }) {
  const [q, setQ] = useState<Question>({ ...question });

  const handleOptionChange = (idx: number, val: string) => {
    if (!q.options) return;
    const newOpts = [...q.options];
    newOpts[idx] = val;
    setQ({ ...q, options: newOpts });
  };

  const handleCorrectAnswerToggle = (idx: string) => {
    if (q.type === 'MCQ') {
      setQ({ ...q, correctAnswer: idx });
    } else if (q.type === 'MSQ') {
      const current = q.correctAnswer ? q.correctAnswer.split(',') : [];
      if (current.includes(idx)) {
        setQ({ ...q, correctAnswer: current.filter(i => i !== idx).join(',') });
      } else {
        setQ({ ...q, correctAnswer: [...current, idx].join(',') });
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-gray-800">Review / Edit Question</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2">✕</button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                value={q.type}
                onChange={(e) => {
                  const type = e.target.value as QuestionType;
                  setQ({ ...q, type, correctAnswer: '', options: (type === 'MCQ' || type === 'MSQ') ? (q.options || ['', '', '', '']) : undefined });
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="MCQ">MCQ (Multiple Choice)</option>
                <option value="MSQ">MSQ (Multiple Select)</option>
                <option value="NAT">NAT (Numerical Answer)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Positive Marks</label>
              <input
                type="number" step="0.1" value={q.positiveMarks}
                onChange={e => setQ({ ...q, positiveMarks: parseFloat(e.target.value) || 0 })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Negative Marks</label>
              <input
                type="number" step="0.01" value={q.negativeMarks}
                onChange={e => setQ({ ...q, negativeMarks: parseFloat(e.target.value) || 0 })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Question Text</label>
            <textarea
              value={q.text}
              onChange={e => setQ({ ...q, text: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 h-32"
              placeholder="Question with equations..."
            />
          </div>

          {(q.type === 'MCQ' || q.type === 'MSQ') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
              <div className="space-y-3">
                {q.options?.map((opt, idx) => {
                  const isChecked = q.type === 'MCQ' ? q.correctAnswer === idx.toString() : q.correctAnswer.split(',').includes(idx.toString());
                  return (
                    <div key={idx} className="flex gap-3 items-center">
                      <button
                        onClick={() => handleCorrectAnswerToggle(idx.toString())}
                        className={`flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-sm transition-colors ${isChecked ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 text-gray-400 hover:border-gray-400'}`}
                        title="Mark as correct answer"
                      >
                        {String.fromCharCode(65 + idx)}
                      </button>
                      <input
                        type="text"
                        value={opt}
                        onChange={e => handleOptionChange(idx, e.target.value)}
                        className={`flex-1 border rounded-lg px-3 py-2 ${isChecked ? 'border-green-300 bg-green-50' : 'border-gray-300'}`}
                        placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                      />
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {q.type === 'NAT' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Correct Answer (or Range)</label>
              <input
                type="text"
                value={q.correctAnswer}
                onChange={e => setQ({ ...q, correctAnswer: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-green-50 border-green-200 font-medium"
                placeholder="e.g. 2.5 or 2.1:2.3"
              />
              <p className="text-xs text-gray-500 mt-1">Use exact value or min:max range (e.g. 4.5:4.8)</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Solution / Explanation (Optional)</label>
            <textarea
              value={q.solution || ''}
              onChange={e => setQ({ ...q, solution: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 h-24"
              placeholder="Explanation for the answer..."
            />
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 sticky bottom-0 z-10">
          <button onClick={onClose} className="px-5 py-2 text-gray-600 font-medium hover:bg-gray-200 rounded-lg">Cancel</button>
          <button onClick={() => onSave(q)} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm">Save Question</button>
        </div>
      </div>
    </div>
  );
}
