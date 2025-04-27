export const xorEncrypt = (text, key) => {
  if (!text || !key) return "";

  const textEncoder = new TextEncoder();
  const keyEncoder = new TextEncoder();

  const textBytes = textEncoder.encode(text);
  const keyBytes = keyEncoder.encode(key);

  let resultBytes = new Uint8Array(textBytes.length);
  for (let i = 0; i < textBytes.length; i++) {
    resultBytes[i] = textBytes[i] ^ keyBytes[i % keyBytes.length];
  }

  return btoa(String.fromCharCode(...resultBytes));
};

export const xorDecrypt = (encryptedBase64, key) => {
  if (!encryptedBase64 || !key) return "";

  try {
    const textEncoder = new TextEncoder();
    const keyBytes = textEncoder.encode(key);

    const encryptedStr = atob(encryptedBase64);
    const encryptedBytes = new Uint8Array(encryptedStr.length);
    for (let i = 0; i < encryptedStr.length; i++) {
      encryptedBytes[i] = encryptedStr.charCodeAt(i);
    }

    let resultBytes = new Uint8Array(encryptedBytes.length);
    for (let i = 0; i < encryptedBytes.length; i++) {
      resultBytes[i] = encryptedBytes[i] ^ keyBytes[i % keyBytes.length];
    }

    return new TextDecoder().decode(resultBytes);
  } catch (error) {
    console.error("Decryption error:", error);
    return "[Lỗi giải mã] Kiểm tra lại key hoặc dữ liệu đầu vào";
  }
};

export const readFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(event.target.result);
    reader.onerror = (error) => reject(error);
    reader.readAsText(file, "UTF-8");
  });
};
const CRYPTO_HISTORY_KEY = "cryptoAppHistory";

export const saveToHistory = (operation, input, key, result) => {
  const history = getHistory();
  const newRecord = {
    id: Date.now(),
    operation,
    timestamp: new Date().toISOString(),
    input,
    key,
    result,
  };

  const updatedHistory = [newRecord, ...history].slice(0, 50);
  localStorage.setItem(CRYPTO_HISTORY_KEY, JSON.stringify(updatedHistory));
};

export const getHistory = () => {
  const history = localStorage.getItem(CRYPTO_HISTORY_KEY);
  return history ? JSON.parse(history) : [];
};

export const clearHistory = () => {
  localStorage.removeItem(CRYPTO_HISTORY_KEY);
};
