# কাজ কতদূর (লিমিট শেষ হলে এখান থেকেই শুরু)

> নিয়ম: প্রতিটা কাজ শেষ হলে সাথে সাথে এই ফাইল আপডেট করে commit + push করা হয়।

## ✅ শেষ
- [x] নতুন repo `IELTS-MESTRR-` যুক্ত ও clone (২০২৬-১২-০৬)
- [x] IELTS-Master-30day ও ielts-rep-এর সব ফিচার তালিকা করা → `docs/PLAN.md`
- [x] প্ল্যান লেখা ও সেভ করা
- [x] মালিকের দেওয়া প্ল্যান ফাইল repo-তে সেভ (`docs/REFERENCE_PLAN_from_owner.txt`) ও প্ল্যানে মেলানো (২০২৬-১২-০৭)
- [x] ৪টা ডিজাইন ডেমো সম্পূর্ণ (১২টা স্ক্রিন), সোর্স `designs/demo-v1/`

## 🔄 এখন চলছে
- [ ] **ডিজাইন v2 (ChatGPT প্ল্যান অনুযায়ী):** ৬ ট্যাব (Home, Learn, Practice, Progress, History, Settings), Light+Dark, ৩০ দিনের রুটিন ও অ্যালার্ম ছাড়া। ক্যানভাস: "IELTS Master – প্ল্যান অনুযায়ী ডিজাইন"। ইউজার বলেছেন প্ল্যানে একটা জিনিস ভুল আছে (সম্ভবত Learn-এর "Introduction & Conclusions"), সেটা বাদ রাখা হয়েছে, নিশ্চিত হওয়া বাকি।
- [ ] (কিছু নেই, ইউজারের ডিজাইন পছন্দের অপেক্ষা)

## ⏭️ এরপর
- ডিজাইন পছন্দ করার জন্য অপেক্ষা (ইউজার বেছে নেবেন) + `docs/PLAN.md` §৮-এর ২টা সিদ্ধান্ত (নতুন অ্যাপ ID নাকি পুরোনোর আপডেট)
- ধাপ ১: ডিজাইন সিস্টেম + অ্যাপের কাঠামো

## 📎 দরকারি তথ্য
- পুরোনো অ্যাপ repo: `ielts1/IELTS-Master-30day` (APK বিল্ড workflow এখানে)
- পুরোনো ওয়েবসাইট repo: `ielts1/ielts-rep` (৯১ Single + ১১ Full Test)
- AI ফিডব্যাক: Gemini API Key (Settings-এ বসাতে হয়)

- Design v2 (plan-based, 6 tabs, light+dark, no 30-day/alarm) finished: designs/plan-v1/. Artifact: https://claude.ai/artifact/34BWzWzZ88eq26ycB9Lbjw. Waiting on user: which plan item was wrong, app ID, Prime section, listening audio.

