/**
 * CryptoPad — High-Performance AES-256-GCM Cryptographic Studio
 * Native SubtleCrypto (Zero dependencies, 100% Client-Side)
 */

const CRYPTO_CONFIG = {
  algo: 'AES-GCM',
  keyLength: 256,
  pbkdf2Iterations: 100000,
  pbkdf2Hash: 'SHA-256',
  saltBytes: 16,
  ivBytes: 12,
};

// State
let currentFormat = 'base64'; // 'base64' | 'hex'

// DOM Elements Cache
const elements = {
  // Password & Strength
  secretPassphrase: document.getElementById('secret-passphrase'),
  toggleKeyVisibility: document.getElementById('toggle-key-visibility'),
  eyeOpenIcon: document.querySelector('.eye-open-icon'),
  eyeClosedIcon: document.querySelector('.eye-closed-icon'),
  generateKeyBtn: document.getElementById('generate-key-btn'),
  entropyLabel: document.getElementById('entropy-label'),
  strengthGrade: document.getElementById('strength-grade'),
  meterFill: document.getElementById('meter-fill'),

  // Format Switchers
  fmtBase64: document.getElementById('fmt-base64'),
  fmtHex: document.getElementById('fmt-hex'),

  // Left Panel (Plaintext)
  plainTextInput: document.getElementById('plaintext-input'),
  plainByteCount: document.getElementById('plain-byte-count'),
  btnLoadSample: document.getElementById('btn-load-sample'),
  btnCopyPlain: document.getElementById('btn-copy-plain'),
  btnClearPlain: document.getElementById('btn-clear-plain'),
  btnEncryptAction: document.getElementById('btn-encrypt-action'),

  // Right Panel (Ciphertext)
  cipherTextInput: document.getElementById('ciphertext-input'),
  cipherByteCount: document.getElementById('cipher-byte-count'),
  btnPasteCipher: document.getElementById('btn-paste-cipher'),
  btnCopyCipher: document.getElementById('btn-copy-cipher'),
  btnClearCipher: document.getElementById('btn-clear-cipher'),
  btnDecryptAction: document.getElementById('btn-decrypt-action'),

  // Bottom Shelf Metadata & Status
  statusPulse: document.getElementById('status-pulse'),
  statusDisplay: document.getElementById('status-display'),
  metaSalt: document.getElementById('meta-salt'),
  metaIv: document.getElementById('meta-iv'),
  metaTag: document.getElementById('meta-tag'),

  // Toast
  toast: document.getElementById('toast'),

  // Claymorphic Error Dialog Modal
  dialogBackdrop: document.getElementById('dialog-backdrop'),
  dialogCard: document.getElementById('dialog-card'),
  dialogTitle: document.getElementById('dialog-title'),
  dialogTypeTag: document.getElementById('dialog-type-tag'),
  dialogMessage: document.getElementById('dialog-message'),
  dialogIconBadge: document.getElementById('dialog-icon-badge'),
  btnDialogX: document.getElementById('btn-dialog-x'),
  btnDialogDismiss: document.getElementById('btn-dialog-dismiss'),
};

// ==========================================
// 1. Binary & Encoding Utilities
// ==========================================

function bufferToHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBuffer(hexString) {
  const cleanHex = hexString.replace(/\s+/g, '');
  if (cleanHex.length % 2 !== 0) {
    throw new Error('Invalid Hex string length');
  }
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < cleanHex.length; i += 2) {
    const byte = parseInt(cleanHex.substr(i, 2), 16);
    if (isNaN(byte)) throw new Error('Invalid Hex characters');
    bytes[i / 2] = byte;
  }
  return bytes;
}

function bufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBuffer(base64String) {
  const cleanBase64 = base64String.trim();
  const binary = atob(cleanBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function getByteSize(str) {
  return new Blob([str]).size;
}

// ==========================================
// 2. Cyber Scramble / Matrix Animation
// ==========================================

function playScrambleAnimation(textareaElement, finalOutput, durationMs = 320) {
  return new Promise((resolve) => {
    const chars = '01ABCDEF#@$%&*!?/<>~+=^0123456789abcdef';
    const sampleLen = Math.min(finalOutput.length, 120);
    const startTime = performance.now();
    textareaElement.classList.add('scrambling');

    function frame(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);

      if (progress < 1) {
        let scrambled = '';
        for (let i = 0; i < sampleLen; i++) {
          if (Math.random() < progress) {
            scrambled += finalOutput[i] || chars[Math.floor(Math.random() * chars.length)];
          } else {
            scrambled += chars[Math.floor(Math.random() * chars.length)];
          }
        }
        textareaElement.value = scrambled;
        requestAnimationFrame(frame);
      } else {
        textareaElement.value = finalOutput;
        textareaElement.classList.remove('scrambling');
        resolve();
      }
    }

    requestAnimationFrame(frame);
  });
}

// ==========================================
// 3. Cryptographic Core Functions
// ==========================================

async function deriveKey(passphrase, salt) {
  const encoder = new TextEncoder();
  const passphraseBytes = encoder.encode(passphrase);

  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    passphraseBytes,
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: CRYPTO_CONFIG.pbkdf2Iterations,
      hash: CRYPTO_CONFIG.pbkdf2Hash,
    },
    baseKey,
    {
      name: CRYPTO_CONFIG.algo,
      length: CRYPTO_CONFIG.keyLength,
    },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encryptAes256(plainText, passphrase) {
  const encoder = new TextEncoder();
  const plainBytes = encoder.encode(plainText);

  const salt = window.crypto.getRandomValues(new Uint8Array(CRYPTO_CONFIG.saltBytes));
  const iv = window.crypto.getRandomValues(new Uint8Array(CRYPTO_CONFIG.ivBytes));

  const aesKey = await deriveKey(passphrase, salt);

  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    { name: CRYPTO_CONFIG.algo, iv: iv },
    aesKey,
    plainBytes
  );

  const ciphertextBytes = new Uint8Array(ciphertextBuffer);

  const combined = new Uint8Array(salt.length + iv.length + ciphertextBytes.length);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(ciphertextBytes, salt.length + iv.length);

  const tag = ciphertextBytes.slice(-16);

  return {
    combinedBytes: combined,
    salt,
    iv,
    tag,
    ciphertext: ciphertextBytes,
  };
}

async function decryptAes256(combinedBytes, passphrase) {
  const minLength = CRYPTO_CONFIG.saltBytes + CRYPTO_CONFIG.ivBytes + 1;
  if (combinedBytes.length < minLength) {
    throw new Error('Payload is too short to be a valid encrypted message.');
  }

  const salt = combinedBytes.slice(0, CRYPTO_CONFIG.saltBytes);
  const iv = combinedBytes.slice(
    CRYPTO_CONFIG.saltBytes,
    CRYPTO_CONFIG.saltBytes + CRYPTO_CONFIG.ivBytes
  );
  const ciphertextWithTag = combinedBytes.slice(
    CRYPTO_CONFIG.saltBytes + CRYPTO_CONFIG.ivBytes
  );

  const aesKey = await deriveKey(passphrase, salt);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    { name: CRYPTO_CONFIG.algo, iv: iv },
    aesKey,
    ciphertextWithTag
  );

  const decoder = new TextDecoder();
  const plainText = decoder.decode(decryptedBuffer);
  const tag = ciphertextWithTag.slice(-16);

  return {
    plainText,
    salt,
    iv,
    tag,
    ciphertext: ciphertextWithTag,
  };
}

// ==========================================
// 4. UI Helpers & Real-Time Entropy
// ==========================================

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.remove('hidden');
  clearTimeout(elements.toast._timeout);
  elements.toast._timeout = setTimeout(() => {
    elements.toast.classList.add('hidden');
  }, 2200);
}

// ==========================================
// Claymorphic Error & Alert Dialog Modal
// ==========================================

function showErrorDialog(title, message, typeTag = 'Cryptographic Error') {
  if (!elements.dialogBackdrop) return;

  elements.dialogTitle.textContent = title;
  elements.dialogTypeTag.textContent = typeTag;
  elements.dialogMessage.textContent = message;

  // Unhide dialog with smooth spring scale
  elements.dialogBackdrop.classList.remove('hidden');
  
  // Focus the dismiss button for instant keyboard accessibility
  setTimeout(() => {
    if (elements.btnDialogDismiss) {
      elements.btnDialogDismiss.focus();
    }
  }, 50);
}

function closeErrorDialog() {
  if (!elements.dialogBackdrop) return;
  elements.dialogBackdrop.classList.add('hidden');
}

