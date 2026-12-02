/**
 * Builds the "Lecture 1 Terms Quiz" as a graded Google Form (quiz mode).
 * How to use: paste into a new project at script.google.com, choose
 * createQuiz in the toolbar, click Run, and allow access when asked.
 * The form link and edit link appear in the Execution log.
 */
const QUESTIONS = [
 {
  "q": "What is an AI model?",
  "o": [
   "The app or website you use, like ChatGPT",
   "The \"brain file\" made by training: the learned patterns packaged so it can answer questions",
   "A person who checks the AI's answers",
   "The computer the AI runs on"
  ],
  "a": 1,
  "why": "A model is the result of training. ChatGPT is the tool (app); GPT is the model (the engine inside it)."
 },
 {
  "q": "How does an AI model get trained?",
  "o": [
   "A programmer writes every answer by hand",
   "It studies a huge number of examples and finds patterns in them",
   "It searches Google every time you ask a question",
   "It is born knowing everything"
  ],
  "a": 1,
  "why": "Examples, then training (the computer finds patterns), then a model. Like a child who learns \"cat\" from many cat photos. Nobody writes the rules."
 },
 {
  "q": "Roughly how much text does a large language model (LLM) learn from?",
  "o": [
   "A few hundred pages",
   "Thousands of words",
   "Millions of words",
   "Billions of words or more"
  ],
  "a": 3,
  "why": "LLMs are trained on huge amounts of text from books, websites and articles: millions of documents, which adds up to billions (even trillions) of words. That is why they are called \"large\"."
 },
 {
  "q": "How does an LLM write its answers?",
  "o": [
   "It looks up the answer in a big database",
   "It copies a full answer from the internet",
   "It predicts the next word, again and again, until the answer is complete",
   "A person types the answer in real time"
  ],
  "a": 2,
  "why": "An LLM's core job is next-word prediction: \"Once upon a ...\" becomes \"time\". Repeated many times, that makes whole answers."
 },
 {
  "q": "What is the main difference between an LLM and an AI agent?",
  "o": [
   "There is no difference",
   "An LLM writes text and answers; an agent plans steps, uses tools and takes actions toward a goal",
   "An agent is just a faster LLM",
   "An LLM can send emails, an agent cannot"
  ],
  "a": 1,
  "why": "An LLM predicts and writes text. An agent (often using an LLM as its brain) follows a loop of Goal, Plan, Act, Check, using tools like email, calendar or a browser."
 },
 {
  "q": "What is a \"hallucination\" in AI?",
  "o": [
   "When the AI shows a picture",
   "When the AI refuses to answer",
   "An answer that sounds right but is false or made up",
   "When the AI answers very slowly"
  ],
  "a": 2,
  "why": "It happens because AI predicts likely words and does not check facts. Ask for sources, open them, and verify key facts yourself."
 },
 {
  "q": "When did AI start as a field (when was the term \"artificial intelligence\" first used)?",
  "o": [
   "1956",
   "1997",
   "2012",
   "2022"
  ],
  "a": 0,
  "why": "The term was coined at the Dartmouth workshop in 1956 (after Alan Turing asked \"can machines think?\" in 1950). 1997 = Deep Blue, 2012 = deep learning boom, 2022 = ChatGPT."
 },
 {
  "q": "Will AI take our jobs?",
  "o": [
   "Yes, all jobs will disappear in a few years",
   "No, AI cannot do any real work",
   "AI changes tasks inside jobs, and people who use it well gain the most",
   "Only people who use AI will lose their jobs"
  ],
  "a": 2,
  "why": "\"AI makes people useless\" is a myth. AI changes tasks; people who learn to use it well gain the most, and you stay responsible for the result."
 }
];

function createQuiz() {
  const form = FormApp.create('Lecture 1 Terms Quiz');
  form.setTitle('Lecture 1 Recap Quiz: AI and AI Agents')
      .setDescription('Practical AI for Everyone. Quick warm-up for Lecture 2. ' +
        '8 questions, 1 point each, about 4 minutes. Pick one answer per question. ' +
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
