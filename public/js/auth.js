document.addEventListener('DOMContentLoaded', () => {
  // Pokud už je uživatel přihlášený, přesměruj ho rovnou na jeho dashboard
  const existingUser = getUser();
  if (getToken() && existingUser) {
    redirectByRole(existingUser);
    return;
  }

  const tabs = document.querySelectorAll('.auth-tab');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const alertBox = document.getElementById('auth-alert');

  function showError(message) {
    alertBox.textContent = message;
    alertBox.className = 'auth-alert error';
  }

  function clearError() {
    alertBox.textContent = '';
    alertBox.className = 'auth-alert';
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      clearError();
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const target = tab.dataset.tab;
      loginForm.classList.toggle('hidden', target !== 'login');
      registerForm.classList.toggle('hidden', target !== 'register');
    });
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();
    const btn = loginForm.querySelector('button[type="submit"]');
    btn.disabled = true;

    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: document.getElementById('login-email').value,
          heslo: document.getElementById('login-password').value
        })
      });

      saveSession(data.token, data.user);
      redirectByRole(data.user);
    } catch (err) {
      showError(err.message);
      btn.disabled = false;
    }
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();
    const btn = registerForm.querySelector('button[type="submit"]');
    btn.disabled = true;

    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          jmeno: document.getElementById('reg-jmeno').value,
          prijmeni: document.getElementById('reg-prijmeni').value,
          email: document.getElementById('reg-email').value,
          heslo: document.getElementById('reg-password').value,
          role: document.getElementById('reg-role').value
        })
      });

      saveSession(data.token, data.user);
      redirectByRole(data.user);
    } catch (err) {
      showError(err.message);
      btn.disabled = false;
    }
  });
});