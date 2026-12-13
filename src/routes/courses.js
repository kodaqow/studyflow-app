const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const { sql, getPool } = require('../db/db');
const { verifyToken, requireTeacher } = require('../middleware/authMiddleware');

// Vygeneruje čitelný 7znakový přístupový kód (bez matoucích znaků 0/O, 1/I)
function generateAccessCode(length = 7) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return code;
}

// GET /api/courses - veřejný výpis všech kurzů
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT 
        c.id, 
        c.titulek, 
        c.popis, 
        c.pristupovy_kod,
        u.jmeno + ' ' + u.prijmeni AS ucitel
      FROM SF_Courses c
      JOIN SF_Users u ON c.teacher_id = u.id
      ORDER BY c.id
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error('Chyba při načítání kurzů:', err.message);
    res.status(500).json({ error: 'Nepodařilo se načíst kurzy.', detail: err.message });
  }
});

// GET /api/courses/my - kurzy přihlášeného uživatele (vlastní i zapsané)
// POZOR: Musí být definováno PŘED routou '/:id', aby se 'my' nebralo jako ID
router.get('/my', verifyToken, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('userId', sql.SmallInt, req.user.id)
      .query(`
        SELECT DISTINCT
          c.id,
          c.titulek,
          c.popis,
          c.pristupovy_kod,
          u.jmeno + ' ' + u.prijmeni AS ucitel,
          CASE WHEN c.teacher_id = @userId THEN 'teacher' ELSE 'student' END AS moje_role_v_kurzu
        FROM SF_Courses c
        JOIN SF_Users u ON c.teacher_id = u.id
        LEFT JOIN SF_CourseMembers cm ON cm.course_id = c.id AND cm.user_id = @userId
        WHERE c.teacher_id = @userId OR cm.user_id = @userId
        ORDER BY c.id
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Chyba při načítání mých kurzů:', err.message);
    res.status(500).json({ error: 'Nepodařilo se načíst tvoje kurzy.', detail: err.message });
  }
});

// GET /api/courses/:id - detail kurzu + sady kartiček a kvízy
router.get('/:id', async (req, res) => {
  const courseId = parseInt(req.params.id, 10);
  if (isNaN(courseId) || courseId < 1 || courseId > 32767) {
    return res.status(400).json({ error: 'Neplatné ID kurzu.' });
  }

  try {
    const pool = await getPool();

    const [courseRes, setsRes, quizzesRes] = await Promise.all([
      pool.request()
        .input('id', sql.SmallInt, courseId)
        .query(`
          SELECT 
            c.id, 
            c.titulek, 
            c.popis, 
            c.pristupovy_kod,
            u.jmeno + ' ' + u.prijmeni AS ucitel
          FROM SF_Courses c
          JOIN SF_Users u ON c.teacher_id = u.id
          WHERE c.id = @id
        `),
      pool.request()
        .input('courseId', sql.SmallInt, courseId)
        .query(`
          SELECT 
            s.id, 
            s.titulek, 
            s.popis, 
            s.vytvoreno_v,
            COUNT(f.id) AS pocet_karticek
          FROM SF_FlashcardSets s
          LEFT JOIN SF_Flashcards f ON f.set_id = s.id
          WHERE s.course_id = @courseId
          GROUP BY s.id, s.titulek, s.popis, s.vytvoreno_v
          ORDER BY s.id
        `),
      pool.request()
        .input('courseId', sql.SmallInt, courseId)
        .query(`
          SELECT 
            q.id, 
            q.titulek, 
            q.casovy_limit_sekundy, 
            q.vytvoreno_v,
            COUNT(qq.id) AS pocet_otazek
          FROM SF_Quizzes q
          LEFT JOIN SF_QuizQuestions qq ON qq.quiz_id = q.id
          WHERE q.course_id = @courseId
          GROUP BY q.id, q.titulek, q.casovy_limit_sekundy, q.vytvoreno_v
          ORDER BY q.id
        `)
    ]);

    if (courseRes.recordset.length === 0) {
      return res.status(404).json({ error: 'Kurz nebyl nalezen.' });
    }

    res.json({
      ...courseRes.recordset[0],
      flashcard_sets: setsRes.recordset,
      quizzes: quizzesRes.recordset
    });
  } catch (err) {
    console.error('Chyba při načítání detailu kurzu:', err.message);
    res.status(500).json({ error: 'Nepodařilo se načíst detail kurzu.', detail: err.message });
  }
});

// POST /api/courses - vytvoření nového kurzu (pouze učitel)
router.post('/', verifyToken, requireTeacher, async (req, res) => {
  const { titulek, popis } = req.body;

  if (!titulek || titulek.trim().length < 3) {
    return res.status(400).json({ error: 'Název kurzu musí mít alespoň 3 znaky.' });
  }

  try {
    const pool = await getPool();

    for (let attempt = 0; attempt < 3; attempt++) {
      const kod = generateAccessCode(7);
      try {
        const result = await pool.request()
          .input('titulek', sql.NVarChar(100), titulek.trim())
          .input('popis', sql.NVarChar(500), popis ? popis.trim() : null)
          .input('kod', sql.VarChar(8), kod)
          .input('teacherId', sql.SmallInt, req.user.id)
          .query(`
            INSERT INTO SF_Courses (Titulek, Popis, Pristupovy_kod, teacher_id)
            OUTPUT
              INSERTED.ID AS id,
              INSERTED.Titulek AS titulek,
              INSERTED.Popis AS popis,
              INSERTED.Pristupovy_kod AS pristupovy_kod,
              INSERTED.teacher_id AS teacher_id
            VALUES (@titulek, @popis, @kod, @teacherId)
          `);

        return res.status(201).json({
          message: 'Kurz byl úspěšně vytvořen.',
          course: result.recordset[0]
        });
      } catch (err) {
        // Při náhodné kolizi unikátního kódu (2627/2601) zkusí vygenerovat jiný
        if ((err.number === 2627 || err.number === 2601) && attempt < 2) {
          continue;
        }
        throw err;
      }
    }
  } catch (err) {
    console.error('Chyba při vytváření kurzu:', err.message);
    res.status(500).json({ error: 'Nepodařilo se vytvořit kurz.', detail: err.message });
  }
});

// POST /api/courses/join - zapis studenta do kurzu pomoci pristupoveho kodu
router.post('/join', verifyToken, async (req, res) => {
  const { pristupovy_kod } = req.body;

  if (!pristupovy_kod || typeof pristupovy_kod !== 'string') {
    return res.status(400).json({ error: 'Zadej přístupový kód kurzu.' });
  }

  const cleanCode = pristupovy_kod.trim().toUpperCase();

  try {
    const pool = await getPool();
    const courseRes = await pool.request()
      .input('kod', sql.VarChar(8), cleanCode)
      .query(`
        SELECT 
          ID AS id, 
          Titulek AS titulek, 
          Popis AS popis, 
          Pristupovy_kod AS pristupovy_kod, 
          teacher_id
        FROM SF_Courses
        WHERE Pristupovy_kod = @kod
      `);

    if (courseRes.recordset.length === 0) {
      return res.status(404).json({ error: 'Kurz s tímto přístupovým kódem neexistuje.' });
    }

    const course = courseRes.recordset[0];

    if (course.teacher_id === req.user.id) {
      return res.status(400).json({ error: 'Jsi autorem tohoto kurzu, přístup už máš jako učitel.' });
    }

    await pool.request()
      .input('courseId', sql.SmallInt, course.id)
      .input('userId', sql.SmallInt, req.user.id)
      .query('INSERT INTO SF_CourseMembers (course_id, user_id) VALUES (@courseId, @userId)');

    res.status(201).json({
      message: 'Úspěšně jsi se připojil ke kurzu.',
      course: {
        id: course.id,
        titulek: course.titulek,
        popis: course.popis,
        pristupovy_kod: course.pristupovy_kod
      }
    });
  } catch (err) {
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({ error: 'V tomto kurzu už jsi zapsaný.' });
    }
    console.error('Chyba při připojování ke kurzu:', err.message);
    res.status(500).json({ error: 'Nepodařilo se připojit ke kurzu.', detail: err.message });
  }
});

module.exports = router;