const express = require('express');
const router = express.Router();
const { sql, getPool } = require('../db/db');
const { verifyToken, requireTeacher } = require('../middleware/authMiddleware');

function isValidSmallInt(val) {
  return Number.isInteger(val) && val >= 1 && val <= 32767;
}

// GET /api/flashcard-sets/:id - detail sady + všechny její kartičky
router.get('/flashcard-sets/:id', async (req, res) => {
  const setId = parseInt(req.params.id, 10);
  if (!isValidSmallInt(setId)) {
    return res.status(400).json({ error: 'Neplatné ID sady kartiček.' });
  }

  try {
    const pool = await getPool();

    const [setRes, cardsRes] = await Promise.all([
      pool.request()
        .input('id', sql.SmallInt, setId)
        .query('SELECT id, course_id, titulek, popis, vytvoreno_v FROM SF_FlashcardSets WHERE id = @id'),
      pool.request()
        .input('setId', sql.SmallInt, setId)
        .query('SELECT id, pojem, definice FROM SF_Flashcards WHERE set_id = @setId ORDER BY id')
    ]);

    if (setRes.recordset.length === 0) {
      return res.status(404).json({ error: 'Sada kartiček nebyla nalezena.' });
    }

    res.json({
      ...setRes.recordset[0],
      cards: cardsRes.recordset
    });
  } catch (err) {
    console.error('Chyba při načítání kartiček:', err.message);
    res.status(500).json({ error: 'Nepodařilo se načíst sadu kartiček.', detail: err.message });
  }
});

// POST /api/courses/:courseId/flashcard-sets - vytvoření sady i s kartičkami (pouze autor kurzu)
router.post('/courses/:courseId/flashcard-sets', verifyToken, requireTeacher, async (req, res) => {
  const courseId = parseInt(req.params.courseId, 10);
  const { titulek, popis, cards } = req.body;

  if (!isValidSmallInt(courseId)) {
    return res.status(400).json({ error: 'Neplatné ID kurzu.' });
  }
  if (!titulek || titulek.trim().length < 2) {
    return res.status(400).json({ error: 'Název sady musí mít alespoň 2 znaky.' });
  }
  if (!Array.isArray(cards) || cards.length === 0) {
    return res.status(400).json({ error: 'Sada musí obsahovat alespoň jednu kartičku.' });
  }

  for (const card of cards) {
    if (!card.pojem || !card.definice || !card.pojem.trim() || !card.definice.trim()) {
      return res.status(400).json({ error: 'Každá kartička musí mít vyplněný pojem i definici.' });
    }
  }

  let transaction;
  try {
    const pool = await getPool();

    const courseCheck = await pool.request()
      .input('courseId', sql.SmallInt, courseId)
      .query('SELECT teacher_id FROM SF_Courses WHERE ID = @courseId');

    if (courseCheck.recordset.length === 0) {
      return res.status(404).json({ error: 'Kurz nebyl nalezen.' });
    }
    if (courseCheck.recordset[0].teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Kartičky může přidávat pouze učitel, který kurz vytvořil.' });
    }

    transaction = new sql.Transaction(pool);
    await transaction.begin();

    const setRes = await new sql.Request(transaction)
      .input('courseId', sql.SmallInt, courseId)
      .input('titulek', sql.NVarChar(100), titulek.trim())
      .input('popis', sql.NVarChar(300), popis ? popis.trim() : null)
      .query(`
        INSERT INTO SF_FlashcardSets (course_id, Titulek, Popis)
        OUTPUT INSERTED.ID AS id, INSERTED.Titulek AS titulek, INSERTED.Popis AS popis
        VALUES (@courseId, @titulek, @popis)
      `);

    const createdSet = setRes.recordset[0];

    for (const card of cards) {
      await new sql.Request(transaction)
        .input('setId', sql.SmallInt, createdSet.id)
        .input('pojem', sql.NVarChar(255), card.pojem.trim())
        .input('definice', sql.NVarChar(1000), card.definice.trim())
        .query('INSERT INTO SF_Flashcards (set_id, Pojem, Definice) VALUES (@setId, @pojem, @definice)');
    }

    await transaction.commit();

    res.status(201).json({
      message: 'Sada kartiček byla vytvořena.',
      set: {
        ...createdSet,
        course_id: courseId,
        pocet_karticek: cards.length
      }
    });
  } catch (err) {
    if (transaction) {
      await transaction.rollback().catch(() => {});
    }
    console.error('Chyba při vytváření sady kartiček:', err.message);
    res.status(500).json({ error: 'Nepodařilo se vytvořit sadu kartiček.', detail: err.message });
  }
});

