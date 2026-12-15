import type { Lab } from "./types";

export const weblab1: Lab = {
  slug: "apache-web-server",
  order: 5,
  course: "CSE-446",
  number: "Web Lab 1",
  title: "Apache Web Server Installation & Maintenance",
  tagline: "Install Apache, manage the service, host several websites on one server with virtual hosts.",
  minutes: 120,
  color: "#fb923c",
  icon: "server",
  objectives: ["Install, administer and maintain an Apache web server"],
  submission: ["Checkpoints that need to be shown to the course teacher."],
  sections: [
    {
      id: "install",
      title: "Task 1 — Setting up an Apache web server",
      blocks: [
        {
          type: "para",
          text: "Apache is the most widely used web server in the world, and one of the most widely used open source projects in the world. You may have already used it inside a LAMP stack — but most people use it as-is without understanding what happens underneath. In this lab we do things differently, so you learn how to control a web server and host several websites on a single machine.",
        },
        {
          type: "para",
          text: "This task follows the tutorial from DigitalOcean: https://www.digitalocean.com/community/tutorials/how-to-install-the-apache-web-server-on-ubuntu-18-04. Apache is available in Ubuntu's default software repositories, so you can install it with the standard package tools.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Install Apache",
              detail: "First update the local package index to reflect the latest upstream changes. If apt is not recognised as a command, try apt-get instead of apt. Then install the apache2 package; apt will pull in all required dependencies.",
              command: "sudo apt update && sudo apt install apache2",
            },
            {
              title: "Step 2 — Adjust the firewall",
              detail: "To test Apache you need to allow outside access to the default web ports. During installation, Apache registers itself with UFW and provides application profiles. List them with sudo ufw app list. You will see Apache (port 80 only), Apache Full (ports 80 and 443), Apache Secure (port 443 only) and OpenSSH.",
              command: "sudo ufw app list",
            },
            {
              title: "Step 3 — Enable the Apache profile",
              detail: "It is recommended to enable the most restrictive profile that still allows the traffic you configured. Since SSL is not set up yet in this guide, allow traffic on port 80 only. Verify with sudo ufw status — HTTP traffic should now show as allowed.",
              command: "sudo ufw allow 'Apache'",
            },
            {
              title: "Step 4 — Check your web server",
              detail: "At the end of installation, Ubuntu starts Apache. Check with systemd that the service is running. The best test, though, is to request a page.",
              command: "sudo systemctl status apache2",
            },
          ],
        },
        {
          type: "para",
          text: "You can confirm Apache is working by opening your machine's IP address — or simply localhost (127.0.0.1) — in a browser. Let us also use webserverlab.com as our own domain name. To make the computer recognise it, add an entry to /etc/hosts that maps the domain to the local machine. This is exactly how the public DNS system works, just on your own computer.",
        },
        { type: "command", cmd: "echo '127.0.0.1 webserverlab.com' | sudo tee -a /etc/hosts", explain: "Map webserverlab.com to localhost so the browser can resolve the name." },
        {
          type: "para",
          text: "Now enter http://webserverlab.com (or http://localhost or http://127.0.0.1 or http://your_ip_address) in the browser's address bar. In Ubuntu you can retrieve your IP address with the ifconfig command. You should see the default Apache landing page — that page indicates Apache is working correctly, and it includes basic information about important Apache files and directories.",
        },
        { type: "checkpoint", id: "wl1-cp1", marks: "2 Marks", text: "Checkpoint 1: Show the default Apache page to your course teacher." },
      ],
    },
    {
      id: "manage",
      title: "Managing the Apache process",
      blocks: [
        {
          type: "para",
          text: "Now that the server is running, here are the basic management commands you will use for the rest of this course. You used systemctl in Lab 1 for processes — these are the Apache-specific uses of the same tool.",
        },
        {
          type: "table",
          caption: "Apache service management commands",
          headers: ["Command", "What it does"],
          rows: [
            ["sudo systemctl stop apache2", "Stop the web server."],
            ["sudo systemctl start apache2", "Start the web server when it is stopped."],
            ["sudo systemctl restart apache2", "Stop and then start the service again — needed after most configuration changes."],
            ["sudo systemctl reload apache2", "Reload configuration without dropping connections — often enough for config changes."],
            ["sudo systemctl disable apache2", "Stop Apache from starting automatically when the server boots."],
            ["sudo systemctl enable apache2", "Re-enable starting at boot."],
          ],
        },
      ],
    },
    {
      id: "vhosts",
      title: "Task 2 — Setting up virtual hosts",
      blocks: [
        {
          type: "para",
          text: "Virtual hosts (similar to server blocks in Nginx) let one Apache server host more than one domain. We will set up a domain called example.com. Apache has one server block enabled by default serving documents from /var/www/html. That works for a single site, but it becomes unwieldy when hosting multiple sites — so instead of modifying /var/www/html, we create a separate directory structure within /var/www for example.com, leaving /var/www/html in place as the default.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Create the directory for example.com",
              detail: "Use the -p flag to create any necessary parent directories.",
              command: "sudo mkdir -p /var/www/example.com/html",
            },
            {
              title: "Step 2 — Assign ownership",
              detail: "Use the $USER environmental variable so that your current user owns the directory. The permissions should be correct if you have not modified your umask value, but you can make sure with chmod.",
              command: "sudo chown -R $USER:$USER /var/www/example.com/html && sudo chmod -R 755 /var/www/example.com",
            },
            {
              title: "Step 3 — Create a sample index page",
              detail: "Create the page with nano or your favourite editor.",
              command: "nano /var/www/example.com/html/index.html",
            },
          ],
        },
        {
          type: "code",
          lang: "html",
          caption: "/var/www/example.com/html/index.html",
          code: `<html>
  <head>
    <title>Welcome to Example.com!</title>
  </head>
  <body>
    <h1>Success! The example.com server block is working!</h1>
  </body>
</html>`,
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 4 — Create the virtual host file",
              detail: "Do not modify the default file /etc/apache2/sites-available/000-default.conf directly. Make a new one for the domain.",
              command: "sudo nano /etc/apache2/sites-available/example.com.conf",
            },
          ],
        },
        {
          type: "code",
          lang: "apache",
          caption: "/etc/apache2/sites-available/example.com.conf",
          code: `<VirtualHost *:80>
  ServerAdmin admin@example.com
  ServerName example.com
  ServerAlias www.example.com
  DocumentRoot /var/www/example.com/html
  ErrorLog \${APACHE_LOG_DIR}/error.log
  CustomLog \${APACHE_LOG_DIR}/access.log combined
</VirtualHost>`,
        },
        {
          type: "para",
          text: "Notice what changed: DocumentRoot points to the new directory, and ServerAdmin is an email the site administrator can access. Two new directives matter here — ServerName establishes the base domain that should match this virtual host, and ServerAlias defines further names that should match as if they were the base name.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 5 — Enable the site and disable the default",
              detail: "Use the a2ensite tool to enable your file, and a2dissite to disable the default site defined in 000-default.conf.",
              command: "sudo a2ensite example.com.conf && sudo a2dissite 000-default.conf",
            },
            {
              title: "Step 6 — Test for configuration errors",
              detail: "If you see \"Syntax OK\" in the output, it is properly configured.",
              command: "sudo apache2ctl configtest",
            },
            {
              title: "Step 7 — Restart Apache",
              detail: "Restart to implement your changes, then navigate to http://example.com (remember the /etc/hosts entry) — you should see your new page.",
              command: "sudo systemctl restart apache2",
            },
          ],
        },
        { type: "checkpoint", id: "wl1-cp2", marks: "5 Marks", text: "Checkpoint 2: Show the example.com page served by your virtual host." },
        {
          type: "para",
          text: "Now an experiment to test your understanding. Run sudo a2ensite example.com.conf again, restart Apache, and navigate to http://webserverlab.com. Observe what happens and think about why. Then try http://127.0.0.1 — what happened, and why? The key: with the default site disabled, Apache falls back to whichever virtual host matches first, and requests that match no ServerName get served by the first defined site. Being able to explain this behaviour is the point of the exercise.",
        },
        { type: "checkpoint", id: "wl1-cp3", marks: "4 Marks", text: "Checkpoint 3: Show your teacher and explain what is happening with webserverlab.com and 127.0.0.1." },
        {
          type: "para",
          text: "Finally, disable the default configuration so that webserverlab.com and example.com all point to the virtual server domains. Test both domains work in your browser.",
        },
        { type: "heading", text: "Multiple virtual hosts" },
        {
          type: "para",
          text: "Repeat all the steps above to set up another virtual host for the domain anothervhost.com, with a different HTML file containing different content. The process is identical: create the directory, create an index.html, create a .conf file, a2ensite, configtest, restart, and add the domain to /etc/hosts if you want to reach it by name.",
        },
        { type: "checkpoint", id: "wl1-cp4", marks: "4 Marks", text: "Checkpoint 4: Show the anothervhost.com virtual host to your course teacher." },
      ],
    },
    {
      id: "files",
      title: "Know your way around: important Apache files and directories",
      blocks: [
        {
          type: "para",
          text: "Take a few minutes — not more than ten — to familiarise yourself with these locations. Keep them for future reference; the next two security labs live almost entirely inside them.",
        },
        {
          type: "table",
          caption: "Content and configuration locations",
          headers: ["Path", "What it is"],
          rows: [
            ["/var/www/html", "The actual web content, served out of this directory by default. Changeable via Apache configuration files."],
            ["/etc/apache2", "The Apache configuration directory. All configuration files reside here."],
            ["/etc/apache2/apache2.conf", "The main Apache configuration file. Modify it for global changes; it is responsible for loading many of the other files in the configuration directory."],
            ["/etc/apache2/ports.conf", "Specifies the ports Apache listens on. By default port 80, plus port 443 when a module providing SSL is enabled."],
            ["/etc/apache2/sites-available/", "Where per-site virtual hosts are stored. Apache will not use them unless they are linked into sites-enabled — typically with the a2ensite command."],
            ["/etc/apache2/sites-enabled/", "Where enabled per-site virtual hosts live. Apache reads these when it starts or reloads."],
            ["/etc/apache2/conf-available/ and conf-enabled/", "Same relationship as sites-available/enabled, but for configuration fragments that do not belong in a virtual host. Enable with a2enconf, disable with a2disconf."],
            ["/etc/apache2/mods-available/ and mods-enabled/", "Available and enabled modules. Files ending in .load contain fragments to load modules; .conf files configure them. Enable/disable with a2enmod and a2dismod."],
          ],
        },
        {
          type: "table",
          caption: "Server logs",
          headers: ["Path", "What it is"],
          rows: [
            ["/var/log/apache2/access.log", "By default, every request to your web server is recorded here unless configured otherwise."],
            ["/var/log/apache2/error.log", "All errors are recorded here. The LogLevel directive specifies how much detail the error logs contain."],
          ],
        },
        {
          type: "note",
          variant: "tip",
          title: "The a2* command family",
          text: "Notice the pattern: a2enmod / a2dismod (modules), a2ensite / a2dissite (sites), a2enconf / a2disconf (config fragments). 'a2' is Apache 2, 'en'/'dis' is enable/disable. They never edit files — they only create or remove symlinks between the available and enabled directories, exactly like the ln -s you learned in Lab 1.",
        },
      ],
    },
    {
      id: "dynamic",
      title: "Task 3 — Hosting a dynamic website with HTML and JavaScript",
      blocks: [
        {
          type: "para",
          text: "In this task you will host two simple dynamic websites using just HTML and JavaScript. Each website consists of HTML forms accepting two or three values from users, and you will use only JavaScript to handle the submitted inputs — no server-side language.",
        },
        {
          type: "para",
          text: "An exemplary tutorial on using JavaScript for handling HTML forms is at https://www.javaworld.com/article/2077176/scripting-jvm-languages/using-javascript-and-forms.html. Other tutorials are available online as well. The pattern to remember: give your form an id, attach a submit event handler in JavaScript, read the input values, compute something, and write the result into the page.",
        },
        {
          type: "code",
          lang: "html",
          caption: "A minimal dynamic page — adapt this idea for your two sites",
          code: `<html>
  <head><title>Simple Calculator</title></head>
  <body>
    <h1>Add two numbers</h1>
    <form id="calc">
      <input id="a" type="number" placeholder="first number">
      <input id="b" type="number" placeholder="second number">
      <button type="submit">Add</button>
    </form>
    <p id="result">Result appears here</p>
    <script>
      document.getElementById("calc").addEventListener("submit", function (e) {
        e.preventDefault();                      // stop the page reloading
        var a = parseFloat(document.getElementById("a").value);
        var b = parseFloat(document.getElementById("b").value);
        document.getElementById("result").textContent = "Result: " + (a + b);
      });
    </script>
  </body>
</html>`,
        },
        {
          type: "para",
          text: "Deploy one dynamic page in each of your virtual hosts (for example a calculator in example.com and a different tool in webserverlab.com), reload the pages in the browser, and test that the JavaScript reacts to your form input.",
        },
        { type: "checkpoint", id: "wl1-cp5", marks: "5 Marks", text: "Checkpoint 5: Deploy two dynamic websites in two virtual hosts and show them to your course teacher." },
        {
          type: "quiz",
          questions: [
            {
              q: "What is the difference between sites-available and sites-enabled?",
              options: [
                "available files are read at boot; enabled files at runtime",
                "sites-available stores virtual host files; Apache only uses them once they are linked into sites-enabled (via a2ensite)",
                "They are identical directories",
                "enabled is for HTTPS sites only",
              ],
              answer: 1,
              explain: "Apache reads sites-enabled when it starts or reloads. a2ensite creates a symlink from sites-available into sites-enabled — a symbolic link, just like Lab 1.",
            },
            {
              q: "What does the ServerName directive in a virtual host do?",
              options: [
                "Sets the admin's email",
                "Establishes the base domain that matches this virtual host definition",
                "Chooses the document root",
                "Enables the module",
              ],
              answer: 1,
              explain: "ServerName is the domain this virtual host answers to; ServerAlias adds further names that should match as well.",
            },
          ],
        },
      ],
    },
  ],
};