function setStatus(message, type = 'idle') {
  elements.statusDisplay.textContent = message;
  if (type === 'error') {
    elements.statusPulse.style.background = 'var(--neon-pink)';
    elements.statusPulse.style.boxShadow = '0 0 8px var(--neon-pink)';
  } else if (type === 'success') {
    elements.statusPulse.style.background = 'var(--neon-emerald)';
    elements.statusPulse.style.boxShadow = '0 0 8px var(--neon-emerald)';
  } else {
    elements.statusPulse.style.background = 'var(--neon-cyan)';
    elements.statusPulse.style.boxShadow = '0 0 8px var(--neon-cyan)';
  }
}

function updateMetadata(salt, iv, tag) {
  if (!salt || !iv || !tag) {
    elements.metaSalt.textContent = '--';
    elements.metaIv.textContent = '--';
    elements.metaTag.textContent = '--';
    return;
  }
  elements.metaSalt.textContent = bufferToHex(salt);
  elements.metaIv.textContent = bufferToHex(iv);
  elements.metaTag.textContent = bufferToHex(tag);
}

function calculateEntropyAndStrength(password) {
  if (!password) {
    elements.entropyLabel.textContent = 'Entropy: 0 bits';
    elements.strengthGrade.textContent = 'Enter key';
    elements.strengthGrade.style.color = 'var(--text-muted)';
    elements.meterFill.style.width = '0%';
    elements.meterFill.style.background = 'var(--text-faint)';
    elements.meterFill.style.boxShadow = 'none';
    return;
  }

  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 33;

  const entropy = Math.round(password.length * Math.log2(poolSize || 1));
  elements.entropyLabel.textContent = `Entropy: ~${entropy} bits`;

  let percent = Math.min(Math.round((entropy / 128) * 100), 100);
  elements.meterFill.style.width = `${percent}%`;

  if (entropy < 35) {
    elements.strengthGrade.textContent = 'Weak';
    elements.strengthGrade.style.color = 'var(--neon-pink)';
    elements.meterFill.style.background = 'var(--neon-pink)';
    elements.meterFill.style.boxShadow = '0 0 8px var(--neon-pink)';
  } else if (entropy < 65) {
    elements.strengthGrade.textContent = 'Moderate';
    elements.strengthGrade.style.color = 'var(--neon-amber)';
    elements.meterFill.style.background = 'var(--neon-amber)';
    elements.meterFill.style.boxShadow = '0 0 8px var(--neon-amber)';
  } else if (entropy < 90) {
    elements.strengthGrade.textContent = 'Strong';
    elements.strengthGrade.style.color = 'var(--neon-cyan)';
    elements.meterFill.style.background = 'var(--neon-cyan)';
    elements.meterFill.style.boxShadow = '0 0 8px var(--neon-cyan)';
  } else {
    elements.strengthGrade.textContent = 'Military (256-bit safe)';
    elements.strengthGrade.style.color = 'var(--neon-emerald)';
    elements.meterFill.style.background = 'var(--neon-emerald)';
    elements.meterFill.style.boxShadow = '0 0 10px var(--neon-emerald)';
  }
}

function generateSecureRandomKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=~[]{}|;:,.<>?';
  const array = new Uint8Array(24);
  window.crypto.getRandomValues(array);
  let key = '';
  for (let i = 0; i < array.length; i++) {
    key += chars[array[i] % chars.length];
  }
  return key;
}

function updateCounters() {
  const plainText = elements.plainTextInput.value;
  const plainBytes = getByteSize(plainText);
  elements.plainByteCount.textContent = `${plainBytes} B • ${plainText.length} chars`;

  const cipherText = elements.cipherTextInput.value;
  const cipherBytes = getByteSize(cipherText);
  elements.cipherByteCount.textContent = `${cipherBytes} B • ${cipherText.length} chars`;
}

async function copyToClipboard(text, successMessage = 'Copied to clipboard!') {
  if (!text) {
    showErrorDialog('Nothing to Copy', 'The selected editor is empty. Please enter or generate text before copying.', 'Empty Content');
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMessage);
  } catch (err) {
    showErrorDialog('Clipboard Error', 'Failed to copy text to clipboard. Please select the text and copy manually (Ctrl+C / Cmd+C).', 'System Error');
  }
}

// ==========================================
// 5. Encrypt & Decrypt Action Handlers
// ==========================================

