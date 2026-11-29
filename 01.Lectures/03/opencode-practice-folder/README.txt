OpenCode practice folder for Lecture 4 (n8n through MCP)

Which settings file?
- OpenCode version 2 (current): use opencode.jsonc. Delete opencode-v1-format.json.
- OpenCode version 1 (older): rename opencode-v1-format.json to opencode.json and delete opencode.jsonc.
Edit only the URL and the token in the file you keep.

Check the connection: type /mcps in OpenCode (version 2). The server "n8n" should be connected
and show 3 tools: create_support_ticket, search_demo_emails, save_reply_draft.

Prompts to try, one at a time:
1. Create a support ticket: the coffee machine at branch 2 is leaking.
2. Search the demo emails for subject:[AI-DEMO] and list the 3 newest with sender and subject.
3. Write a friendly reply to the newest one and save it as a draft. Do not send anything.

Then open Gmail > Drafts to check the reply.