## 2026-12-07 — App v0.1 built
- www/ = app (built from designs/plan-v1 by tools/build_www.py; app logic www/app.js).
- Working: 6 tabs, light/dark/auto, Reading (51? list from data: Single 91 + Full 11 from ielts-rep, pages in www/reading/), Writing + Speaking AI feedback (Gemini key in Settings), History/Progress/Home from local records, backup/restore.
- Listening: system ready (www/listening/tests.js, empty). NO audio/tests yet; Cambridge material is copyrighted, cannot be sourced by Claude. Owner to supply files.
- Learn: tiles show "coming soon" until owner supplies content (vocabulary etc.). Learn Speaking: port from old app HUB later.
- .github/workflows/build-apk.yml adapted (appId com.ielts.master.app, triggers on www/**, new icon). Pages deploy workflow NOT yet added.
- TODO: Pages workflow, Learn content, Full Mock Test, Capacitor back button, listening pack, per-test result capture.

## 2026-12-07 — App v0.2 (owner feedback round)
Done: Settings (name, target, Exam Date + plan, daily goal hours+minutes, Exam Type removed); Writing Task 1 (48, with charts) / Task 2 (48) lists → editor + AI feedback (images sent to Gemini); Speaking = old "Speaking Live" examiner (Part 1/2/3/Full/Teacher, reads questions aloud, feedback) embedded (www/data/speaking.html) and its feedback is saved to History; Learn Speaking hub (www/data/hub.html); Spelling Master (new design, first 4 entries removed, 1061 words, cards+quiz); Paraphrasing (62), Sentence Structures (100 + 48 + 18) with learn+practice(AI); History saves Reading results (band, correct/wrong) + detail pages; Progress charts; Reading test pages post results/home to app (Home button works); key shared as localStorage `ielts_gkey`; Capacitor back button added to bridge.
Pending: Vocabulary Builder, Grammar Academy, Reading Skills, Listening Skills, Idea Generation (owner will supply); Listening tests (owner has none); Full Mock Test; verify APK build in Actions.

- 2026-12-07: Speaking Teacher mode now shows in-place corrected answer (red) ; Key button removed from Speaking. Vocabulary Builder design (list/flashcard/quiz) added to canvas, files in designs/plan-v1/vocab-*.dc.html. Waiting: owner approval + PDF (word, Bangla pronunciation, Bangla meaning, English example) to import.
- 2026-12-07: Vocabulary Builder built in app (design 1 card list + flashcard + quiz + TTS), data in www/data/vocab.js (6 SAMPLE words, set window.D_vocab_sample=false when real PDF data is imported; format {w,p,m,e}). Also fixed back-stack bug in lesson prev/next.
- 2026-12-07: Vocabulary imported from owner list (docs/vocab-source/original-2500.txt: 2500 entries, 1638 unique after removing duplicates) into www/data/vocab.js. Grok had added 98 words earlier; all 98 verified identical to source. Parser kept in tools? (see tmp parse logic: formats A/B/C).
- 2026-12-07: Added list 2501-3000 (500 entries: 413 duplicates skipped, 87 new). vocab.js now 1725 unique words.
- 2026-12-08: Writing feedback now uses old-app Gemini engine (model list + failover); profile picture upload; tap-highlight removed; back button works in web (popstate) + app (Capacitor backButton); history detail shows per-question right/wrong for Reading and Vocabulary quiz. TODO: verify APK build; Speaking iframe uses own api (same gem-3.8 model) maybe add failover.

## 2026-12-08 — Login system (Firebase Auth)
- `www/auth.js`: login gate (email+password, username on signup, Google popup on web, password reset). Firebase project `ielts-master-858b2`, compat SDK 10.12.2 from gstatic.
- Settings has an "অ্যাকাউন্ট" row (shows email, log out). Different user on same device => local `im_` data cleared.
- Google button hidden inside APK (WebView popup unsupported; needs native plugin + SHA-1 later). Email login works in APK.
- Not yet: cloud sync of History/Progress (Firestore) — separate step.
- Tested with stubbed Firebase (sandbox cannot reach gstatic); real login must be tried on the live site.

## 2026-12-08 — Cloud save + admin panel (Firestore)
- `www/sync.js`: on login pulls `users/{uid}` (prefs, stats) + `users/{uid}/hist/{id}` and merges with local; pushes changes (LS.set hook -> IMSync.dirty). Admin = ieltsmasterhelprep@gmail.com.
- Admin panel in Settings ("অ্যাডমিন প্যানেল") lists users, stats and each user's history.
- `firestore.rules`: owner read/write, admin read. MUST be pasted in Firebase Console > Firestore > Rules, and Firestore database must be created.
- Tested with stubbed Firebase only.

## 2026-12-08 — Shared AI (Gemini proxy)
- `worker/gemini-proxy.js` (Cloudflare Worker) holds GEMINI_API_KEY, verifies Firebase ID token, forwards only models list + generateContent. Deploy steps: `worker/README-bn.md`.
- Client: `IMAI.fetch()` in auth.js (uses `window.IM_AI_PROXY` if set, else user's own key). app.js gem() + speaking.html use it. When proxy is set the Settings "Gemini API Key" row is hidden.
- DONE: IM_AI_PROXY set to https://ielts-ai.sagarpaulsagar07.workers.dev (worker verified returns unauthorized without login). TODO: per-user daily limit + backup AI (Groq), rotate Gemini key (it was shown in a screenshot).

## 2026-12-08 — In-app AI setup wizard
- Home card "ফিডব্যাকের জন্য AI সেটআপ করুন" (shown when no key and no proxy). Wizard: opens aistudio.google.com/apikey, user pastes key + names the AI, key is validated against Google, stored in localStorage (ielts_gkey, NOT synced to cloud so admin can't see it). Card disappears; Settings row "AI সেটআপ" shows "✓ চালু · name".
- Fully automatic key creation inside the app is NOT possible without Google OAuth cloud-platform scope (needs Google verification, Google account only). Guided wizard chosen instead.

## Session update (Dec 2026)
- History tab → "My Results" (LearningHub style: stats, filter pills, search, Report/Retake).
- Reading: new full-screen start screen (candidate name, Exam 20/60 min vs Practice count-up, question types read from the test data); old time modal/part-nav/bottom submit removed; Clear button in top bar; question number boxes black/white; Detailed Report kept.
- New logo (icons/*, APK icon from icons/icon-1024.png), new login page design, "লোড হচ্ছে" replaced (no wait screen; skeleton cards in sub pages).
- APK Google login: Capacitor Browser opens www/google-bridge.html (GitHub Pages) → returns idToken via ielts-master://auth deep link → signInWithCredential. Needs new APK build; repo renamed to IELTS-MASTER (Pages URL /IELTS-MASTER/).
- TODO/optional: Firestore rules publish, rotate Gemini key, per-user AI limit, Listening/other content.

## Admin panel v2 (Dec 2026)
- www/admin.js: tabs Dashboard / Users / Content / Inbox / AI / Prime / More. Users: search/sort/filter, profile with progress chart, attempts open the same detailed report, ban, Prime, message, password reset, delete data, teacher comment on Writing. Content: hide/Prime-lock Reading tests, add/hide Writing 1, Writing 2, Vocabulary. Inbox: announcement + user tickets. AI: on/off + daily limit + usage. Prime: payment info + approve/reject requests. More: helper admins (view only), backup JSON, admin log.
- www/extras.js: user side (ban screen, announcement banner, admin messages, help box, Prime page + payment request).
- firestore.rules rewritten (config, content, tickets, payments, inbox, adminlog, helper admins, collectionGroup hist). MUST be re-published in Firebase Console.
- Not done: Speaking question editing, upload new Reading/Listening tests from panel, Groq backup AI in Worker, server-side AI limit.

## UI English + settings redesign + bell (Dec 2026)
- All user-facing UI text is English (tools/tr_ui.py translates static index; app.js strings translated). Vocabulary pronunciation/meaning and paraphrase/structure/formula content stay Bengali. Admin panel stays Bengali.
- Settings redesigned (profile card, Admin Panel card, Prime card, grouped rows, Log out). Home has a notification bell (admin messages + replies to help questions) with a Help button; "send message" row removed from Settings.
- Admin: email composer (Gmail / mail app with BCC, copy addresses, optional in-app notification) in Inbox tab and on each user profile. Real server-side email sending is not set up (needs an email service key).

- Home redesign: time-based greeting, gradient Band card, Quick Practice (Vocabulary/Spelling/Paraphrasing/Speaking), stats row, 7-day chart, Word of the Day, Tip of the day. Learn Speaking hub now opens straight to the 4 cards.

- Edit Profile page (first/last name, phone, DOB, gender, country, city, institute, purpose, test type, bio); photo + profile now saved to Firestore (photo/photoTs/profile) and restored on login; admin users list/profile show photo + details.
- Home: removed Word/Tip. Admin Content: Prime/Hide toggles now optimistic + debounced (no flip-flop), bulk buttons (all Prime/Free/Hide/Show, Full/Single). Reading cards: FREE / 🔒 PRIME / ⭐ PRIME · Unlocked consistent; re-render when config arrives.

- Home: 4 module cards, Recommended = Learn Speaking + Vocabulary, extra sections (What you get, IELTS at a glance, Help, About). Learn Speaking opens inside app shell (nav visible, full width desktop, skeleton while loading, prefetch). Learn page: image-style gradient cards. Speaking practice: chat text box hidden, auto-submit after ~5.5-6.5s silence (was 1.5-2.8s).

- Desktop layout: >=900px content zoomed (1.2/1.4/1.6 by width), max-width 1500, Home/Progress/Practice use 2-column flow without gaps, Settings groups in 2-col grid; fixed JS re-render crash on Learn/Home second visit.

- Speaking examiner voice: tries Gemini TTS (gemini-2.5-flash-preview-tts, voice Kore, via existing proxy) with cache; falls back to phone/browser voice after 2 failures. UNTESTED against real API.

- Fix: Gemini TTS no longer counts toward AI daily limit; admins exempt from client limit; Speaking shows real limit/quota message; Speaking page full-width + larger on desktop.

- Gemini TTS is OFF by default (free tier: 10 requests/day, 3/min). Enable only on paid billing by setting config/app.ttsGemini=true. Main text model free quota seen: Gemini 3.5 Flash Lite 500 req/day, 15 RPM, 250K TPM.

## TODO list (user request 2026-12-09 evening) - update as done
A. Speaking screen: bottom nav visible everywhere + big/full on desktop  [x done]
B. Writing home: merged Cambridge test cards (Task1+Task2), small cards, one image, modes (both/T1/T2), category filter  [x done]
C. Writing page: timer on top + auto-submit, less gap prompt/textarea, visible text selection  [x done]
D. Speaking: Part1 random topic each time; Part2/3 ONLY from provided cue cards (data/cue.js), random, no repeat  [x done]
E. Check Cloudflare Worker backup AI deployed (user did)  [ ]
- Speaking D done: Part 1 now uses only 2 random assigned topics (no default home/studies/hobbies); Part 2 random card from the 186 embedded cards (no repeat until all used); Part 3/Full use ONLY the official Part 3 questions found in cue.js for 67 cards (315 questions), random order, no repeat. Cards without Part 3 questions in the source are never used for Part 3.

## New request (2026-12-10 03:14)
F. Writing page: chart name removed, word count under textbox, thin line between chart and box [x done]
G. "Recent Exam Writing" (~100 questions from user's Google Drive PDF "Writing PDF" folder; each: question, paragraphs, vocabulary): new option inside Writing + Home card "Recent Exam Writing" linking to list; each opens like Cambridge writing (question on top, textbox, submit AI feedback) + "Show Model Answer" button showing all model paragraphs first then all vocabulary. BLOCKED: Drive not reachable from this session; need the PDF attached in chat.  [ ]
- G in progress: PDF converted (tools/bijoy.py SutonnyMJ->Unicode, tools/build_wr.py) -> www/data/wr.js (100 essays: n,t,q,p[],k[[en,bn,def?]]). DONE: Recent Exam Writing (list, editor, model answer+vocab, Home card, history reopen).

## H. Guest mode + Prime/Hide for everything (done 2026-12-10)
- auth.js: no login wall on first open. `window.IMGuest`, top-right "Sign in" pill (#gsi), `IMAuth.login()` opens the same login page with a ✕ close button.
- app.js: `need()/feat()/gl()/gf()` guards. Guests can browse lists but tests, writing editors, lessons, speaking, vocab, spelling, learn-speaking ask to sign in (show() auto-goes back when a leaf is blocked).
- Gate keys in config hidden/primeOnly: `f:recent f:para f:speaking f:learnspeaking f:struct f:spelling`, `para:<idx>`, `rw:<n>`, `wt:<name>` (+ existing reading file names). Vocabulary is never gated. "Idea Generate" does not exist in the app.
- admin.js: Content tabs ⚙️ Features / Paraphrasing / Recent Writing / Writing টেস্ট with per-item লুকান + Prime, bulk buttons and "first N free, rest Prime".

## I. Writing Idea Generation (done)
- Source: IDEA_GENERATION_2.pdf → `tools/ig_extract.py` (pdfplumber, Bijoy→Unicode) → `tools/build_ig.py` → `www/data/ig.js` (`D_ig.stages[].p[].b` blocks `[kind,lvl,text]`).
- 39 stages (Art of IG, 8 Lenses, Question Analysis, Cambridge Idea Bank 1–4, Body Paragraphs, Mistakes, Workshop, Day 1–29 topics), 194 parts.
- App: Learn → "Writing Idea Generation" card → `rIG/rIGStage/rIGPart`. Keys: `f:idea`, `ig:<stage>`, `ig:<stage>:<part>`. Admin → Content → "Idea Generation" tab (per stage/part Prime/Hide, "first N stages free").

## J. Full Mock Tests (Mock 1 built; 2–10 waiting for Listening)
- Spec: `docs/MOCK_SPEC.md`. Engine: `www/mock.js` (overlay `#mkx`), config `www/mock/mocks.js` (`window.MOCKS`, `MOCK_W1`), Task 1 images `www/mock/w1/`.
- Mock 1 Listening = `www/mock/listening/test-01.html` (32 min, audio from `www/audio/Test 1.mp3`, no upload button). For other mocks: copy that file to `test-NN.html`, change ANSWERS/questions, set `lis` in mocks.js (`audio:'Test N'`).
- Reading = existing `reading/full-test-NN.html` driven by parent (`startTest(id,60)`), result via postMessage `result`; shuffled mapping in mocks.js.
- Speaking = `data/speaking.html?mock=<cue card idx>` (full mode, auto-start, finishes → postMessage `mockmod`).
- Result: AI marks W1/W2/Speaking (retry, saved in LS `im_mock_pend_<uid>` so "Get my result" can resume), certificate card, hist entry mod 'Mock' (synced → admin sees), email via EmailJS (config `IMCfg.emailjs`).
- One attempt: Firestore `users/{uid}/mocklock/{n}` (rules added; MUST re-publish firestore.rules). Admin → Content → Mock Tests: Prime/Hide per mock, unlock by user email, EmailJS keys.
- TODO: certificate photo design from owner; Listening 2–10; audio upload by owner to www/audio.
- Mock listening template rule: audio controls hidden, autoplay, pause blocked (applies to all test-NN.html).
- Mock purchase: per-mock paid/free + price (config mockPaid, mockPrice), purchase via payments{kind:'mock',mockN}, admin approve writes users/{uid}/mockbuy/{n} (rules added: republish firestore.rules). Prime does NOT unlock mocks. Default: mock 1 free, 2-10 paid ৳200.

## Dec 12 2026 — notices, referral, notifications
- Popup notices (`CFG.notices`, extras.js `IMNotice`, admin Inbox tab). Referral: `referrals/{newUid}`, coins = 10/referral, 100 coins = 1 mock (`users/{uid}/mockbuy` via:'coins'); admin tab 🎁. Republish `firestore.rules`.
- Live messages: Firestore onSnapshot on inbox/tickets → in-app card + local/system notification (Capacitor LocalNotifications, bridged in build-apk.yml). Works while the app is open/recent; true background push needs FCM (+ google-services.json + sender) – not set up.
