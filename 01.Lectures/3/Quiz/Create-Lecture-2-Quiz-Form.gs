/**
 * Builds the "Lecture 2 Terms Quiz" as a graded Google Form (quiz mode).
 * How to use: paste into a new project at script.google.com, choose
 * createQuiz in the toolbar, click Run, and allow access when asked.
 * The form link and edit link appear in the Execution log.
 */
const QUESTIONS = [
 {
  "q": "What is a token?",
  "o": [
   "A password you use to log in to an AI tool",
   "A small piece of text (a word or part of a word) that the AI reads and counts",
   "A coin you buy to pay for AI",
   "A full page of text",
   "I don't know"
  ],
  "a": 1,
  "why": "AI reads and writes text in small pieces called tokens. Tools count, limit and charge by tokens."
 },
 {
  "q": "Roughly, 100 tokens is about how many English words?",
  "o": [
   "10 words",
   "30 words",
   "75 words",
   "500 words",
   "I don't know"
  ],
  "a": 2,
  "why": "A token is about three quarters of a word, so 100 tokens ≈ 75 English words."
 },
 {
  "q": "What is the \"context window\"?",
  "o": [
   "How much text the AI can see and remember at one time (instructions, chat so far and its answer)",
   "The window on your screen where the chat app opens",
   "The list of websites the AI was trained on",
   "The time limit for using the AI each day",
   "I don't know"
  ],
  "a": 0,
  "why": "The context window is the AI's working memory, measured in tokens. Think of it as the AI's desk."
 },
 {
  "q": "In a very long chat, the AI starts to forget what you said at the beginning. What is the most likely reason?",
  "o": [
   "The AI is tired",
   "Your internet is slow",
   "The AI is ignoring you on purpose",
   "The chat became bigger than the context window, so the oldest parts no longer fit",
   "I don't know"
  ],
  "a": 3,
  "why": "When the conversation is larger than the context window, older parts drop out. Repeat key details or start a new chat."
 },
 {
  "q": "Which sentence describes input and output correctly?",
  "o": [
   "Input is the AI's answer; output is your prompt",
   "Input and output mean the same thing",
   "Input is what you send to the AI; output is what the AI sends back",
   "Input is only the keyboard; output is only the screen",
   "I don't know"
  ],
  "a": 2,
  "why": "Input = your prompt and files. Output = the AI's answer. Both are counted in tokens."
 },
 {
  "q": "What is an API?",
  "o": [
   "A type of AI model",
   "A way for one program to talk to another and ask for a service, like a waiter taking your order to the kitchen",
   "A website for chatting with friends",
   "A computer virus",
   "I don't know"
  ],
  "a": 1,
  "why": "The API is the waiter: your app gives the order, the API takes it to the kitchen (the AI model) and brings the answer back."
 },
 {
  "q": "What is the right way to handle an API key?",
  "o": [
   "Post it online so others can help you",
   "Share it with the whole class",
   "Put it in your email signature",
   "Keep it secret like a password; if it leaks, delete it and create a new one",
   "I don't know"
  ],
  "a": 3,
  "why": "An API key proves who you are and charges your account. Anyone who has it can use it, so keep it private."
 },
 {
  "q": "What is OpenRouter?",
  "o": [
   "One place, with one API key, to use many AI models from different companies",
   "A Wi-Fi router made for AI",
   "A company that builds only one AI model",
   "A free app that works only with ChatGPT",
   "I don't know"
  ],
  "a": 0,
  "why": "OpenRouter (openrouter.ai) gives one account and one key for many models, so you can switch and compare easily."
 }
];

function createQuiz() {
  const form = FormApp.create('Lecture 2 Terms Quiz');
  form.setTitle('Lecture 2 Recap Quiz: Tokens, Context, APIs and OpenRouter')
      .setDescription('Practical AI for Everyone. Quick warm-up for Lecture 3. ' +
        '8 questions, 1 point each, about 4 minutes. Pick one answer per question. If you are not sure, pick “I don’t know” instead of guessing. ' +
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

  Logger.log('Learner link: ' + form.getPublishedUrl());
  Logger.log('Edit link:    ' + form.getEditUrl());
}
