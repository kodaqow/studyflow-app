document.addEventListener('DOMContentLoaded', async () => {
  const user = requireAuth('student');
  if (!user) return;

  document.getElementById('user-info').textContent = `${user.jmeno} ${user.prijmeni} (Student)`;
  document.getElementById('logout-btn').addEventListener('click', logout);

  const params = new URLSearchParams(window.location.search);
  const courseId = params.get('id');

  if (!courseId) {
    window.location.href = '/student/student-dashboard.html';
    return;
  }

  // Elementy kurzu
  const titleEl = document.getElementById('course-title');
  const teacherEl = document.getElementById('course-teacher');
  const descEl = document.getElementById('course-desc');
  const setsListEl = document.getElementById('flashcard-sets-list');
  const quizzesListEl = document.getElementById('quizzes-list');

  // Elementy přehrávače kartiček
  const fcPlayer = document.getElementById('flashcard-player');
  const fcTitle = document.getElementById('player-set-title');
  const fcProgress = document.getElementById('player-progress');
  const fcTerm = document.getElementById('card-term');
  const fcDefBox = document.getElementById('card-definition-box');
  const fcDef = document.getElementById('card-definition');

  let currentCards = [];
  let currentCardIndex = 0;

  function renderCard() {
    if (currentCards.length === 0) return;
    const card = currentCards[currentCardIndex];
    fcProgress.textContent = `Kartička ${currentCardIndex + 1} z ${currentCards.length}`;
    fcTerm.textContent = card.pojem;
    fcDef.textContent = card.definice;
    fcDefBox.hidden = true;
  }

  document.getElementById('flip-card-btn').addEventListener('click', () => {
    fcDefBox.hidden = !fcDefBox.hidden;
  });

  document.getElementById('prev-card-btn').addEventListener('click', () => {
    if (currentCardIndex > 0) {
      currentCardIndex--;
      renderCard();
    }
  });

  document.getElementById('next-card-btn').addEventListener('click', () => {
    if (currentCardIndex < currentCards.length - 1) {
      currentCardIndex++;
      renderCard();
    }
  });

  document.getElementById('close-player-btn').addEventListener('click', () => {
    fcPlayer.hidden = true;
  });

  async function openFlashcardSet(setId) {
    try {
      const data = await apiFetch(`/flashcard-sets/${setId}`);
      if (!data.cards || data.cards.length === 0) {
        alert('Tato sada zatím neobsahuje žádné kartičky.');
        return;
      }
      currentCards = data.cards;
      currentCardIndex = 0;
      fcTitle.textContent = data.titulek;
      fcPlayer.hidden = false;
      renderCard();
    } catch (err) {
      alert(err.message);
    }
  }

  // Elementy kvízu
  const quizPlayer = document.getElementById('quiz-player');
  const quizTitle = document.getElementById('quiz-player-title');
  const quizForm = document.getElementById('quiz-form');
  const quizQuestionsContainer = document.getElementById('quiz-questions-container');
  const quizResultBox = document.getElementById('quiz-result-box');

  let activeQuiz = null;

  document.getElementById('close-quiz-btn').addEventListener('click', () => {
    quizPlayer.hidden = true;
  });

  async function startQuiz(quizId) {
    try {
      const data = await apiFetch(`/quizzes/${quizId}`);
      if (!data.questions || data.questions.length === 0) {
        alert('Tento kvíz zatím neobsahuje žádné otázky.');
        return;
      }

      activeQuiz = data;
      quizTitle.textContent = data.titulek;
      quizResultBox.textContent = '';
      quizQuestionsContainer.innerHTML = '';

      data.questions.forEach((q, idx) => {
        const fieldset = document.createElement('fieldset');
        const legend = document.createElement('legend');
        legend.textContent = `${idx + 1}. ${q.otazka_text}`;
        fieldset.appendChild(legend);

        const options = [
          { key: 'A', text: q.moznost_a },
          { key: 'B', text: q.moznost_b },
          { key: 'C', text: q.moznost_c },
          { key: 'D', text: q.moznost_d }
        ];

        options.forEach(opt => {
          const label = document.createElement('label');
          label.style.display = 'block';

          const radio = document.createElement('input');
          radio.type = 'radio';
          radio.name = `question_${q.id}`;
          radio.value = opt.key;
          radio.required = true;

          label.append(radio, ` ${opt.key}) ${opt.text}`);
          fieldset.appendChild(label);
        });

        quizQuestionsContainer.appendChild(fieldset);
      });

      quizPlayer.hidden = false;
    } catch (err) {
      alert(err.message);
    }
  }

  quizForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!activeQuiz) return;

    let score = 0;
    const maxScore = activeQuiz.questions.length;

    activeQuiz.questions.forEach(q => {
      const selected = quizForm.querySelector(`input[name="question_${q.id}"]:checked`);
      if (selected && selected.value === q.spravna_odpoved) {
        score++;
      }
    });

    try {
      await apiFetch(`/quizzes/${activeQuiz.id}/results`, {
        method: 'POST',
        body: JSON.stringify({
          skore: score,
          maximalni_skore: maxScore
        })
      });
      quizResultBox.textContent = `Hotovo! Získal jsi ${score} z ${maxScore} bodů. Výsledek byl uložen do databáze.`;
    } catch (err) {
      quizResultBox.textContent = `Skóre: ${score}/${maxScore}, ale uložení selhalo: ${err.message}`;
    }
  });

  // Načtení detailu kurzu
  try {
    const course = await apiFetch(`/courses/${courseId}`);
    titleEl.textContent = course.titulek;
    teacherEl.textContent = `Učitel: ${course.ucitel}`;
    descEl.textContent = course.popis || '';

    // Vykreslení sad kartiček
    if (course.flashcard_sets.length === 0) {
      setsListEl.textContent = 'V tomto kurzu zatím nejsou žádné sady kartiček.';
    } else {
      const ul = document.createElement('ul');
      course.flashcard_sets.forEach(set => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = `Procvičit (${set.pocet_karticek} kartiček)`;
        btn.addEventListener('click', () => openFlashcardSet(set.id));

        li.append(`${set.titulek} `, btn);
        ul.appendChild(li);
      });
      setsListEl.appendChild(ul);
    }

    // Vykreslení kvízů
    if (course.quizzes.length === 0) {
      quizzesListEl.textContent = 'V tomto kurzu zatím nejsou žádné kvízy.';
    } else {
      const ul = document.createElement('ul');
      course.quizzes.forEach(quiz => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = `Spustit kvíz (${quiz.pocet_otazek} otázek)`;
        btn.addEventListener('click', () => startQuiz(quiz.id));

        li.append(`${quiz.titulek} `, btn);
        ul.appendChild(li);
      });
      quizzesListEl.appendChild(ul);
    }
  } catch (err) {
    titleEl.textContent = `Chyba: ${err.message}`;
  }
});