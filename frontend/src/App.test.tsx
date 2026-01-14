import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';
import * as api from './services/api';

// Mock the API module
jest.mock('./services/api');

test('renders Smart Comments header', () => {
  // Mock fetchPosts to return empty array to prevent act() warnings
  jest.spyOn(api, 'fetchPosts').mockResolvedValue([]);
  
  render(<App />);
  const headerElements = screen.getAllByText(/Smart Comments/i);
  expect(headerElements.length).toBeGreaterThan(0);
  expect(headerElements[0]).toBeInTheDocument();
});

