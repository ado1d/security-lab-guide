"use client";

import { useEffect, useRef, useState } from "react";

interface FsNode {
  type: "dir" | "file";
  content?: string;
  perm?: string;
  owner?: string;
  children?: Record<string, FsNode>;
}

const HOME = "/home/student";

function makeFs(): Record<string, FsNode> {
  return {
    home: {
      type: "dir",
      children: {
        student: {
          type: "dir",
          children: {
            "readme.txt": {
              type: "file",
              content: "Welcome to the practice terminal!\nTry: ls, cd, pwd, cat, touch, mkdir, chmod, man",
              perm: "rw-r--r--",
              owner: "student",
            },
            documents: {
              type: "dir",
              children: {
                "notes.txt": {
                  type: "file",
                  content: "Lab 1: permissions are rwx for user, group and others.",
                  perm: "rw-r--r--",
                  owner: "student",
                },
              },
            },
          },
        },
      },
    },
    etc: {
      type: "dir",
      children: {
        hosts: { type: "file", content: "127.0.0.1 localhost\n127.0.0.1 webserverlab.com", perm: "rw-r--r--", owner: "root" },
        passwd: { type: "file", content: "root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33::/var/www:/usr/sbin/nologin", perm: "rw-r--r--", owner: "root" },
      },
    },
    var: {
      type: "dir",
      children: {
        www: {
          type: "dir",
          children: {
            html: { type: "dir", children: { "index.html": { type: "file", content: "<h1>It works!</h1>", perm: "rw-r--r--", owner: "root" } } },
          },
        },
      },
    },
    usr: { type: "dir", children: { bin: { type: "dir", children: {} } } },
    tmp: { type: "dir", children: {} },
  };
}

const MANPAGES: Record<string, string> = {
  ls: "ls - list directory contents\n  ls [option]... [file]...\n  -l  use a long listing format (shows permissions, owner, size)",
  cd: "cd - change the working directory\n  cd [dir]   cd ..   cd ~",
  pwd: "pwd - print name of current/working directory",
  cat: "cat - concatenate files and print on standard output\n  cat [file]",
  chmod: "chmod - change file mode bits\n  chmod 644 file   (octal: r=4 w=2 x=1)\n  chmod u+x file   (symbolic)",
  man: "man - an interface to the on-line reference manuals\n  man command",
  touch: "touch - change file timestamps (creates the file if it does not exist)",
  rm: "rm - remove files or directories\n  rm file   (see also: rmdir)",
  mv: "mv - move (rename) files",
  cp: "cp - copy files",
  mkdir: "mkdir - make directories",
  rmdir: "rmdir - remove empty directories",
  ln: "ln - make links between files\n  ln -s target name   (symbolic link)",
  echo: "echo - display a line of text",
  whoami: "whoami - print effective user name",
  clear: "clear - clear the terminal screen",
  history: "history - display the command history",
};

interface Line {
  kind: "prompt" | "out" | "err";
  text: string;
}

function resolvePath(cwd: string, arg: string): string {
  if (!arg || arg === ".") return cwd;
  let p = arg.startsWith("/") ? arg : `${cwd === "/" ? "" : cwd}/${arg}`;
  const parts: string[] = [];
  for (const seg of p.split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") parts.pop();
    else parts.push(seg);
  }
  return "/" + parts.join("/");
}

