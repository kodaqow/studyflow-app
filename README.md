# StudyFlow

**StudyFlow** je full-stack webová platforma pro podporu výuky a efektivního samostudia. Propojuje učitele a studenty v přehledných kurzech, kde lze látku procvičovat pomocí studijních kartiček, ověřovat znalosti v časovaných kvízech a řídit soustředění vestavěným Pomodoro časovačem.

* **Živá ukázka aplikace:** [https://studyflow-edu-app.vercel.app](https://studyflow-edu-app.vercel.app)
* **Kontrola stavu API:** [https://studyflow-edu-app.vercel.app/api/status](https://studyflow-edu-app.vercel.app/api/status)

---

## O projektu

Aplikace vzniká jako maturitní / ročníkový projekt s důrazem na čistou vrstvenou architekturu backendu, relační databázový návrh a sémantický frontend bez těžkých klientských frameworků. Učitelé mohou během několika vteřin založit kurz, sdílet se studenty vygenerovaný 7znakový přístupový kód a naplnit kurz vlastními sadami kartiček či kvízy.

---

## Hlavní funkce

### Pro učitele (role `teacher`)
* **Správa kurzů:** Zakládání nových kurzů s automatickým generováním unikátního 7znakového přístupového kódu (bez vizuálně zaměnitelných znaků `0/O` a `1/I`).
* **Tvorba studijních kartiček:** Vytváření tematických sad pojmů a definic s atomickým ukládáním do databáze.
* **Tvorba kvízů:** Sestavování testů s otázkami se čtyřmi možnostmi (A–D) a volitelným časovým limitem v sekundách.

### Pro studenty (role `student`)
* **Zápis do kurzů:** Rychlé připojení ke kurzu zadáním přístupového kódu od učitele.
* **Procvičování kartiček:** Interaktivní prohlížeč sad s postupným odkrýváním definic.
* **Časované kvízy a historie skóre:** Vyplňování testů s živým odpočtem času, automatickým odevzdáním po vypršení limitu a přehledem všech dosažených výsledků.
* **Pomodoro časovač:** Samostatná studijní podstránka s cykly soustředění (25 minut práce / 5 minut pauza) a počítadlem dokončených bloků.

---

## Použité technologie

* **Frontend:** Sémantické HTML5, CSS3 (modulární rozdělení 1:1 podle stránek), Vanilla JavaScript (ES6+, `fetch` API, `localStorage`)
* **Backend:** Node.js, Express.js (vrstvená architektura `routes` → `controllers` → `utils`)
* **Databáze:** Microsoft SQL Server (knihovna `mssql`, connection pooling, databázové transakce)
* **Zabezpečení:** Autentizace pomocí JSON Web Tokens (`jsonwebtoken`), hashování hesel (`bcryptjs`), řízení přístupu podle rolí (RBAC middleware), správa konfigurace přes `dotenv`
* **Hosting:** Vercel (serverless nasazení Express API i statických souborů)

---

## Struktura projektu

```text
studyflow-app/
├── database/                      # SQL skripty pro vytvoření tabulek (SF_*) a testovacích dat
├── docs/                          # Technická dokumentace a podklady k projektu
├── public/                        # Klientská část aplikace (frontend)
│   ├── css/                       # Styly (sdílený base.css + 1:1 styly pro jednotlivé stránky)
│   │   ├── auth.css
│   │   ├── base.css
│   │   ├── landing-page.css
│   │   ├── lecturer-course.css
│   │   ├── lecturer-dashboard.css
│   │   ├── student-course.css
│   │   ├── student-dashboard.css
│   │   └── student-pomodoro.css
│   ├── html/                      # Veřejné stránky
│   │   ├── auth.html              # Přihlášení a registrace
│   │   └── landing-page.html      # Úvodní stránka s přehledem dostupných kurzů
│   ├── js/                        # Klientská aplikační logika
│   │   ├── api.js                 # Sdílený HTTP klient, správa JWT relace a přesměrování rolí
│   │   ├── auth.js
│   │   ├── landing-page.js
│   │   ├── lecturer-course.js
│   │   ├── lecturer-dashboard.js
│   │   ├── student-course.js
│   │   ├── student-dashboard.js
│   │   └── student-pomodoro.js
│   ├── lecturer/                  # Rozhraní pro učitele
│   │   ├── lecturer-course.html
│   │   └── lecturer-dashboard.html
│   └── student/                   # Rozhraní pro studenta
│       ├── student-course.html
│       ├── student-dashboard.html
│       └── student-pomodoro.html
├── src/                           # Serverová část aplikace (backend)
│   ├── controllers/               # Aplikační logika, validace a SQL dotazy
│   │   ├── authController.js
│   │   ├── courseController.js
│   │   └── studyController.js
│   ├── db/                        # Správa připojení k MS SQL Serveru
│   │   └── db.js
│   ├── middleware/                # Ověřování tokenů a uživatelských oprávnění
│   │   └── authMiddleware.js
│   ├── routes/                    # Definice REST API tras
│   │   ├── auth.js
│   │   ├── courses.js
│   │   └── study.js
│   ├── utils/                     # Pomocné moduly (validátory, generátor kódů, JWT)
│   │   ├── codeGenerator.js
│   │   ├── token.js
│   │   └── validators.js
│   └── server.js                  # Vstupní bod Express serveru
├── .env.example                   # Šablona proměnných prostředí
├── .gitignore                     # Soubory vyloučené ze správy verzí
├── package.json                   # Závislosti a spouštěcí skripty
├── vercel.json                    # Konfigurace směrování pro Vercel
└── README.md                      # Úvodní dokumentace repozitáře

---

## Přehled REST API

| Metoda | Endpoint | Přístup | Popis |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/status` | Veřejný | Kontrola běhu serveru a spojení s databází |
| `POST` | `/api/auth/register` | Veřejný | Registrace nového uživatele (`student` nebo `teacher`) |
| `POST` | `/api/auth/login` | Veřejný | Přihlášení uživatele a vydání JWT tokenu |
| `GET` | `/api/auth/me` | Přihlášený | Vrátí profil aktuálně přihlášeného uživatele |
| `GET` | `/api/courses` | Veřejný | Seznam všech dostupných kurzů |
| `GET` | `/api/courses/my` | Přihlášený | Kurzy vytvořené učitelem nebo zapsané studentem |
| `GET` | `/api/courses/:id` | Veřejný | Detail kurzu včetně přehledu sad kartiček a kvízů |
| `POST` | `/api/courses` | Učitel | Vytvoření nového kurzu a vygenerování přístupového kódu |
| `POST` | `/api/courses/join` | Přihlášený | Zápis studenta do kurzu pomocí přístupového kódu |
| `GET` | `/api/flashcard-sets/:id` | Veřejný | Načtení sady kartiček včetně všech pojmů a definic |
| `POST` | `/api/courses/:courseId/flashcard-sets` | Učitel | Vytvoření nové sady kartiček (transakční zápis) |
| `GET` | `/api/quizzes/:id` | Veřejný | Načtení kvízu včetně všech otázek a možností |
| `POST` | `/api/courses/:courseId/quizzes` | Učitel | Vytvoření nového kvízu s otázkami (transakční zápis) |
| `POST` | `/api/quizzes/:id/results` | Přihlášený | Uložení výsledku vyplněného kvízu |
| `GET` | `/api/my-results` | Přihlášený | Historie výsledků kvízů přihlášeného uživatele |

---

## Lokální spuštění

Pro spuštění projektu na vlastním počítači je potřeba mít nainstalovaný **Node.js** (doporučená LTS verze 18+) a přístup k instanci **Microsoft SQL Serveru**.

1. **Naklonování repozitáře**
   ```bash
   git clone [https://github.com/kodaqow/studyflow-app.git](https://github.com/kodaqow/studyflow-app.git)
   cd studyflow-app
   ```

2. **Instalace závislostí**
   ```bash
   npm install
   ```

3. **Příprava databáze**
   V SQL klientovi (např. SSMS nebo Azure Data Studio) spusť skripty ze složky `database/`, které vytvoří tabulky s předponou `SF_` a volitelně vloží ukázková data.

4. **Nastavení proměnných prostředí**
   Zkopíruj šablonu `.env.example` do nového souboru `.env` a vyplň přihlašovací údaje k databázi a tajný klíč pro podepisování JWT tokenů:
   ```bash
   cp .env.example .env
   ```

   Příklad obsahu souboru `.env`:
   ```env
   DB_SERVER=adresa_tveho_sql_serveru
   DB_DATABASE=nazev_databaze
   DB_USER=uzivatelske_jmeno
   DB_PASSWORD=heslo_k_databazi
   JWT_SECRET=dlouhy_nahodny_tajny_retezec
   ```

   *(Tip: Bezpečný 128znakový klíč pro `JWT_SECRET` si můžeš vygenerovat přímo v terminálu příkazem `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`.)*

5. **Spuštění serveru**
   * **Vývojový režim** (automatický restart při úpravě souborů přes `nodemon`):
     ```bash
     npm run dev
     ```
   * **Produkční spuštění:**
     ```bash
     npm start
     ```

Po spuštění otevři v prohlížeči adresu **`http://localhost:3000`**.

---

## Stav vývoje

* [x] Návrh relační databáze v MS SQL Serveru (`SF_*` schéma)
* [x] Kompletní REST API včetně JWT autentizace, RBAC oprávnění a databázových transakcí
* [x] Sémantická HTML5 kostra a klientská logika pro role učitele i studenta
* [ ] Vizuální stylování aplikace (CSS3)
* [ ] Kompletní technická dokumentace projektu ve složce `docs/`