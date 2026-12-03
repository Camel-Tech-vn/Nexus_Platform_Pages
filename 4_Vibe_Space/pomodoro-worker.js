let timerId = null;
let targetEndMs = 0;

self.onmessage = function (e) {
  const msg = e.data || {};
  if (msg.type === 'START') {
    if (timerId) clearInterval(timerId);
    targetEndMs = Date.now() + Number(msg.remainingSeconds || 0) * 1000;
    timerId = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((targetEndMs - Date.now()) / 1000));
      self.postMessage({ type: 'TICK', remainingSeconds: remaining });
      if (remaining <= 0) {
        clearInterval(timerId);
        timerId = null;
        self.postMessage({ type: 'COMPLETE' });
      }
    }, 500);
  } else if (msg.type === 'STOP') {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }
};
