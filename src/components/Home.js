// src/components/Home.js
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      <h1>XOR Encryption/Decryption Tool</h1>
      <div className="mode-selection">
        <div className="mode-card" onClick={() => navigate('/encrypt')}>
          <h2>Encrypt</h2>
          <p>Convert plain text to encrypted text using XOR</p>
        </div>
        <div className="mode-card" onClick={() => navigate('/decrypt')}>
          <h2>Decrypt</h2>
          <p>Convert encrypted text back to plain text using XOR</p>
        </div>
      </div>
    </div>
  );
}

export default Home;