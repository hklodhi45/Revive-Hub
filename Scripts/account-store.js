const USERS_KEY = 'reviveHubUsers';
const SESSION_KEY = 'reviveHubSession';
const PASSWORD_ITERATIONS = 150000;

export function readUsers() {
  const storedUsers = localStorage.getItem(USERS_KEY);
  if (!storedUsers) {
    return [];
  }

  const users = JSON.parse(storedUsers);
  if (!Array.isArray(users)) {
    throw new Error('Saved account data is invalid. Clear this site’s saved data and try again.');
  }
  return users;
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSignedInEmail() {
  return sessionStorage.getItem(SESSION_KEY);
}

export function setSignedInEmail(email) {
  sessionStorage.setItem(SESSION_KEY, email);
}

export function clearSignedInEmail() {
  sessionStorage.removeItem(SESSION_KEY);
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) {
    throw new Error('Saved password data is invalid. Please register this account again.');
  }
  return new Uint8Array(hex.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)));
}

async function derivePasswordHash(password, salt) {
  if (!crypto.subtle) {
    throw new Error('Secure browser cryptography is unavailable. Open this site in a modern browser over HTTPS or localhost.');
  }

  const passwordKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PASSWORD_ITERATIONS,
      hash: 'SHA-256'
    },
    passwordKey,
    256
  );
  return new Uint8Array(derivedBits);
}

export async function createPasswordRecord(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derivePasswordHash(password, salt);
  return { salt: bytesToHex(salt), passwordHash: bytesToHex(hash) };
}

export async function passwordMatches(password, saltHex, passwordHashHex) {
  const salt = hexToBytes(saltHex);
  const expectedHash = hexToBytes(passwordHashHex);
  const actualHash = await derivePasswordHash(password, salt);
  if (actualHash.length !== expectedHash.length) {
    return false;
  }

  let difference = 0;
  for (let index = 0; index < actualHash.length; index += 1) {
    difference |= actualHash[index] ^ expectedHash[index];
  }
  return difference === 0;
}
