import crypto from "node:crypto";
import { buildSearchIndex, type SearchChunk } from "@/content";

/** Tool implementations available to the AI assistant. */

const searchIndex = buildSearchIndex();

/** Match "lab3", "Lab 3", "lab 3", "weblab" or part of a title against a chunk. */
function matchesLab(c: SearchChunk, labQuery: string): boolean {
  const key = labQuery.toLowerCase().trim();
  if (!key) return true;
  const compactKey = key.replace(/\s+/g, "");
  const compactLab = c.lab.toLowerCase().replace(/\s+/g, "");
  return c.labSlug.includes(compactKey) || compactLab.includes(compactKey);
}

export function searchLabContent(args: { query?: string; lab?: string }) {
  const query = String(args.query ?? "").toLowerCase();
  if (!query) return { error: "query is required" };
  const terms = query.split(/\s+/).filter(Boolean);
  let chunks = searchIndex;
  if (args.lab) chunks = chunks.filter((c) => matchesLab(c, String(args.lab)));
  const scored = chunks
    .map((c) => {
      const text = (c.text + " " + c.sectionTitle + " " + c.lab).toLowerCase();
      let score = 0;
      if (text.includes(query.trim())) score += 8;
      for (const t of terms) {
        if (text.includes(t)) score += t.length >= 4 ? 3 : 1;
        if (c.sectionTitle.toLowerCase().includes(t)) score += 4;
      }
      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
  if (scored.length === 0) {
    return {
      results: [],
      hint: "No section matched. Try other keywords, or leave out the lab filter and search all guides.",
    };
  }
  return {
    results: scored.map(({ c }) => ({
      lab: c.lab,
      labUrl: `/labs/${c.labSlug}#${c.sectionId}`,
      section: c.sectionTitle,
      excerpt: c.text.slice(0, 1200),
    })),
    hint: "Cite the lab and section in your answer, and mention the labUrl so the student can read the full guide.",
  };
}

/**
 * Return the full text of one lab section, so answers can quote a whole task
 * (config file, command sequence, quiz) instead of a short excerpt.
 */
export function getLabSection(args: { lab?: string; section?: string }) {
  const labQuery = String(args.lab ?? "").toLowerCase().trim();
  const sectionQuery = String(args.section ?? "").toLowerCase().trim();

  let pool = searchIndex;
  if (labQuery) {
    pool = searchIndex.filter((c) => matchesLab(c, labQuery));
  }
  if (pool.length === 0) {
    return { error: "No lab matched that name.", labs: [...new Set(searchIndex.map((c) => c.labSlug))] };
  }

  const scored = pool
    .map((c) => {
      let score = 0;
      for (const t of sectionQuery.split(/\s+/).filter(Boolean)) {
        if (c.sectionTitle.toLowerCase().includes(t)) score += 5;
        if (c.sectionId.includes(t)) score += 3;
      }
      return { c, score };
    })
    .sort((a, b) => b.score - a.score);

  const best = sectionQuery ? scored[0] : null;
  if (!best || best.score === 0) {
    return {
      hint: "Say which section you need. Available sections for this lab:",
      sections: [...new Set(pool.map((c) => c.sectionTitle))],
    };
  }

  return {
    lab: best.c.lab,
    labUrl: `/labs/${best.c.labSlug}#${best.c.sectionId}`,
    section: best.c.sectionTitle,
    text: best.c.text.slice(0, 9000),
    truncated: best.c.text.length > 9000,
  };
}

function caesar(text: string, shift: number): string {
  let out = "";
  for (const ch of text) {
    if (/[a-z]/i.test(ch)) {
      const base = ch === ch.toUpperCase() ? 65 : 97;
      out += String.fromCharCode(((ch.charCodeAt(0) - base + shift) % 26 + 26) % 26 + base);
    } else out += ch;
  }
  return out;
}

const ENG_FREQ: Record<string, number> = {
  a: 8.05, b: 1.67, c: 2.23, d: 5.1, e: 12.22, f: 2.14, g: 2.3, h: 6.62,
  i: 6.28, j: 0.19, k: 0.95, l: 4.08, m: 2.33, n: 6.95, o: 7.63, p: 1.66,
  q: 0.06, r: 5.29, s: 6.02, t: 9.67, u: 2.92, v: 0.82, w: 2.6, x: 0.11,
  y: 2.04, z: 0.06,
};

function scoreEnglish(text: string): number {
  const letters = text.toLowerCase().replace(/[^a-z]/g, "");
  if (!letters.length) return -Infinity;
  const counts: Record<string, number> = {};
  for (const c of letters) counts[c] = (counts[c] ?? 0) + 1;
  let chi = 0;
  for (const [ch, freq] of Object.entries(ENG_FREQ)) {
    const observed = (counts[ch] ?? 0) / letters.length;
    chi += Math.pow(observed - freq / 100, 2) / (freq / 100);
  }
  return -chi;
}

export function caesarTool(args: {
  action?: string;
  text?: string;
  shift?: number;
}) {
  const text = String(args.text ?? "");
  const action = String(args.action ?? "brute");
  if (!text) return { error: "text is required" };
  if (action === "encrypt") {
    const shift = Number(args.shift ?? 3) % 26;
    return { action, shift, result: caesar(text, shift) };
  }
  if (action === "decrypt") {
    const shift = Number(args.shift ?? 0) % 26;
    return { action, shift, result: caesar(text, -shift) };
  }
  // brute force
  const candidates = [];
  for (let k = 1; k <= 25; k++) {
    const dec = caesar(text, -k);
    candidates.push({ shift: k, score: Number(scoreEnglish(dec).toFixed(2)), plaintext: dec.slice(0, 120) });
  }
  candidates.sort((a, b) => b.score - a.score);
  return {
    action: "brute",
    best_guess: candidates[0],
    ranked_candidates: candidates.slice(0, 5),
  };
}

export function hashTool(args: {
  algorithm?: string;
  text?: string;
  hmac_key?: string;
}) {
  const text = String(args.text ?? "");
  const alg = String(args.algorithm ?? "sha256").toLowerCase().replace("-", "");
  const key = args.hmac_key ? String(args.hmac_key) : null;
  try {
    if (key) {
      return {
        algorithm: `${alg.toUpperCase()}-HMAC`,
        digest: crypto.createHmac(alg, key).update(text).digest("hex"),
      };
    }
    return {
      algorithm: alg.toUpperCase(),
      digest: crypto.createHash(alg).update(text).digest("hex"),
    };
  } catch {
    return { error: `unsupported algorithm '${alg}'. Try md5, sha1, sha256 or sha512.` };
  }
}

const MAN_HELP: Record<string, string> = {
  ls: "ls lists directory contents. -l shows permissions, owner, group, size and date.",
  cd: "cd changes the current directory. cd .. goes up, cd ~ goes home, cd / goes to root.",
  pwd: "pwd prints the current working directory.",
  cat: "cat prints a file's contents to the terminal.",
  chmod: "chmod changes permissions: numeric (chmod 644 file) or symbolic (chmod u+x file). r=4, w=2, x=1.",
  chown: "chown changes file owner and group: chown user:group file.",
  ln: "ln -s target name creates a symbolic link (shortcut) to a file.",
  grep: "grep pattern file prints lines matching a pattern.",
  man: "man command shows the manual page of a command.",
  sudo: "sudo runs a command as the superuser.",
  systemctl:
    "systemctl manages services: start, stop, restart, reload, enable, disable, status.",
  a2enmod: "a2enmod enables an Apache module (a2dismod disables). e.g. sudo a2enmod ssl",
  a2ensite: "a2ensite enables an Apache virtual host (a2dissite disables).",
  htpasswd: "htpasswd manages user files for basic authentication. -c creates the file; -b takes the password as an argument.",
  openssl:
    "openssl is the crypto toolkit: enc for encryption, dgst for hashes/HMAC, req/x509/ca for certificates, s_server for a test TLS server.",
};

export function linuxHelpTool(args: { command?: string }) {
  const cmd = String(args.command ?? "").toLowerCase().trim();
  if (!cmd) return { available: Object.keys(MAN_HELP), hint: "Ask about any of these commands." };
  if (MAN_HELP[cmd]) return { command: cmd, help: MAN_HELP[cmd] };
  return {
    command: cmd,
    help: null,
    hint: "No entry for that command in this mini-manual. Known commands: " + Object.keys(MAN_HELP).join(", "),
  };
}

/** One internal tool spec (single source of truth). */
export interface ToolSpec {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

const TOOL_SPECS: ToolSpec[] = [
  {
    name: "search_lab_content",
    description:
      "Search the course lab guides (CSE-478 Computer Security labs 1-6 and CSE-446 Web Engineering lab 1). ALWAYS call this before answering a question about lab tasks, commands, checkpoints, concepts or submission requirements, so your answer matches the actual course material. Follow up with get_lab_section when you need the full text of a section.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search keywords, e.g. 'ECB CBC bmp header' or 'htpasswd mysql'" },
        lab: { type: "string", description: "Optional lab filter: 'lab1', 'lab2', 'lab3', 'lab4', 'lab5', 'lab6', 'weblab' or part of a lab title" },
      },
      required: ["query"],
    },
  },
  {
    name: "get_lab_section",
    description:
      "Return the complete text of one lab section (a whole task, config file or quiz). Use after search_lab_content when the student needs full steps, or when they name a task like 'Task 3 of Lab 5'.",
    parameters: {
      type: "object",
      properties: {
        lab: {
          type: "string",
          description: "Lab identifier, e.g. 'lab1', 'lab5', 'weblab', or part of the lab title",
        },
        section: {
          type: "string",
          description: "Section title or keyword, e.g. 'Task 3', 'certificate authority', 'submission'",
        },
      },
      required: ["lab"],
    },
  },
  {
    name: "caesar_tool",
    description:
      "Encrypt, decrypt or brute-force break a Caesar cipher. Use when the student brings a Caesar cipher or wants to see a demonstration.",
    parameters: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["encrypt", "decrypt", "brute"], description: "What to do with the text" },
        text: { type: "string", description: "The input text" },
        shift: { type: "number", description: "Shift amount for encrypt/decrypt (0-25)" },
      },
      required: ["action", "text"],
    },
  },
  {
    name: "hash_tool",
    description:
      "Compute a cryptographic hash digest (md5, sha1, sha256, sha512) or an HMAC when hmac_key is provided. Use to demonstrate hashing or verify a digest the student computed.",
    parameters: {
      type: "object",
      properties: {
        algorithm: { type: "string", description: "md5, sha1, sha256 or sha512" },
        text: { type: "string", description: "Text to hash" },
        hmac_key: { type: "string", description: "Optional secret key; if set, returns an HMAC" },
      },
      required: ["algorithm", "text"],
    },
  },
  {
    name: "linux_command_help",
    description:
      "Get a short manual-page-style explanation of a Linux/Apache/OpenSSL command used in the labs.",
    parameters: {
      type: "object",
      properties: {
        command: { type: "string", description: "Command name, e.g. chmod, a2enmod, openssl" },
      },
      required: ["command"],
    },
  },
];

/**
 * Tools in the FLAT shape required by the Responses API:
 *   { type: "function", name, description, parameters }
 * (Not the nested { function: { name, ... } } shape of Chat Completions.)
 */
export const responsesTools = TOOL_SPECS.map((t) => ({
  type: "function" as const,
  name: t.name,
  description: t.description,
  parameters: t.parameters,
}));

/**
 * Tools in the NESTED shape required by the Chat Completions API:
 *   { type: "function", function: { name, description, parameters } }
 */
export const chatTools = TOOL_SPECS.map((t) => ({
  type: "function" as const,
  function: {
    name: t.name,
    description: t.description,
    parameters: t.parameters,
  },
}));

export function executeTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    case "search_lab_content":
      return searchLabContent(args as never);
    case "get_lab_section":
      return getLabSection(args as never);
    case "caesar_tool":
      return caesarTool(args as never);
    case "hash_tool":
      return hashTool(args as never);
    case "linux_command_help":
      return linuxHelpTool(args as never);
    default:
      return { error: `unknown tool '${name}'` };
  }
}
