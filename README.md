# 🛡️ CryptoPad — AES-256 Modern Cryptography Engine

[![Security: AES-256-GCM](https://img.shields.io/badge/Security-AES--256--GCM-8b5cf6?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto)
[![KDF: PBKDF2 SHA-256](https://img.shields.io/badge/KDF-PBKDF2--SHA256-ec4899?style=flat-square)](https://en.wikipedia.org/wiki/PBKDF2)
[![UI: 3D Claymorphism](https://img.shields.io/badge/UI-3D%20Claymorphism-06b6d4?style=flat-square)](#-claymorphic-ui--visual-design)
[![Privacy: Zero-Knowledge](https://img.shields.io/badge/Privacy-100%25%20Client--Side-10b981?style=flat-square)](#-security-architecture)
[![Deploy: Netlify](https://img.shields.io/badge/Deploy-Netlify-00ad9f?style=flat-square)](https://textlock-768.netlify.app)

**CryptoPad** is an ultra-modern, zero-knowledge single-screen cryptography workstation. It provides authenticated client-side encryption and decryption using **AES-256-GCM** with **PBKDF2 (100,000 rounds)** key derivation powered entirely by the native browser **Web Crypto API** (`window.crypto.subtle`).

---

## 📐 Cryptographic Pipeline & Data Flow

The following diagram illustrates how user plaintexts and passphrases are processed into tamper-proof authenticated ciphertext payloads:

```mermaid
flowchart TD
    subgraph Key_Derivation["🔑 Key Derivation (PBKDF2)"]
        Passphrase["User Secret Passphrase"] --> PBKDF2["PBKDF2 Engine<br/>(100,000 Iterations, SHA-256)"]
        SaltGen["16-Byte Cryptographic Salt<br/>(crypto.getRandomValues)"] --> PBKDF2
        PBKDF2 --> DerivedKey["256-Bit Raw Symmetric Key"]
    end

    subgraph Encryption_Pipeline["🔒 Encryption Engine (AES-256-GCM)"]
        Plaintext["Plaintext Message"] --> AES_GCM["AES-GCM Encryption"]
        IVGen["12-Byte IV / Nonce<br/>(crypto.getRandomValues)"] --> AES_GCM
        DerivedKey --> AES_GCM
        AES_GCM --> EncryptedData["Ciphertext Payload"]
        AES_GCM --> AuthTag["128-Bit GCM Authentication Tag"]
    end

    subgraph Packaging["📦 Binary Serialization & Output"]
        SaltGen --> Assembler["Binary Buffer Assembler<br/>[Salt:16B] + [IV:12B] + [Ciphertext + Tag:16B]"]
        IVGen --> Assembler
        EncryptedData --> Assembler
        AuthTag --> Assembler
        Assembler --> Formatter{"Format Switcher"}
        Formatter -->|Base64| OutputB64["Base64 Encoded String"]
        Formatter -->|HEX| OutputHEX["Hexadecimal String"]
    end

    style Key_Derivation fill:#232a47,stroke:#8b5cf6,stroke-width:2px,color:#fff
    style Encryption_Pipeline fill:#232a47,stroke:#06b6d4,stroke-width:2px,color:#fff
    style Packaging fill:#191e36,stroke:#10b981,stroke-width:2px,color:#fff
```

---

## 🎨 Claymorphic UI & Visual Design

CryptoPad features a **Tactile 3D Claymorphism** design system engineered to fit **100% on a single screen/viewport** (`height: 100vh; overflow: hidden`) with zero page-level scrollbars:

```mermaid
graph LR
    subgraph UI_Layout["CryptoPad 1-Screen Viewport Architecture"]
        Header["Header Bar<br/>(Brand + Format Switcher + Privacy Badge)"]
        Config["Configuration Shelf<br/>(Passphrase Input + Entropy Meter + Specs)"]
        
        subgraph Workspace["2-Column Split Workspace"]
            Left["Left Panel (Violet Glow)<br/>• Debossed Plaintext Editor<br/>• Character / Byte Counter<br/>• 3D Encrypt AES-256 Action"]
            Right["Right Panel (Cyan Glow)<br/>• Debossed Ciphertext Editor<br/>• Matrix Scramble Reveal Animation<br/>• 3D Decrypt AES-256 Action"]
        end

        Inspector["Inspector Shelf<br/>(Live Status Orb + Salt / IV / Tag Hex Decomposition)"]
        
        Header --> Config
        Config --> Workspace
        Workspace --> Inspector
    end

    style UI_Layout fill:#181d33,stroke:#6366f1,stroke-width:2px,color:#fff
    style Workspace fill:#232a47,stroke:#38bdf8,stroke-width:1px,color:#fff
```

### 3D Claymorphic Tokens
- **Ambient Depth**: Luminous slate-indigo background gradient with floating blurred aurora orbs.
- **Inflated 3D Cards**: Dual inner highlights (`inset 2px 2px 4px rgba(255,255,255,0.18)`) with soft bottom shadows (`inset -3px -3px 8px rgba(10,13,26,0.45)`).
- **Sunken / Debossed Textareas**: Inset shadows (`var(--clay-shadow-inset)`) mimicking engraved physical surfaces.
- **Tactile Action Buttons**: Deep `:active` click depression with glowing gradient fills.

---

## 📊 Security & Cipher Performance Comparison

| Metric / Parameter | **CryptoPad (AES-256-GCM)** | **AES-256-CBC** | **3DES (Legacy)** | **ChaCha20-Poly1305** |
| :--- | :--- | :--- | :--- | :--- |
| **Key Size** | **256-Bit** | 256-Bit | 168-Bit (3x56) | 256-Bit |
| **Authentication Mode** | **AEAD (128-bit Auth Tag)** | ❌ None (Vulnerable to padding oracle) | ❌ None | AEAD (128-bit Poly1305) |
| **KDF Derivation** | **PBKDF2-SHA256 (100k iters)** | Typically MD5/SHA1 | None | Argon2 / PBKDF2 |
| **Tamper Resistance** | **Instant Fail on Modification** | Silent corruption | Silent corruption | Instant Fail |
| **Browser Native** | **100% Native Web Crypto API** | Native Web Crypto | Deprecated | Limited browser support |
| **Client Privacy** | **Zero-Knowledge (Client Only)** | Varies | Insecure | Zero-Knowledge |

---

## ⚡ Entropy & Password Strength Scale

```
Entropy (bits)   0      20      40      60      80     100     128+
Rating Scale     |-------[ WEAK ]---[ MODERATE ]---[ STRONG ]----[ BULLETPROOF ]->
Color Code       [#f43f5e Rose]  [#f59e0b Amber]  [#38bdf8 Sky]  [#10b981 Emerald]
```

---

## 📝 Changelog & Release Notes

### **v2.2.0 — October 5, 2026**
#### 🚀 Added Features
- **Claymorphic Error Dialog Modal**: Replaced transient error toasts with an interactive 3D modal dialog box featuring categorized security alerts, root-cause troubleshooting details, tactile acknowledge button, and `Escape`/backdrop dismissal.
- **3D Claymorphic Redesign**: Complete visual overhaul introducing soft 3D inflated cards, debossed/sunken textareas, and tactile press buttons.
- **Single-Screen Viewport Fit**: Enforced strict `100vh` zero-scroll page architecture with responsive internal scaling.
- **Side-by-Side Dual Workspace**: Direct side-by-side Plaintext & Ciphertext layout with dedicated one-click action buttons.
- **Matrix Scramble Animation**: Visual cyber glitch text scramble effect during encryption and decryption operations.
- **Lighter Luminous Background**: Balanced slate-indigo radial background gradient (`#252d4e` to `#13172b`) replacing pitch-black background for optimal shadow depth.
- **Cryptographic Inspector Shelf**: Real-time decomposition of Salt (16 bytes), IV (12 bytes), and Authentication Tag (16 bytes).
- **Custom Shield Favicon**: Added glowing cryptographic vector favicon (`favicon.svg`).
- **Netlify Automated CI/CD**: Added GitHub Actions workflow (`deploy.yml`) and `netlify.toml` for automatic deploys on commit.

#### 🐛 Bugs & Issues Resolved
- **Enhanced Error Visibility (Toast -> Modal Dialog)**: Converted auto-dismissing toast notifications on errors into persistent modal dialogs with actionable feedback.
- **Fixed Mode Selector Redundancy**: Removed top global mode toggle that caused confusion in a 2-column simultaneous workspace.
- **Fixed Viewport Scroll Overflow**: Fixed height calculations on large ciphertext payloads to keep editor containers constrained without breaking the viewport.
- **Fixed Background Contrast**: Resolved dark, muddy card borders by introducing dual highlight insets and high-contrast typography (`--text-primary: #f8fafc`).
- **Fixed Corrupt Payload Handling**: Added graceful error trapping with clear dialog explanations for invalid passphrases or tampered payload bytes.

---

## 📁 Project Structure

```
aes256-crypto-app/
├── index.html                   # 1-Screen Claymorphic UI & 2-column layout
├── style.css                    # Claymorphic 3D styling & animations
├── app.js                       # Native Web Crypto engine (AES-GCM + PBKDF2)
├── favicon.svg                  # Glowing vector shield favicon
├── netlify.toml                 # Netlify security headers & publish settings
├── .github/
│   └── workflows/
│       └── deploy.yml           # Automated GitHub Actions Netlify deployment
└── README.md                    # Project documentation, diagrams, and changelog
```

---

## 💻 Local Setup & Execution

1. Clone or navigate to the repository directory:
   ```powershell
   cd c:\Users\Admin\.gemini\antigravity-ide\scratch\aes256-crypto-app
   ```

2. Start the local server:
   ```powershell
   python -m http.server 8099
   ```

3. Open **`http://localhost:8099`** in your browser.

---

## 🛡️ Manual Git Deployment Commands

```powershell
# Stage all files
git add .

# Commit changes
git commit -m "docs: update README with diagrams, architecture, changelog and claymorphic design specs"

# Push to GitHub
git push origin main
```