// GET /api/quizzes/:id - detail kvízu + všechny otázky
router.get('/quizzes/:id', async (req, res) => {
  const quizId = parseInt(req.params.id, 10);
  if (!isValidSmallInt(quizId)) {
    return res.status(400).json({ error: 'Neplatné ID kvízu.' });
  }

  try {
    const pool = await getPool();

    const [quizRes, questionsRes] = await Promise.all([
      pool.request()
        .input('id', sql.SmallInt, quizId)
        .query('SELECT id, course_id, titulek, casovy_limit_sekundy, vytvoreno_v FROM SF_Quizzes WHERE id = @id'),
      pool.request()
        .input('quizId', sql.SmallInt, quizId)
        .query(`
          SELECT 
            id, 
            otazka_text, 
            moznost_a, 
            moznost_b, 
            moznost_c, 
            moznost_d, 
            spravna_odpoved 
          FROM SF_QuizQuestions 
          WHERE quiz_id = @quizId 
          ORDER BY id
        `)
    ]);

    if (quizRes.recordset.length === 0) {
      return res.status(404).json({ error: 'Kvíz nebyl nalezen.' });
    }

    res.json({
      ...quizRes.recordset[0],
      questions: questionsRes.recordset
    });
  } catch (err) {
    console.error('Chyba při načítání kvízu:', err.message);
    res.status(500).json({ error: 'Nepodařilo se načíst kvíz.', detail: err.message });
  }
});

// POST /api/courses/:courseId/quizzes - vytvoření kvízu i s otázkami (pouze autor kurzu)
router.post('/courses/:courseId/quizzes', verifyToken, requireTeacher, async (req, res) => {
  const courseId = parseInt(req.params.courseId, 10);
  const { titulek, casovy_limit_sekundy, questions } = req.body;

  if (!isValidSmallInt(courseId)) {
    return res.status(400).json({ error: 'Neplatné ID kurzu.' });
  }
  if (!titulek || titulek.trim().length < 2) {
    return res.status(400).json({ error: 'Název kvízu musí mít alespoň 2 znaky.' });
  }
  if (!Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ error: 'Kvíz musí obsahovat alespoň jednu otázku.' });
  }

  const limit = casovy_limit_sekundy ? parseInt(casovy_limit_sekundy, 10) : null;
  if (limit !== null && !isValidSmallInt(limit)) {
    return res.status(400).json({ error: 'Neplatný časový limit kvízu.' });
  }

  const validAnswers = ['A', 'B', 'C', 'D'];
  for (const q of questions) {
    const ans = typeof q.spravna_odpoved === 'string' ? q.spravna_odpoved.trim().toUpperCase() : '';
    if (!q.otazka_text || !q.moznost_a || !q.moznost_b || !q.moznost_c || !q.moznost_d || !validAnswers.includes(ans)) {
      return res.status(400).json({ error: 'Každá otázka musí mít text, všechny 4 možnosti (A–D) a platnou správnou odpověď.' });
    }
  }

  let transaction;
  try {
    const pool = await getPool();

    const courseCheck = await pool.request()
      .input('courseId', sql.SmallInt, courseId)
      .query('SELECT teacher_id FROM SF_Courses WHERE ID = @courseId');

    if (courseCheck.recordset.length === 0) {
      return res.status(404).json({ error: 'Kurz nebyl nalezen.' });
    }
    if (courseCheck.recordset[0].teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Kvízy může přidávat pouze učitel, který kurz vytvořil.' });
    }

    transaction = new sql.Transaction(pool);
    await transaction.begin();

    const quizRes = await new sql.Request(transaction)
      .input('courseId', sql.SmallInt, courseId)
      .input('titulek', sql.NVarChar(100), titulek.trim())
      .input('limit', sql.SmallInt, limit)
      .query(`
        INSERT INTO SF_Quizzes (course_id, Titulek, Casovy_limit_sekundy)
        OUTPUT INSERTED.ID AS id, INSERTED.Titulek AS titulek, INSERTED.Casovy_limit_sekundy AS casovy_limit_sekundy
        VALUES (@courseId, @titulek, @limit)
      `);

    const createdQuiz = quizRes.recordset[0];

    for (const q of questions) {
      await new sql.Request(transaction)
        .input('quizId', sql.SmallInt, createdQuiz.id)
        .input('otazka', sql.NVarChar(500), q.otazka_text.trim())
        .input('a', sql.NVarChar(255), q.moznost_a.trim())
        .input('b', sql.NVarChar(255), q.moznost_b.trim())
        .input('c', sql.NVarChar(255), q.moznost_c.trim())
        .input('d', sql.NVarChar(255), q.moznost_d.trim())
        .input('spravna', sql.Char(1), q.spravna_odpoved.trim().toUpperCase())
        .query(`
          INSERT INTO SF_QuizQuestions (quiz_id, Otazka_text, Moznost_a, Moznost_b, Moznost_c, Moznost_d, Spravna_odpoved)
          VALUES (@quizId, @otazka, @a, @b, @c, @d, @spravna)
        `);
    }

    await transaction.commit();

    res.status(201).json({
      message: 'Kvíz byl vytvořen.',
      quiz: {
        ...createdQuiz,
        course_id: courseId,
        pocet_otazek: questions.length
      }
    });
  } catch (err) {
    if (transaction) {
      await transaction.rollback().catch(() => {});
    }
    console.error('Chyba při vytváření kvízu:', err.message);
    res.status(500).json({ error: 'Nepodařilo se vytvořit kvíz.', detail: err.message });
  }
});

