import React from 'react';
import CampusWellAI from './CampusWellAI';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <CampusWellAI />
    </ErrorBoundary>
  );
}

export default App;
