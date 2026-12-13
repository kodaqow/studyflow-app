document.addEventListener('DOMContentLoaded', () => {
  const user = requireAuth('student');
  if (!user) return;

  document.getElementById('user-info').textContent = `${user.jmeno} ${user.prijmeni} (Student)`;
  document.getElementById('logout-btn').addEventListener('click', logout);

  const displayEl = document.getElementById('pomodoro-display');
  const modeEl = document.getElementById('pomodoro-mode');
  const statusEl = document.getElementById('pomodoro-status');
  const cyclesEl = document.getElementById('pomodoro-cycles');
  const startBtn = document.getElementById('pomodoro-start-btn');
  const pauseBtn = document.getElementById('pomodoro-pause-btn');
  const resetBtn = document.getElementById('pomodoro-reset-btn');
  const switchBtn = document.getElementById('pomodoro-switch-btn');

  const STUDY_SECONDS = 25 * 60;
  const BREAK_SECONDS = 5 * 60;

  let isBreak = false;
  let remainingSeconds = STUDY_SECONDS;
  let intervalId = null;
  let completedCycles = parseInt(localStorage.getItem('sf_pomodoro_cycles') || '0', 10);

  cyclesEl.textContent = completedCycles;

  function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function renderTimer() {
    const formatted = formatTime(remainingSeconds);
    displayEl.textContent = formatted;
    modeEl.textContent = isBreak ? 'Přestávka (5 min)' : 'Soustředěné studium (25 min)';
    document.title = `${formatted} | StudyFlow Pomodoro`;
  }

  function stopTimer() {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function switchMode() {
    stopTimer();
    isBreak = !isBreak;
    remainingSeconds = isBreak ? BREAK_SECONDS : STUDY_SECONDS;
    statusEl.textContent = '';
    renderTimer();
  }

  startBtn.addEventListener('click', () => {
    if (intervalId !== null) return;
    statusEl.textContent = 'Časovač běží...';

    intervalId = setInterval(() => {
      remainingSeconds--;
      renderTimer();

      if (remainingSeconds <= 0) {
        stopTimer();
        if (!isBreak) {
          completedCycles++;
          localStorage.setItem('sf_pomodoro_cycles', String(completedCycles));
          cyclesEl.textContent = completedCycles;
          statusEl.textContent = 'Skvělá práce! Studijní blok dokončen, čas na 5minutovou pauzu.';
        } else {
          statusEl.textContent = 'Přestávka skončila! Můžeš začít další studijní blok.';
        }
        isBreak = !isBreak;
        remainingSeconds = isBreak ? BREAK_SECONDS : STUDY_SECONDS;
        renderTimer();
      }
    }, 1000);
  });

  pauseBtn.addEventListener('click', () => {
    stopTimer();
    statusEl.textContent = 'Pozastaveno.';
  });

  resetBtn.addEventListener('click', () => {
    stopTimer();
    remainingSeconds = isBreak ? BREAK_SECONDS : STUDY_SECONDS;
    statusEl.textContent = '';
    renderTimer();
  });

  switchBtn.addEventListener('click', switchMode);

  renderTimer();
});