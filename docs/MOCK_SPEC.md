# MOCK TEST — full spec from user (saved so work can resume after context loss)
User writes Bengali; reply SHORT simple Bengali. Push every piece immediately. FREE solutions only. No API keys in chat.

## Order of work
1. Build **Mock Test 1 first, push to GitHub immediately**, then build the other 9 together (user will check #1).
2. 10 mock-test cards. Only ONE Listening test exists now (attached HTML `IELTS_Listening_Oct2026_Test1_Highlights_Persist.html`) -> goes into Mock 1. Mock 2–10 Listening = EMPTY placeholder (user supplies later; then fill in).
3. Listening audio: user cannot upload >30MB here -> create a folder in the repo (e.g. `www/audio/`) with README; user uploads files named `Test 1`, `Test 2` … (site auto-picks audio by test number). Remove the file-upload option from the listening HTML; audio plays from the folder automatically. Put audio in correctly, no mistakes.

## Module flow (one continuous exam, all results hidden until the very end)
Before start: ask **Name + Passport number** (any text accepted). Notice: "This mock can be taken only ONCE; cannot retake." Name/passport printed on certificate.
1. **Listening** 32 min timer, auto-submit at 0; manual Submit button; NO result shown; goes straight to Reading.
2. **Reading** 60 min (3 passages; auto timer starts immediately, user doesn't choose); source = Recent Exam Reading passages: 11 tests exist, skip test #1, use the other 10, shuffled (NOT serial: e.g. recent test 2 may be in mock 8); passages 1/2/3 keep their order. Auto-submit at 60:00, manual submit allowed; no result shown.
3. **Writing** 60 min total for Task 1 + Task 2, two tabs, easy switching; ONE submit button; no model answer; auto submit at 60:00. Task 1 from 10 uploaded zips (`IELTS_Writing_Task_1_Test_1..10 .zip`, diagrams/charts) shuffled across the mocks; Task 2 = pick 10 from the 100 Recent Exam Writing tasks. Feedback NOT shown until the end.
4. After Writing: **15-minute break** screen ("15 minutes break, then Speaking"), with Skip button -> Speaking starts immediately.
5. **Speaking** AI examiner: same as existing Speaking practice but mode fixed = Full test (no mode selection); Part 1 varied questions, Part 2 from the cue cards already uploaded, Part 3 follow-ups (10 cue cards chosen for the 10 mocks). Examiner speaks automatically through Part 1→2→3; user only answers. Only buttons: mic, "Listen again", "Answer finished". After all done auto-submit; save every examiner question + user answer for feedback.
6. After final submit: nice "Your result is being prepared" screen; AI feedback for Writing T1, T2 and Speaking generated; then result opens.

## Result
- Certificate-style card (user will send a certificate photo as the design reference; until then make IELTS-TRF-like design) with "MOCK TEST" label, name, passport, band per module (Listening, Reading, Writing, Speaking) + overall; auto-generated, no manual work.
- Shown in app, saved in history (History shows result card + "Report Details" only, NO retake), sent to user's email automatically with nice message + mock details (no manual sending by admin), and also saved to admin panel where admin can view the card + details.
- Under card: **Report Details** button -> Listening (each Q: correct/wrong, what user answered vs correct), Reading (same), Writing Task 1 (TA/CC/LR/GRA + overall), Task 2 (same + overall), Speaking (fluency, vocabulary, grammar, pronunciation + overall).
- AI feedback must not fail: wire ALL AI providers/fallbacks (if one fails the next is used).

## Access control
- Mock tests can be Premium or Free per mock from Admin panel.
- A user may take a purchased/allowed mock ONLY ONCE; after one use it locks automatically; admin can unlock again (per user, per mock) from admin panel.
- Start screen says "one attempt only".

## Notes
- Don't change existing site design. Listening HTML had highlight persistence feature (keep).

## Continue Mock Test (resume)
- Progress saved in LS `im_mock_run_<uid>` (every 3 s, on page hide, on `offline`, on close). Modules: Listening (answers + time + audio position), Reading (time; answers kept by engine), Writing (texts + time), Break (time), Speaking restarts.
- Leaving the site or losing internet stops the mock. The mock card then shows "▶ Continue Mock Test" and resumes where it stopped. Cleared when grading starts.
- Listening pages receive `mockrestore` message and post `mockprog` (source: `tools/mock_resume.js`, included by `tools/make_mock_listening.py`).
