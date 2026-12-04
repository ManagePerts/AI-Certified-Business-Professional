OPENCODE + OPENROUTER + MCP · Lecture 3 · Practical AI for Everyone
===================================================================

WHAT IS IN THIS FOLDER
- opencode.jsonc ........... settings for OpenCode version 2 (current): model + MCP + safety rules
- opencode-v1-format.json .. same settings for the older OpenCode version 1 (rename to opencode.json)
Keep ONE of them. Secrets are NOT inside: they come from environment variables.

1. CHECK NODE.JS (you installed it in Lecture 2)
   Open PowerShell (Start > type "PowerShell") and run:
      node -v
   You should see v18 or newer. If not: install the LTS version from https://nodejs.org

2. INSTALL OPENCODE
      npm install -g @opencode/cli
      opencode --version
   No Node? Download the Windows zip or Desktop app from https://opencode.ai/download
   Mac / Linux:  curl -fsSL https://opencode.ai/v2/install | bash
   "opencode is not recognized"? Close PowerShell, open it again, try once more.

3. CONNECT YOUR OPENROUTER KEY (the brain)
   a) Create a key at https://openrouter.ai/settings/keys  (starts with sk-or-v1-)
   b) Go to the folder you want to work in, then start OpenCode:
         cd Desktop\my-profile
         opencode
   c) Type  /connect  > search OpenRouter > paste your key > Enter
   d) Type  /models   > pick a model. Free ones end with ":free".
   Other way: setx OPENROUTER_API_KEY "sk-or-v1-..."  then reopen the terminal.

4. FIRST TEST
   Type:  Create a file hello.html that says "Hello from OpenCode" in big orange letters.
   OpenCode asks before it edits or runs anything. Read, then approve.
   Double-click hello.html to see it.

5. USEFUL KEYS AND COMMANDS INSIDE OPENCODE
   /connect ..... add a provider key (OpenRouter)
   /models ...... choose the model (or Ctrl+X then M)
   /new ......... start a new chat (fresh context window)
   /undo ........ take back the last request and its changes   /redo .. bring it back
   @ ............ attach a file:  "Improve the colors in @style.css"
   ! ............ at the start of an empty prompt: run a terminal command
   Shift+Tab .... switch agent (Build = makes changes, Plan = only thinks and plans)
   Ctrl+P ....... command palette (search every command)
   Ctrl+C ....... exit

6. ADD MCP TOOLS (the hands)
   GitHub
   a) github.com > Settings > Developer settings > Personal access tokens >
      Fine-grained tokens > Generate new token.
      Repository access: only the repos you choose. Permissions: Contents = Read and write,
      Metadata = Read. Copy the token (github_pat_...).
   b) setx GITHUB_PAT "github_pat_..."   then close and reopen PowerShell.
   c) Copy opencode.jsonc to C:\Users\YOUR-NAME\.config\opencode\  (make the folders if needed)
   d) Start opencode and try:
        List my GitHub repositories.
        In my repo YOUR-USERNAME.github.io, upload index.html, style.css, script.js and
        assets/me.jpg from this folder, with the commit message "My profile page".

   Gmail (trainer demo)
   - Google's official Gmail MCP server needs a Google Cloud project + OAuth client.
     Steps: Setup Guide, section 7. It stays "disabled": true until you finish them.
   - The beginner-friendly way is the n8n route from Lecture 4 (drafts only).
   - Safety rules in opencode.jsonc block sending: the agent may read and write DRAFTS only.

7. TROUBLESHOOTING
   - "401" or "invalid key": the key is wrong or deleted. Make a new one, /connect again.
   - "429" or "rate limit": free model daily limit. Wait, pick another :free model, or add credit.
   - Model can't edit files / ignores tools: choose a stronger model in /models.
   - MCP server not connecting: check the token variable (echo %GITHUB_PAT% in Command Prompt),
     reopen the terminal after setx, check the URL ends with /mcp/.
   - Changed the settings file? Quit OpenCode (Ctrl+C) and start it again.

NEVER paste keys or tokens into prompts, slides, screenshots or GitHub.
If one leaks: delete it at the website and create a new one.
