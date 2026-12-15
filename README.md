# Security Lab Guide — CSE-478 / CSE-446

An interactive, beginner-friendly web app that teaches the full **CSE-478 Introduction to
Computer Security** lab series (Labs 1–6) and the **CSE-446 Web Engineering** lab, in the
standard order, with:

- **Complete step-by-step guides** for every lab, task and checkpoint — commands you can
  copy, config files, tables, warnings and explanations written for beginners.
- **Interactive playgrounds**: a simulated Linux terminal, a Caesar cipher breaker
  (brute force + English scoring), a substitution-cipher frequency-analysis lab, a
  hash/HMAC playground demonstrating the avalanche effect, and a crypto timing benchmark.
- **Quizzes** with instant feedback after each lab.
- **Progress tracking** (saved in your browser) — mark each section complete and watch
  your progress on the home page.
- **A built-in AI study assistant** that uses tools: it searches the actual lab content,
  breaks Caesar ciphers, computes hashes/HMACs and looks up command manuals. Bring your
  own API key — it is stored only in your browser's localStorage and sent only to the
  endpoint you configure (default model: `gpt-6-luna`).
- **Select-to-ask**: highlight any text in the guides and click the floating **⛨ Ask AI**
  button to get a step-by-step explanation from the assistant.

## Lab order

| # | Lab | Course |
|---|-----|--------|
| 1 | Basic Linux Familiarity | CSE-478 |
| 2 | Attacking Classic Crypto Systems | CSE-478 |
| 3 | Symmetric Encryption & Hashing with OpenSSL | CSE-478 |
| 4 | Programming Symmetric & Asymmetric Crypto | CSE-478 |
| 5 | Apache Web Server Installation & Maintenance | CSE-446 |
| 6 | Securing Apache Web Server (TLS + certificates) | CSE-478 |
| 7 | Securing Apache Web Server 2 (redirects, .htpasswd, MySQL auth) | CSE-478 |

The Web Engineering lab sits between Lab 4 and Lab 5 because the security labs build on
the Apache virtual hosts set up there.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + React + TypeScript
- No database, no external services — everything runs in one app
- `node:crypto` for the hash/HMAC API and assistant tools

## Run it locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build && npm start
```

## Deploy to Vercel

The app is Vercel-ready with zero configuration. Two ways:

**One-click:** click this button (after pushing this repo to your GitHub):

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fado1d%2Fsecurity-lab-guide&project-name=security-lab-guide&repository-name=security-lab-guide)

**Or connect manually (recommended so every `git push` auto-deploys):**

1. Sign in at [vercel.com](https://vercel.com) (you can continue with GitHub).
2. Click **Add New... → Project**.
3. **Import** the `security-lab-guide` repository from your GitHub.
4. Vercel auto-detects Next.js — leave all settings as they are and click **Deploy**.
5. After ~1 minute you get a live URL such as `https://security-lab-guide.vercel.app`.

Every future `git push` to `main` will automatically redeploy the site.

## Using the AI assistant

1. Open the **AI Assistant** page.
2. Paste your OpenAI API key. The default model is `gpt-6-luna` and the default
   endpoint is `https://api.openai.com/v1` — both are editable in the settings panel if
   you use a different provider or proxy.
3. Press **Test key** to confirm the key and model work before chatting. The button lists
   the models your account can see, so a wrong model name is caught immediately.
4. Ask anything about the labs. The assistant calls its tools when they help:
   - `search_lab_content` — searches all seven lab guides so answers match the course
   - `get_lab_section` — returns the full text of one lab section (task, config file, quiz)
   - `caesar_tool` — encrypts, decrypts or brute-forces Caesar ciphers
   - `hash_tool` — computes MD5/SHA-1/SHA-256/SHA-512 digests and HMACs
   - `linux_command_help` — mini man pages for the commands used in the labs

   Tool calls appear under each answer — open one to see exactly what the assistant did.

5. **Select any text in the guide** — a small **⛨ Ask AI** button pops up next to the
   selection. Click it and the selected text is sent straight to the assistant (it
   navigates to the assistant page and asks for a step-by-step explanation of that
   passage). Selecting text inside input boxes never triggers the popup.

### How the model call works

`gpt-6-luna` (and other GPT-6 models) support function calling through the **Responses
API**. The route `/api/assistant/chat` therefore:

1. Sends `POST {baseUrl}/responses` with `instructions`, the chat history as `input`, the
   tool definitions and `store: false` (nothing is stored on OpenAI's side).
2. Reads `function_call` items from the response, runs the local tool, and appends a
   `function_call` + `function_call_output` pair to the input for the next round.
3. Repeats up to 8 rounds, then returns the final answer and the tool-call log.
4. Falls back to `/chat/completions` (with `reasoning_effort: "none"` on GPT-6 models)
   when the Base URL is not `api.openai.com` — useful for proxies and other
   OpenAI-compatible providers. Force either path with the `x-api-style: responses|chat`
  header if needed.

Note the two tool definition shapes: the Responses API wants **flat** tools
(`{ type, name, description, parameters }`) while Chat Completions wants them **nested**
(`{ type, function: { name, description, parameters } }`). `tools.ts` exports both
(`responsesTools`, `chatTools`) from one spec list — mixing them up is what produced the
`Missing required parameter: 'tools[0].name'` error.

The key never touches our storage: it lives in your browser and is forwarded only when
you send a message or press Test key.

### Key safety

- Never paste a key into chat, a commit, a screenshot or a shared document. If a key was
  exposed anywhere, **revoke it** at platform.openai.com/api-keys and create a new one.
- Set a spending limit on the key so a leaked key cannot run up a bill.
- Keys are sent only to the Base URL shown in the settings panel.

## Project structure

```
src/
  app/
    page.tsx                    # home / lab roadmap
    labs/[slug]/page.tsx        # lab guide pages (statically generated)
    assistant/page.tsx          # AI assistant chat UI
    api/hash/route.ts           # MD5 / HMAC endpoint (node:crypto)
    api/assistant/chat/route.ts # Responses API + tool-calling loop (chat completions fallback)
    api/assistant/test/route.ts # "does this key work?" check
    api/assistant/tools.ts      # the five assistant tools
  components/                   # UI: playgrounds, quiz, terminal, chat, markdown, blocks
  content/                      # all lab content as structured TypeScript
```

Adding or editing lab content only requires changing files in `src/content/` — the pages,
table of contents, search index and assistant tool all update automatically.

## License

MIT — use it, fork it, share it with your classmates.
