/**
 * ShopSphere - Frontend Smoke Test
 * Tests React 18 component tree initialization without crashing.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

test('renders ShopSphere application root without crashing', () => {
  const div = document.createElement('div');
  const root = ReactDOM.createRoot(div);
  root.render(<App />);
  expect(div).toBeDefined();
});
