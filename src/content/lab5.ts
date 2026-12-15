import type { Lab } from "./types";

export const lab5: Lab = {
  slug: "apache-tls",
  order: 6,
  course: "CSE-478",
  number: "Lab 5",
  title: "Securing Apache Web Server",
  tagline: "Become your own Certificate Authority, issue certificates, and turn on HTTPS in Apache.",
  minutes: 120,
  color: "#4ade80",
  icon: "shield",
  objectives: ["Set up a secure web server using Apache and digital certificates"],
  submission: ["Checkpoints that need to be shown to the course teacher."],
  sections: [
    {
      id: "https",
      title: "How HTTPS works (the short version)",
      blocks: [
        {
          type: "para",
          text: "The HTTP protocol has no security built into it. To handle this issue, a security overlay was introduced in the transport layer in 1994, known as Secure Sockets Layer (SSL). It was later transformed into Transport Layer Security (TLS). SSL/TLS uses cryptographic mechanisms to create a secure connection within an unprotected network such as the Internet.",
        },
        {
          type: "para",
          text: "You will study HTTPS in detail in the lecture, but here is the brief version you need for this lab. HTTPS (Hypertext Transfer Protocol over Secure Socket Layer) is syntactically identical to HTTP, but it incorporates an additional layer of security. SSL and TLS rely on the notion of a certificate to verify the identity of the server and establish an encrypted communication channel between the web browser and the web server.",
        },
        {
          type: "code",
          lang: "text",
          caption: "The HTTPS handshake, step by step",
          code: `1. Browser  ──► Server : "Let's do HTTPS. Here are the ciphers
                             and hash functions I support."
2. Server  ──► Browser : "I choose these."  +  its CERTIFICATE
                             (which contains the server's PUBLIC key)
3. Browser             : verifies the certificate's authenticity
4. Browser ──► Server  : a random secret, encrypted with the
                             server's public key
5. Server             : decrypts it with its PRIVATE key
6. Both               : now share a secret -> use SYMMETRIC
                             encryption for the rest of the session`,
        },
        {
          type: "para",
          text: "Notice the shape of that exchange: asymmetric crypto (the certificate and public key) is used only to establish a shared secret, and then fast symmetric encryption carries the actual traffic. That is exactly the hybrid scheme you measured in Lab 4 — RSA is slow, AES is fast, so real systems use each where it fits.",
        },
        {
          type: "para",
          text: "One of the crucial steps in setting up a secure web server is creating a digital certificate. That is what this lab is about.",
        },
      ],
    },
    {
      id: "ca",
      title: "Task 1 — Becoming a certificate authority",
      blocks: [
        {
          type: "para",
          text: "Before starting, make sure you can access the virtual hosts example.com and webserverlab.com that you configured in your first web lab — you will secure them today with TLS.",
        },
        {
          type: "para",
          text: "TLS depends on a Certificate Authority (CA): a trusted entity that issues digital certificates. A digital certificate certifies the ownership of a public key by the named subject of the certificate. A number of commercial CAs are treated as root CAs — VeriSign was the largest at the time of writing — and users pay them to get certificates issued.",
        },
        {
          type: "para",
          text: "In this lab you will not pay anyone. You will become a root CA yourself, and use it to issue certificates for your servers. Unlike other certificates, which are usually signed by another CA, a root CA's certificate is self-signed. Root CA certificates are usually pre-loaded into operating systems, browsers and other certificate-based software, and they are unconditionally trusted.",
        },
        {
          type: "para",
          text: "You will use OpenSSL, which you already know from Lab 3. Make sure openssl is installed (see the Lab 3 manual if needed). Create a folder for this task and cd into it — you will create a configuration file there.",
        },
        { type: "command", cmd: "mkdir ca-lab && cd ca-lab", explain: "Create and enter your working folder for this lab." },
        {
          type: "para",
          text: "The configuration file openssl.conf: to use OpenSSL for certificates you must have a configuration file, usually with the extension .cnf. It is used by three OpenSSL commands: ca, req and x509. You can get a copy of the standard one from /usr/lib/ssl/openssl.cnf. After copying it into your current directory, you need to create several sub-directories as specified in the configuration file — look at the [CA_default] section to see their names.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Copy the default configuration",
              command: "cp /usr/lib/ssl/openssl.cnf .",
            },
            {
              title: "Step 2 — Create the required structure",
              detail: "The [CA_default] section of openssl.cnf lists directories such as newcerts, plus two special files. For index.txt, simply create an empty file. For the serial file, put a single number in string format (e.g. 1000) in the file. Then generate the CA's self-signed certificate:",
              command: "mkdir demoCA && mkdir demoCA/newcerts && touch demoCA/index.txt && echo 1000 > demoCA/serial",
            },
            {
              title: "Step 3 — Generate the CA's self-signed certificate",
              detail: "You will be prompted for information and a password. Do not lose this password — you will need the passphrase every time you use this CA to sign certificates for others. Fill in the Country Name, Common Name and other fields when asked. The command writes two files: ca.key (the CA's private key) and ca.crt (the public-key certificate).",
              command: "openssl req -new -x509 -keyout ca.key -out ca.crt -config openssl.cnf",
            },
          ],
        },
        {
          type: "note",
          variant: "warn",
          title: "Directory layout matters",
          text: "If openssl ca later complains that it cannot find files, open openssl.cnf, read the [CA_default] section, and make sure every directory and file it names (dir, newcerts, index.txt, serial...) actually exists relative to where you run the command. This is the most common failure in this lab.",
        },
      ],
    },
    {
      id: "cert-example",
      title: "Issuing a certificate for example.com",
      blocks: [
        {
          type: "para",
          text: "Now that you are a root CA, you can sign certificates for your customers. Your first customer is a company called example.com. Getting a certificate from a CA takes three steps.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Generate the public/private key pair",
              detail: "The company first creates its own key pair. You will be asked for a password to protect the keys; they are stored in server.key.",
              command: "openssl genrsa -des3 -out server.key 1024",
            },
            {
              title: "Step 2 — Generate a Certificate Signing Request (CSR)",
              detail: "The CSR is what gets sent to the CA, who generates a certificate for the key — usually after ensuring the identity information in the CSR matches the server's true identity. Use example.com as the Common Name of the certificate request.",
              command: "openssl req -new -key server.key -out server.csr -config openssl.cnf",
            },
            {
              title: "Step 3 — Sign the CSR and generate the certificate",
              detail: "In the real world the CSR would go to a trusted CA. Here you use your own CA. If OpenSSL refuses to generate the certificate, it is very likely that the names in your request do not match those of the CA — fix that and re-issue the command.",
              command: "openssl ca -in server.csr -out server.crt -cert ca.crt -keyfile ca.key -config openssl.cnf",
            },
          ],
        },
        {
          type: "para",
          text: "The three files now on disk: server.key (the server's private key), server.csr (the signing request — safe to share) and server.crt (the signed certificate the server will present to browsers).",
        },
      ],
    },
    {
      id: "s-server",
      title: "Task 2 — Testing with OpenSSL's built-in web server",
      blocks: [
        {
          type: "para",
          text: "Before touching Apache, launch a simple web server with your certificate. OpenSSL ships one: the s_server command.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Combine key and certificate into one file",
              command: "cp server.key server.pem && cat server.crt >> server.pem",
            },
            {
              title: "Step 2 — Launch the server",
              detail: "By default it listens on port 4433; you can change that with the -accept option.",
              command: "openssl s_server -cert server.pem -www",
            },
          ],
        },
        {
          type: "para",
          text: "Now open https://example.com:4433/ in your browser. Most likely you will get an error. In Firefox it reads: \"example.com:4433 uses an invalid security certificate. The certificate is not trusted because the issuer certificate is unknown.\"",
        },
        {
          type: "para",
          text: "Read that message carefully — it is the whole point of the exercise. Had this certificate been issued by VeriSign, you would see no error, because VeriSign's certificate is very likely preloaded into Firefox's certificate repository already. Your certificate was signed by your own CA, and Firefox has never heard of your CA.",
        },
        {
          type: "para",
          text: "One option would be asking Mozilla to include your CA's certificate in Firefox, so everybody using Firefox could recognize your CA. That is how real CAs such as VeriSign got their certificates into Firefox. Unfortunately your CA does not have a large enough market for Mozilla to include it — so instead, you load ca.crt into Firefox manually:",
        },
        {
          type: "bullets",
          items: [
            "Open Preferences -> Advanced -> View Certificates. You will see a list of certificates already accepted by Firefox.",
            "Click Import and select your ca.crt file.",
            "Select the option \"Trust this CA to identify web sites\".",
            "Your CA's certificate now appears in Firefox's list of accepted certificates.",
            "Point the browser at https://example.com:4433 again — the error is gone.",
          ],
        },
        {
          type: "checkpoint",
          id: "lab5-cp1",
          marks: "5 marks",
          text: "Checkpoint 1: Show this to your course teacher and explain what is happening.",
        },
        {
          type: "para",
          text: "Since example.com points to 127.0.0.1 in your /etc/hosts, you can also use https://localhost:4433 to load a page from the OpenSSL server. Please do so, and describe and explain your observations — the browser warning will mention the certificate being for a different name, because the certificate's Common Name is example.com, not localhost. A certificate only vouches for the name written inside it.",
        },
        {
          type: "checkpoint",
          id: "lab5-cp2",
          marks: "5 marks",
          text: "Checkpoint 2: Follow the same instructions for webserverlab.com (new key, CSR with webserverlab.com as Common Name, sign it with your CA) and show your teacher.",
        },
      ],
    },
    {
      id: "apache-https",
      title: "Task 3 — Deploying HTTPS into Apache",
      blocks: [
        {
          type: "para",
          text: "Now deploy the HTTPS capability into Apache proper. First, stop the OpenSSL web server from the previous task (Ctrl+C in its terminal). Then add the following lines into the example configuration file /etc/apache2/sites-available/example.com.conf.",
        },
        {
          type: "code",
          lang: "apache",
          caption: "/etc/apache2/sites-available/example.com.conf — the HTTPS virtual host",
          code: `<IfModule mod_ssl.c>
<VirtualHost *:443>
  ServerAdmin admin@example.com
  ServerName example.com
  ServerAlias www.example.com
  DocumentRoot /var/www/example.com/html
  ErrorLog \${APACHE_LOG_DIR}/error.log
  CustomLog \${APACHE_LOG_DIR}/access.log combined

  SSLEngine on
  SSLCertificateFile /path/to/your.crt
  SSLCertificateKeyFile /path/to/your_private.key
</VirtualHost>
</IfModule>`,
        },
        {
          type: "para",
          text: "Point SSLCertificateFile at your server.crt and SSLCertificateKeyFile at server.key from Task 1 — use the full absolute paths of where you saved them. Keep your existing port-80 virtual host in the same file; both can coexist.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Enable the SSL module",
              detail: "Apache is quite modular: it supports additional modules that add functionality. The ssl module might not be enabled by default.",
              command: "sudo a2enmod ssl",
            },
            {
              title: "Step 2 — Test the configuration",
              detail: "If a syntax message is displayed on the terminal, everything is okay.",
              command: "sudo apache2ctl configtest",
            },
            {
              title: "Step 3 — Restart Apache",
              detail: "Then try to access https://example.com. If everything is properly configured, you should be able to view the webpage over HTTPS.",
              command: "sudo systemctl restart apache2",
            },
          ],
        },
        {
          type: "para",
          text: "If your browser is Firefox and it shows a warning, fix it by importing your CA certificate as described earlier. If you use Chrome and it shows a similar warning, you can also import the CA certificate from the Manage certificate option under the Advanced settings in Chrome.",
        },
        {
          type: "checkpoint",
          id: "lab5-cp3",
          marks: "5 marks",
          text: "Checkpoint 3: Access https://example.com in your browser and show it to your teacher.",
        },
        {
          type: "checkpoint",
          id: "lab5-cp4",
          marks: "5 marks",
          text: "Checkpoint 4: Set it up for webserverlab.com (same steps, new certificate). Access it via HTTPS and show it to your teacher.",
        },
        {
          type: "quiz",
          questions: [
            {
              q: "Why does the browser reject your certificate until you import ca.crt?",
              options: [
                "The certificate is expired",
                "The certificate was signed by a CA the browser does not know or trust",
                "1024-bit RSA keys are too small for modern browsers",
                "Apache is not running",
              ],
              answer: 1,
              explain: "Trust is the whole game. A certificate chain must end at a root CA the browser already trusts — either one shipped with the browser (like VeriSign) or one you imported yourself.",
            },
            {
              q: "What are the three steps a company goes through to get a certificate from a CA?",
              options: [
                "Pay, sign, install",
                "Generate a key pair, generate a CSR, have the CA sign the CSR",
                "Install Apache, enable SSL, restart",
                "Hash, encrypt, verify",
              ],
              answer: 1,
              explain: "Key pair first (private key stays private), then the CSR carries the public key and identity to the CA, and the CA's signature turns it into a certificate.",
            },
          ],
        },
      ],
    },
  ],
};
