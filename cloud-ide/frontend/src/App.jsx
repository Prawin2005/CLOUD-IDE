
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { EditorProvider } from './context/EditorContext';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './pages/Dashboard';
import EditorPage from './pages/EditorPage';
import Contests from './pages/Contests';
import Settings from './pages/Settings';
import Subscription from './pages/Subscription';
import Plagiarism from './pages/Plagiarism';
import Interview from './pages/Interview';
import Layout from './components/Layout';

function App() {
  return (
    <EditorProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="editor" element={<EditorPage />} />
            <Route path="contests" element={<Contests />} />
            <Route path="plagiarism" element={<Plagiarism />} />
            <Route path="interview" element={<Interview />} />
            <Route path="settings" element={<Settings />} />
            <Route path="subscription" element={<Subscription />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </EditorProvider>
  );
}

export default App;
