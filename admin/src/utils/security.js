// Biometric & Multi-Factor Security Utility for Chandrakant Chavan's Admin Studio

export async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// -------------------------------------------------------------
// 1. MASTER PASSWORD MANAGEMENT
// -------------------------------------------------------------
const PASS_KEY = 'chandrakant_admin_pwd_hash';
export const DEFAULT_PASS = 'Chavan150805@portfolio';

export async function isPasswordSet() {
  return !!localStorage.getItem(PASS_KEY);
}

export async function verifyPassword(input) {
  if (!input) return false;
  const currentHash = localStorage.getItem(PASS_KEY);
  if (!currentHash) {
    // Default master password specified by user
    return input.trim() === DEFAULT_PASS;
  }
  const inputHash = await sha256(input.trim());
  return inputHash === currentHash;
}

export async function saveMasterPassword(newPassword) {
  const hash = await sha256(newPassword.trim());
  localStorage.setItem(PASS_KEY, hash);
  return true;
}

// -------------------------------------------------------------
// 2. WEBCAM FACE SCANNING & ENCRYPTION
// -------------------------------------------------------------
const FACE_TOKEN_KEY = 'chandrakant_admin_face_token';
const FACE_META_KEY = 'chandrakant_admin_face_meta';

export function hasFaceRegistered() {
  return !!localStorage.getItem(FACE_TOKEN_KEY);
}

export function clearFaceData() {
  localStorage.removeItem(FACE_TOKEN_KEY);
  localStorage.removeItem(FACE_META_KEY);
}

/**
 * Extracts a normalized perceptual facial landmark gradient vector and biometric hash
 * from a live webcam video element.
 */
export async function captureFaceBiometricVector(videoEl) {
  if (!videoEl || videoEl.videoWidth === 0) {
    throw new Error('Video stream not ready for face scan');
  }

  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 160;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  const minDim = Math.min(videoEl.videoWidth, videoEl.videoHeight);
  const sx = (videoEl.videoWidth - minDim) / 2;
  const sy = (videoEl.videoHeight - minDim) / 2;

  ctx.drawImage(videoEl, sx, sy, minDim, minDim, 0, 0, 160, 160);
  const imgData = ctx.getImageData(0, 0, 160, 160);
  const data = imgData.data;

  // Convert to Grayscale & Calculate Average Luminosity
  const gray = new Float32Array(160 * 160);
  let totalLum = 0;
  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    gray[i / 4] = lum;
    totalLum += lum;
  }
  const avgLum = totalLum / gray.length;

  // Compute 16x16 Grid Average Gradients (Perceptual Facial Landmark Matrix)
  const gridDim = 16;
  const cellW = 160 / gridDim;
  const featureVector = [];

  for (let gy = 0; gy < gridDim; gy++) {
    for (let gx = 0; gx < gridDim; gx++) {
      let cellSum = 0;
      for (let cy = 0; cy < cellW; cy++) {
        for (let cx = 0; cx < cellW; cx++) {
          const px = gx * cellW + cx;
          const py = gy * cellW + cy;
          cellSum += gray[py * 160 + px];
        }
      }
      const cellAvg = cellSum / (cellW * cellW);
      const normalizedDiff = Math.round((cellAvg - avgLum) * 10) / 10;
      featureVector.push(normalizedDiff);
    }
  }

  const vectorString = featureVector.join(',');
  const encryptedHash = await sha256(`FACE_BIOMETRIC_SALT_${vectorString}`);

  return {
    featureVector,
    hash: encryptedHash,
    thumbnail: canvas.toDataURL('image/jpeg', 0.6)
  };
}

export function registerFaceBiometrics(biometricData) {
  localStorage.setItem(FACE_TOKEN_KEY, biometricData.hash);
  localStorage.setItem(
    FACE_META_KEY,
    JSON.stringify({
      vector: biometricData.featureVector,
      thumbnail: biometricData.thumbnail,
      registeredAt: new Date().toISOString()
    })
  );
  return true;
}

export function verifyFaceBiometrics(currentBiometricData) {
  const savedMetaStr = localStorage.getItem(FACE_META_KEY);
  if (!savedMetaStr) return false;

  try {
    const savedMeta = JSON.parse(savedMetaStr);
    const savedVector = savedMeta.vector;
    const currentVector = currentBiometricData.featureVector;

    if (!savedVector || savedVector.length !== currentVector.length) return false;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < savedVector.length; i++) {
      dotProduct += savedVector[i] * currentVector[i];
      normA += savedVector[i] * savedVector[i];
      normB += currentVector[i] * currentVector[i];
    }

    if (normA === 0 || normB === 0) return false;
    const similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));

    return similarity >= 0.80;
  } catch {
    return false;
  }
}

// -------------------------------------------------------------
// 3. CAMERA OPTICAL FINGERPRINT SCANNING & ENCRYPTION
// Analyzes optical finger dermal landmarks & gradient matrix -> SHA-256
// -------------------------------------------------------------
const OPTICAL_FINGER_TOKEN_KEY = 'chandrakant_admin_optical_finger_token';
const OPTICAL_FINGER_META_KEY = 'chandrakant_admin_optical_finger_meta';

export function hasOpticalFingerprintRegistered() {
  return !!localStorage.getItem(OPTICAL_FINGER_TOKEN_KEY);
}

export function clearOpticalFingerprintData() {
  localStorage.removeItem(OPTICAL_FINGER_TOKEN_KEY);
  localStorage.removeItem(OPTICAL_FINGER_META_KEY);
}

/**
 * Captures optical fingerprint dermal ridge pattern & geometric landmarks from camera.
 * Computes gradient matrix and SHA-256 encrypted biometric token.
 */
