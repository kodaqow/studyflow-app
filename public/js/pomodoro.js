let endTime;   // Cas konce odpoctu v ms
let timerId;   // Identifikator casovace

function startTimer(seconds) {
  endTime = Date.now() + seconds * 1000;
  timerId = setInterval(tick, 1000);
}

function tick() {
  const remaining = Math.max(0, Math.round((endTime - Date.now()) / 1000));
  display.textContent = formatTime(remaining);
  if (remaining === 0) {
    clearInterval(timerId);
    switchMode();
  }
}