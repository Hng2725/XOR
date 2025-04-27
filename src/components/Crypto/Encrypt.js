import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { xorEncrypt, readFile, saveToHistory, getHistory } from '../../services/crypto';
import './Encrypt.css';

function Encrypt() {
  const [plainText, setPlainText] = useState('');
  const [key, setKey] = useState('');
  const [encryptedText, setEncryptedText] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const navigate = useNavigate();

  // Load lịch sử khi component mount
  useEffect(() => {
    const cryptoHistory = getHistory().filter(item => item.operation === 'encrypt');
    setHistory(cryptoHistory);
  }, []);

  // Kiểm tra ký tự Unicode
  useEffect(() => {
    if (/[^\x00-\x7F]/.test(plainText)) {
      setInfo('Lưu ý: Văn bản chứa ký tự Unicode (tiếng Việt có dấu)');
    } else {
      setInfo('');
    }
  }, [plainText]);

  const handleEncrypt = () => {
    if (!plainText.trim()) {
      setError('Vui lòng nhập văn bản cần mã hóa');
      return;
    }
    if (!key.trim()) {
      setError('Vui lòng nhập khóa bí mật');
      return;
    }
    
    try {
      const result = xorEncrypt(plainText, key);
      setEncryptedText(result);
      setError('');
      
      // Lưu vào lịch sử
      saveToHistory('encrypt', plainText, key, result);
      setHistory(getHistory().filter(item => item.operation === 'encrypt'));
    } catch (err) {
      setError('Lỗi khi mã hóa: ' + err.message);
      console.error(err);
    }
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    
    try {
      const content = await readFile(file);
      if (type === 'plain') {
        setPlainText(content);
      } else {
        setKey(content);
      }
      setError('');
    } catch (err) {
      setError('Lỗi đọc file: ' + err.message);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ lịch sử mã hóa?')) {
      const allHistory = getHistory();
      const newHistory = allHistory.filter(item => item.operation !== 'encrypt');
      localStorage.setItem('cryptoAppHistory', JSON.stringify(newHistory));
      setHistory([]);
    }
  };

  const loadHistoryItem = (record) => {
    setPlainText(record.input);
    setKey(record.key);
    setEncryptedText(record.result);
    setShowHistory(false);
  };

  return (
    <div className="crypto-container">
      <button className="back-button" onClick={() => navigate('/')}>
        ← Về trang chủ
      </button>
      
      <h2>Mã Hóa XOR</h2>
      
      <div className="input-section">
        <label>Văn bản gốc:</label>
        <textarea
          value={plainText}
          onChange={(e) => setPlainText(e.target.value)}
          rows={5}
          placeholder="Nhập văn bản cần mã hóa..."
        />
        {info && <div className="info-message">{info}</div>}
        <div className="file-upload">
          <input
            type="file"
            id="plainTextFile"
            onChange={(e) => handleFileUpload(e, 'plain')}
            accept=".txt,.md,.docx"
          />
          <label htmlFor="plainTextFile">Tải lên file văn bản</label>
        </div>
      </div>
      
      <div className="input-section">
        <label>Khóa bí mật:</label>
        <input
          type="text"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="Nhập khóa mã hóa..."
        />
        <div className="file-upload">
          <input
            type="file"
            id="keyFile"
            onChange={(e) => handleFileUpload(e, 'key')}
            accept=".txt,.key"
          />
          <label htmlFor="keyFile">Tải lên file khóa</label>
        </div>
      </div>
      
      <button className="action-button" onClick={handleEncrypt}>
        Mã Hóa
      </button>
      
      {error && <div className="error-message">{error}</div>}
      
      {encryptedText && (
        <div className="result-section">
          <label>Kết quả mã hóa (Base64):</label>
          <textarea
            value={encryptedText}
            readOnly
            rows={5}
            className="result-textarea"
          />
          <button
            className="copy-button"
            onClick={() => {
              navigator.clipboard.writeText(encryptedText);
              alert('Đã sao chép!');
            }}
          >
            Sao chép
          </button>
        </div>
      )}
      
      <div className="history-section">
        <button 
          className="history-toggle"
          onClick={() => setShowHistory(!showHistory)}
        >
          {showHistory ? 'Ẩn Lịch Sử' : 'Xem Lịch Sử Mã Hóa'}
        </button>
        
        {showHistory && (
          <div className="history-list">
            <h3>Lịch Sử Mã Hóa ({history.length})</h3>
            
            {history.length === 0 ? (
              <p className="no-history">Chưa có lịch sử mã hóa</p>
            ) : (
              <>
                <ul>
                  {history.map((record) => (
                    <li key={record.id} className="history-item">
                      <div className="history-time">
                        {new Date(record.timestamp).toLocaleString()}
                      </div>
                      <div className="history-content">
                        <div><strong>Bản rõ:</strong> {record.input.substring(0, 50)}{record.input.length > 50 ? '...' : ''}</div>
                        <div><strong>Kết quả:</strong> {record.result.substring(0, 30)}...</div>
                      </div>
                      <button 
                        className="history-action"
                        onClick={() => loadHistoryItem(record)}
                      >
                        Tải Lại
                      </button>
                    </li>
                  ))}
                </ul>
                <button 
                  className="clear-history"
                  onClick={handleClearHistory}
                >
                  Xóa Toàn Bộ Lịch Sử
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Encrypt;