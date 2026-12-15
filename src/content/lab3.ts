import type { Lab } from "./types";

export const lab3: Lab = {
  slug: "openssl-encryption-hashing",
  order: 3,
  course: "CSE-478",
  number: "Lab 3",
  title: "Symmetric Encryption & Hashing with OpenSSL",
  tagline: "AES modes, ECB vs CBC on pictures, corrupted ciphertext, padding, digests and HMAC.",
  minutes: 120,
  color: "#34d399",
  icon: "lock",
  objectives: ["Perform symmetric encryption and hashing"],
  submission: [
    "A lab report containing the commands and reactions (and screenshots) as requested in each task, along with the files required to execute each command and generate the same output as in the report.",
  ],
  sections: [
    {
      id: "setup",
      title: "Setup: OpenSSL and the hex editor",
      blocks: [
        {
          type: "para",
          text: "In this lab you will perform symmetric encryption and hashing using OpenSSL, one of the most widely used crypto tools in the world. It is used by Internet web servers serving a majority of all websites. OpenSSL contains an open-source implementation of the SSL and TLS protocols; its core library, written in C, implements basic cryptographic functions and utility commands. You already know the idea from Lab 2 — now you get to drive a professional tool.",
        },
        {
          type: "para",
          text: "OpenSSL should be installed by default in Ubuntu. Check by typing openssl in a terminal. If you see a prompt like OpenSSL>, it is installed. Type q to quit that interactive mode. If it is missing, install it with sudo apt-get install openssl.",
        },
        { type: "command", cmd: "openssl", explain: "Check that OpenSSL is installed. You should see the OpenSSL> prompt. Type q to quit." },
        { type: "command", cmd: "sudo apt-get install openssl", explain: "Only needed if the check above fails." },
        {
          type: "para",
          text: "You will also need a hex editor — a program that lets you view and edit files byte by byte, shown in hexadecimal. Ubuntu ships with one called GHex. Check whether it is installed by running ghex, or by searching for it in the application launcher.",
        },
        { type: "command", cmd: "sudo apt-get install ghex", explain: "Install GHex if it is not on your system." },
        { type: "command", cmd: "ghex filename &", explain: "Open a file in GHex (the & runs it in the background so your terminal stays usable)." },
        {
          type: "para",
          text: "Open a text file with ghex and familiarise yourself with the window. The middle area shows the hexadecimal value of the file contents; the rightmost area shows the corresponding text. In the screenshot from the manual, a text file containing \"This is a testing text...\" has been opened.",
        },
        {
          type: "bullets",
          items: [
            "Count how many hex bytes are displayed in the middle area.",
            "Traverse the hex values with the arrow keys, or by clicking a position with the mouse.",
            "Change any byte simply by typing over its hex value.",
            "Jump to a specific byte position with Edit -> Goto Byte, typing either a decimal or hexadecimal value, then clicking OK.",
          ],
        },
        {
          type: "note",
          variant: "info",
          title: "Why a hex editor?",
          text: "Encrypted files are binary — they are not text and can break normal editors. A hex editor shows you the raw bytes, which is exactly what you need when inspecting ciphertext, flipping single bits, or repairing file headers. Some people prefer another hex editor called Bless; either tool works for this lab.",
        },
        {
          type: "para",
          text: "If you want to use the OpenSSL libraries in your own programs, you need the headers, libraries and manuals as well. On the course VM they are under /seed/openssl-1.0.1: read the INSTALL file first, then run ./config, make, make test, and sudo make install. For this lab, the openssl command line is all you need.",
        },
      ],
    },
    {
      id: "task1-modes",
      title: "Task 1 — AES encryption using different modes (2 marks)",
      blocks: [
        {
          type: "para",
          text: "Now you will play with various encryption algorithms and modes. The openssl enc command encrypts and decrypts files. Its manual pages are available with man openssl and man enc.",
        },
        {
          type: "code",
          lang: "bash",
          caption: "The general form of the openssl enc command",
          code: `openssl enc CIPHERTYPE -e -in plain.txt -out cipher.bin \\
      -K 00112233445566778889aabbccddeeff \\
      -iv 0102030405060708`,
        },
        {
          type: "para",
          text: "Replace CIPHERTYPE with a specific cipher type such as -aes-128-cbc, -aes-128-cfb or -bf-cbc. In this task you should try at least 3 different ciphers and three different modes. The meaning of the command-line options and the full list of supported cipher types are in \"man enc\".",
        },
        {
          type: "table",
          caption: "Common options of the openssl enc command",
          headers: ["Option", "Meaning"],
          rows: [
            ["-in <file>", "Input file"],
            ["-out <file>", "Output file"],
            ["-e", "Encrypt"],
            ["-d", "Decrypt"],
            ["-K / -iv", "Key / IV in hex is the next argument"],
            ["-[pP]", "Print the iv/key (then exit, if -P)"],
          ],
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Create a text file",
              detail: "Using gedit or nano, create a text file with several lines of text and save it as plain.txt.",
              command: "echo \"Some lines of text to encrypt.\" > plain.txt",
            },
            {
              title: "Step 2 — Encrypt with three different modes",
              detail: "For example AES-128 in CBC, CFB and OFB modes. Keep the key and IV the same across runs so you can compare outputs.",
              command: "openssl enc -aes-128-cbc -e -in plain.txt -out cipher_cbc.bin -K 00112233445566778889aabbccddeeff -iv 0102030405060708",
            },
            {
              title: "Step 3 — Repeat with other ciphers",
              detail: "Try at least 3 different ciphers in total (e.g. -aes-128-cfb, -aes-256-cbc, -bf-cbc) and note how the output differs.",
              command: "openssl enc -aes-128-cfb -e -in plain.txt -out cipher_cfb.bin -K 00112233445566778889aabbccddeeff -iv 0102030405060708",
            },
            {
              title: "Step 4 — Decrypt and verify",
              detail: "Decrypt each encrypted file back with the same key and IV and confirm you get the original text. This proves the encryption works.",
              command: "openssl enc -aes-128-cbc -d -in cipher_cbc.bin -out plain_back.txt -K 00112233445566778889aabbccddeeff -iv 0102030405060708",
            },
          ],
        },
        {
          type: "para",
          text: "In your report, add the commands you used to encrypt the files in three different modes, plus the three encrypted output files so your teacher can check.",
        },
      ],
    },
    {
      id: "task2-ecb-cbc",
      title: "Task 2 — Encryption mode: ECB vs CBC (3 marks)",
      blocks: [
        {
          type: "para",
          text: "The file pic_original.bmp contains a simple picture. You want to encrypt it so that people without the key cannot know what is in the picture. Encrypt the file using ECB (Electronic Code Book) and CBC (Cipher Block Chaining) modes, then do the following.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Encrypt the picture in both modes",
              detail: "Use openssl enc with -aes-128-ecb and -aes-128-cbc. ECB mode does not use an IV, so omit the -iv option for it.",
              command: "openssl enc -aes-128-ecb -e -in pic_original.bmp -out pic_ecb.bmp -K 00112233445566778889aabbccddeeff",
            },
            {
              title: "Step 2 — Repair the BMP headers",
              detail: "For a .bmp file, the first 54 bytes contain the header information about the picture. You have to set them correctly so the encrypted file can be treated as a legitimate .bmp file. Open both the original and the encrypted file in ghex and copy the first 54 header bytes from the original over the header of the encrypted picture.",
            },
            {
              title: "Step 3 — Display both encrypted pictures",
              detail: "Open pic_ecb.bmp and pic_cbc.bmp in any picture viewing software and compare them with the original.",
            },
            {
              title: "Step 4 — Explain what you observe",
              detail: "Can you derive any useful information about the original picture from the encrypted picture? Explain your observations in your report, and attach the encrypted images when you submit.",
            },
          ],
        },
        {
          type: "note",
          variant: "info",
          title: "What you should see (and why it matters)",
          text: "In the ECB-encrypted image, the silhouette of the original picture is still visible. ECB encrypts every 16-byte block independently with the same key, so identical plaintext blocks produce identical ciphertext blocks — the pattern survives. CBC chains each block with the previous ciphertext block, so the pattern disappears. This is the famous 'ECB penguin' effect, and it is the reason ECB is avoided for anything with structure.",
        },
      ],
    },
    {
      id: "task3-corruption",
      title: "Task 3 — Corrupted cipher text (3 marks)",
      blocks: [
        {
          type: "para",
          text: "To understand the properties of the various encryption modes, you will now corrupt one bit of a ciphertext and see how much damage it causes after decryption. Answer the questions below BEFORE you conduct the task, then find out whether your answer was right.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Create a text file",
              detail: "It must be at least 64 bytes long. gedit can show you the byte count.",
              command: "echo 'This is a long enough line of text for the corruption experiment...' > plain64.txt",
            },
            {
              title: "Step 2 — Encrypt it",
              detail: "Use the AES-128 cipher (any mode you are testing) and keep the key and IV safe.",
              command: "openssl enc -aes-128-cbc -e -in plain64.txt -out enc64.bin -K 00112233445566778889aabbccddeeff -iv 0102030405060708",
            },
            {
              title: "Step 3 — Corrupt one bit of the 30th byte",
              detail: "Open enc64.bin in ghex, go to byte 30 (Edit -> Goto Byte), and change one hex digit — for example flip 4A to 4B. That single bit is now wrong.",
            },
            {
              title: "Step 4 — Decrypt the corrupted file",
              detail: "Use the correct key and IV on the corrupted ciphertext.",
              command: "openssl enc -aes-128-cbc -d -in enc64.bin -out dec64.txt -K 00112233445566778889aabbccddeeff -iv 0102030405060708",
            },
          ],
        },
        {
          type: "para",
          text: "Repeat the experiment for ECB, CBC, CFB and OFB modes. Then answer, with the commands you used, the following questions:",
        },
        {
          type: "bullets",
          items: [
            "(1) How much information can you recover by decrypting the corrupted file, if the encryption mode is ECB, CBC, CFB or OFB respectively? Answer before you conduct the task, then check whether you were right.",
            "(2) Please explain why.",
            "(3) What are the implications of these differences?",
          ],
        },
        {
          type: "note",
          variant: "info",
          title: "The pattern to expect",
          text: "Corruption in one ciphertext block damages that block's plaintext and (in chained modes) leaks into the next block. In ECB only the one block is affected. In CBC the whole containing block is garbled but the next block loses only the corresponding bytes. In CFB and OFB — stream-like modes — corruption of one byte garbles exactly the aligned byte in this block and (CFB only) the next block. Add the answers to your report and attach the plain and encrypted files.",
        },
      ],
    },
    {
      id: "task4-padding",
      title: "Task 4 — Padding (3 marks)",
      blocks: [
        {
          type: "para",
          text: "For block ciphers, when the size of the plaintext is not a multiple of the block size, padding may be required. In this task, you will study the padding schemes by designing a small experiment.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Encrypt with each mode",
              detail: "Use ECB, CBC, CFB and OFB modes to encrypt a file (you can pick any cipher). Choose a plaintext whose length is NOT a multiple of 16 bytes so padding has somewhere to happen.",
              command: "openssl enc -aes-128-ecb -e -in short.txt -out short_ecb.bin -K 00112233445566778889aabbccddeeff",
            },
            {
              title: "Step 2 — Compare the output sizes",
              detail: "Run ls -l on all the outputs. Note which ciphertexts grew to a multiple of the 16-byte block size, and which stayed the same length as the plaintext.",
            },
            {
              title: "Step 3 — Peek at the padding bytes",
              detail: "Open a padded ciphertext's final block in ghex after decrypting... or simpler: decrypt with -nopad and look at the trailing bytes openssl would have added.",
              command: "openssl enc -aes-128-cbc -d -in short_cbc.bin -out raw.txt -nopad -K 00112233445566778889aabbccddeeff -iv 0102030405060708",
            },
          ],
        },
        {
          type: "para",
          text: "Report which modes have paddings and which ones do not, and for the modes that need padding, explain why. Add the commands you used for this experiment to your report and attach any files you created.",
        },
        {
          type: "note",
          variant: "info",
          title: "The rule of thumb",
          text: "ECB and CBC are block modes: they must process whole 16-byte blocks, so OpenSSL pads the last block (with PKCS#5/PKCS#7 padding — N bytes each of value N). CFB and OFB are stream-like modes: they transform byte by byte, so no padding is needed and the ciphertext is exactly the plaintext's length.",
        },
      ],
    },
    {
      id: "task5-digest",
      title: "Task 5 — Generating message digest (3 marks)",
      blocks: [
        {
          type: "para",
          text: "Now we switch from encryption to hashing. A one-way hash (message digest) turns any input into a fixed-size fingerprint. You can use the openssl dgst command to generate the hash value for a file. Manuals: man openssl and man dgst.",
        },
        {
          type: "code",
          lang: "bash",
          caption: "Generating a digest",
          code: `openssl dgst DGSTTYPE filename

# For example:
openssl dgst -md5    plain.txt
openssl dgst -sha1   plain.txt
openssl dgst -sha256 plain.txt`,
        },
        {
          type: "para",
          text: "Replace DGSTTYPE with a specific one-way hash algorithm such as -md5, -sha1 or -sha256. The supported algorithms are listed in man openssl.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Create a text file",
              detail: "Add some text and save it to a preferred location.",
              command: "echo 'Hash me please.' > hashme.txt",
            },
            {
              title: "Step 2 — Generate digests with at least 3 algorithms",
              detail: "Run openssl dgst with -md5, -sha1 and -sha256 on the same file. Each prints a fixed-length hash: 32 hex characters (128 bits) for MD5, 40 for SHA-1, 64 for SHA-256.",
            },
            {
              title: "Step 3 — Describe your observations",
              detail: "Note the digest lengths, and how completely the output changes between algorithms — even for the same input.",
            },
          ],
        },
        {
          type: "para",
          text: "In your report, add the commands used for this task and attach the generated hash for each algorithm, plus the text file itself.",
        },
      ],
    },
    {
      id: "task6-hmac",
      title: "Task 6 — Keyed hash and HMAC (3 marks)",
      blocks: [
        {
          type: "para",
          text: "In this task you generate a keyed hash (a MAC) for a file. An HMAC — keyed-hash message authentication code, or hash-based message authentication code — is a specific type of message authentication code involving a cryptographic hash function and a secret cryptographic key. It proves both integrity (the file did not change) and authenticity (someone with the key produced it).",
        },
        {
          type: "para",
          text: "OpenSSL supports the -hmac option with dgst (it is undocumented but works). The string after -hmac is the key.",
        },
        {
          type: "code",
          lang: "bash",
          caption: "Generating a keyed hash with HMAC-MD5",
          code: `openssl dgst -md5 -hmac "abcdefg" filename

# Try HMAC-SHA256 and HMAC-SHA1 too:
openssl dgst -sha256 -hmac "abcdefg" filename
openssl dgst -sha1    -hmac "abcdefg" filename`,
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Create a text file",
              detail: "Any file with some text in it will do.",
            },
            {
              title: "Step 2 — Generate keyed hashes",
              detail: "Produce HMAC-MD5, HMAC-SHA256 and HMAC-SHA1 for the file.",
            },
            {
              title: "Step 3 — Try several keys with different lengths",
              detail: "For example short keys like \"abc\", the 7-character \"abcdefg\", and a much longer one.",
            },
          ],
        },
        {
          type: "para",
          text: "Now answer the thinking question: do we have to use a key with a fixed size in HMAC? If so, what is the key size? If not, why?",
        },
        {
          type: "note",
          variant: "info",
          title: "The answer in brief",
          text: "No. HMAC accepts keys of any size. Internally it hashes keys longer than the hash block size down to a digest, and pads shorter keys with zeros. Any key length below the hash output size weakens security, but the algorithm itself never rejects a key for being the wrong size.",
        },
        {
          type: "para",
          text: "Add the commands and their corresponding HMACs to your report, and attach the text file.",
        },
      ],
    },
    {
      id: "task7-randomness",
      title: "Task 7 — The randomness of one-way hash (bonus 2 marks)",
      blocks: [
        {
          type: "para",
          text: "To understand the properties of one-way hash functions, do the following exercise for both MD5 and SHA256. It demonstrates the avalanche effect — a tiny input change causes a massive output change.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Create a text file",
              detail: "Any length will do.",
              command: "echo 'The quick brown fox.' > fox.txt",
            },
            {
              title: "Step 2 — Generate hash H1",
              detail: "Use a specific hash algorithm, for example SHA-256.",
              command: "openssl dgst -sha256 fox.txt   # note this hash as H1",
            },
            {
              title: "Step 3 — Flip one bit of the input file",
              detail: "You can achieve this with ghex: change a single hex digit of one byte — that is exactly one bit.",
            },
            {
              title: "Step 4 — Generate hash H2",
              detail: "Hash the modified file with the same algorithm. Record H2.",
              command: "openssl dgst -sha256 fox.txt   # this is now H2",
            },
            {
              title: "Step 5 — Compare",
              detail: "Observe whether H1 and H2 are similar, and describe what you find in the report.",
            },
          ],
        },
        {
          type: "para",
          text: "For the 2 bonus marks, write a short program that counts how many bits are the same between H1 and H2. Convert both hex digests to integers, XOR them, and count the zero bits — on average you should find roughly half the bits match, which is exactly what you would expect from random strings.",
        },
        {
          type: "code",
          lang: "python",
          caption: "Counting matching bits between two digests",
          code: `h1 = bytes.fromhex("9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08")
h2 = bytes.fromhex("b2a3f2e5d1c8...")   # paste your two digests here

different = sum(bin(a ^ b).count("1") for a, b in zip(h1, h2))
same = len(h1) * 8 - different
print(f"bits the same: {same} / {len(h1)*8}")`,
        },
        {
          type: "para",
          text: "Add the commands and the outputs of H1 and H2 to your report, along with the text file.",
        },
        {
          type: "playground",
          kind: "hash",
          title: "Hash playground — digests, HMAC and the avalanche effect",
        },
        {
          type: "quiz",
          questions: [
            {
              q: "You encrypt a picture in ECB mode and the image is still recognizable. Why?",
              options: [
                "AES is weak",
                "The key was too short",
                "ECB encrypts blocks independently, so identical plaintext blocks give identical ciphertext blocks and patterns survive",
                "The BMP header was not encrypted",
              ],
              answer: 2,
              explain: "ECB maps each 16-byte block with the same key and no chaining. Repetition in the plaintext becomes repetition in the ciphertext — the 'ECB penguin'.",
            },
            {
              q: "Which modes need padding when the plaintext is not a multiple of the block size?",
              options: [
                "CFB and OFB",
                "ECB and CBC",
                "All four modes",
                "None",
              ],
              answer: 1,
              explain: "ECB and CBC are pure block modes. CFB and OFB act like stream ciphers, byte-oriented, so they need no padding.",
            },
            {
              q: "You flip one bit of a 64-byte file, then hash it with SHA-256. What happens to the digest?",
              options: [
                "One bit of the digest changes",
                "The digest stays almost the same",
                "The digest changes completely — about half the output bits differ",
                "The hash fails",
              ],
              answer: 2,
              explain: "This is the avalanche effect. A one-bit input change should produce an unpredictable, completely different digest — like a new random value.",
            },
          ],
        },
      ],
    },
  ],
};
