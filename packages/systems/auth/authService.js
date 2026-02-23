const bcrypt = require('bcrypt');
const { createUser, findUserByUsername } = require('../../database/userRepository');
const { isValidPassword, isValidUsername, sanitizeString } = require('../../core/validators');
const { canUseAuthAction } = require('../../core/security');
const { logWarn } = require('../../core/logger');

const AUTH_SPAWN = { x: -1037.72, y: -2737.97, z: 20.17 };
const AUTH_CAMERA = {
  position: { x: -1040.7, y: -2735.3, z: 24.8 },
  lookAt: { x: -1037.72, y: -2737.97, z: 20.17 },
};

function setAuthState(player, enabled) {
  player.setVariable('loggedIn', !enabled);
  player.setVariable('authLocked', enabled);

  player.freezePosition(enabled);
  player.invincible = enabled;

  if (enabled) {
    player.position = new mp.Vector3(AUTH_SPAWN.x, AUTH_SPAWN.y, AUTH_SPAWN.z);
    player.dimension = player.id + 1;
  } else {
    player.dimension = 0;
  }
}

async function openAuthForPlayer(player) {
  setAuthState(player, true);

  const suggestedUsername = sanitizeString(player.name);
  const existingUser = await findUserByUsername(suggestedUsername);
  const mode = existingUser ? 'login' : 'register';

  player.call('auth:open', [
    {
      mode,
      username: suggestedUsername,
      camera: AUTH_CAMERA,
    },
  ]);
}

async function handleRegister(player, payload) {
  if (!canUseAuthAction(player)) {
    player.call('auth:response', [{ ok: false, message: 'Prea multe încercări. Așteaptă puțin.' }]);
    return;
  }

  if (!player.getVariable('authLocked')) {
    player.call('auth:response', [{ ok: false, message: 'Sesiune auth invalidă.' }]);
    return;
  }

  const username = sanitizeString(payload?.username);
  const password = payload?.password;
  const confirmPassword = payload?.confirmPassword;

  if (!isValidUsername(username)) {
    player.call('auth:response', [{ ok: false, message: 'Username invalid (3-24, litere/cifre/_).' }]);
    return;
  }

  if (!isValidPassword(password)) {
    player.call('auth:response', [{ ok: false, message: 'Parola trebuie să aibă 6-64 caractere.' }]);
    return;
  }

  if (password !== confirmPassword) {
    player.call('auth:response', [{ ok: false, message: 'Parolele nu coincid.' }]);
    return;
  }

  const existing = await findUserByUsername(username);
  if (existing) {
    player.call('auth:response', [{ ok: false, message: 'Username deja folosit.' }]);
    return;
  }

  const hash = await bcrypt.hash(password, 12);
  const userId = await createUser(username, hash);

  player.call('auth:response', [{ ok: true, message: 'Cont creat. Te logăm automat...' }]);
  await completeLogin(player, {
    id: userId,
    username,
    money: 1000,
    level: 1,
    experience: 0,
    job: 'Unemployed',
  });
}

async function handleLogin(player, payload) {
  if (!canUseAuthAction(player)) {
    player.call('auth:response', [{ ok: false, message: 'Prea multe încercări. Așteaptă puțin.' }]);
    return;
  }

  if (!player.getVariable('authLocked')) {
    player.call('auth:response', [{ ok: false, message: 'Sesiune auth invalidă.' }]);
    return;
  }

  const username = sanitizeString(payload?.username);
  const password = payload?.password;

  if (!isValidUsername(username) || !isValidPassword(password)) {
    player.call('auth:response', [{ ok: false, message: 'Date login invalide.' }]);
    return;
  }

  const user = await findUserByUsername(username);
  if (!user) {
    player.call('auth:response', [{ ok: false, message: 'Cont inexistent. Înregistrează-te.' }]);
    return;
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    logWarn(`Wrong password attempt for username ${username} by ${player.name}`);
    player.call('auth:response', [{ ok: false, message: 'Parolă greșită.' }]);
    return;
  }

  await completeLogin(player, user);
  player.call('auth:response', [{ ok: true, message: 'Autentificare reușită!' }]);
}

async function completeLogin(player, user) {
  player.setVariable('userId', user.id);
  player.setVariable('dbUsername', user.username);
  player.setVariable('money', Number(user.money) || 0);
  player.setVariable('level', Number(user.level) || 1);
  player.setVariable('experience', Number(user.experience) || 0);
  player.setVariable('job', user.job || 'Unemployed');

  setAuthState(player, false);

  const spawnPos = new mp.Vector3(-425.517, 1123.620, 325.854);
  player.spawn(spawnPos);
  player.heading = 160;

  player.call('auth:close');
}

module.exports = {
  openAuthForPlayer,
  handleRegister,
  handleLogin,
  setAuthState,
};