async function handleEncrypt() {
  const plainText = elements.plainTextInput.value;
  const passphrase = elements.secretPassphrase.value;

  if (!plainText.trim()) {
    showErrorDialog(
      'Missing Plaintext',
      'Please enter or paste the confidential text message you wish to encrypt in the Plaintext panel.',
      'Input Required'
    );
    elements.plainTextInput.focus();
    return;
  }
  if (!passphrase) {
    showErrorDialog(
      'Missing Secret Key',
      'Please enter a secret passphrase or click the "Random Key" button to generate a 24-character high-entropy key before encrypting.',
      'Key Required'
    );
    elements.secretPassphrase.focus();
    return;
  }

  try {
    setStatus('Encrypting payload with AES-256-GCM...', 'idle');
    elements.btnEncryptAction.disabled = true;

    const result = await encryptAes256(plainText, passphrase);
    let output = '';
    if (currentFormat === 'base64') {
      output = bufferToBase64(result.combinedBytes);
    } else {
      output = bufferToHex(result.combinedBytes);
    }

    // Play cyber matrix scramble animation
    await playScrambleAnimation(elements.cipherTextInput, output, 320);

    updateCounters();
    updateMetadata(result.salt, result.iv, result.tag);
    setStatus('Encrypted successfully • AES-256-GCM + PBKDF2 (100k rounds)', 'success');
    showToast('Encrypted with AES-256-GCM!');
  } catch (err) {
    setStatus('Encryption failed: ' + err.message, 'error');
    showErrorDialog(
      'Encryption Failure',
      'The Web Crypto API encountered an error while encrypting the payload:\n\n' + err.message,
      'Cryptographic Engine Error'
    );
  } finally {
    elements.btnEncryptAction.disabled = false;
  }
}

async function handleDecrypt() {
  const cipherInput = elements.cipherTextInput.value.trim();
  const passphrase = elements.secretPassphrase.value;

  if (!cipherInput) {
    showErrorDialog(
      'Missing Ciphertext Payload',
      'Please provide or paste an encrypted Base64 or HEX payload into the right panel to decrypt.',
      'Input Required'
    );
    elements.cipherTextInput.focus();
    return;
  }
  if (!passphrase) {
    showErrorDialog(
      'Missing Secret Passphrase',
      'Please enter the secret passphrase that was used to encrypt this payload.',
      'Key Required'
    );
    elements.secretPassphrase.focus();
    return;
  }

  try {
    setStatus('Authenticating & decrypting payload...', 'idle');
    elements.btnDecryptAction.disabled = true;

    let combinedBytes;
    const isHexCandidate = /^[0-9a-fA-F\s]+$/.test(cipherInput) && cipherInput.length % 2 === 0;

    if (currentFormat === 'hex' || isHexCandidate) {
      try {
        combinedBytes = hexToBuffer(cipherInput);
      } catch (e) {
        combinedBytes = base64ToBuffer(cipherInput);
      }
    } else {
      try {
        combinedBytes = base64ToBuffer(cipherInput);
      } catch (e) {
        combinedBytes = hexToBuffer(cipherInput);
      }
    }

    const result = await decryptAes256(combinedBytes, passphrase);

    // Play cyber matrix text reveal animation
    await playScrambleAnimation(elements.plainTextInput, result.plainText, 320);

    updateCounters();
    updateMetadata(result.salt, result.iv, result.tag);
    setStatus('Decrypted & authenticated successfully • 128-bit tag verified', 'success');
    showToast('Decrypted and verified successfully!');
  } catch (err) {
    elements.plainTextInput.value = '';
    updateCounters();
    setStatus('Decryption failed: Incorrect secret key or corrupted ciphertext.', 'error');
    showErrorDialog(
      'Decryption & Authentication Failed',
      'Unable to decrypt or authenticate the payload.\n\nPossible Causes:\n• The secret passphrase provided is incorrect.\n• The ciphertext payload was modified, corrupted, or truncated.\n• The 128-bit GCM authentication tag failed verification.\n• The payload is formatted in an invalid encoding.',
      'Authentication Failure'
    );
  } finally {
    elements.btnDecryptAction.disabled = false;
  }
}

function switchCipherFormat(newFmt) {
  const currentText = elements.cipherTextInput.value.trim();
  if (!currentText) return;
  try {
    let bytes;
    if (newFmt === 'hex') {
      bytes = base64ToBuffer(currentText);
      elements.cipherTextInput.value = bufferToHex(bytes);
    } else {
      bytes = hexToBuffer(currentText);
      elements.cipherTextInput.value = bufferToBase64(bytes);
    }
    updateCounters();
  } catch {
    // Let user re-encrypt if incompatible
  }
}

// ==========================================
// 6. Initialize Event Listeners
// ==========================================

