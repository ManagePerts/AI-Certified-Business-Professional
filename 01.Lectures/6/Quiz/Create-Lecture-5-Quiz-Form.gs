/**
 * Builds the "Lecture 5 Terms Quiz" as a graded Google Form (quiz mode).
 * How to use: paste into a new project at script.google.com, choose
 * createQuiz in the toolbar, click Run, and allow access when asked.
 * The form link and edit link appear in the Execution log.
 */
const QUESTIONS = [
 {
  "q": "What is Claude in Chrome?",
  "o": [
   "A new web browser made by Anthropic that replaces Chrome",
   "A browser extension that lets Claude read web pages, click and type for you in Chrome, after you allow it",
   "A Chrome theme with Claude colours",
   "A free antivirus for Chrome",
   "I don't know"
  ],
  "a": 1,
  "why": "Claude in Chrome is an extension (add-on) for Google Chrome on paid plans. Claude can read the page, click, scroll and fill forms in your browser, and asks permission for sensitive steps."
 },
 {
  "q": "What do the usage limits of a Claude plan mean?",
  "o": [
   "You can only send 10 messages per month",
   "Claude stops working after one year",
   "Your plan includes a certain amount of use in a time window (a few hours and a week); when you reach it, you wait for the reset or upgrade",
   "Only one person in your country can use Claude at the same time",
   "I don't know"
  ],
  "a": 2,
  "why": "Plans have usage limits that reset after a session window and weekly. Long chats, big files, stronger models and agents (like Cowork and Claude Code) use the limit faster."
 },
 {
  "q": "In Claude's settings, what is the difference between your instructions and memory?",
  "o": [
   "They are the same thing",
   "Instructions are rules you write for how Claude should answer you; memory is what Claude remembers about you and your work from past chats",
   "Memory is your password and instructions are your email",
   "Instructions are only for programmers",
   "I don't know"
  ],
  "a": 1,
  "why": "Instructions (preferences) are written by you: tone, language, format. Memory is built by Claude from your conversations; you can view, edit or turn it off in Settings."
 },
 {
  "q": "What is Claude Cowork?",
  "o": [
   "A mode in the Claude desktop app where Claude does multi-step work for you on your files, apps and the web",
   "A social network for people who use Claude",
   "A shared office you can rent from Anthropic",
   "A phone app for video calls",
   "I don't know"
  ],
  "a": 0,
  "why": "Cowork runs in the Claude desktop app (paid plans). You give it a task and it plans and works through several steps with your files, apps and browser."
 },
 {
  "q": "With computer use turned on, what can Claude do?",
  "o": [
   "Read your thoughts",
   "Repair your laptop hardware",
   "Only answer questions about computers",
   "Take screenshots of your screen and use the mouse and keyboard in apps you approve",
   "I don't know"
  ],
  "a": 3,
  "why": "Computer use lets Claude see the screen and control mouse and keyboard. You approve each app, and you can stop it any time. Turn it on in Settings > Capabilities."
 },
 {
  "q": "Which sentence about Claude models is correct?",
  "o": [
   "All models are exactly the same",
   "Haiku is the biggest and slowest model",
   "Opus is the most capable and uses more of your limit; Haiku is the fastest and lightest; Sonnet is the balance between them",
   "You can only use one model for your whole life",
   "I don't know"
  ],
  "a": 2,
  "why": "Pick the model for the job: Opus for hard work, Sonnet for everyday tasks, Haiku for quick simple tasks. Higher effort and stronger models use more of your limit."
 }
];

// Check-in questions: not scored, they show the trainer who needs setup help.
const CHECKIN = [
 {
  "q": "Do you have a paid Claude plan (Pro or higher) now?",
  "o": [
   "Yes, Pro or higher",
   "Not yet, but I will subscribe",
   "No, I use the free plan"
  ]
 },
 {
  "q": "Do you have a GitHub account?",
  "o": [
   "Yes, and I remember my username and password",
   "Yes, but I forgot how to sign in",
   "No, not yet"
  ]
 }
];

function createQuiz() {
  const form = FormApp.create('Lecture 5 Terms Quiz');
  form.setTitle('Lecture 5 Recap Quiz: Claude in Chrome, usage limits, instructions and memory, Cowork, computer use, models')
      .setDescription('Practical AI for Everyone. Quick warm-up for Lecture 6. ' +
        '6 scored questions (1 point each) plus 2 quick check-in questions, about 4 minutes. Pick one answer per question. If you are not sure, pick “I don’t know” instead of guessing. ' +
        'You will see your score and the correct answers when you submit.')
      .setIsQuiz(true)
      .setCollectEmail(false)
      .setShuffleQuestions(false)
      .setProgressBar(true)
      .setPublishingSummary(false)
      .setConfirmationMessage('Thanks! Check your score and review any question you missed.');

  form.addTextItem().setTitle('Your name').setRequired(true);

  QUESTIONS.forEach(function (x, i) {
    const item = form.addMultipleChoiceItem();
    item.setTitle((i + 1) + '. ' + x.q)
        .setChoices(x.o.map(function (opt, j) { return item.createChoice(opt, j === x.a); }))
        .setPoints(1)
        .setRequired(true);
    item.setFeedbackForCorrect(FormApp.createFeedback().setText('Correct! ' + x.why).build());
    item.setFeedbackForIncorrect(FormApp.createFeedback().setText(x.why).build());
  });

  form.addSectionHeaderItem().setTitle('Quick check-in (not scored)')
      .setHelpText('Answer honestly so the trainer knows who needs help before the hands-on work.');
  CHECKIN.forEach(function (x, i) {
    const item = form.addMultipleChoiceItem();
    item.setTitle((QUESTIONS.length + i + 1) + '. ' + x.q)
        .setChoices(x.o.map(function (opt) { return item.createChoice(opt); }))
        .setPoints(0)
        .setRequired(true);
  });

  Logger.log('Learner link: ' + form.getPublishedUrl());
  Logger.log('Edit link:    ' + form.getEditUrl());
}
