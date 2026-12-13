document.addEventListener('DOMContentLoaded', () => {
  const user = requireAuth('teacher');
  if (!user) return;

  document.getElementById('user-info').textContent = `${user.jmeno} ${user.prijmeni} (Učitel)`;
  document.getElementById('logout-btn').addEventListener('click', logout);

  const createForm = document.getElementById('create-course-form');
  const messageEl = document.getElementById('create-course-message');
  const coursesListEl = document.getElementById('lecturer-courses-list');

  async function loadCourses() {
    try {
      const courses = await apiFetch('/courses/my');
      coursesListEl.innerHTML = '';

      if (courses.length === 0) {
        coursesListEl.textContent = 'Zatím jsi nevytvořil žádný kurz.';
        return;
      }

      const ul = document.createElement('ul');
      courses.forEach(course => {
        const li = document.createElement('li');

        const title = document.createElement('strong');
        title.textContent = course.titulek;

        const code = document.createElement('span');
        code.textContent = ` — Přístupový kód pro studenty: ${course.pristupovy_kod} `;

        const link = document.createElement('a');
        link.href = `/lecturer/lecturer-course.html?id=${course.id}`;
        link.textContent = 'Spravovat obsah kurzu';

        li.append(title, code, link);

        if (course.popis) {
          const p = document.createElement('p');
          p.textContent = course.popis;
          li.appendChild(p);
        }

        ul.appendChild(li);
      });

      coursesListEl.appendChild(ul);
    } catch (err) {
      coursesListEl.textContent = `Chyba při načítání kurzů: ${err.message}`;
    }
  }

  createForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    messageEl.textContent = 'Vytvářím kurz...';

    try {
      const data = await apiFetch('/courses', {
        method: 'POST',
        body: JSON.stringify({
          titulek: document.getElementById('course-title').value,
          popis: document.getElementById('course-desc').value
        })
      });

      messageEl.textContent = `${data.message} Přístupový kód: ${data.course.pristupovy_kod}`;
      createForm.reset();
      await loadCourses();
    } catch (err) {
      messageEl.textContent = err.message;
    }
  });

  loadCourses();
});