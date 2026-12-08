import {
  createPasswordRecord,
  getSignedInEmail,
  passwordMatches,
  readUsers,
  saveUsers,
  setSignedInEmail
} from './account-store.js';

const loginForm = document.querySelector('#login-form');
const registerForm = document.querySelector('#register-form');
const authMessage = document.querySelector('#auth-message');
const modeButtons = document.querySelectorAll('[data-auth-mode]');
const urlParams = new URLSearchParams(window.location.search);

function showMessage(message, type = 'error') {
  authMessage.textContent = message;
  authMessage.dataset.state = type;
}

function getPostLoginDestination() {
  const pendingAction = sessionStorage.getItem('reviveHubPendingAction');
  sessionStorage.removeItem('reviveHubPendingAction');
  return pendingAction === 'Sell' || pendingAction === 'Donate'
    ? `./details.html?m=${pendingAction}`
    : './profile.html';
}

function setMode(mode, updateUrl = true) {
  const showRegister = mode === 'register';
  loginForm.hidden = showRegister;
  registerForm.hidden = !showRegister;
  modeButtons.forEach((button) => {
    const isSelected = button.dataset.authMode === mode;
    button.setAttribute('aria-selected', String(isSelected));
    button.tabIndex = isSelected ? 0 : -1;
  });
  showMessage('');

  if (updateUrl) {
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set('mode', mode);
    window.history.replaceState(null, '', nextUrl);
  }
}

modeButtons.forEach((button) => {
  button.addEventListener('click', () => setMode(button.dataset.authMode));
});

setMode(urlParams.get('mode') === 'register' ? 'register' : 'login', false);

if (getSignedInEmail()) {
  window.location.replace(getPostLoginDestination());
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showMessage('');

  const formData = new FormData(loginForm);
  const email = String(formData.get('email')).trim().toLowerCase();
  const password = String(formData.get('password'));

  try {
    const user = readUsers().find((savedUser) => savedUser.email === email);
    if (!user || !(await passwordMatches(password, user.salt, user.passwordHash))) {
      showMessage('Email or password is incorrect.');
      return;
    }

    setSignedInEmail(user.email);
    window.location.assign(getPostLoginDestination());
  } catch (error) {
    showMessage(error instanceof Error ? error.message : 'Unable to sign in. Please try again.');
  }
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showMessage('');

  const formData = new FormData(registerForm);
  const name = String(formData.get('name')).trim();
  const email = String(formData.get('email')).trim().toLowerCase();
  const phone = String(formData.get('phone')).trim();
  const password = String(formData.get('password'));
  const passwordConfirmation = String(formData.get('password-confirmation'));

  if (!name || !phone) {
    showMessage('Enter your name and phone number to create an account.');
    return;
  }

  if (password !== passwordConfirmation) {
    showMessage('The passwords do not match.');
    return;
  }

  try {
    const users = readUsers();
    if (users.some((user) => user.email === email)) {
      showMessage('An account with this email already exists. Sign in instead.');
      return;
    }

    const passwordRecord = await createPasswordRecord(password);
    const user = {
      name,
      email,
      phone,
      ...passwordRecord,
      createdAt: new Date().toISOString()
    };
    saveUsers([...users, user]);
    setSignedInEmail(email);
    window.location.assign(getPostLoginDestination());
  } catch (error) {
    showMessage(error instanceof Error ? error.message : 'Unable to create your account. Please try again.');
  }
});
