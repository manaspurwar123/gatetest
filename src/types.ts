export type QuestionType = 'MCQ' | 'MSQ' | 'NAT';

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options?: string[]; // Array of up to 4 strings for MCQ/MSQ
  correctAnswer: string; // indices comma separated for MSQ "0,1", value/range for NAT
  positiveMarks: number;
  negativeMarks: number;
  solution?: string;
  section?: string; // e.g., 'General Aptitude', 'Core Subject'
}

export interface Test {
  id: string;
  title: string;
  subject: string;
  durationMinutes: number;
  questions: Question[];
  published: boolean;
  createdAt: number;
}

export type AnswerStatus = 'answered' | 'not-answered' | 'not-visited' | 'marked' | 'answered-marked';

export interface QuestionAttempt {
  questionId: string;
  status: AnswerStatus;
  selectedOptions: number[]; // indices of selected options
  numericAnswer?: string;
  timeSpentSeconds: number;
}

export interface TestAttempt {
  id: string;
  testId: string;
  studentId: string;
  startTime: number;
  endTime?: number;
  questionAttempts: Record<string, QuestionAttempt>;
  score: number;
  totalPositive: number;
  totalNegative: number;
  completed: boolean;
}
