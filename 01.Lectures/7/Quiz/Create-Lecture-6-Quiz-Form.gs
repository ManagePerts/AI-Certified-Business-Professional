/**
 * Builds the "Lecture 6 Terms Quiz" as a graded Google Form (quiz mode).
 * How to use: paste into a new project at script.google.com, choose
 * createQuiz in the toolbar, click Run, and allow access when asked.
 * The form link and edit link appear in the Execution log.
 */
const QUESTIONS = [
 {
  "q": "What is Claude Code?",
  "o": [
   "A secret password for Claude",
   "An AI agent from Anthropic that works inside a folder: it reads, creates and edits files and runs commands, after asking your permission",
   "A website for learning programming languages",
   "A free plan of Claude for students",
   "I don't know"
  ],
  "a": 1,
  "why": "Claude Code works on files in a folder on your computer or in the cloud. It is not only for programmers: it can organise files, analyse spreadsheets and write reports. It needs a paid plan (Pro or higher)."
 },
 {
  "q": "What is the difference between a local session and a cloud session in Claude Code?",
  "o": [
   "There is no difference",
   "Local works on a folder on your own computer; cloud works on a copy of a GitHub repository on a computer Anthropic runs, and keeps going when your laptop is closed",
   "Local is free and cloud is only for companies",
   "Cloud means Claude works without the internet",
   "I don't know"
  ],
  "a": 1,
  "why": "Use local for private files on your laptop. Use cloud for work that lives on GitHub, like a website; it ends with a branch and a pull request."
 },
 {
  "q": "What does Plan mode do?",
  "o": [
   "Claude reads your files and proposes a plan, but changes nothing until you approve",
   "Claude deletes old files to make space",
   "Claude makes a calendar plan for your week",
   "Claude works faster without asking anything",
   "I don't know"
  ],
  "a": 0,
  "why": "Plan mode is the safest first step: Claude explains what it will do, you check the plan, then you let it act."
 },
 {
  "q": "What is a CLAUDE.md file?",
  "o": [
   "A virus",
   "Claude's password file",
   "A notes file in your folder that Claude reads at the start of every session, with rules and facts for that folder",
   "A file that makes Claude speak Arabic",
   "I don't know"
  ],
  "a": 2,
  "why": "CLAUDE.md holds standing rules for a folder, for example \"never change the original Excel file\". Type /init to create one."
 },
 {
  "q": "In a Claude Project, what is the difference between project instructions and project memory?",
  "o": [
   "They are the same thing",
   "Instructions are standing rules you write that every thread reads first; memory is notes Claude saves about decisions and preferences as you work",
   "Memory is the size of your hard disk",
   "Instructions are only for the free plan",
   "I don't know"
  ],
  "a": 1,
  "why": "You write instructions in Project settings > General. Claude adds to memory when you say \"Remember...\" or when it learns something; you can see it in Project settings > Memory."
 },
 {
  "q": "On GitHub, what is a pull request?",
  "o": [
   "A request to delete a repository",
   "A way to download GitHub to your phone",
   "A request to add the changes from a branch into main, showing exactly what changed so someone can review and merge them",
   "A message asking GitHub for more storage",
   "I don't know"
  ],
  "a": 2,
  "why": "A pull request shows the diff of a branch. When you click Merge, the changes join main; with GitHub Pages on, your site updates by itself."
 }
];

const CHECKIN = [
 {
  "q": "Is Claude Code working on your computer now (desktop Code tab or terminal)?",
  "o": [
   "Yes, it works",
   "I installed it but it does not work yet",
   "No, not installed / no paid plan"
  ]
 },
 {
  "q": "Can you still sign in to your n8n account from Lecture 4?",
  "o": [
   "Yes",
   "I am not sure / my trial may have ended",
   "No, I never made one"
  ]
 }
];

function createQuiz() {
  const form = FormApp.create('Lecture 6 Terms Quiz');
  form.setTitle('Lecture 6 Recap Quiz: Claude Code, local vs cloud, plan mode, CLAUDE.md, project instructions and memory, pull requests')
      .setDescription('Practical AI for Everyone. Quick warm-up for Lecture 7. ' +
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
