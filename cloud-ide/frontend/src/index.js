import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { EditorProvider } from './context/EditorContext';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <EditorProvider>
      <App />
    </EditorProvider>
  </React.StrictMode>
);
