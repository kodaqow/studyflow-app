document.addEventListener('DOMContentLoaded', () => {
  const user = requireAuth('teacher');
  if (!user) return;

  document.getElementById('user-info').textContent = `${user.jmeno} ${user.prijmeni} (Učitel)`;
  document.getElementById('logout-btn').addEventListener('click', logout);

  const courseId = new URLSearchParams(window.location.search).get('id');
  if (!courseId) {
    window.location.href = '/lecturer/lecturer-dashboard.html';
    return;
  }

  const cardsBuilder = document.getElementById('cards-builder');
  const questionsBuilder = document.getElementById('questions-builder');
  const setMessage = document.getElementById('set-message');
  const quizMessage = document.getElementById('quiz-message');

  function addCardRow() {
    const index = cardsBuilder.children.length + 1;
    const fieldset = document.createElement('fieldset');
    fieldset.innerHTML = `
      <legend>Kartička #${index}</legend>
      <div>
        <label>Pojem: <input type="text" class="card-term" required maxlength="255"></label>
      </div>
      <div>
        <label>Definice: <input type="text" class="card-def" required maxlength="1000"></label>
      </div>
    `;
    cardsBuilder.appendChild(fieldset);
  }

  function addQuestionRow() {
    const index = questionsBuilder.children.length + 1;
    const fieldset = document.createElement('fieldset');
    fieldset.innerHTML = `
      <legend>Otázka #${index}</legend>
      <div>
        <label>Text otázky: <input type="text" class="q-text" required maxlength="500"></label>
      </div>
      <div><label>Možnost A: <input type="text" class="q-a" required maxlength="255"></label></div>
      <div><label>Možnost B: <input type="text" class="q-b" required maxlength="255"></label></div>
      <div><label>Možnost C: <input type="text" class="q-c" required maxlength="255"></label></div>
      <div><label>Možnost D: <input type="text" class="q-d" required maxlength="255"></label></div>
      <div>
        <label>Správná odpověď:
          <select class="q-correct">
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
            <option value="D">D</option>
          </select>
        </label>
      </div>
    `;
    questionsBuilder.appendChild(fieldset);
  }

  document.getElementById('add-card-row-btn').addEventListener('click', addCardRow);
  document.getElementById('add-question-row-btn').addEventListener('click', addQuestionRow);

  // Vychozu 1 karticka a 1 otazka ve formularich
  addCardRow();
  addQuestionRow();

  async function loadCourseDetail() {
    try {
      const course = await apiFetch(`/courses/${courseId}`);
      document.getElementById('course-title').textContent = course.titulek;
      document.getElementById('course-code').textContent = course.pristupovy_kod;
      document.getElementById('course-desc').textContent = course.popis || '';

      const setsEl = document.getElementById('existing-sets');
      setsEl.innerHTML = '';
      if (course.flashcard_sets.length === 0) {
        setsEl.textContent = 'Zatím žádné sady kartiček.';
      } else {
        const ul = document.createElement('ul');
        course.flashcard_sets.forEach(s => {
          const li = document.createElement('li');
          li.textContent = `${s.titulek} (${s.pocet_karticek} kartiček)`;
          ul.appendChild(li);
        });
        setsEl.appendChild(ul);
      }

      const quizzesEl = document.getElementById('existing-quizzes');
      quizzesEl.innerHTML = '';
      if (course.quizzes.length === 0) {
        quizzesEl.textContent = 'Zatím žádné kvízy.';
      } else {
        const ul = document.createElement('ul');
        course.quizzes.forEach(q => {
          const li = document.createElement('li');
          li.textContent = `${q.titulek} (${q.pocet_otazek} otázek)`;
          ul.appendChild(li);
        });
        quizzesEl.appendChild(ul);
      }
    } catch (err) {
      document.getElementById('course-title').textContent = `Chyba: ${err.message}`;
    }
  }

  document.getElementById('create-set-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    setMessage.textContent = 'Ukládám sadu kartiček...';

    const cards = Array.from(cardsBuilder.querySelectorAll('fieldset')).map(fs => ({
      pojem: fs.querySelector('.card-term').value,
      definice: fs.querySelector('.card-def').value
    }));

    try {
      const data = await apiFetch(`/courses/${courseId}/flashcard-sets`, {
        method: 'POST',
        body: JSON.stringify({
          titulek: document.getElementById('set-title').value,
          popis: document.getElementById('set-desc').value,
          cards
        })
      });

      setMessage.textContent = data.message;
      e.target.reset();
      cardsBuilder.innerHTML = '';
      addCardRow();
      await loadCourseDetail();
    } catch (err) {
      setMessage.textContent = err.message;
    }
  });

  document.getElementById('create-quiz-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    quizMessage.textContent = 'Ukládám kvíz...';

    const questions = Array.from(questionsBuilder.querySelectorAll('fieldset')).map(fs => ({
      otazka_text: fs.querySelector('.q-text').value,
      moznost_a: fs.querySelector('.q-a').value,
      moznost_b: fs.querySelector('.q-b').value,
      moznost_c: fs.querySelector('.q-c').value,
      moznost_d: fs.querySelector('.q-d').value,
      spravna_odpoved: fs.querySelector('.q-correct').value
    }));

    const rawLimit = document.getElementById('quiz-limit').value;

    try {
      const data = await apiFetch(`/courses/${courseId}/quizzes`, {
        method: 'POST',
        body: JSON.stringify({
          titulek: document.getElementById('quiz-title').value,
          casovy_limit_sekundy: rawLimit ? parseInt(rawLimit, 10) : null,
          questions
        })
      });

      quizMessage.textContent = data.message;
      e.target.reset();
      questionsBuilder.innerHTML = '';
      addQuestionRow();
      await loadCourseDetail();
    } catch (err) {
      quizMessage.textContent = err.message;
    }
  });

  loadCourseDetail();
});