import type { Lab } from "./types";

export const lab1: Lab = {
  slug: "linux-basics",
  order: 1,
  course: "CSE-478",
  number: "Lab 1",
  title: "Basic Linux Familiarity",
  tagline: "Unix history, the terminal, man pages, the file system, permissions and the shell.",
  minutes: 90,
  color: "#38bdf8",
  icon: "terminal",
  objectives: ["Get familiar with Linux and its command system"],
  submission: [
    "A report answering all 25 questions that will be supplied separately during the lab.",
  ],
  sections: [
    {
      id: "why-linux",
      title: "Why Linux, and where did it come from?",
      blocks: [
        {
          type: "para",
          text: "Every later lab in this course runs on Ubuntu Linux. So before we touch any security tools, we need to get comfortable with the environment itself. This lab starts with a bit of history, then walks through the parts of the system you will actually use every week: the terminal, the manual pages, the file system, permissions, and the shell.",
        },
        { type: "heading", text: "A short history" },
        {
          type: "para",
          text: "UNIX is a powerful operating system designed to be multiuser and multitasking. Ken Thompson created the original UNIX in 1969 at Bell Labs. Today the word \"UNIX\" does not refer to a single operating system sold by a single company. It refers to any operating system that meets certain standards.",
        },
        {
          type: "para",
          text: "Most large-scale computers and some desktop machines run a UNIX operating system. Some popular ones include Linux, Ultrix (DEC), Irix (Silicon Graphics) and Solaris (Sun Microsystems). Mac OS X is built on BSD Unix. Because every UNIX system must meet the same standards, they all work in a similar way. Once you are familiar with one, adapting to another is easy. The major differences are usually in system administration, and unless you are the administrator, you rarely need to worry about that.",
        },
        {
          type: "para",
          text: "Linux (pronounced \"Lynn-ucks\") was created by Linus Torvalds in 1991 while he was a graduate student at the University of Helsinki in Finland. Torvalds built Linux as an alternative to Microsoft Windows and to provide a UNIX system for the PC. Linux has always been open source: other programmers can view and modify the code. Today hundreds of programmers work on it, mostly in their spare time, under Torvalds' direction.",
        },
        {
          type: "para",
          text: "Linux is popular largely because of its availability and open source status. Several distributions exist, such as Red Hat, Fedora, Ubuntu, Slackware, SUSE and Corel. They all use the same Linux kernel. What differs between distributions is the set of services and applications bundled with it. All major distributions also provide a graphical interface that will feel familiar if you come from Windows or Mac.",
        },
        {
          type: "note",
          variant: "info",
          title: "Text interface vs. graphical interface",
          text: "People usually interact with UNIX through a text-based command-line interface in a terminal: you type a command at a prompt, and results appear. One of the biggest wins of a text interface is how easy it makes automating complicated processes. Most UNIX systems also offer a graphical interface, but in this course the terminal is where the real work happens.",
        },
      ],
    },
    {
      id: "terminal",
      title: "Getting a terminal and typing your first commands",
      blocks: [
        {
          type: "para",
          text: "Before you can run any UNIX commands you need a terminal window. On Ubuntu, open the Applications menu and look for Terminal (sometimes listed under Accessories). A window opens with a prompt that usually looks like username@hostname followed by a $ sign.",
        },
        {
          type: "para",
          text: "When you type something after a prompt, UNIX tries to understand it as a command. If it recognizes the command, it carries it out. If not, it tells you the command was not recognizable.",
        },
        {
          type: "note",
          variant: "warn",
          title: "Three rules to remember",
          text: "Commands and filenames in UNIX are case sensitive — LS and ls are different. Spaces are required between commands, arguments and options. The basic template of a UNIX command is: command_name [options] [argument1] [argument2] ...",
        },
        {
          type: "code",
          lang: "text",
          caption: "The anatomy of a command",
          code: `command_name -options argument1 argument2 ...

# Example:
ls -l /var/www
#  │   │  └─ argument (what to list)
#  │   └─ option (long listing format)
#  └─ command name`,
        },
        {
          type: "para",
          text: "The terminal window must be the active window for your keystrokes to reach it. Click a window to make it active. Also note that commands sometimes come with a number in parentheses, like ls(1). That number refers to the manual section the command is documented in.",
        },
        {
          type: "playground",
          kind: "terminal",
          title: "Practice terminal — try commands right here",
        },
      ],
    },
    {
      id: "man-pages",
      title: "Man pages: the built-in manual",
      blocks: [
        {
          type: "para",
          text: "UNIX documentation is organized as an online manual, divided into manual pages, or simply man pages, in nine sections. Section 1 holds user commands. To read the manual page of any command, use the man command. The man command even has its own man page, which you can read with man man.",
        },
        { type: "command", cmd: "man ls", explain: "Open the manual page for the ls command. Press q to quit, arrows to scroll, and /word to search for a word." },
        { type: "command", cmd: "man man", explain: "Read the manual page about the manual itself." },
        { type: "command", cmd: "man chmod", explain: "Read about chmod — the permission-changing command you will meet later in this lab." },
        {
          type: "para",
          text: "Man pages are divided into named sections such as SYNOPSIS, DESCRIPTION, EXAMPLES and FILES. Once you know the common sections, you can find what you need quickly. Make a habit of this: any time you wonder how a command works, read its man page. If you need to know what format a file has, read the man pages. Reading man pages must become second nature.",
        },
        {
          type: "note",
          variant: "tip",
          title: "Beginner habit",
          text: "When you get stuck, the answer is very often one man page away. It is the single most useful skill you will pick up in this lab.",
        },
      ],
    },
    {
      id: "filesystem",
      title: "The file system: one tree, standard directories",
      blocks: [
        {
          type: "para",
          text: "Unlike Windows, UNIX has a single file system tree. Everything starts at the root directory, written as a slash: /. Every file and device lives somewhere under that root, even USB sticks and DVD drives get mounted into the tree.",
        },
        {
          type: "para",
          text: "The standard directories each have a purpose. Here are the ones the manual highlights — get to know them, because later labs will have you editing files under /etc/apache2 and serving pages from /var/www.",
        },
        {
          type: "table",
          caption: "Standard directories in the UNIX file system",
          headers: ["Directory", "What it holds"],
          rows: [
            ["/bin", "Commands (binaries) needed at startup. Every UNIX command is a separate executable binary file; the fundamental ones live here. Other commands go in /usr."],
            ["/sbin", "Administrative commands. These typically require administrative privileges or matter only to system administrators."],
            ["/usr", "The bulk of the system: commands and data not needed at startup."],
            ["/etc", "Configuration files (you will edit /etc/apache2 and /etc/hosts in the web labs)."],
            ["/var/www", "The web content served by Apache."],
            ["/var/log", "Log files, such as the Apache access and error logs."],
            ["/home", "Users' personal directories."],
            ["/tmp", "Temporary files."],
          ],
        },
        { type: "heading", text: "Paths and the current working directory" },
        {
          type: "para",
          text: "Every process (a running program) has a current working directory. Relative paths are interpreted relative to it. You can see yours with pwd and change it with cd. A path like /var/www/html is absolute (starts from the root), while html is relative to wherever you are now. The special name .. means the parent directory, and . means the current directory.",
        },
        { type: "command", cmd: "pwd", explain: "Print the current working directory — where am I?" },
        { type: "command", cmd: "cd /var/www", explain: "Change directory to an absolute path." },
        { type: "command", cmd: "cd ..", explain: "Go up one level to the parent directory." },
        { type: "command", cmd: "cd ~", explain: "Jump to your home directory (~ is shorthand for it)." },
      ],
    },
    {
      id: "commands",
      title: "The everyday commands",
      blocks: [
        {
          type: "para",
          text: "Many UNIX commands are about manipulating files and directories. The table below lists the most common commands in their most common forms. The man page of each command has the full details, and reading them will be necessary to complete the lab exercises.",
        },
        {
          type: "table",
          caption: "File and directory manipulation commands",
          headers: ["Command", "Purpose"],
          rows: [
            ["touch filename", "Change the creation date of filename (creating it if necessary)."],
            ["pwd", "Display the current working directory."],
            ["cd directory", "Change the current working directory."],
            ["ls", "List the contents of a directory. With arguments, can display information about each file (see the man page)."],
            ["cat filename", "Display the contents of filename."],
            ["less filename", "Display contents page by page. less is a pager: space advances a page, b goes back, q quits, h shows help."],
            ["rm filename", "Remove (delete) the file."],
            ["mv oldname newname", "Rename (move) a file. If newname is an existing directory, move the file into it."],
            ["mkdir dirname", "Create a new directory."],
            ["rmdir dirname", "Remove a directory. It must be empty for rmdir to work."],
            ["cp filename newname", "Copy a file. If newname is a directory, create a copy named filename inside it."],
            ["chmod modes filename", "Change permissions on a file."],
            ["chgrp group filename", "Change the group of a file."],
            ["chown user filename", "Change the owner of a file."],
            ["ln -s oldname newname", "Create a symbolic link, so oldname can also be accessed as newname."],
          ],
        },
        {
          type: "note",
          variant: "tip",
          title: "chown in one line",
          text: "To change the user from john to mike and the group from users to wheel for a file called foobar: chown mike:wheel foobar. Note that some systems do not support changing the group with chown; on those, use chgrp instead.",
        },
        {
          type: "para",
          text: "Symbolic links deserve a short explanation. A symbolic link is a special file that points to another file (the target), allowing the target to be accessed through the name of the special file. Similar functions exist in other operating systems under different names, such as shortcut or alias. For example, to make /etc/init.d/myservice accessible as /etc/rc2.d/S98myservice, you would run:",
        },
        { type: "command", cmd: "ln -s /etc/init.d/myservice /etc/rc2.d/S98myservice" },
        {
          type: "para",
          text: "Symbolic links can point to any type of file or directory and are mostly transparent to applications. UNIX also supports hard linking, which gives one file several different names (possibly in different directories) that are entirely equal — there is no concept of a target, because all names are equally valid for the file.",
        },
      ],
    },
    {
      id: "permissions",
      title: "Permissions: who can do what",
      blocks: [
        {
          type: "para",
          text: "This is the heart of Linux security basics, so take it slowly. In Linux, permissions are divided into three groups: user permissions apply to the owner of the file or directory; group permissions apply to members of the file's group; and other permissions apply to everyone else.",
        },
        {
          type: "para",
          text: "Every group contains three main permissions: read (r), write (w) and execute (x). For directories, the meanings shift slightly: read means you can list the contents, write means you can create or delete files inside, and execute means you can pass through the directory to reach things inside it.",
        },
        {
          type: "para",
          text: "To see permissions, use the ls command with the -l option. For example, ls -l foobar might show:",
        },
        {
          type: "code",
          lang: "text",
          code: `-rwxr-xr--  1 sammy  devs  4096 Jan 5 10:22 foobar
 │└┬┘└┬┘└┬┘
 │ │  │  └─ others:  r--   (read only)
 │ │  └──── group:   r-x   (read + execute)
 │ └─────── user:    rwx   (read + write + execute)
 └───────── first character: file type (- regular file, d directory, l symbolic link)`,
        },
        {
          type: "para",
          text: "Each group of permissions is three characters in the leftmost column. The very first character indicates the type of the file and is not a permission. The next three characters are the user permissions, the following three are the group permissions, and the final three are for others.",
        },
        { type: "heading", text: "Going deeper" },
        { type: "para", text: "Permissions can also be written as an octal number. Read is 4, write is 2, execute is 1; add them together for each group. So rwxr-xr-- is 744 (4+2+1, 4+1, 4). Common patterns worth memorizing: 755 for programs and directories you want everyone to use, 644 for ordinary files, 700 for private things." },
        {
          type: "table",
          caption: "Octal permission cheat sheet",
          headers: ["Number", "Permissions", "Typical use"],
          rows: [
            ["7", "rwx", "Full control"],
            ["6", "rw-", "Read and write"],
            ["5", "r-x", "Read and execute (no write)"],
            ["4", "r--", "Read only"],
            ["0", "---", "No access"],
            ["755", "rwxr-xr-x", "Programs, web content directories"],
            ["644", "rw-r--r--", "Ordinary readable files"],
            ["700", "rwx------", "Your private directory"],
          ],
        },
        { type: "command", cmd: "chmod 755 script.sh", explain: "Give the owner full control, everyone else read and execute." },
        { type: "command", cmd: "chmod u+x script.sh", explain: "Symbolic form: add execute permission for the user (u). g = group, o = others, a = all." },
        { type: "command", cmd: "chmod -R 755 /var/www/example.com", explain: "The -R option applies the change recursively to an entire directory tree." },
        {
          type: "note",
          variant: "warn",
          title: "Watch out for -R",
          text: "chmod -R and chown -R change everything under a directory. Double-check the path before pressing Enter — there is no undo.",
        },
        {
          type: "para",
          text: "A useful pair of questions from the lab exercises: how can you change the owner and group of an entire directory tree (a directory, its subdirectories and all files they contain) with a single command? The answer is chown -R mike:wheel dir. And what does execute permission mean on directories? It means the right to pass through the directory — to access files inside it by name — even if you cannot list them.",
        },
        {
          type: "quiz",
          questions: [
            {
              q: "A file shows permissions -rw-r--r--. What octal number is that?",
              options: ["644", "755", "600", "744"],
              answer: 0,
              explain: "rw- = 4+2 = 6 for the user, r-- = 4 for group, r-- = 4 for others: 644.",
            },
            {
              q: "What does execute (x) permission mean on a directory?",
              options: [
                "You can run the directory as a program",
                "You can pass through it to access files inside by name",
                "You can delete the directory itself",
                "Nothing — x only applies to files",
              ],
              answer: 1,
              explain: "On directories, x means you may traverse the directory to reach things inside it. Listing contents needs r; creating/deleting entries needs w.",
            },
            {
              q: "Which command makes /etc/init.d/myservice also accessible as /etc/rc2.d/S98myservice?",
              options: [
                "cp /etc/init.d/myservice /etc/rc2.d/S98myservice",
                "ln -s /etc/init.d/myservice /etc/rc2.d/S98myservice",
                "mv /etc/init.d/myservice /etc/rc2.d/S98myservice",
                "touch /etc/rc2.d/S98myservice",
              ],
              answer: 1,
              explain: "ln -s creates a symbolic link — a name that points to the target file, like a shortcut.",
            },
          ],
        },
      ],
    },
    {
      id: "shell",
      title: "The shell: bash, history and tab completion",
      blocks: [
        {
          type: "para",
          text: "The shell is the program responsible for interpreting the commands you type. On Linux the most common shell is bash, the Bourne Again Shell. Command history and command-line editing are the two shell features you should learn first.",
        },
        {
          type: "bullets",
          items: [
            "Command history: all (or at least many) of the commands you type are kept in a history. Browse it with the up and down arrows. When you find a command you want, press Enter to run it, or edit it first.",
            "Command-line editing: you can edit the current or previous command line. Ctrl+A jumps to the start of the line, Ctrl+E to the end, Ctrl+K deletes to the end of the line, Ctrl+W deletes the previous word.",
            "History search: press Ctrl+R, then type part of an earlier command — bash finds it for you.",
            "Tab completion: press Tab and bash completes the prefix of a command, file name or option for you. If the prefix is ambiguous, press Tab twice to see the options. This saves an enormous amount of typing.",
          ],
        },
        {
          type: "para",
          text: "Shell start-up scripts are files containing sequences of shell commands that run automatically. Typically they set up your environment when you log in — for example, adding directories to your PATH.",
        },
      ],
    },
    {
      id: "environment",
      title: "Environment variables",
      blocks: [
        {
          type: "para",
          text: "Environment variables are named values that every program you start from the shell inherits. The most important one is PATH: the list of directories the shell searches when you type a command name.",
        },
        { type: "command", cmd: "env", explain: "Display all environment variables. Look at what PATH is set to." },
        { type: "command", cmd: "echo $PATH", explain: "Print just the PATH variable. The $ prefix means 'the value of'." },
        { type: "command", cmd: "export PATH=$PATH:/home/sammy/bin", explain: "Add a directory to PATH. After export, the variable is available to any program started from this shell." },
        {
          type: "note",
          variant: "info",
          title: "Why PATH matters",
          text: "When you type ls, the shell looks through each directory in PATH, in order, until it finds an executable named ls. That is why commands 'just work' from anywhere — and why adding a directory to PATH makes your own scripts runnable by name.",
        },
      ],
    },
    {
      id: "processes",
      title: "Processes, pipes and redirection",
      blocks: [
        {
          type: "para",
          text: "A process is a running program. UNIX lets many processes run at once, each identified by a process ID (PID). Processes and terminals are connected: the process you start in a terminal is a child of that terminal's shell, and when you close the terminal, those processes usually receive a signal telling them to terminate.",
        },
        {
          type: "table",
          caption: "Process-related commands",
          headers: ["Command", "Purpose"],
          rows: [
            ["ps", "Show your own processes."],
            ["ps aux", "Show all processes on the system with details."],
            ["top", "Interactive, continuously updated view of running processes."],
            ["kill PID", "Send the terminate signal to a process."],
            ["kill -9 PID", "Send a signal that cannot be ignored — the last resort."],
            ["command &", "Run command in the background, so the terminal is free."],
            ["Ctrl+C", "Interrupt (terminate) the foreground process in the terminal."],
            ["Ctrl+Z", "Suspend the foreground process."],
          ],
        },
        {
          type: "para",
          text: "Signals are how UNIX talks to processes. Common ones include SIGTERM (polite request to terminate), SIGKILL (cannot be caught or ignored), SIGINT (what Ctrl+C sends) and SIGSTOP (suspend). Processes can choose how to respond to most signals, which is why kill -9 exists for the ones that refuse to cooperate.",
        },
        { type: "heading", text: "Going deeper" },
        {
          type: "para",
          text: "Redirection sends a command's output somewhere other than the screen. The > symbol redirects output to a file (overwriting it), >> appends to a file, and < feeds a file into a command's input. The | symbol is a pipe: it connects one command's output directly to the next command's input. This is how text processing tools become powerful in combination.",
        },
        {
          type: "code",
          lang: "bash",
          caption: "Redirection and pipes in action",
          code: `ls -l > listing.txt        # save output to a file (overwrite)
ls -l >> listing.txt       # append output to the file
sort < names.txt           # read input from a file
ps aux | grep apache       # pipe: find apache processes
cat access.log | grep "404" | sort | less   # a pipeline of filters`,
        },
        {
          type: "para",
          text: "The searching tools become truly useful in pipelines. grep prints lines matching a pattern, find locates files by name or properties, and awk can select and process columns of text. For example, grep apache /etc/passwd finds the apache user's line, and find /var/www -name \"*.html\" lists every HTML file under the web root.",
        },
        {
          type: "para",
          text: "Shell scripts put sequences of commands in a file so they run automatically. A script starts with a line like #!/bin/bash (the shebang, telling the system which interpreter to use). Make it executable with chmod +x, then run it like any command.",
        },
        {
          type: "code",
          lang: "bash",
          caption: "Your first shell script",
          code: `#!/bin/bash
# backup.sh - copy web content to a timestamped archive
echo "Backing up..."
tar -czf backup-$(date +%Y%m%d).tar.gz /var/www/html
echo "Done."`,
        },
        {
          type: "quiz",
          questions: [
            {
              q: "What does the pipe symbol | do?",
              options: [
                "Sends output to a file",
                "Connects one command's output to the next command's input",
                "Runs a command in the background",
                "Joins two filenames",
              ],
              answer: 1,
              explain: "A pipe chains commands together: the output of the left command becomes the input of the right one.",
            },
            {
              q: "Which command sends a signal that a process cannot catch or ignore?",
              options: ["kill PID", "kill -15 PID", "kill -9 PID", "Ctrl+Z"],
              answer: 2,
              explain: "kill -9 sends SIGKILL, which is delivered immediately and cannot be handled by the process.",
            },
          ],
        },
      ],
    },
    {
      id: "checklist",
      title: "Lab checklist and report",
      blocks: [
        {
          type: "para",
          text: "Your teacher will supply 25 questions during the lab. They draw on everything above: the command template, man pages, paths, the permission model, chown/chgrp/chmod exercises, symbolic links, environment variables, processes, pipes and the everyday commands. Answer them in a report and submit it at the end.",
        },
        {
          type: "bullets",
          items: [
            "Open a terminal and run pwd, ls, cd and cat until moving around feels natural.",
            "Read at least three man pages (start with man man, man ls, man chmod).",
            "Create a file, copy it, rename it, make a directory, create a symbolic link, then clean up with rm.",
            "Run ls -l on several files and decode the permission columns out loud.",
            "Change permissions with both octal (chmod 644) and symbolic (chmod u+x) forms.",
            "Use env to inspect your environment, and echo $PATH to see where commands come from.",
            "Practise the shell power moves: history arrows, Ctrl+R search, and tab completion.",
            "Build a small pipeline like ps aux | grep bash and explain what each stage does.",
          ],
        },
      ],
    },
  ],
};
