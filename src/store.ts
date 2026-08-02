import { Test, TestAttempt } from './types';
import { INITIAL_TESTS } from './data/initialTests';

const STORAGE_KEY_TESTS = 'gate_tests';
const STORAGE_KEY_ATTEMPTS = 'gate_attempts';

export const sanitizeTCSTests = (tests: Test[]): Test[] => {
  return tests.map(test => {
    const isTCS = (test.title + ' ' + test.subject + ' ' + test.id).toLowerCase().includes('tcs');
    if (!isTCS) return test;
    return {
      ...test,
      questions: test.questions.map(q => ({
        ...q,
        negativeMarks: 0
      }))
    };
  });
};

export const getTests = (): Test[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_TESTS);
    if (!data) {
      const sanitized = sanitizeTCSTests(INITIAL_TESTS);
      saveTests(sanitized);
      return sanitized;
    }
    const existing: Test[] = JSON.parse(data);
    const sanitized = sanitizeTCSTests(existing);
    return sanitized;
  } catch {
    const sanitized = sanitizeTCSTests(INITIAL_TESTS);
    saveTests(sanitized);
    return sanitized;
  }
};

export const saveTests = (tests: Test[]) => {
  const sanitized = sanitizeTCSTests(tests);
  localStorage.setItem(STORAGE_KEY_TESTS, JSON.stringify(sanitized));
};

export const saveTest = (test: Test) => {
  const tests = getTests();
  const index = tests.findIndex((t) => t.id === test.id);
  if (index >= 0) {
    tests[index] = test;
  } else {
    tests.push(test);
  }
  saveTests(tests);
};

export const getTestAttempts = (): TestAttempt[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_ATTEMPTS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveAttempt = (attempt: TestAttempt) => {
  const attempts = getTestAttempts();
  const index = attempts.findIndex((a) => a.id === attempt.id);
  if (index >= 0) {
    attempts[index] = attempt;
  } else {
    attempts.push(attempt);
  }
  localStorage.setItem(STORAGE_KEY_ATTEMPTS, JSON.stringify(attempts));
};

export const deleteTest = (id: string) => {
  const tests = getTests();
  const filtered = tests.filter((t) => t.id !== id);
  saveTests(filtered);
};

export const deleteAttempt = (id: string) => {
  const attempts = getTestAttempts();
  const filtered = attempts.filter((a) => a.id !== id);
  localStorage.setItem(STORAGE_KEY_ATTEMPTS, JSON.stringify(filtered));
};
