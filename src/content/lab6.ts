import type { Lab } from "./types";

export const lab6: Lab = {
  slug: "apache-authentication",
  order: 7,
  course: "CSE-478",
  number: "Lab 6",
  title: "Securing Apache Web Server — 2",
  tagline: "Force HTTPS redirects, password-protect your site with .htpasswd, then move authentication into MySQL.",
  minutes: 120,
  color: "#f87171",
  icon: "user",
  objectives: ["Secure an Apache web server using different authentication mechanisms"],
  submission: ["Three checkpoints."],
  sections: [
    {
      id: "intro",
      title: "Where we are: from encrypted to protected",
      blocks: [
        {
          type: "para",
          text: "In Lab 5 you created a web server that supports HTTPS. But there was no authentication mechanism — anyone could access the website. In real life you often need to add authentication to support access control. In this lab you extend Lab 5 with two of Apache's built-in mechanisms.",
        },
        {
          type: "para",
          text: "In real deployments you would usually use third-party plug-ins or write your own mechanism in a server-side language. However, Apache also provides simple built-in basic authentication, and that is what you will explore here: one lab task per mechanism, three checkpoints in total.",
        },
      ],
    },
    {
      id: "task1-redirect",
      title: "Task 1 — Redirect all HTTP traffic to HTTPS (5 marks)",
      blocks: [
        {
          type: "para",
          text: "In Lab 5 you created an HTTPS profile for example.com. But the HTTP profile still exists — anyone can still reach http://example.com over plain, unencrypted HTTP. Try it to confirm. To fully secure the site, you must ensure nobody can use HTTP. For this you use a specific module of Apache called mod_rewrite.",
        },
        {
          type: "para",
          text: "mod_rewrite (https://httpd.apache.org/docs/current/mod/mod_rewrite.html) can redirect a user from one URL to another, or from one port to another. You will redirect from HTTP's default port 80 to HTTPS's default port 443 — so even when a user tries http://example.com, Apache itself sends them to https://example.com.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Enable mod_rewrite",
              detail: "You can use the a2enmod command to enable a module and a2dismod to disable one.",
              command: "sudo a2enmod rewrite",
            },
            {
              title: "Step 2 — Edit the port-80 virtual host",
              detail: "Look in /etc/apache2/sites-enabled to find the configuration file for port 80 for example.com (if unsure, check the web lab manual again). Add these lines inside the VirtualHost block for port 80.",
              code: `RewriteEngine On
RewriteCond %{HTTPS} !=on
RewriteRule ^/?(.*) https://%{SERVER_NAME}/$1 [R,L]`,
            },
            {
              title: "Step 3 — Test the Apache configuration",
              command: "sudo apache2ctl configtest",
            },
            {
              title: "Step 4 — Restart Apache",
              command: "sudo systemctl restart apache2",
            },
            {
              title: "Step 5 — Test in the browser",
              detail: "Type http://example.com — you should be redirected automatically to https://example.com. When this works, show your teacher to tick off the first checkpoint.",
            },
          ],
        },
        {
          type: "note",
          variant: "info",
          title: "Reading the rewrite rules",
          text: "RewriteEngine On switches the module on. The RewriteCond fires whenever the connection is NOT already HTTPS. The RewriteRule then rebuilds the URL with https:// and the original path ($1 captures it), and [R,L] means issue an external Redirect and stop processing (Last).",
        },
      ],
    },
    {
      id: "task2-htpasswd",
      title: "Task 2 — Basic authentication with .htpasswd (7 marks)",
      blocks: [
        {
          type: "para",
          text: "Now add a rudimentary authentication mechanism, so not everyone can access your site — only properly authenticated users. There are a couple of ways to do this; here you use an authentication file, called .htpasswd, containing the names and hashed passwords of allowed users.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Add users",
              detail: "The -c option is used to create the first user (it creates the file). To add more users later, skip that option — otherwise you would overwrite the file and lose the first user.",
              command: "sudo htpasswd -c /etc/apache2/.htpasswd username",
            },
            {
              title: "Step 2 — Add a second user",
              detail: "Same command without -c.",
              command: "sudo htpasswd /etc/apache2/.htpasswd seconduser",
            },
            {
              title: "Step 3 — Inspect the file",
              detail: "You will see the usernames with their corresponding hashed passwords (never plain text).",
              command: "cat /etc/apache2/.htpasswd",
            },
          ],
        },
        {
          type: "code",
          lang: "text",
          caption: "What .htpasswd looks like",
          code: `sammy:$apr1$lzxsIfXG$tmCvCfb49vpPFwKGVsuYz.
another_user:$apr1$p1E9MeAf$kiAhneUwr.MhAE2kKGYHK.`,
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 4 — Require authentication in the HTTPS virtual host",
              detail: "Add the following into your HTTPS configuration file for example.com.",
              code: `<Directory "/var/www/html">
    AuthType Basic
    AuthName "Restricted Content"
    AuthUserFile /etc/apache2/.htpasswd
    Require valid-user
</Directory>`,
            },
            {
              title: "Step 5 — Restart Apache",
              command: "sudo systemctl restart apache2",
            },
            {
              title: "Step 6 — Test",
              detail: "Visit https://example.com. The browser should prompt for a username and password. Provide one of the pairs you created. If you can access the site, show your teacher to tick off the second checkpoint.",
            },
          ],
        },
        {
          type: "note",
          variant: "info",
          title: "What the directives mean",
          text: "AuthType Basic selects HTTP Basic authentication. AuthName is the message shown in the login box (the realm). AuthUserFile points at your password file. Require valid-user means any user listed in the file may enter, as long as their password matches. You could also name specific users: Require user sammy.",
        },
      ],
    },
    {
      id: "task3-mysql",
      title: "Task 3 — Database authentication with MySQL (8 marks)",
      blocks: [
        {
          type: "para",
          text: "The basic mechanism from Task 2 works, but it is not very convenient to manage. Modern web servers often rely on a database to authenticate users. In this task you build exactly that: user accounts live in MySQL, and Apache checks them there.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Install MySQL and the Apache database connector",
              detail: "You might be required to submit a password for root during installation — use cse for this. (The third package name in the manual appears as written; if apt cannot find it, try libaprutil1-dbd-mysql.)",
              command: "sudo apt-get update && sudo apt-get install mysql-server && sudo apt-get install libaprutil1-dbd-mysql",
            },
            {
              title: "Step 2 — Configure MySQL",
              detail: "Select 'no' for every option except the last, when you are prompted to reload the privilege table. Remember: in a production environment you would choose more sensible options per your organisation's policy — don't choose all 'no's in production.",
              command: "mysql_secure_installation",
            },
            {
              title: "Step 3 — Check the service",
              detail: "If the service shows as running, proceed.",
              command: "systemctl status mysql.service",
            },
            {
              title: "Step 4 — Log in to MySQL",
              detail: "Enter the root password (cse) when prompted.",
              command: "mysql -u root -p",
            },
            {
              title: "Step 5 — Create the database",
              detail: "Run this in the MySQL console.",
              code: "CREATE DATABASE apache;",
            },
            {
              title: "Step 6 — Select the database",
              code: "use apache;",
            },
            {
              title: "Step 7 — Create the users table",
              code: "CREATE TABLE users (username VARCHAR(30) PRIMARY KEY, password VARCHAR(512) NOT NULL);",
            },
            {
              title: "Step 8 — Create a hashed password and add a user",
              detail: "Never store a plain password in your database. In a separate terminal, create a hashed password for a user called sammy (change sammys_password to whatever you want). You will see output like sammy:{SHA}tk7HEH6Wo7SKT6+3FHCgiGnJ6dA= — copy everything after the colon (the part starting with {SHA}).",
              command: "htpasswd -bns sammy sammys_password",
            },
            {
              title: "Step 9 — Insert the user into MySQL",
              detail: "Back in the MySQL console, paste the hash you copied. Then repeat the previous two steps to add another user called alice.",
              code: "INSERT INTO users VALUES ('sammy', '{SHA}+9C5w2dyQYmbrXe+Sdy7aUcafvU=');",
            },
            {
              title: "Step 10 — Enable Apache's database authentication modules",
              command: "sudo a2enmod dbd && sudo a2enmod authn_dbd && sudo a2enmod socache_shmcb && sudo a2enmod authn_socache",
            },
            {
              title: "Step 11 — Replace the Task 2 configuration",
              detail: "Get rid of what you added in Step 4 of Task 2 and replace it with the following in your HTTPS virtual host configuration.",
            },
          ],
        },
        {
          type: "code",
          lang: "apache",
          caption: "MySQL-backed basic authentication for Apache",
          code: `DBDriver mysql
DBDParams "dbname=apache user=root pass=cse"
DBDMin 4
DBDKeep 8
DBDMax 20
DBDExptime 300
<Directory "/var/www/html">
    AuthType Basic
    AuthName "My Server"
    AuthBasicProvider socache dbd
    AuthnCacheProvideFor dbd
    AuthnCacheContext my-server
    Require valid-user
    AuthDBDUserPWQuery "SELECT password FROM users WHERE username = %s"
</Directory>`,
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 12 — Restart Apache and test",
              detail: "Visit https://example.com. When prompted, provide a username and password that exist in your MySQL table. If everything works, you can access the page — show your teacher to tick off the final checkpoint.",
              command: "sudo systemctl restart apache2",
            },
          ],
        },
        {
          type: "note",
          variant: "info",
          title: "How Apache finds the password",
          text: "The magic line is AuthDBDUserPWQuery. When a visitor logs in, Apache takes the submitted username, substitutes it for %s in the SQL query, runs it against MySQL, and compares the returned hash with the hash of the typed password. The socache settings cache successful lookups so the database is not queried for every single request.",
        },
        {
          type: "note",
          variant: "warn",
          title: "Basic auth over plain HTTP is unsafe",
          text: "HTTP Basic authentication sends credentials in a way that is trivially decodable. That is exactly why Task 1's redirect to HTTPS comes first — Basic auth is only acceptable when the transport is encrypted. This lab puts the pieces together in the right order deliberately.",
        },
        {
          type: "quiz",
          questions: [
            {
              q: "What does the RewriteCond %{HTTPS} !=on line accomplish?",
              options: [
                "Enables encryption",
                "Makes the following rewrite rule apply only when the connection is NOT already HTTPS",
                "Blocks port 443",
                "Creates the SSL certificate",
              ],
              answer: 1,
              explain: "The condition guards the rule: only plain-HTTP requests get rewritten to https://. HTTPS requests are left alone, avoiding a redirect loop.",
            },
            {
              q: "In the MySQL setup, what does AuthDBDUserPWQuery do?",
              options: [
                "Creates the users table",
                "Hashes the password",
                "Runs a SQL query with the submitted username to fetch the stored password hash for comparison",
                "Caches the database",
              ],
              answer: 2,
              explain: "Apache substitutes the username for %s, runs SELECT password FROM users WHERE username = %s, and compares the result with the hash of what the user typed.",
            },
            {
              q: "Why must Task 1 (the HTTPS redirect) come before Tasks 2 and 3 are safe?",
              options: [
                "MySQL only works over HTTPS",
                "Basic authentication transmits credentials in an easily decodable form, so it needs an encrypted transport",
                "htpasswd files require TLS",
                "It is just tradition",
              ],
              answer: 1,
              explain: "Basic auth credentials are only base64-encoded on the wire. Without TLS they can be read by anyone on the path — so force HTTPS first.",
            },
          ],
        },
      ],
    },
  ],
};
