document.addEventListener('DOMContentLoaded', () => {
  const user = requireAuth('student');
  if (!user) return;

  document.getElementById('user-info').textContent = `${user.jmeno} ${user.prijmeni} (Student)`;
  document.getElementById('logout-btn').addEventListener('click', logout);

  const joinForm = document.getElementById('join-course-form');
  const joinMessage = document.getElementById('join-message');
  const coursesContainer = document.getElementById('my-courses-list');
  const resultsContainer = document.getElementById('my-results-list');

  async function loadMyCourses() {
    try {
      const courses = await apiFetch('/courses/my');
      coursesContainer.innerHTML = '';

      if (courses.length === 0) {
        coursesContainer.textContent = 'Zatím nejsi zapsaný v žádném kurzu. Zadej přístupový kód výše.';
        return;
      }

      const list = document.createElement('ul');
      courses.forEach(course => {
        const item = document.createElement('li');

        const title = document.createElement('strong');
        title.textContent = course.titulek;

        const teacher = document.createElement('span');
        teacher.textContent = ` — Učitel: ${course.ucitel} `;

        const link = document.createElement('a');
        link.href = `/student/student-course.html?id=${course.id}`;
        link.textContent = 'Otevřít kurz';

        item.append(title, teacher, link);

        if (course.popis) {
          const desc = document.createElement('p');
          desc.textContent = course.popis;
          item.appendChild(desc);
        }

        list.appendChild(item);
      });

      coursesContainer.appendChild(list);
    } catch (err) {
      coursesContainer.textContent = `Chyba při načítání kurzů: ${err.message}`;
    }
  }

  async function loadMyResults() {
    try {
      const results = await apiFetch('/my-results');
      resultsContainer.innerHTML = '';

      if (results.length === 0) {
        resultsContainer.textContent = 'Zatím nemáš žádné dokončené kvízy.';
        return;
      }

      const table = document.createElement('table');
      table.border = '1';
      table.innerHTML = `
        <thead>
          <tr>
            <th>Kurz</th>
            <th>Kvíz</th>
            <th>Skóre</th>
            <th>Datum</th>
          </tr>
        </thead>
        <tbody></tbody>
      `;

      const tbody = table.querySelector('tbody');
      results.forEach(r => {
        const tr = document.createElement('tr');

        const tdCourse = document.createElement('td');
        tdCourse.textContent = r.kurz_titulek;

        const tdQuiz = document.createElement('td');
        tdQuiz.textContent = r.kviz_titulek;

        const tdScore = document.createElement('td');
        tdScore.textContent = `${r.skore} / ${r.maximalni_skore}`;

        const tdDate = document.createElement('td');
        tdDate.textContent = new Date(r.vyplneno_v).toLocaleString('cs-CZ');

        tr.append(tdCourse, tdQuiz, tdScore, tdDate);
        tbody.appendChild(tr);
      });

      resultsContainer.appendChild(table);
    } catch (err) {
      resultsContainer.textContent = `Chyba při načítání výsledků: ${err.message}`;
    }
  }

  joinForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('access-code');
    joinMessage.textContent = 'Připojuji...';

    try {
      const data = await apiFetch('/courses/join', {
        method: 'POST',
        body: JSON.stringify({ pristupovy_kod: input.value })
      });
      joinMessage.textContent = data.message;
      input.value = '';
      await loadMyCourses();
    } catch (err) {
      joinMessage.textContent = err.message;
    }
  });

  loadMyCourses();
  loadMyResults();
});