function initEvents() {
  // Dialog modal event handlers
  if (elements.btnDialogDismiss) {
    elements.btnDialogDismiss.addEventListener('click', closeErrorDialog);
  }
  if (elements.btnDialogX) {
    elements.btnDialogX.addEventListener('click', closeErrorDialog);
  }
  if (elements.dialogBackdrop) {
    elements.dialogBackdrop.addEventListener('click', (e) => {
      if (e.target === elements.dialogBackdrop) {
        closeErrorDialog();
      }
    });
  }

  // Keyboard shortcut: Escape closes dialog
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && elements.dialogBackdrop && !elements.dialogBackdrop.classList.contains('hidden')) {
      closeErrorDialog();
    }
  });

  // Password visibility
  elements.toggleKeyVisibility.addEventListener('click', () => {
    const isPassword = elements.secretPassphrase.type === 'password';
    elements.secretPassphrase.type = isPassword ? 'text' : 'password';
    elements.eyeOpenIcon.classList.toggle('hidden', isPassword);
    elements.eyeClosedIcon.classList.toggle('hidden', !isPassword);
  });

  // Entropy & strength
  elements.secretPassphrase.addEventListener('input', (e) => {
    calculateEntropyAndStrength(e.target.value);
  });

  // Key generator
  elements.generateKeyBtn.addEventListener('click', () => {
    const key = generateSecureRandomKey();
    elements.secretPassphrase.value = key;
    elements.secretPassphrase.type = 'text';
    elements.eyeOpenIcon.classList.add('hidden');
    elements.eyeClosedIcon.classList.remove('hidden');
    calculateEntropyAndStrength(key);
    showToast('Generated 24-character high-entropy key');
  });

  // Format toggle
  elements.fmtBase64.addEventListener('click', () => {
    if (currentFormat !== 'base64') {
      currentFormat = 'base64';
      elements.fmtBase64.classList.add('active');
      elements.fmtHex.classList.remove('active');
      switchCipherFormat('base64');
    }
  });

  elements.fmtHex.addEventListener('click', () => {
    if (currentFormat !== 'hex') {
      currentFormat = 'hex';
      elements.fmtHex.classList.add('active');
      elements.fmtBase64.classList.remove('active');
      switchCipherFormat('hex');
    }
  });

  // Character & Byte Counters
  elements.plainTextInput.addEventListener('input', updateCounters);
  elements.cipherTextInput.addEventListener('input', updateCounters);

  // Sample data button
  elements.btnLoadSample.addEventListener('click', () => {
    elements.plainTextInput.value = JSON.stringify({
      mission: "Operation CryptoPad AES-256",
      classification: "TOP-SECRET // EYES ONLY",
      coordinates: { lat: 37.7749, lng: -122.4194 },
      status: "AUTHENTICATED",
      timestamp: new Date().toISOString()
    }, null, 2);
    updateCounters();
    showToast('Loaded sample confidential JSON');
  });

  // Clear buttons
  elements.btnClearPlain.addEventListener('click', () => {
    elements.plainTextInput.value = '';
    updateCounters();
    showToast('Cleared plain text');
  });

  elements.btnClearCipher.addEventListener('click', () => {
    elements.cipherTextInput.value = '';
    updateCounters();
    updateMetadata(null, null, null);
    showToast('Cleared ciphertext');
  });

  // Paste button
  elements.btnPasteCipher.addEventListener('click', async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      elements.cipherTextInput.value = clipText;
      updateCounters();
      showToast('Pasted ciphertext from clipboard');
    } catch {
      showErrorDialog(
        'Clipboard Permission Denied',
        'Your browser blocked automatic clipboard reading. Please manually paste your ciphertext payload using Ctrl+V (or Cmd+V) inside the Ciphertext field.',
        'Browser Permission'
      );
    }
  });

  // Copy buttons
  elements.btnCopyPlain.addEventListener('click', () => {
    copyToClipboard(elements.plainTextInput.value, 'Plaintext copied!');
  });

  elements.btnCopyCipher.addEventListener('click', () => {
    copyToClipboard(elements.cipherTextInput.value, 'Ciphertext copied!');
  });

  // Action buttons
  elements.btnEncryptAction.addEventListener('click', handleEncrypt);
  elements.btnDecryptAction.addEventListener('click', handleDecrypt);
}

document.addEventListener('DOMContentLoaded', () => {
  initEvents();
  updateCounters();
});
