// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// Suppress noisy console warnings and errors in tests
const originalWarn = console.warn;
const originalError = console.error;

// Global setup - suppress warnings before any tests run
console.warn = (...args: any[]) => {
  if (
    typeof args[0] === 'string' &&
    (args[0].includes('React Router Future Flag Warning') ||
     args[0].includes('v7_startTransition') ||
     args[0].includes('v7_relativeSplatPath'))
  ) {
    return;
  }
  originalWarn.call(console, ...args);
};

console.error = (...args: any[]) => {
  if (typeof args[0] === 'string') {
    // Suppress act() warnings
    if (args[0].includes('Warning: An update to') && args[0].includes('inside a test was not wrapped in act')) {
      return;
    }
    // Suppress expected error logs from error test cases
    if (
      args[0].includes('Error loading posts') ||
      args[0].includes('Error loading post') ||
      args[0].includes('Error loading comments') ||
      args[0].includes('Error submitting comment')
    ) {
      return;
    }
  }
  originalError.call(console, ...args);
};
