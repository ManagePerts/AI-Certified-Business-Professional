/**
 * Builds the "Lecture 3 Terms Quiz" as a graded Google Form (quiz mode).
 * How to use: paste into a new project at script.google.com, choose
 * createQuiz in the toolbar, click Run, and allow access when asked.
 * The form link and edit link appear in the Execution log.
 */
const QUESTIONS = [
 {
  "q": "What is the difference between a CLI and a GUI?",
  "o": [
   "They are the same thing with different names",
   "A CLI is only for phones and a GUI is only for computers",
   "In a CLI you type text commands in a terminal; in a GUI you click windows, icons and buttons",
   "A GUI is an AI model and a CLI is a website",
   "I don't know"
  ],
  "a": 2,
  "why": "CLI = Command Line Interface (you type commands). GUI = Graphical User Interface (you click). AI agents like the CLI because commands are just text."
 },
 {
  "q": "What is OpenCode?",
  "o": [
   "A paid website where you chat with only one AI model",
   "An open source AI agent that runs in the terminal and can read and create files in your folder, asking you before it uses tools",
   "A programming language like JavaScript",
   "A free Wi-Fi network for coders",
   "I don't know"
  ],
  "a": 1,
  "why": "OpenCode is an open source AI agent that works in the terminal. You connect a model (for example through OpenRouter) and it works on the files in your folder."
 },
 {
  "q": "In simple words, what are Node.js and npm?",
  "o": [
   "Two AI models made by Google",
   "Node.js is a web browser and npm is a search engine",
   "npm is a password manager and Node.js stores your passwords",
   "Node.js lets your computer run JavaScript programs; npm is the installer that comes with it and downloads tools like OpenCode",
   "I don't know"
  ],
  "a": 3,
  "why": "Node.js runs JavaScript programs on your computer (like server.mjs). npm comes with Node.js and installs tools, for example: npm install -g <tool>."
 },
 {
  "q": "When you connect an app (like Gmail) using OAuth, what happens?",
  "o": [
   "You sign in with your own account and approve limited access, so the app can help without ever seeing your password",
   "You email your password to the app's company",
   "The app gets full control of your account forever and it cannot be removed",
   "You must create a new email address for the app",
   "I don't know"
  ],
  "a": 0,
  "why": "OAuth is the \"Sign in with Google\" style approval. You give an app limited access without sharing your password, and you can remove that access any time in your account settings."
 }
];

// Check-in questions: not scored, they show the trainer who needs setup help.
const CHECKIN = [
 { "q": "Did you install OpenCode on your computer?",
   "o": ["Yes, it is installed and it opens in my terminal", "I tried, but I got stuck", "Not yet"] },
 { "q": "Did you create your OpenRouter account?",
   "o": ["Yes, I have an account and an API key", "I created the account, but I do not have an API key yet", "I tried, but I got stuck", "Not yet"] }
];

function createQuiz() {
  const form = FormApp.create('Lecture 3 Terms Quiz');
  form.setTitle('Lecture 3 Recap Quiz: CLI vs GUI, OpenCode, Node.js and npm, OAuth')
      .setDescription('Practical AI for Everyone. Quick warm-up for Lecture 4. ' +
        '4 scored questions (1 point each) plus 2 quick check-in questions, about 3 minutes. Pick one answer per question. If you are not sure, pick “I don’t know” instead of guessing. ' +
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