export function LinuxTerminal() {
  const [fs, setFs] = useState(makeFs);
  const [cwd, setCwd] = useState(HOME);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [lines, setLines] = useState<Line[]>([
    { kind: "out", text: "Ubuntu practice terminal (simulation). Type 'help' to list the supported commands." },
    { kind: "out", text: "This sandbox mimics Lab 1: no risk, just practice." },
  ]);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [lines]);

  const getNode = (root: Record<string, FsNode>, path: string): FsNode | null => {
    const parts = path.split("/").filter(Boolean);
    let node: FsNode | null = { type: "dir", children: root };
    for (const part of parts) {
      if (!node || node.type !== "dir" || !node.children?.[part]) return null;
      node = node.children[part];
    }
    return node;
  };

  const clone = (root: Record<string, FsNode>): Record<string, FsNode> => JSON.parse(JSON.stringify(root));

  const run = (raw: string): Line[] => {
    const cmdline = raw.trim();
    if (!cmdline) return [];
    const [cmd, ...args] = cmdline.split(/\s+/);
    const out: Line[] = [];
    const push = (t: string) => out.push({ kind: "out", text: t });
    const err = (t: string) => out.push({ kind: "err", text: t });

    switch (cmd) {
      case "help":
        push(
          "Supported commands:\n  pwd, ls [-l], cd, cat, echo, touch, mkdir, rmdir, rm, mv, cp,\n  chmod, chown, ln -s, grep, man, whoami, history, clear, help"
        );
        break;
      case "pwd":
        push(cwd);
        break;
      case "whoami":
        push("student");
        break;
      case "ls": {
        const target = args.find((a) => !a.startsWith("-")) ?? cwd;
        const long = args.some((a) => a.startsWith("-"));
        const path = resolvePath(cwd, target);
        const node = getNode(fs, path);
        if (!node) { err(`ls: cannot access '${target}': No such file or directory`); break; }
        if (node.type === "file") { push(path.split("/").pop()!); break; }
        const entries = Object.entries(node.children ?? {});
        if (long) {
          push(`total ${entries.length}`);
          for (const [name, child] of entries) {
            const type = child.type === "dir" ? "d" : "-";
            const perm = child.perm ?? (child.type === "dir" ? "rwxr-xr-x" : "rw-r--r--");
            const size = child.type === "file" ? (child.content?.length ?? 0) : 4096;
            push(`${type}${perm} 1 ${child.owner ?? "student"} student ${String(size).padStart(5)} ${name}${child.type === "dir" ? "/" : ""}`);
          }
        } else {
          push(entries.map(([n, c]) => (c.type === "dir" ? n + "/" : n)).join("  ") || "");
        }
        break;
      }
      case "cd": {
        const path = resolvePath(cwd, args[0] ?? HOME);
        const node = getNode(fs, path);
        if (!node || node.type !== "dir") { err(`cd: ${args[0]}: No such directory`); break; }
        setCwd(path);
        break;
      }
      case "cat": {
        if (!args[0]) { err("cat: missing file operand"); break; }
        const node = getNode(fs, resolvePath(cwd, args[0]));
        if (!node) { err(`cat: ${args[0]}: No such file or directory`); break; }
        if (node.type === "dir") { err(`cat: ${args[0]}: Is a directory`); break; }
        push(node.content ?? "");
        break;
      }
      case "echo":
        push(args.join(" ").replace(/^"|"$/g, "").replace(/^'|'$/g, ""));
        break;
      case "touch": {
        if (!args[0]) { err("touch: missing file operand"); break; }
        const root = clone(fs);
        const dirPath = resolvePath(cwd, args[0]).split("/").slice(0, -1).join("/") || "/";
        const name = resolvePath(cwd, args[0]).split("/").pop()!;
        const dir = getNode(root, dirPath);
        if (!dir || dir.type !== "dir") { err(`touch: cannot touch '${args[0]}': No such directory`); break; }
        if (!dir.children![name]) dir.children![name] = { type: "file", content: "", perm: "rw-r--r--", owner: "student" };
        setFs(root);
        break;
      }
      case "mkdir": {
        if (!args[0]) { err("mkdir: missing operand"); break; }
        const root = clone(fs);
        const path = resolvePath(cwd, args[0]);
        const dirPath = path.split("/").slice(0, -1).join("/") || "/";
        const name = path.split("/").pop()!;
        const dir = getNode(root, dirPath);
        if (!dir || dir.type !== "dir") { err(`mkdir: cannot create directory '${args[0]}': No such directory`); break; }
        if (dir.children![name]) { err(`mkdir: cannot create directory '${args[0]}': File exists`); break; }
        dir.children![name] = { type: "dir", children: {} };
        setFs(root);
        break;
      }
      case "rmdir": {
        const node = getNode(fs, resolvePath(cwd, args[0] ?? ""));
        if (!node || node.type !== "dir") { err(`rmdir: failed to remove '${args[0]}': Not a directory`); break; }
        if (Object.keys(node.children ?? {}).length) { err(`rmdir: failed to remove '${args[0]}': Directory not empty`); break; }
        const root = clone(fs);
        const dirPath = resolvePath(cwd, args[0]).split("/").slice(0, -1).join("/") || "/";
        delete (getNode(root, dirPath) as FsNode & { type: "dir" }).children![args[0]];
        setFs(root);
        break;
      }
      case "rm": {
        const target = args.find((a) => !a.startsWith("-"));
        if (!target) { err("rm: missing operand"); break; }
        const path = resolvePath(cwd, target);
        const node = getNode(fs, path);
        if (!node) { err(`rm: cannot remove '${target}': No such file or directory`); break; }
        if (node.type === "dir" && !args.some((a) => a.startsWith("-") && a.includes("r"))) {
          err(`rm: cannot remove '${target}': Is a directory (use rm -r)`);
          break;
        }
        const root = clone(fs);
        const dirPath = path.split("/").slice(0, -1).join("/") || "/";
        delete (getNode(root, dirPath) as FsNode & { type: "dir" }).children![path.split("/").pop()!];
        setFs(root);
        break;
      }
      case "mv": {
        if (args.length < 2) { err("mv: missing file operand"); break; }
        const srcPath = resolvePath(cwd, args[0]);
        const node = getNode(fs, srcPath);
        if (!node) { err(`mv: cannot stat '${args[0]}': No such file or directory`); break; }
        const root = clone(fs);
        const dstPath = resolvePath(cwd, args[1]);
        const dstNode = getNode(root, dstPath);
        const finalPath = dstNode?.type === "dir" ? `${dstPath}/${srcPath.split("/").pop()}` : dstPath;
        const dstDirPath = finalPath.split("/").slice(0, -1).join("/") || "/";
        const dstDir = getNode(root, dstDirPath);
        if (!dstDir || dstDir.type !== "dir") { err(`mv: cannot move to '${args[1]}': No such directory`); break; }
        dstDir.children![finalPath.split("/").pop()!] = node;
        const srcDirPath = srcPath.split("/").slice(0, -1).join("/") || "/";
        delete (getNode(root, srcDirPath) as FsNode & { type: "dir" }).children![srcPath.split("/").pop()!];
        setFs(root);
        break;
      }
      case "cp": {
        if (args.length < 2) { err("cp: missing file operand"); break; }
        const srcPath = resolvePath(cwd, args[0]);
        const node = getNode(fs, srcPath);
        if (!node) { err(`cp: cannot stat '${args[0]}': No such file or directory`); break; }
        const root = clone(fs);
        const copy = JSON.parse(JSON.stringify(node));
        const dstPath = resolvePath(cwd, args[1]);
        const dstNode = getNode(root, dstPath);
        const finalPath = dstNode?.type === "dir" ? `${dstPath}/${srcPath.split("/").pop()}` : dstPath;
        const dstDirPath = finalPath.split("/").slice(0, -1).join("/") || "/";
        const dstDir = getNode(root, dstDirPath);
        if (!dstDir || dstDir.type !== "dir") { err(`cp: cannot copy to '${args[1]}': No such directory`); break; }
        dstDir.children![finalPath.split("/").pop()!] = copy;
        setFs(root);
        break;
      }
      case "chmod": {
        if (args.length < 2) { err("chmod: missing operand"); break; }
        const mode = args[0];
        const node = getNode(fs, resolvePath(cwd, args[1]));
        if (!node) { err(`chmod: cannot access '${args[1]}': No such file or directory`); break; }
        const root = clone(fs);
        const target = getNode(root, resolvePath(cwd, args[1]))!;
        if (/^[0-7]{3,4}$/.test(mode)) {
          const s = (n: number) => `${n & 4 ? "r" : "-"}${n & 2 ? "w" : "-"}${n & 1 ? "x" : "-"}`;
          const m = mode.padStart(3, "0").slice(-3);
          target.perm = s(+m[0]) + s(+m[1]) + s(+m[2]);
        } else if (/^[ugoa]*[+-][rwx]+$/.test(mode)) {
          const current = (target.perm ?? "rw-r--r--").replace(/-/g, "");
          target.perm = `symbolic:${mode} (now: ${current})`;
        } else {
          err("chmod: invalid mode (try 644, 755, or u+x)");
          break;
        }
        setFs(root);
        push(`permissions of '${args[1]}' set`);
        break;
      }
      case "chown": {
        if (args.length < 2) { err("chown: missing operand"); break; }
        const root = clone(fs);
        const target = getNode(root, resolvePath(cwd, args[1]));
        if (!target) { err(`chown: cannot access '${args[1]}': No such file or directory`); break; }
        target.owner = args[0].split(":")[0];
        setFs(root);
        push(`owner of '${args[1]}' changed to ${target.owner}`);
        break;
      }
      case "ln": {
        if (args[0] !== "-s" || args.length < 3) { err("usage: ln -s target linkname"); break; }
        push(`created symbolic link '${args[2]}' -> '${args[1]}'`);
        break;
      }
      case "grep": {
        const pattern = args[0];
        const file = args[1];
        if (!pattern || !file) { err("usage: grep pattern file"); break; }
        const node = getNode(fs, resolvePath(cwd, file));
        if (!node || node.type !== "file") { err(`grep: ${file}: No such file`); break; }
        const matched = (node.content ?? "").split("\n").filter((l) => l.includes(pattern.replace(/"/g, "")));
        push(matched.join("\n") || "");
        break;
      }
      case "man": {
        if (!args[0]) { err("What manual page do you want?"); break; }
        if (MANPAGES[args[0]]) push(`${args[0].toUpperCase()}(1)\n\n${MANPAGES[args[0]]}`);
        else err(`No manual entry for ${args[0]} (this sandbox has pages for: ${Object.keys(MANPAGES).join(", ")})`);
        break;
      }
      case "history":
        push(history.map((h, i) => `  ${String(i + 1).padStart(3)}  ${h}`).join("\n"));
        break;
      case "clear":
        setLines([]);
        return [];
      default:
        err(`${cmd}: command not found. Type 'help' for supported commands.`);
    }
    return out;
  };

  const submit = () => {
    const raw = input;
    setInput("");
    setHistIdx(-1);
    if (raw.trim()) setHistory((h) => [...h, raw.trim()]);
    const results = run(raw);
    setLines((ls) => [
      ...ls,
      { kind: "prompt", text: `student@ubuntu:${cwd.replace(HOME, "~")}$ ${raw}` },
      ...results,
    ]);
  };

  return (
    <>
      <h4>Practice terminal</h4>
      <p className="pg-sub">
        A simulated Ubuntu shell — no VM needed. Everything lives in your browser. Try{" "}
        <span className="inline-code">pwd</span>, <span className="inline-code">ls -l</span>,{" "}
        <span className="inline-code">cd /var/www</span>, <span className="inline-code">cat readme.txt</span>,{" "}
        <span className="inline-code">mkdir test</span>, <span className="inline-code">touch file.txt</span>,{" "}
        <span className="inline-code">chmod 700 file.txt</span>, <span className="inline-code">man ls</span>.
        Up/down arrows recall history, like bash.
      </p>
      <div className="term" onClick={() => inputRef.current?.focus()}>
        <div className="term-head">
          <span className="dots" style={{ display: "inline-flex", gap: 5 }}>
            <span className="dot r" /> <span className="dot y" /> <span className="dot g" />
          </span>{" "}
          student@ubuntu: {cwd.replace(HOME, "~")}
        </div>
        <div className="term-body" ref={bodyRef}>
          {lines.map((l, i) => (
            <div
              key={i}
              className={`t-line ${l.kind === "out" ? "t-out" : l.kind === "err" ? "t-err" : "t-prompt"}`}
            >
              {l.text}
            </div>
          ))}
          <div className="term-input-row">
            <span className="t-prompt">student@ubuntu:{cwd.replace(HOME, "~")}$</span>
            <input
              ref={inputRef}
              value={input}
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
                else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  const idx = histIdx === -1 ? history.length - 1 : Math.max(0, histIdx - 1);
                  if (history[idx] !== undefined) { setInput(history[idx]); setHistIdx(idx); }
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  if (histIdx === -1) return;
                  const idx = histIdx + 1;
                  if (idx >= history.length) { setInput(""); setHistIdx(-1); }
                  else { setInput(history[idx]); setHistIdx(idx); }
                }
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
