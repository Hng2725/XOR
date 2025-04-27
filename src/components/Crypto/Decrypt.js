import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  xorDecrypt,
  readFile,
  saveToHistory,
  getHistory,
} from "../../services/crypto";
import "./Decrypt.css";

function Decrypt() {
  const [encryptedText, setEncryptedText] = useState("");
  const [key, setKey] = useState("");
  const [decryptedText, setDecryptedText] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const navigate = useNavigate();

  // Load lịch sử khi component mount
  useEffect(() => {
    const cryptoHistory = getHistory().filter(
      (item) => item.operation === "decrypt"
    );
    setHistory(cryptoHistory);
  }, []);

  const handleDecrypt = () => {
    if (!encryptedText.trim()) {
      setError("Vui lòng nhập văn bản mã hóa");
      return;
    }
    if (!key.trim()) {
      setError("Vui lòng nhập khóa bí mật");
      return;
    }

    try {
      const result = xorDecrypt(encryptedText, key);
      setDecryptedText(result);
      setError("");

      // Lưu vào lịch sử
      saveToHistory("decrypt", encryptedText, key, result);
      setHistory(getHistory().filter((item) => item.operation === "decrypt"));
    } catch (err) {
      setError("Lỗi khi giải mã: Key không đúng hoặc dữ liệu không hợp lệ");
      console.error(err);
    }
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const content = await readFile(file);
      if (type === "encrypted") {
        setEncryptedText(content);
      } else {
        setKey(content);
      }
      setError("");
    } catch (err) {
      setError("Lỗi đọc file: " + err.message);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm("Bạn có chắc muốn xóa toàn bộ lịch sử giải mã?")) {
      const allHistory = getHistory();
      const newHistory = allHistory.filter(
        (item) => item.operation !== "decrypt"
      );
      localStorage.setItem("cryptoAppHistory", JSON.stringify(newHistory));
      setHistory([]);
    }
  };

  const loadHistoryItem = (record) => {
    setEncryptedText(record.input);
    setKey(record.key);
    setDecryptedText(record.result);
    setShowHistory(false);
  };

  return (
    <div className="crypto-container">
      <button className="back-button" onClick={() => navigate("/")}>
        ← Về trang chủ
      </button>

      <h2>Giải Mã XOR</h2>

      <div className="input-section">
        <label>Văn bản mã hóa (Base64):</label>
        <textarea
          value={encryptedText}
          onChange={(e) => setEncryptedText(e.target.value)}
          rows={5}
          placeholder="Nhập văn bản đã mã hóa..."
        />
        <div className="file-upload">
          <input
            type="file"
            id="encryptedTextFile"
            onChange={(e) => handleFileUpload(e, "encrypted")}
            accept=".txt,.enc"
          />
          <label htmlFor="encryptedTextFile">Tải lên file mã hóa</label>
        </div>
      </div>

      <div className="input-section">
        <label>Khóa bí mật:</label>
        <input
          type="text"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="Nhập khóa giải mã..."
        />
        <div className="file-upload">
          <input
            type="file"
            id="keyFile"
            onChange={(e) => handleFileUpload(e, "key")}
            accept=".txt,.key"
          />
          <label htmlFor="keyFile">Tải lên file khóa</label>
        </div>
      </div>

      <button className="action-button" onClick={handleDecrypt}>
        Giải Mã
      </button>

      {error && <div className="error-message">{error}</div>}

      {decryptedText && (
        <div className="result-section">
          <label>Kết quả giải mã:</label>
          <textarea
            value={decryptedText}
            readOnly
            rows={5}
            className="result-textarea"
          />
          <button
            className="copy-button"
            onClick={() => {
              navigator.clipboard.writeText(decryptedText);
              alert("Đã sao chép!");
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
          {showHistory ? "Ẩn Lịch Sử" : "Xem Lịch Sử Giải Mã"}
        </button>

        {showHistory && (
          <div className="history-list">
            <h3>Lịch Sử Giải Mã ({history.length})</h3>

            {history.length === 0 ? (
              <p className="no-history">Chưa có lịch sử giải mã</p>
            ) : (
              <>
                <ul>
                  {history.map((record) => (
                    <li key={record.id} className="history-item">
                      <div className="history-time">
                        {new Date(record.timestamp).toLocaleString()}
                      </div>
                      <div className="history-content">
                        <div>
                          <strong>Bản mã:</strong>{" "}
                          {record.input.substring(0, 30)}...
                        </div>
                        <div>
                          <strong>Kết quả:</strong>{" "}
                          {record.result.substring(0, 50)}
                          {record.result.length > 50 ? "..." : ""}
                        </div>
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
                <button className="clear-history" onClick={handleClearHistory}>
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

export default Decrypt;