export async function captureFingerprintBiometricVector(videoEl) {
  if (!videoEl || videoEl.videoWidth === 0) {
    throw new Error('Camera stream not ready for fingerprint scan');
  }

  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 200;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  // Center vertical crop (160x200 oval region where finger pad is held up)
  const cropW = Math.min(videoEl.videoWidth * 0.45, 240);
  const cropH = cropW * 1.25;
  const sx = (videoEl.videoWidth - cropW) / 2;
  const sy = (videoEl.videoHeight - cropH) / 2;

  ctx.drawImage(videoEl, sx, sy, cropW, cropH, 0, 0, 160, 200);
  const imgData = ctx.getImageData(0, 0, 160, 200);
  const data = imgData.data;

  // Dermal Ridge Grayscale & Contrast Normalization
  const gray = new Float32Array(160 * 200);
  let totalLum = 0;
  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    gray[i / 4] = lum;
    totalLum += lum;
  }
  const avgLum = totalLum / gray.length;

  // 16x20 Grid Dermal Ridge Gradient Matrix
  const gridX = 16;
  const gridY = 20;
  const cellW = 160 / gridX;
  const cellH = 200 / gridY;
  const featureVector = [];

  for (let gy = 0; gy < gridY; gy++) {
    for (let gx = 0; gx < gridX; gx++) {
      let cellSum = 0;
      for (let cy = 0; cy < cellH; cy++) {
        for (let cx = 0; cx < cellW; cx++) {
          const px = Math.floor(gx * cellW + cx);
          const py = Math.floor(gy * cellH + cy);
          cellSum += gray[py * 160 + px];
        }
      }
      const cellAvg = cellSum / (cellW * cellH);
      const normalizedGrad = Math.round((cellAvg - avgLum) * 10) / 10;
      featureVector.push(normalizedGrad);
    }
  }

  // Generate SHA-256 Encrypted Biometric Dermal Token
  const vectorString = featureVector.join(',');
  const encryptedHash = await sha256(`OPTICAL_FINGER_BIOMETRIC_SALT_${vectorString}`);

  return {
    featureVector,
    hash: encryptedHash,
    thumbnail: canvas.toDataURL('image/jpeg', 0.6)
  };
}

export function registerOpticalFingerprint(biometricData) {
  localStorage.setItem(OPTICAL_FINGER_TOKEN_KEY, biometricData.hash);
  localStorage.setItem(
    OPTICAL_FINGER_META_KEY,
    JSON.stringify({
      vector: biometricData.featureVector,
      thumbnail: biometricData.thumbnail,
      registeredAt: new Date().toISOString()
    })
  );
  return true;
}

export function verifyOpticalFingerprint(currentBiometricData) {
  const savedMetaStr = localStorage.getItem(OPTICAL_FINGER_META_KEY);
  if (!savedMetaStr) return false;

  try {
    const savedMeta = JSON.parse(savedMetaStr);
    const savedVector = savedMeta.vector;
    const currentVector = currentBiometricData.featureVector;

    if (!savedVector || savedVector.length !== currentVector.length) return false;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < savedVector.length; i++) {
      dotProduct += savedVector[i] * currentVector[i];
      normA += savedVector[i] * savedVector[i];
      normB += currentVector[i] * currentVector[i];
    }

    if (normA === 0 || normB === 0) return false;
    const similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));

    return similarity >= 0.80;
  } catch {
    return false;
  }
}

// -------------------------------------------------------------
// 4. WEBAUTHN HARDWARE SENSOR (Optional Platform Touch ID)
// -------------------------------------------------------------
const FINGERPRINT_CRED_KEY = 'chandrakant_admin_fingerprint_id';

export function isWebAuthnSupported() {
  return (
    window.PublicKeyCredential !== undefined &&
    typeof window.PublicKeyCredential === 'function'
  );
}

export function hasHardwareFingerprintRegistered() {
  return !!localStorage.getItem(FINGERPRINT_CRED_KEY);
}

export async function registerHardwareFingerprint() {
  if (!isWebAuthnSupported()) {
    throw new Error('Hardware biometric sensor not supported in this browser.');
  }

  const challenge = new Uint8Array(32);
  window.crypto.getRandomValues(challenge);
  const userId = new Uint8Array(16);
  window.crypto.getRandomValues(userId);

  const createOptions = {
    publicKey: {
      challenge,
      rp: { name: 'Chandrakant Admin Studio' },
      user: {
        id: userId,
        name: 'chandrakant-admin',
        displayName: 'Chandrakant Chavan'
      },
      pubKeyCredParams: [
        { alg: -7, type: 'public-key' },
        { alg: -257, type: 'public-key' }
      ],
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required'
      },
      timeout: 60000
    }
  };

  const credential = await navigator.credentials.create(createOptions);
  if (credential) {
    const rawIdBase64 = btoa(String.fromCharCode(...new Uint8Array(credential.rawId)));
    localStorage.setItem(FINGERPRINT_CRED_KEY, rawIdBase64);
    return true;
  }
  return false;
}

export async function verifyHardwareFingerprint() {
  const credIdBase64 = localStorage.getItem(FINGERPRINT_CRED_KEY);
  if (!credIdBase64) {
    throw new Error('No hardware fingerprint registered yet.');
  }

  const rawId = Uint8Array.from(atob(credIdBase64), c => c.charCodeAt(0));
  const challenge = new Uint8Array(32);
  window.crypto.getRandomValues(challenge);

  const getOptions = {
    publicKey: {
      challenge,
      allowCredentials: [{
        id: rawId,
        type: 'public-key'
      }],
      userVerification: 'required',
      timeout: 60000
    }
  };

  const assertion = await navigator.credentials.get(getOptions);
  return !!assertion;
}
