# CryptoPad — AES-256 Modern Cryptography Engine

A clean, modern single-page dashboard application for encrypting and decrypting sensitive text using **AES-256-GCM** and **PBKDF2** key derivation with the native browser Web Crypto API (`window.crypto.subtle`).

---

## 🔒 Features
- **AES-256-GCM Authenticated Encryption**: 256-bit symmetric cipher with 128-bit authentication tag.
- **PBKDF2 Key Derivation**: 100,000 rounds of SHA-256 with 16-byte cryptographically random salt.
- **100% Client-Side Privacy**: Zero data or keys ever leave your browser.
- **Modern Clean Dashboard**: 2x2 grid layout with subtle geometric background.
- **Live Cryptographic Inspector**: Real-time breakdown of Salt, IV/Nonce, and Authentication Tag.
- **Encoding Formats**: Toggle between Base64 and HEX representations.
- **Password Strength Analyzer & Key Generator**: 24-character random password generator.

---

## 🚀 Running Locally
```powershell
# Using Python
python -m http.server 8099
```
Open **`http://localhost:8099`** in any web browser.
