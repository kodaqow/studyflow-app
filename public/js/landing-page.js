document.addEventListener('DOMContentLoaded', async () => {
  const user = getUser();
  const token = getToken();
  const navEl = document.getElementById('landing-nav');
  const heroActionsEl = document.getElementById('hero-actions');
  const coursesListEl = document.getElementById('public-courses-list');

  // Pokud už je uživatel přihlášený, nabídneme přímý vstup do jeho přehledu
  if (token && user) {
    const dashboardUrl = user.role === 'teacher'
      ? '/lecturer/lecturer-dashboard.html'
      : '/student/student-dashboard.html';

    navEl.innerHTML = '';
    const dashLink = document.createElement('a');
    dashLink.href = dashboardUrl;
    dashLink.textContent = `Přejít do přehledu (${user.jmeno})`;

    const logoutBtn = document.createElement('button');
    logoutBtn.type = 'button';
    logoutBtn.textContent = 'Odhlásit se';
    logoutBtn.addEventListener('click', logout);

    navEl.append(dashLink, ' ', logoutBtn);

    heroActionsEl.innerHTML = '';
    const mainCta = document.createElement('a');
    mainCta.href = dashboardUrl;
    mainCta.textContent = 'Otevřít můj přehled';
    heroActionsEl.appendChild(mainCta);
  }

  // Veřejný výpis kurzů z GET /api/courses
  try {
    const courses = await apiFetch('/courses');
    coursesListEl.innerHTML = '';

    if (courses.length === 0) {
      coursesListEl.textContent = 'Zatím nejsou vytvořeny žádné kurzy.';
      return;
    }

    const ul = document.createElement('ul');
    courses.forEach(course => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = course.titulek;

      li.append(strong, ` — Učitel: ${course.ucitel}`);
      if (course.popis) {
        const p = document.createElement('p');
        p.textContent = course.popis;
        li.appendChild(p);
      }
      ul.appendChild(li);
    });
    coursesListEl.appendChild(ul);
  } catch (err) {
    coursesListEl.textContent = `Nepodařilo se načíst seznam kurzů: ${err.message}`;
  }
});