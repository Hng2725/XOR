import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './components/Home';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Encrypt from './components/Crypto/Encrypt';
import Decrypt from './components/Crypto/Decrypt';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={isAuthenticated ? <Home /> : <Navigate to="/login" />} />
          <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/encrypt" element={isAuthenticated ? <Encrypt /> : <Navigate to="/login" />} />
          <Route path="/decrypt" element={isAuthenticated ? <Decrypt /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;