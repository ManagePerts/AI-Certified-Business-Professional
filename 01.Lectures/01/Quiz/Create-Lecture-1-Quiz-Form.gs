/**
 * Builds the "Lecture 1 Terms Quiz" as a graded Google Form (quiz mode).
 * How to use: paste into a new project at script.google.com, choose
 * createQuiz in the toolbar, click Run, and allow access when asked.
 * The form link and edit link appear in the Execution log.
 */
const QUESTIONS = [
 {
  "q": "What is Artificial Intelligence (AI)?",
  "o": [
   "Software that does tasks that normally need human intelligence, like understanding language or recognising images",
   "A robot that thinks and feels like a person",
   "Any program that runs on a computer",
   "A website that searches the internet"
  ],
  "a": 0,
  "why": "AI is software that performs tasks that normally need human intelligence, such as understanding language, recognising images and making predictions."
 },
 {
  "q": "How does AI learn?",
  "o": [
   "A person writes every rule by hand",
   "It studies many examples and finds patterns",
   "It copies answers from Google every time",
   "It does not learn; it already knows everything"
  ],
  "a": 1,
  "why": "AI learns from many examples. During training the computer finds patterns. Nobody writes the rules."
 },
 {
  "q": "What is a \"model\" in AI?",
  "o": [
   "The app you download on your phone",
   "A person who tests AI tools",
   "The result of training: the learned patterns packaged so they can answer questions (the \"brain file\")",
   "A picture used to advertise AI"
  ],
  "a": 2,
  "why": "A model is the \"brain file\" that training produces. GPT, Claude, Gemini and Llama are families of models."
 },
 {
  "q": "What does a Large Language Model (LLM) do at its core?",
  "o": [
   "Searches a database for the exact answer",
   "Predicts the next word, again and again, to build a whole answer",
   "Translates every answer from English",
   "Copies the answer from a book"
  ],
  "a": 1,
  "why": "An LLM's basic job is next-word prediction: \"Once upon a ...\" becomes \"time\". Repeated many times, that makes whole answers."
 },
 {
  "q": "Complete the sentence: \"ChatGPT is a ____, and GPT is a ____.\"",
  "o": [
   "model ... tool",
   "company ... website",
   "tool ... model",
   "chatbot ... search engine"
  ],
  "a": 2,
  "why": "The tool is the app you use. The model is the engine inside it. One tool can offer several models."
 },
 {
  "q": "You ask the same question three times and get three different wordings. Why?",
  "o": [
   "The AI is broken",
   "The AI picks among likely next words with a little randomness",
   "Someone else is changing the answers",
   "The internet connection is slow"
  ],
  "a": 1,
  "why": "LLMs pick among likely next words with a little randomness, so the same prompt can give different answers."
 },
 {
  "q": "What is a \"prompt\"?",
  "o": [
   "What you type or say to the AI: your question or instruction",
   "The answer the AI gives you",
   "The price of using an AI tool",
   "A warning message from the AI"
  ],
  "a": 0,
  "why": "A prompt is your question or instruction to the AI, for example \"Summarise this report in five bullet points.\""
 },
 {
  "q": "What is the difference between a search engine and an LLM?",
  "o": [
   "There is no difference",
   "A search engine writes new text; an LLM finds existing web pages",
   "A search engine finds existing pages; an LLM writes new text that is likely to fit",
   "An LLM only works offline"
  ],
  "a": 2,
  "why": "A search engine finds existing pages. An LLM writes new text and does not look things up unless it is given a search feature."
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
  "why": "A hallucination sounds right but is false. It happens because AI predicts likely words and does not check facts."
 },
 {
  "q": "Which is the BEST way to protect yourself from hallucinations?",
  "o": [
   "Ask the same question louder",
   "Trust the answer if it sounds confident",
   "Ask for sources, open them, and verify key facts yourself",
   "Use a longer prompt every time"
  ],
  "a": 2,
  "why": "Defences: ask for sources and open them, verify key facts, give the AI the document to use, and treat every answer as a draft."
 },
 {
  "q": "Which of these should you NEVER paste into a public AI tool?",
  "o": [
   "A recipe you want to translate",
   "Your password or ID number",
   "A public news article",
   "A list of holiday ideas"
  ],
  "a": 1,
  "why": "Privacy rule: never paste passwords, ID or financial numbers, or confidential company or client data into public AI tools."
 },
 {
  "q": "What does \"bias\" mean in AI?",
  "o": [
   "Unfair patterns the AI can repeat from the human text it learned from",
   "The speed of the AI",
   "The language the AI speaks",
   "A setting that makes answers shorter"
  ],
  "a": 0,
  "why": "Bias is unfair patterns, such as stereotypes, that AI may repeat from its training data."
 },
 {
  "q": "You take a photo of a restaurant menu and ask the AI to translate it. This is an example of...",
  "o": [
   "Traditional software",
   "Multimodal AI",
   "A search engine",
   "Automation without AI"
  ],
  "a": 1,
  "why": "Multimodal AI works with more than text: images, audio and documents."
 },
 {
  "q": "Which one of these uses AI?",
  "o": [
   "A calculator",
   "A spreadsheet SUM formula",
   "Unlocking your phone with your face",
   "A light switch timer"
  ],
  "a": 2,
  "why": "Face unlock uses patterns learned from examples. A calculator follows fixed rules written by a person, so it is traditional software."
 },
 {
  "q": "\"When an invoice arrives by email, save it to a folder.\" What is this?",
  "o": [
   "Automation: fixed steps that run when something happens",
   "An AI agent",
   "A hallucination",
   "A Large Language Model"
  ],
  "a": 0,
  "why": "Automation runs fixed steps when a trigger happens. It does not need AI."
 },
 {
  "q": "In automation, what is a \"trigger\"?",
  "o": [
   "The last step of a workflow",
   "The event that starts the automation, like a new email or a form response",
   "A mistake in the workflow",
   "The person who builds the automation"
  ],
  "a": 1,
  "why": "A trigger is the event that starts an automation: a new email, a form response, or 9 a.m. every day."
 },
 {
  "q": "What is a \"smart workflow\"?",
  "o": [
   "A workflow that runs very fast",
   "An automation that includes an AI step for reading, writing or deciding",
   "A workflow with no steps",
   "A chatbot on a website"
  ],
  "a": 1,
  "why": "AI + automation = a smart workflow, for example AI labels each email as urgent or not and the automation routes it."
 },
 {
  "q": "An AI reads your inbox, books a meeting in your calendar and sends a confirmation. What is it?",
  "o": [
   "A chatbot",
   "A search engine",
   "An AI agent",
   "A calculator"
  ],
  "a": 2,
  "why": "An agent works toward a goal by planning steps, using tools and checking results. A chatbot mostly answers; an assistant helps with tasks you describe."
 },
 {
  "q": "What is the correct order of the agent loop?",
  "o": [
   "Act, Goal, Check, Plan",
   "Goal, Plan, Act, Check",
   "Plan, Check, Goal, Act",
   "Check, Act, Plan, Goal"
  ],
  "a": 1,
  "why": "Goal (what you want done), Plan (break it into steps), Act (use a tool), Check (did it work? repeat)."
 },
 {
  "q": "Why do we give AI agents \"permissions and approval\" steps?",
  "o": [
   "To make them run faster",
   "So they must ask you before important actions like sending, buying or deleting",
   "Because agents cannot read",
   "To make the answers longer"
  ],
  "a": 1,
  "why": "More independence means more need for supervision. Limit access and make the agent ask before it sends, buys or deletes."
 },
 {
  "q": "What does the \"T\" in GPT stand for?",
  "o": [
   "Text",
   "Turing",
   "Transformer",
   "Technology"
  ],
  "a": 2,
  "why": "The Transformer design was introduced in 2017 in the paper \"Attention Is All You Need\". It is behind today's language models."
 },
 {
  "q": "Which year did ChatGPT bring AI to everyone?",
  "o": [
   "1956",
   "1997",
   "2012",
   "2022"
  ],
  "a": 3,
  "why": "ChatGPT was released by OpenAI in late 2022. 1956 = the term AI was coined, 1997 = Deep Blue, 2012 = deep learning boom."
 },
 {
  "q": "True or false: \"AI is always right.\"",
  "o": [
   "True",
   "False"
  ],
  "a": 1,
  "why": "AI can be wrong and still sound sure. Always check important facts."
 },
 {
  "q": "If you send a document that AI helped you write, who is responsible for the final result?",
  "o": [
   "The AI company",
   "The AI tool",
   "You",
   "Nobody"
  ],
  "a": 2,
  "why": "You send it, you own it. You stay responsible for the final result."
 },
 {
  "q": "Which computer part makes running AI models much faster?",
  "o": [
   "The keyboard",
   "The GPU (graphics card)",
   "The mouse",
   "The screen"
  ],
  "a": 1,
  "why": "A GPU does many calculations at once, which makes running AI models much faster. Its memory (VRAM) limits how large a model it can run."
 }
];

function createQuiz() {
  const form = FormApp.create('Lecture 1 Terms Quiz');
  form.setTitle('Lecture 1 Recap Quiz: AI and AI Agents')
      .setDescription('Practical AI for Everyone. Quick warm-up for Lecture 2. ' +
        '25 questions, 1 point each, about 10 minutes. Pick one answer per question. ' +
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
