-- 1. Uzivatele (ucitele a studenti)
CREATE TABLE SF_Users (
    ID SMALLINT IDENTITY(1,1) PRIMARY KEY,
    Jmeno NVARCHAR(50) NOT NULL,
	Prijmeni NVARCHAR(50) NOT NULL,
    Email NVARCHAR(150) NOT NULL UNIQUE,
    Heslo_hash VARCHAR(255) NOT NULL,
    Role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'teacher')),
    Vytvoreno_v DATETIME NOT NULL DEFAULT GETDATE()
);

-- 2. Kurzy
CREATE TABLE SF_Courses (
    ID SMALLINT IDENTITY(1,1) PRIMARY KEY,
    Titulek NVARCHAR(100) NOT NULL,
    Popis NVARCHAR(500) NULL,
    Pristupovy_kod VARCHAR(8) NOT NULL UNIQUE,
    teacher_id SMALLINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Courses_Teacher FOREIGN KEY (teacher_id) REFERENCES SF_Users(id)
);

-- 3. Clenstvi studentu v kurzech
CREATE TABLE SF_CourseMembers (
    course_id SMALLINT NOT NULL,
    user_id SMALLINT NOT NULL,
    Pripojeno_v DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_CourseMembers PRIMARY KEY (course_id, user_id),
    CONSTRAINT FK_CourseMembers_Course FOREIGN KEY (course_id) REFERENCES SF_Courses(id) ON DELETE CASCADE,
    CONSTRAINT FK_CourseMembers_User FOREIGN KEY (user_id) REFERENCES SF_Users(id)
);

-- 4. Sady studijnich karticek
CREATE TABLE SF_FlashcardSets (
    ID SMALLINT IDENTITY(1,1) PRIMARY KEY,
    course_id SMALLINT NOT NULL,
    Titulek NVARCHAR(100) NOT NULL,
    Popis NVARCHAR(300) NULL,
    Vytvoreno_v DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_FlashcardSets_Course FOREIGN KEY (course_id) REFERENCES SF_Courses(id) ON DELETE CASCADE
);

-- 5. Jednotlive karticky
CREATE TABLE SF_Flashcards (
    ID SMALLINT IDENTITY(1,1) PRIMARY KEY,
    set_id SMALLINT NOT NULL,
    Pojem NVARCHAR(255) NOT NULL,
    Definice NVARCHAR(1000) NOT NULL,
    CONSTRAINT FK_Flashcards_Set FOREIGN KEY (set_id) REFERENCES SF_FlashcardSets(id) ON DELETE CASCADE
);

-- 6. Kvizy
CREATE TABLE SF_Quizzes (
    ID SMALLINT IDENTITY(1,1) PRIMARY KEY,
    course_id SMALLINT NOT NULL,
    Titulek NVARCHAR(100) NOT NULL,
    Casovy_limit_sekundy SMALLINT NULL, -- Kviz bez casoveho omezeni
    Vytvoreno_v DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Quizzes_Course FOREIGN KEY (course_id) REFERENCES SF_Courses(id) ON DELETE CASCADE
);

-- 7. Otazky ke kvizum
CREATE TABLE SF_QuizQuestions (
    ID SMALLINT IDENTITY(1,1) PRIMARY KEY,
    quiz_id SMALLINT NOT NULL,
    Otazka_text NVARCHAR(500) NOT NULL,
    Moznost_a NVARCHAR(255) NOT NULL,
    Moznost_b NVARCHAR(255) NOT NULL,
    Moznost_c NVARCHAR(255) NOT NULL,
    Moznost_d NVARCHAR(255) NOT NULL,
    Spravna_odpoved CHAR(1) NOT NULL CHECK (Spravna_odpoved IN ('A', 'B', 'C', 'D')),
    CONSTRAINT FK_QuizQuestions_Quiz FOREIGN KEY (quiz_id) REFERENCES SF_Quizzes(id) ON DELETE CASCADE
);

-- 8. Vysledky kvizu
CREATE TABLE SF_QuizResults (
    ID SMALLINT IDENTITY(1,1) PRIMARY KEY,
    quiz_id SMALLINT NOT NULL,
    user_id SMALLINT NOT NULL,
    Skore SMALLINT NOT NULL,
    Maximalni_skore SMALLINT NOT NULL,
    Vyplneno_v DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_QuizResults_Quiz FOREIGN KEY (quiz_id) REFERENCES SF_Quizzes(id) ON DELETE CASCADE,
    CONSTRAINT FK_QuizResults_User FOREIGN KEY (user_id) REFERENCES SF_Users(id)
);