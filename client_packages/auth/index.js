let authBrowser = null;
let authActive = false;
let authCamera = null;

function disableHudAndControls() {
  mp.game.ui.displayHud(false);
  mp.game.ui.displayRadar(false);
  mp.gui.chat.show(false);
  mp.gui.cursor.visible = true;
}

function enableHudAndControls() {
  mp.game.ui.displayHud(true);
  mp.game.ui.displayRadar(true);
  mp.gui.chat.show(true);
  mp.gui.cursor.visible = false;
}

function startCinematicCamera(cameraConfig) {
  const pos = cameraConfig.position;
  const lookAt = cameraConfig.lookAt;

  authCamera = mp.cameras.new('authCamera', new mp.Vector3(pos.x, pos.y, pos.z), new mp.Vector3(0, 0, 0), 45);
  authCamera.pointAtCoord(lookAt.x, lookAt.y, lookAt.z);
  authCamera.setActive(true);
  mp.game.cam.renderScriptCams(true, true, 800, true, false);
}

function stopCinematicCamera() {
  if (!authCamera) return;
  authCamera.setActive(false);
  authCamera.destroy();
  authCamera = null;
  mp.game.cam.renderScriptCams(false, true, 500, true, false);
}

function openAuth(data) {
  if (authBrowser) {
    authBrowser.destroy();
    authBrowser = null;
  }

  authActive = true;
  disableHudAndControls();
  startCinematicCamera(data.camera);

  authBrowser = mp.browsers.new('package://auth/auth.html');

  const payload = JSON.stringify({
    mode: data.mode,
    username: data.username,
  });

  setTimeout(() => {
    if (authBrowser) {
      authBrowser.execute(`window.initAuth(${payload})`);
    }
  }, 250);
}

function closeAuth() {
  authActive = false;

  if (authBrowser) {
    authBrowser.destroy();
    authBrowser = null;
  }

  stopCinematicCamera();
  enableHudAndControls();
}

mp.events.add('auth:open', (data) => {
  openAuth(data);
});

mp.events.add('auth:close', () => {
  closeAuth();
});

mp.events.add('auth:response', (response) => {
  if (authBrowser) {
    authBrowser.execute(`window.onAuthResponse(${JSON.stringify(response)})`);
  }

  if (response.ok) {
    mp.events.call('auth:client:success', response.message);
  }
});

mp.events.add('cef:authSubmit', (payloadJson) => {
  if (!authActive) return;

  try {
    const payload = JSON.parse(payloadJson);

    if (payload.mode === 'register') {
      mp.events.callRemote('auth:submitRegister', payload);
      return;
    }

    mp.events.callRemote('auth:submitLogin', payload);
  } catch (error) {
    if (authBrowser) {
      authBrowser.execute('window.onAuthResponse({ ok: false, message: "Date invalide trimise din UI." })');
    }
  }
});

mp.events.add('auth:client:success', () => {
  // Hook local for future modules: sound notifications, transitions, etc.
});

// Prevent accidental key usage while auth UI is active.
mp.keys.bind(0x1b, false, () => {
  if (authActive) return true;
  return false;
});
