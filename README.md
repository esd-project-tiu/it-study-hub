<div align="center">

<img src="img/banner.svg" alt="IT STUDY HUB" width="440">

**WATCH CODE RUN. THEN LEARN IT.**

Course notes, PDFs and skill quizzes for IT students.  
C · Java · Python · C++ · R · JavaScript

[![Live](https://img.shields.io/badge/LIVE-itstudyhub.dpdns.org-c8f135?style=for-the-badge&labelColor=05050a&logo=googlechrome&logoColor=c8f135)](https://www.itstudyhub.dpdns.org)

![Stack](https://img.shields.io/badge/STACK-HTML%20·%20CSS%20·%20JS-c8f135?style=flat-square&labelColor=05050a)
![Backend](https://img.shields.io/badge/BACKEND-1%20Cloudflare%20Worker-c8f135?style=flat-square&labelColor=05050a)
![Frameworks](https://img.shields.io/badge/FRAMEWORKS-0-c8f135?style=flat-square&labelColor=05050a)
![License](https://img.shields.io/badge/LICENSE-All%20Rights%20Reserved-c8f135?style=flat-square&labelColor=05050a)
![ESD](https://img.shields.io/badge/TIU-ESD%202026-c8f135?style=flat-square&labelColor=05050a)

</div>

<br>

```text
$ itstudyhub --boot

[ OK ]  domain            itstudyhub.dpdns.org
[ OK ]  tracks            6   (C · Java · Python · C++ · R · JavaScript)
[ OK ]  modules           72  (36 free · 36 premium)
[ OK ]  auth              passwordless  (Google · GitHub · email code)
[ OK ]  payments          Razorpay, verified server-side
[ OK ]  leaderboard       XP-based, live from Firestore
[ OK ]  access control    Worker + Firestore rules
[ -- ]  practice_panel    paused
```
---

## 01 // SYSTEM_OVERVIEW

IT Study Hub is a learning platform for IT students: structured course tracks, a quiz after every module, downloadable PDF notes, XP and a global leaderboard.

Modules 1–6 of every course are free. Modules 7–12 and the later PDF notes unlock with a plan. Techno India University students get 6 months of premium free with their university email.

There is no framework, no UI library and no build step. The site is 25 static pages in HTML, CSS and JavaScript. Everything that has to be trusted runs in one Cloudflare Worker.

| Metric | Value |
|---|---|
| Tracks | 6 |
| Modules | 72 (12 per track: 6 free, 6 premium) |
| Module quiz | 8 MCQs, 75% to pass, XP on completion |
| Know-your-level bank | 150 MCQs (25 per subject × 6) |
| Pages | 25 |
| Trusted backend | 1 Cloudflare Worker (`worker.js`) |
| Frameworks | 0 |

---

## 02 // COURSE_TRACKS

Every track has 12 modules, from the basics to more advanced topics.

| ID | Track | Coverage | Free | Premium |
|:-:|---|---|:-:|:-:|
| 01 | **C Programming** | Variables · loops · pointers · memory allocation · recursion · systems programming | 1–6 | 7–12 |
| 02 | **OOP with Java** | Abstraction · inheritance · polymorphism · scalability | 1–6 | 7–12 |
| 03 | **Python** | Automation scripts · Pythonic logic · advanced data structures | 1–6 | 7–12 |
| 04 | **Advanced C++** | STL · dynamic memory allocation · optimized algorithms | 1–6 | 7–12 |
| 05 | **R** | Statistical computing · data visualization · data analysis | 1–6 | 7–12 |
| 06 | **JavaScript** | DOM · async programming · ES6+ · interactive apps | 1–6 | 7–12 |

Each course page contains:

```text
module_notes      deep-theory notes, one page per module
module_quiz       8 MCQs · 75% pass unlocks the next module · XP reward
progress          per-track progress bar, mark done, prev / next
study_materials   PDF notes for the track
tabs              free modules open instantly · premium modules unlock with your plan
```

---

## 03 // QUIZ_ENGINE

Two quiz types. Both are vanilla JavaScript with no dependencies.

### 03.1 Know Your Level Before Learning

A short quiz per subject so you start the track at the right tier.

| Field | Value |
|---|---|
| Subjects | 6 |
| Questions | 25 MCQs per subject (150 total) |
| Time | about 10 minutes per subject |
| Tiers | Beginner · Intermediate · Advanced |
| Output | Result with a score breakdown per tier |
| Signed in | Score is saved, XP is earned, you appear on the leaderboard |

### 03.2 Module Quiz

Runs at the end of every module. Eight questions, 75% to pass. Passing unlocks the next module and awards XP.

---

## 04 // ACCESS_MATRIX

Payments are one-time, through Razorpay: UPI, cards, net banking and wallets. The account upgrades as soon as checkout completes.

| | FREE | STARTER | PRO | ELITE |
|---|:-:|:-:|:-:|:-:|
| **Price** | ₹0 | ₹199 | ₹499 | ₹999 |
| **Courses** | Modules 1–6 of all 6 | Any 2 of your choice | All 6 | All 6 |
| **Duration** | Unlimited | 6 months | 12 months | Lifetime |
| **Modules 7–12** | — | ✓ | ✓ | ✓ |
| **PDF notes** | Free PDFs | ✓ | ✓ | ✓ |
| **Early access to new courses** | — | — | — | ✓ |
| **Elite badge** | — | — | — | ✓ |

7-day refund window. See [refunds](https://www.itstudyhub.dpdns.org/refunds.html).

### TIU_STUDENT_GRANT

```text
condition   sign in with an email ending in @technoindiaeducation.com
grants      all 6 courses · modules 7–12 · premium PDF notes
duration    6 months, counted from account creation
cost        none, no code to enter
```

---

## 05 // AUTH_FLOW

No passwords. Three entry points resolve to the same account when the email matches.

```text
google          OAuth
github          OAuth
email code      6 digits · valid 10 min · 5 tries · single use
```

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant T as Turnstile
    participant W as Worker
    participant M as Mail relay
    participant F as Firebase Auth

    B->>T: human check
    T-->>B: challenge token
    B->>W: email + challenge token
    W->>T: verify token
    W->>M: send 6-digit code (stored hashed)
    M-->>B: code arrives by email
    B->>W: email + code
    W->>W: check hash, 10 min window, 5 tries, single use
    W->>F: mint custom token (same email = same account)
    F-->>B: signed in
```

Roles:

```text
free    public modules, quizzes, file hub, blog
paid    modules 7–12 and premium PDFs, for the length of the plan
admin   admin dashboard. Set out-of-band, never from the browser
```

---

## 06 // ARCHITECTURE

```mermaid
flowchart LR
    B["Browser<br/>25 static pages"] -->|"/api/*"| W["Cloudflare Worker<br/>worker.js"]
    B -->|"sign-in · reads"| F[("Firebase<br/>Auth · Firestore · Storage")]
    W --> F
    W --> KV[("Cloudflare KV<br/>premium lessons + PDFs")]
    W --> R["Razorpay<br/>payment verify"]
    W --> J["Judge0 CE<br/>code runner"]
    W --> M["Apps Script<br/>mail relay"]
    W --> T["Turnstile<br/>challenge verify"]
```

### Trust boundary

The page is not trusted. Every check that matters runs on the server or in the database rules.

| Concern | Enforced by |
|---|---|
| Premium lessons and PDFs | Worker + KV. Not present in the page source |
| Plan and role checks | Worker and `firestore.rules` |
| Payments | Razorpay verified in the Worker, including the webhook |
| XP and leaderboard writes | Worker |
| Email sign-in codes | Worker. Hashed with `OTP_SECRET`, behind Turnstile |
| Profile pictures | `storage.rules` |
| Headers and redirects | `_headers` · `_redirects` |
| Admin role | Set by hand (`scripts/grant-admin.mjs`), never from the browser |

---

## 07 // GLOBAL_COMMAND_CENTER

The signed-in dashboard. Same data, one screen.

| Panel | Shows |
|---|---|
| `Uplink // Student_ID` | Name, avatar, plan |
| `Rank / XP / Level` | Global rank, total XP, level |
| `Quiz_Uplinks // Performance` | Quizzes done, best score, per-quiz results |
| `Network_Rankings // Top_Students` | Leaderboard: rank, student, level, XP |
| `Skill_Matrix // Progress` | Progress across the six tracks |
| `Session_Log // Terminal` | Live event feed |
| Badges | Premium · Elite · Admin |

Admin only:

```text
manage     all users
edit       course content
view       platform analytics
award      badges and XP
```

---

## 08 // SERVICES

| Service | Description |
|---|---|
| **File Hub** | Free PDF notes and cheat sheets for all 6 subjects, filterable by subject |
| **Blog** | Tutorials, career advice and study tips: how programs run, data structures, algorithms, learning faster |
| **Profile** | Account, plan and picture |
| **Community** | The team and the project |
| **Support** | Support page, privacy policy, terms, refund policy, cookie settings |

---

## 09 // PRACTICE_PANEL

```text
status    PAUSED
reason    hosted code runner not funded yet
code      built and tested, switched off
```

| Component | Role |
|---|---|
| Monaco Editor | VS Code's editor engine in the browser |
| Judge0 CE | Code execution in 6 languages with stdin, called through the Worker |
| Problem set | 77 problems across Beginner · Intermediate · Advanced |
| Hints | On-demand hints that guide without giving the answer |

---

## 10 // STACK

| Layer | Technology |
|---|---|
| Structure | HTML5 |
| Styling | CSS3: Grid, Flexbox, animations, modular stylesheets |
| Logic | Vanilla JavaScript ES6+ |
| Server | One Cloudflare Worker (`worker.js`): payments, XP, premium content, code runner, email codes, leaderboard |
| Auth | Firebase Authentication: Google, GitHub, email codes (custom tokens) |
| Database | Cloud Firestore, protected by `firestore.rules` |
| File storage | Firebase Storage (profile pictures), protected by `storage.rules` |
| Premium content | Cloudflare KV |
| Payments | Razorpay, verified on the server |
| Code execution | Judge0 CE, called by the Worker (panel paused) |
| Editor | Monaco Editor (CDN) |
| Email | Google Apps Script relay (`scripts/mail-relay.gs`) |
| Bot protection | Cloudflare Turnstile, verified on the server |
| Hosting | Cloudflare Workers static assets + custom domain |
| Typography | Bebas Neue · DM Sans · JetBrains Mono |

---

## 11 // REPO_MAP

```text
it-study-hub/
│
├── *.html                  pages stay in the root so URLs never change
│     index · courses · c · c++ · java · python · r · javascript
│     practice-panel · quiz · blog · blog-post · fileshare · global · profile
│     premium · Login · admin · about · team · support · contactus
│     terms · privacypolicy · refunds · thank-you · 404
│
├── css/                    global · pages · index-page · course-page · quiz-page · blog · ish-glow · fonts
├── js/                     firebase.js (the one Firebase config) · auth.js · ish-config.js (App Check key)
│                           ish-safe · ish-sync · ish-a11y · ish-cursor-guard · ish-consent · home
│                           premium-content · premium-modal
├── img/                    team and profile images, icons
├── fonts/                  self-hosted fonts
├── data/                   free lesson content per course (c, cpp, java, python, r, javascript .json)
├── pdf/                    FREE PDFs only (modules 1–8, python.pdf)
├── premium-export/         PRIVATE, git-ignored: premium PDFs (modules 9–12) and KV upload files
│
├── worker.js               the Cloudflare Worker. All trusted logic
├── wrangler.toml           Worker config and variables
├── _headers · _redirects · .assetsignore
├── firestore.rules · storage.rules · firebase.json
├── scripts/                grant-admin.mjs · extract-premium.mjs · mail-relay.gs
├── tests/                  worker.test.mjs · shared.test.mjs · site.test.mjs
└── package.json · LICENSE · README.md
```

---

## 12 // RUN_LOCAL

The pages are plain files. Open `index.html` to look around. Sign-in, payments, XP, premium content and the code runner need the Worker.

```bash
git clone https://github.com/reboot-phoenix/it-study-hub.git
cd it-study-hub
npm test            # Worker, shared-module and site checks. No install, no network
npx wrangler dev    # run the Worker and the site locally
```

### Secrets

Set in the Cloudflare dashboard: Worker → Settings → Variables and Secrets. Never commit them.

| Name | Purpose |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | Service account JSON with *Cloud Datastore User* and *Firebase Authentication Admin* roles |
| `OTP_SECRET` | Keys the hashing of email codes and the setup check |
| `TURNSTILE_SECRET` | Verifies the Turnstile challenge on the server |
| `MAIL_RELAY_URL` · `MAIL_RELAY_SECRET` | The Apps Script that sends code emails |
| `RAZORPAY_KEY_SECRET` · `RAZORPAY_WEBHOOK_SECRET` | Payment verification |
| `JUDGE0_KEY` *(optional)* | RapidAPI key for a hosted Judge0 |

Plain variables (`RAZORPAY_KEY_ID`, `JUDGE0_URL`, `EMAIL_FROM`) live in `wrangler.toml`.

Health check:

```bash
curl -H "X-Setup-Key: <OTP_SECRET>" https://<your-domain>/api/setup-check
```

---

## 13 // STATUS

| State | Item |
|:-:|---|
| `DONE` | 6 tracks × 12 modules, 6 free and 6 premium each |
| `DONE` | 8-question module quiz, 75% pass, XP |
| `DONE` | Know-your-level quiz for all 6 subjects |
| `DONE` | Passwordless sign-in: Google, GitHub, email codes |
| `DONE` | Access control on the server and in Firestore rules |
| `DONE` | Razorpay payments: Starter · Pro · Elite |
| `DONE` | 6 months of free premium for TIU emails |
| `DONE` | XP leaderboard and personal dashboard |
| `DONE` | Scroll-driven homepage, language roadmap, founder section |
| `DONE` | File hub, blog, community, support and legal pages |
| `DONE` | Admin dashboard: users, content, analytics, badges, XP |
| `DONE` | Server-side XP, premium content and leaderboard |
| `DONE` | SEO and sharing tags, sitemap, keyboard access, cookie consent |
| `PAUSED` | Practice panel (Monaco + Judge0 CE + 77 problems) |
| `NEXT` | Practice panel back online |
| `NEXT` | Student discussion forum |

---

## 14 // TEAM

Four B.Sc IT students, Techno India University, Kolkata. ESD group project 2026.

| Role | Name | What they actually did |
|---|---|---|
| Founder & Developer | **Dithsa Dutta** | Built the entire platform: UI, front end, Firebase Auth and Firestore, quiz system, payments, deployment. Author of every commit in the repository. |
| Content Contributor & Blog Designer | **Mithila Rani Saha** | Supplied the 72 PDF study modules shared on the file share and designs the cover images for the blog posts. |
| Course Author & Blog Writer | **Snehanshu Sarkar** | Wrote the 72 course modules across the 6 subjects and the blog posts credited to him. |
| Group Member | **Argha Paul** | Member of the ESD project group |

---

## 15 // CONTACT

```text
general             contact@itstudyhub.dpdns.org
payments / admin    admin@itstudyhub.dpdns.org
```

---

## LICENSE

```text
Copyright (c) 2026 Dithsa Dutta. All rights reserved.

This software, including all source code, course content, quizzes,
designs, logos and other assets (the "Software"), is the exclusive
property of Dithsa Dutta.

No permission is granted to copy, clone, fork, modify, merge, publish,
distribute, sublicense, sell, host, or create derivative works of the
Software, in whole or in part, or to use it for any purpose, without
prior written permission from the copyright holder.

Access to the live website at itstudyhub.dpdns.org is granted to end
users for personal, non-commercial learning only, subject to the
site's Terms. Scraping, reverse engineering, and redistribution of
course content are prohibited.

Third-party components, including bundled fonts, remain under their
own respective licenses.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.

Contact: contact@itstudyhub.dpdns.org
```

<div align="center">

```text
EOF  //  IT STUDY HUB  //  TECHNO INDIA UNIVERSITY  //  2026
```

[![Open the site](https://img.shields.io/badge/OPEN-itstudyhub.dpdns.org-c8f135?style=for-the-badge&labelColor=05050a)](https://www.itstudyhub.dpdns.org)

</div>
