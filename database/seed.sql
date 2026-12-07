USE DovhopiatViacheslav;
GO

-- 1. Uživatelé (5 záznamů: 2 učitelé, 3 studenti)
INSERT INTO SF_Users (jmeno, prijmeni, email, heslo_hash, role) VALUES
(N'Jan', N'Novák', N'novak@studyflow.cz', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'teacher'),
(N'Eva', N'Králová', N'kralova@studyflow.cz', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'teacher'),
(N'Petra', N'Svobodová', N'svobodova@studyflow.cz', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'student'),
(N'Lukáš', N'Dvořák', N'dvorak@studyflow.cz', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'student'),
(N'Tereza', N'Horáková', N'horakova@studyflow.cz', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'student');

-- 2. Kurzy (3 záznamy)
INSERT INTO SF_Courses (titulek, popis, pristupovy_kod, teacher_id) VALUES
(N'Webové technologie', N'Základy HTML, CSS, JavaScriptu a komunikace přes REST API.', 'WEB247K', 1),
(N'Relační databáze a SQL', N'Návrh datových modelů, normalizace a dotazovací jazyk T-SQL.', 'SQL893M', 1),
(N'Angličtina pro IT', N'Odborná slovní zásoba z oblasti vývoje softwaru a sítí.', 'ENG452P', 2);

-- 3. Zápisy studentů do kurzů (6 záznamů)
INSERT INTO SF_CourseMembers (course_id, user_id) VALUES
(1, 3),
(1, 4),
(1, 5),
(2, 3),
(2, 4),
(3, 5);

-- 4. Sady studijních kartiček (4 záznamy)
INSERT INTO SF_FlashcardSets (course_id, titulek, popis) VALUES
(1, N'Základní pojmy HTTP a REST', N'Klíčové pojmy a stavové kódy pro komunikaci klienta se serverem.'),
(1, N'Sémantické tagy v HTML5', N'Přehled moderních strukturálních značek pro tvorbu webu.'),
(2, N'Klíče a integritní omezení v SQL', N'Základní stavební prvky relačních tabulek.'),
(3, N'Software Development Vocabulary', N'Základní anglické termíny pro vývojáře.');

-- 5. Jednotlivé kartičky (12 záznamů - 3 ke každé sadě)
INSERT INTO SF_Flashcards (set_id, pojem, definice) VALUES
(1, N'REST API', N'Architektonický styl pro návrh webových služeb využívající standardní HTTP metody.'),
(1, N'Stavový kód 404', N'Odpověď serveru značící, že požadovaný zdroj nebyl nalezen.'),
(1, N'Bezestavovost', N'Vlastnost protokolu, kdy si server nepamatuje předchozí požadavky klienta.'),
(2, N'<header>', N'Úvodní část stránky nebo sekce obsahující nadpis či navigaci.'),
(2, N'<article>', N'Samostatný, ucelený obsah, například článek nebo příspěvek.'),
(2, N'<footer>', N'Zápatí stránky či sekce s informacemi o autorovi a odkazy.'),
(3, N'PRIMARY KEY', N'Sloupec nebo skupina sloupců jednoznačně identifikující každý řádek v tabulce.'),
(3, N'FOREIGN KEY', N'Cizí klíč propojující záznam s primárním klíčem v jiné tabulce.'),
(3, N'3. normální forma (3NF)', N'Stav databáze, kdy jsou odstraněny duplicity a tranzitivní závislosti.'),
(4, N'Deployment', N'Nasazení aplikace na produkční server dostupný uživatelům.'),
(4, N'Repository', N'Úložiště zdrojového kódu projektu s historií změn.'),
(4, N'Environment variable', N'Proměnná prostředí sloužící k bezpečnému uložení konfigurace a hesel.');

-- 6. Kvízy (3 záznamy - po jednom pro každý kurz)
INSERT INTO SF_Quizzes (course_id, titulek, casovy_limit_sekunda) VALUES
(1, N'Rychlý test: Protokol HTTP', 300),
(2, N'Základy jazyka T-SQL', 600),
(3, N'IT Terminology Check', NULL);

-- 7. Otázky ke kvízům (8 záznamů)
INSERT INTO SF_QuizQuestions (quiz_id, otazka_text, moznost_a, moznost_b, moznost_c, moznost_d, spravna_odpoved) VALUES
(1, N'Která metoda protokolu HTTP slouží ke čtení dat ze serveru?', N'GET', N'POST', N'DELETE', N'PATCH', 'A'),
(1, N'Jaký stavový kód vrací server při úspěšném zpracování požadavku?', N'400', N'200', N'401', N'500', 'B'),
(1, N'V jakém formátu si REST API nejčastěji vyměňuje data s klientem?', N'CSV', N'XML', N'JSON', N'YAML', 'C'),
(2, N'Jakým příkazem se v SQL vytváří nová tabulka?', N'INSERT TABLE', N'NEW TABLE', N'MAKE TABLE', N'CREATE TABLE', 'D'),
(2, N'Jak se v relační databázi řeší vazba mnoho ku mnoha (M:N)?', N'Pomocí spojovací tabulky', N'Duplikováním sloupců', N'Použitím datového typu TEXT', N'Nelze ji vytvořit', 'A'),
(2, N'Který datový typ v MS SQL zajistí správné uložení české diakritiky?', N'INT', N'NVARCHAR', N'BIT', N'FLOAT', 'B'),
(3, N'Co v angličtině znamená pojem „Database query“?', N'Záloha databáze', N'Databázový dotaz', N'Šifrování tabulky', N'Smazání serveru', 'B'),
(3, N'Jak se anglicky nazývá chyba v programovém kódu?', N'Feature', N'Branch', N'Bug', N'Commit', 'C');

-- 8. Výsledky kvízů (6 záznamů)
INSERT INTO SF_QuizResults (quiz_id, user_id, skore, maximalni_skore) VALUES
(1, 3, 3, 3),
(1, 4, 2, 3),
(1, 5, 3, 3),
(2, 3, 3, 3),
(2, 4, 1, 3),
(3, 5, 2, 2);