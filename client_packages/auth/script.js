const state = {
  mode: 'login',
  loading: false,
};

const ui = {
  title: document.getElementById('auth-title'),
  subtitle: document.getElementById('auth-subtitle'),
  form: document.getElementById('auth-form'),
  username: document.getElementById('username'),
  password: document.getElementById('password'),
  confirmGroup: document.getElementById('confirm-group'),
  confirmPassword: document.getElementById('confirmPassword'),
  submitBtn: document.getElementById('submit-btn'),
  messageBox: document.getElementById('message-box'),
};

function isValidUsername(username) {
  return /^[a-zA-Z0-9_]{3,24}$/.test(username);
}

function isValidPassword(password) {
  return typeof password === 'string' && password.length >= 6 && password.length <= 64;
}

function setMode(mode, username = '') {
  state.mode = mode === 'register' ? 'register' : 'login';

  const isRegister = state.mode === 'register';
  ui.title.textContent = isRegister ? 'Create Account' : 'Welcome Back';
  ui.subtitle.textContent = isRegister
    ? 'Register to enter the server'
    : 'Authenticate to continue';

  ui.submitBtn.textContent = isRegister ? 'REGISTER' : 'LOGIN';
  ui.confirmGroup.style.display = isRegister ? 'grid' : 'none';
  ui.username.value = username || '';
  ui.password.value = '';
  ui.confirmPassword.value = '';

  showMessage('', '');
}

function setLoading(loading) {
  state.loading = loading;
  ui.submitBtn.disabled = loading;
  ui.submitBtn.textContent = loading
    ? state.mode === 'register'
      ? 'REGISTERING...'
      : 'LOGGING IN...'
    : state.mode === 'register'
      ? 'REGISTER'
      : 'LOGIN';
}

function showMessage(message, type) {
  if (!message) {
    ui.messageBox.className = 'message-box';
    ui.messageBox.textContent = '';
    return;
  }

  ui.messageBox.className = `message-box show ${type}`;
  ui.messageBox.textContent = message;
}

function submitAuth(event) {
  event.preventDefault();
  if (state.loading) return;

  const username = ui.username.value.trim();
  const password = ui.password.value;
  const confirmPassword = ui.confirmPassword.value;

  if (!isValidUsername(username)) {
    showMessage('Username invalid. Folosește 3-24 caractere: litere, cifre, _.', 'error');
    return;
  }

  if (!isValidPassword(password)) {
    showMessage('Parola trebuie să aibă între 6 și 64 caractere.', 'error');
    return;
  }

  if (state.mode === 'register' && password !== confirmPassword) {
    showMessage('Parolele nu coincid.', 'error');
    return;
  }

  setLoading(true);

  const payload = {
    mode: state.mode,
    username,
    password,
    confirmPassword,
  };

  if (typeof mp !== 'undefined') {
    mp.trigger('cef:authSubmit', JSON.stringify(payload));
  } else {
    setTimeout(() => {
      onAuthResponse({ ok: true, message: 'Debug success (browser mode).' });
    }, 650);
  }
}

function onAuthResponse(response) {
  setLoading(false);
  showMessage(response.message, response.ok ? 'success' : 'error');
}

function initAuth(data) {
  setMode(data.mode, data.username);
}

ui.form.addEventListener('submit', submitAuth);
window.initAuth = initAuth;
window.onAuthResponse = onAuthResponse;
