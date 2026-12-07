-- 1. Uživatelé (učitelé a studenti)
CREATE TABLE SF_Users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    jmeno NVARCHAR(50) NOT NULL,
	prijmeni NVARCHAR(50) NOT NULL,
    email NVARCHAR(150) NOT NULL UNIQUE,
    heslo_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'teacher')),
    vytvoreno_v DATETIME NOT NULL DEFAULT GETDATE()
);

-- 2. Kurzy
CREATE TABLE SF_Courses (
    id INT IDENTITY(1,1) PRIMARY KEY,
    titulek NVARCHAR(100) NOT NULL,
    popis NVARCHAR(500) NULL,
    pristupovy_kod VARCHAR(8) NOT NULL UNIQUE,
    teacher_id INT NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Courses_Teacher FOREIGN KEY (teacher_id) REFERENCES SF_Users(id)
);

-- 3. Členství studentů v kurzech
CREATE TABLE SF_CourseMembers (
    course_id INT NOT NULL,
    user_id INT NOT NULL,
    pripojeno_v DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_CourseMembers PRIMARY KEY (course_id, user_id),
    CONSTRAINT FK_CourseMembers_Course FOREIGN KEY (course_id) REFERENCES SF_Courses(id) ON DELETE CASCADE,
    CONSTRAINT FK_CourseMembers_User FOREIGN KEY (user_id) REFERENCES SF_Users(id)
);

-- 4. Sady studijních kartiček
CREATE TABLE SF_FlashcardSets (
    id INT IDENTITY(1,1) PRIMARY KEY,
    course_id INT NOT NULL,
    titulek NVARCHAR(100) NOT NULL,
    popis NVARCHAR(300) NULL,
    vytvoreno_v DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_FlashcardSets_Course FOREIGN KEY (course_id) REFERENCES SF_Courses(id) ON DELETE CASCADE
);

-- 5. Jednotlivé kartičky
CREATE TABLE SF_Flashcards (
    id INT IDENTITY(1,1) PRIMARY KEY,
    set_id INT NOT NULL,
    pojem NVARCHAR(255) NOT NULL,
    definice NVARCHAR(1000) NOT NULL,
    CONSTRAINT FK_Flashcards_Set FOREIGN KEY (set_id) REFERENCES SF_FlashcardSets(id) ON DELETE CASCADE
);

-- 6. Kvízy
CREATE TABLE SF_Quizzes (
    id INT IDENTITY(1,1) PRIMARY KEY,
    course_id INT NOT NULL,
    titulek NVARCHAR(100) NOT NULL,
    casovy_limit_sekunda INT NULL, -- Kvíz bez časového omezení
    vytvoreno_v DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Quizzes_Course FOREIGN KEY (course_id) REFERENCES SF_Courses(id) ON DELETE CASCADE
);

-- 7. Otázky ke kvízům
CREATE TABLE SF_QuizQuestions (
    id INT IDENTITY(1,1) PRIMARY KEY,
    quiz_id INT NOT NULL,
    otazka_text NVARCHAR(500) NOT NULL,
    moznost_a NVARCHAR(255) NOT NULL,
    moznost_b NVARCHAR(255) NOT NULL,
    moznost_c NVARCHAR(255) NOT NULL,
    moznost_d NVARCHAR(255) NOT NULL,
    spravna_odpoved CHAR(1) NOT NULL CHECK (spravna_odpoved IN ('A', 'B', 'C', 'D')),
    CONSTRAINT FK_QuizQuestions_Quiz FOREIGN KEY (quiz_id) REFERENCES SF_Quizzes(id) ON DELETE CASCADE
);

-- 8. Výsledky kvízů
CREATE TABLE SF_QuizResults (
    id INT IDENTITY(1,1) PRIMARY KEY,
    quiz_id INT NOT NULL,
    user_id INT NOT NULL,
    skore INT NOT NULL,
    maximalni_skore INT NOT NULL,
    vyplneno_v DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_QuizResults_Quiz FOREIGN KEY (quiz_id) REFERENCES SF_Quizzes(id) ON DELETE CASCADE,
    CONSTRAINT FK_QuizResults_User FOREIGN KEY (user_id) REFERENCES SF_Users(id)
);