// POST /api/quizzes/:id/results - uložení výsledku kvízu přihlášeného uživatele
router.post('/quizzes/:id/results', verifyToken, async (req, res) => {
  const quizId = parseInt(req.params.id, 10);
  const skore = Number(req.body.skore);
  const maximalniSkore = Number(req.body.maximalni_skore);

  if (!isValidSmallInt(quizId)) {
    return res.status(400).json({ error: 'Neplatné ID kvízu.' });
  }
  if (!Number.isInteger(skore) || !Number.isInteger(maximalniSkore) || maximalniSkore < 1 || skore < 0 || skore > maximalniSkore || maximalniSkore > 32767) {
    return res.status(400).json({ error: 'Neplatné hodnoty skóre.' });
  }

  try {
    const pool = await getPool();

    const quizCheck = await pool.request()
      .input('quizId', sql.SmallInt, quizId)
      .query('SELECT ID FROM SF_Quizzes WHERE ID = @quizId');

    if (quizCheck.recordset.length === 0) {
      return res.status(404).json({ error: 'Kvíz nebyl nalezen.' });
    }

    const result = await pool.request()
      .input('quizId', sql.SmallInt, quizId)
      .input('userId', sql.SmallInt, req.user.id)
      .input('skore', sql.SmallInt, skore)
      .input('maxSkore', sql.SmallInt, maximalniSkore)
      .query(`
        INSERT INTO SF_QuizResults (quiz_id, user_id, Skore, Maximalni_skore)
        OUTPUT
          INSERTED.ID AS id,
          INSERTED.quiz_id AS quiz_id,
          INSERTED.Skore AS skore,
          INSERTED.Maximalni_skore AS maximalni_skore,
          INSERTED.Vyplneno_v AS vyplneno_v
        VALUES (@quizId, @userId, @skore, @maxSkore)
      `);

    res.status(201).json({
      message: 'Výsledek kvízu byl uložen.',
      result: result.recordset[0]
    });
  } catch (err) {
    console.error('Chyba při ukládání výsledku kvízu:', err.message);
    res.status(500).json({ error: 'Nepodařilo se uložit výsledek kvízu.', detail: err.message });
  }
});

// GET /api/my-results - historie výsledků přihlášeného uživatele
router.get('/my-results', verifyToken, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('userId', sql.SmallInt, req.user.id)
      .query(`
        SELECT
          r.ID AS id,
          r.Skore AS skore,
          r.Maximalni_skore AS maximalni_skore,
          r.Vyplneno_v AS vyplneno_v,
          q.ID AS quiz_id,
          q.Titulek AS kviz_titulek,
          c.ID AS course_id,
          c.Titulek AS kurz_titulek
        FROM SF_QuizResults r
        JOIN SF_Quizzes q ON r.quiz_id = q.ID
        JOIN SF_Courses c ON q.course_id = c.ID
        WHERE r.user_id = @userId
        ORDER BY r.Vyplneno_v DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Chyba při načítání historie výsledků:', err.message);
    res.status(500).json({ error: 'Nepodařilo se načíst historii výsledků.', detail: err.message });
  }
});

module.exports = router;