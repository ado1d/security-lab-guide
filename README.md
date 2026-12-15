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
2. Paste an OpenAI-compatible API key. The default model is `gpt-6-luna` and the default
   endpoint is `https://api.openai.com/v1` — both are editable in the settings panel if
   you use a different provider or proxy.
3. Ask anything about the labs. The assistant will call its tools when they help:
   - `search_lab_content` — searches all seven lab guides so answers match the course
   - `caesar_tool` — encrypts, decrypts or brute-forces Caesar ciphers
   - `hash_tool` — computes MD5/SHA-1/SHA-256/SHA-512 digests and HMACs
   - `linux_command_help` — mini man pages for the commands used in the labs

   Tool calls appear under each answer — open one to see exactly what the assistant did.

The key never touches our storage: it lives in your browser and is forwarded only when
you send a message.

## Project structure

```
src/
  app/
    page.tsx                    # home / lab roadmap
    labs/[slug]/page.tsx        # lab guide pages (statically generated)
    assistant/page.tsx          # AI assistant chat UI
    api/hash/route.ts           # MD5 / HMAC endpoint (node:crypto)
    api/assistant/chat/route.ts # OpenAI-compatible proxy with tool-calling loop
    api/assistant/tools.ts      # the four assistant tools
  components/                   # UI: playgrounds, quiz, terminal, chat, blocks
  content/                      # all lab content as structured TypeScript
```

Adding or editing lab content only requires changing files in `src/content/` — the pages,
table of contents, search index and assistant tool all update automatically.

## License

MIT — use it, fork it, share it with your classmates.
