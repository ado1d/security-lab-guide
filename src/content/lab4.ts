import type { Lab } from "./types";

export const lab4: Lab = {
  slug: "programming-crypto",
  order: 4,
  course: "CSE-478",
  number: "Lab 4",
  title: "Programming Symmetric & Asymmetric Crypto",
  tagline: "Write one program that does AES, RSA, signatures and SHA-256 — and measure how fast each operation runs.",
  minutes: 150,
  color: "#a78bfa",
  icon: "code",
  objectives: ["Program symmetric & asymmetric cryptography and study their operations"],
  submission: [
    "Your program.",
    "Any other files required to execute the program (including the generated key files).",
    "A lab report detailing how to execute your program and the options it has.",
    "Your report must contain the link(s) of the website(s) from where you gathered any code snippets used. Failing to do so is heavily penalised.",
  ],
  sections: [
    {
      id: "overview",
      title: "What you are building",
      blocks: [
        {
          type: "para",
          text: "In your previous labs you did encryption and decryption with the state-of-the-art tool OpenSSL. Useful as it is, OpenSSL does not reveal the exact mechanisms behind the crypto operations. In this lab you will code a single program that does them yourself, in any language you like — Python, Java, C++ and so on. You will also measure and study the execution time of each operation.",
        },
        {
          type: "para",
          text: "The program must be driven from the command line, much like openssl. When it starts, it offers a menu of functionalities, and the user chooses them one after another. Here is the full requirements list from the manual:",
        },
        {
          type: "bullets",
          items: [
            "AES encryption/decryption with two key lengths, 128 and 256 bits, and two modes, ECB and CFB (5 marks).",
            "RSA encryption and decryption (4 marks).",
            "RSA signature (4 marks).",
            "SHA-256 hashing (3 marks).",
            "Execution-time measurement of each operation (4 marks).",
          ],
        },
        {
          type: "para",
          text: "The rules the manual sets for keys and files:",
        },
        {
          type: "bullets",
          items: [
            "Keys must be generated the first time and stored in files. The program then reads keys from those files whenever it needs them.",
            "For encryption: the program encrypts a file and stores the encrypted result in a file, then uses that encrypted file to decrypt and displays the result on the console.",
            "For RSA signature: the signature is generated for a file and stored in another file. During verification, the content file and the signature file are passed for verification.",
            "For hashing: the program generates and displays a SHA-256 hash of a file on the console.",
          ],
        },
        {
          type: "note",
          variant: "tip",
          title: "Python is the easiest path",
          text: "The manual links tutorials for Java (tutorials.jenkov.com/java-cryptography) and Python (laurentluce.com — Python and cryptography with PyCrypto). We use Python with the cryptography library below because it is clean and well documented. Whatever you use, credit your sources in the report.",
        },
      ],
    },
    {
      id: "setup",
      title: "Setting up Python and the cryptography library",
      blocks: [
        {
          type: "para",
          text: "Install the cryptography package once, then every algorithm you need is available with a consistent interface.",
        },
        { type: "command", cmd: "pip3 install cryptography", explain: "Install the cryptography library (or use pip instead of pip3 depending on your system)." },
        {
          type: "code",
          lang: "python",
          caption: "Everything you will import",
          code: `import time                     # for the timer
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa, padding`,
        },
      ],
    },
    {
      id: "aes",
      title: "Part 1 — AES with two key sizes and two modes (5 marks)",
      blocks: [
        {
          type: "para",
          text: "AES is a symmetric cipher: the same key encrypts and decrypts. The four combinations you must support are AES-128-ECB, AES-128-CFB, AES-256-ECB and AES-256-CFB. Remember from Lab 3: ECB needs no IV, CFB does. The library requires an IV of 16 bytes for CFB.",
        },
        {
          type: "code",
          lang: "python",
          caption: "AES encryption and decryption",
          code: `from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
import os

def aes_encrypt(key: bytes, data: bytes, mode: str) -> bytes:
    if mode == "ECB":
        # ECB uses no IV; pad manually to a multiple of 16 bytes
        pad_len = 16 - (len(data) % 16)
        data = data + bytes([pad_len]) * pad_len
        enc = Cipher(algorithms.AES(key), modes.ECB()).encryptor()
        return enc.update(data) + enc.finalize()
    else:  # CFB - a stream-like mode, no padding needed
        iv = os.urandom(16)
        enc = Cipher(algorithms.AES(key), modes.CFB(iv)).encryptor()
        return iv + enc.update(data) + enc.finalize()   # store IV in front

def aes_decrypt(key: bytes, blob: bytes, mode: str) -> bytes:
    if mode == "ECB":
        dec = Cipher(algorithms.AES(key), modes.ECB()).decryptor()
        data = dec.update(blob) + dec.finalize()
        return data[:-data[-1]]          # strip the padding
    else:
        iv, body = blob[:16], blob[16:]
        dec = Cipher(algorithms.AES(key), modes.CFB(iv)).decryptor()
        return dec.update(body) + dec.finalize()

# key_128 = os.urandom(16); key_256 = os.urandom(32)`,
        },
        {
          type: "para",
          text: "Store the keys in files the first time your program runs, exactly as the manual requires, and read them back on every later run.",
        },
        {
          type: "code",
          lang: "python",
          caption: "Generate keys once, reuse from files afterwards",
          code: `import os

def get_key(path: str, size_bits: int) -> bytes:
    if os.path.exists(path):
        with open(path, "rb") as f:
            return f.read()
    key = os.urandom(size_bits // 8)     # 16 bytes for 128 bits, 32 for 256
    with open(path, "wb") as f:
        f.write(key)
    return key`,
        },
      ],
    },
    {
      id: "rsa",
      title: "Part 2 — RSA encryption and decryption (4 marks)",
      blocks: [
        {
          type: "para",
          text: "RSA is asymmetric: there is a key pair. Whatever the public key encrypts, only the private key can decrypt. Generate the pair once, save both to files in PEM format, and load them back when needed.",
        },
        {
          type: "code",
          lang: "python",
          caption: "RSA key generation, storage and loading",
          code: `from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa

def generate_rsa_keys():
    private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    with open("rsa_private.pem", "wb") as f:
        f.write(private_key.private_bytes(
            serialization.Encoding.PEM,
            serialization.PrivateFormat.PKCS8,
            serialization.NoEncryption()))
    with open("rsa_public.pem", "wb") as f:
        f.write(private_key.public_key().public_bytes(
            serialization.Encoding.PEM,
            serialization.PublicFormat.SubjectPublicKeyInfo))

def load_private():
    with open("rsa_private.pem", "rb") as f:
        return serialization.load_pem_private_key(f.read(), password=None)

def load_public():
    with open("rsa_public.pem", "rb") as f:
        return serialization.load_pem_public_key(f.read())`,
        },
        {
          type: "code",
          lang: "python",
          caption: "RSA encrypt and decrypt with OAEP padding",
          code: `from cryptography.hazmat.primitives.asymmetric import padding

def rsa_encrypt(public_key, data: bytes) -> bytes:
    return public_key.encrypt(
        data,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None))

def rsa_decrypt(private_key, blob: bytes) -> bytes:
    return private_key.decrypt(
        blob,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None))`,
        },
        {
          type: "note",
          variant: "warn",
          title: "RSA has a small message limit",
          text: "With a 2048-bit key and OAEP you can only encrypt about 190 bytes at once. For the lab, encrypt small files — or encrypt a random AES key with RSA and the file with AES. Mentioning this hybrid approach in your report shows you understand why HTTPS works the way it does (you will see it in Lab 5).",
        },
      ],
    },
    {
      id: "signature",
      title: "Part 3 — RSA signature (4 marks)",
      blocks: [
        {
          type: "para",
          text: "A signature is the reverse of encryption, conceptually. The signer hashes the file and processes the digest with the private key; anyone can verify the signature with the public key. It proves the file came from the key holder and was not altered.",
        },
        {
          type: "code",
          lang: "python",
          caption: "Sign a file, verify a signature",
          code: `from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import padding

def sign_file(private_key, data: bytes) -> bytes:
    return private_key.sign(
        data,
        padding.PSS(
            mgf=padding.MGF1(hashes.SHA256()),
            salt_length=padding.PSS.DIGEST_LENGTH),
        hashes.SHA256())

def verify_file(public_key, data: bytes, signature: bytes) -> bool:
    try:
        public_key.verify(
            signature,
            data,
            padding.PSS(
                mgf=padding.MGF1(hashes.SHA256()),
                salt_length=padding.PSS.DIGEST_LENGTH),
            hashes.SHA256())
        return True
    except Exception:
        return False`,
        },
        {
          type: "para",
          text: "Per the manual: write the signature for a file into another file, then run verification by passing the content file and the signature file together.",
        },
      ],
    },
    {
      id: "sha256",
      title: "Part 4 — SHA-256 hashing (3 marks)",
      blocks: [
        {
          type: "para",
          text: "The simplest of the four. Read a file, hash it, print the digest in hex on the console.",
        },
        {
          type: "code",
          lang: "python",
          caption: "SHA-256 of a file",
          code: `from cryptography.hazmat.primitives import hashes
import binascii

def sha256_file(path: str) -> str:
    with open(path, "rb") as f:
        digest = hashes.Hash(hashes.SHA256())
        chunk = f.read(4096)
        while chunk:
            digest.update(chunk)
            chunk = f.read(4096)
        return binascii.hexlify(digest.finalize()).decode()

print("SHA-256:", sha256_file("myfile.txt"))`,
        },
        {
          type: "para",
          text: "Compare the output with openssl dgst -sha256 myfile.txt from Lab 3 — they must match, because SHA-256 is a standard.",
        },
      ],
    },
    {
      id: "timing",
      title: "Part 5 — Measuring execution time (4 marks)",
      blocks: [
        {
          type: "para",
          text: "The final functionality: calculate the execution time of each operation. Start a timer before any crypto functionality (encryption or decryption, AES or RSA) and stop it when the functionality ends. Python's time.perf_counter() is precise enough for this.",
        },
        {
          type: "code",
          lang: "python",
          caption: "A reusable timer",
          code: `import time

def timed(fn, *args, **kwargs):
    start = time.perf_counter()
    result = fn(*args, **kwargs)
    elapsed = time.perf_counter() - start
    return result, elapsed

blob, t = timed(aes_encrypt, key_128, data, "ECB")
print(f"AES-128-ECB encryption took {t*1000:.3f} ms")`,
        },
        {
          type: "para",
          text: "Then determine the elapsed time as a function of the number of bits N of the key. Try at least five different N values starting from 16 bits for AES and RSA, and plot graphs. Add them to your report with your observations and explanations.",
        },
        {
          type: "note",
          variant: "warn",
          title: "Practical note on small key sizes",
          text: "Real libraries refuse absurdly small keys (Python's cryptography will not make a 16-bit RSA key). To satisfy 'five different N values starting from 16 bits', measure what your library permits and clearly explain in your report which sizes you used and why. The point of the exercise is the trend: AES key size barely affects speed, while RSA key size affects key generation dramatically.",
        },
        {
          type: "code",
          lang: "python",
          caption: "Collecting the data points for your graphs",
          code: `import time, statistics

def bench(fn, repeats=20):
    times = []
    for _ in range(repeats):
        t0 = time.perf_counter()
        fn()
        times.append(time.perf_counter() - t0)
    return statistics.mean(times) * 1000   # ms

# Example series for AES:
for bits in (128, 192, 256):
    key = os.urandom(bits // 8)
    ms = bench(lambda: aes_encrypt(key, DATA, "ECB"))
    print(f"AES-{bits}-ECB: {ms:.3f} ms")`,
        },
        {
          type: "playground",
          kind: "timing",
          title: "Timing playground — feel the speed difference yourself",
        },
        {
          type: "para",
          text: "What you should observe and explain: AES is fast, and doubling the key size from 128 to 256 bits changes the time only slightly. RSA is thousands of times slower per byte, and its key generation time explodes as the key grows, because it must search for large primes. This speed difference is exactly why real systems use RSA only to exchange a small key, then use AES for the actual data — the hybrid scheme you will meet again in Lab 5's HTTPS handshake.",
        },
      ],
    },
    {
      id: "menu",
      title: "Putting it together: the command-line menu",
      blocks: [
        {
          type: "para",
          text: "The manual asks for one program with a menu, driven much like openssl. Here is a compact skeleton that wires all four functionalities plus timing together. Fill in the functions from the previous sections.",
        },
        {
          type: "code",
          lang: "python",
          caption: "cryptotool.py — the full skeleton",
          code: `#!/usr/bin/env python3
"""cryptotool.py - AES / RSA / Signature / SHA-256 with timing."""
import sys, time

MENU = """
================ CRYPTO TOOL ================
 1. AES encrypt file   (128/256, ECB/CFB)
 2. AES decrypt file   (128/256, ECB/CFB)
 3. RSA encrypt file
 4. RSA decrypt file
 5. RSA sign file
 6. RSA verify signature
 7. SHA-256 hash file
 8. Benchmark all operations
 0. Exit
=============================================
"""

def main():
    while True:
        print(MENU)
        choice = input("Select> ").strip()
        t0 = time.perf_counter()
        if choice == "0":
            break
        elif choice == "1":
            aes_encrypt_flow()
        elif choice == "2":
            aes_decrypt_flow()
        # ... wire the rest here
        print(f"(operation took {(time.perf_counter()-t0)*1000:.3f} ms)")

if __name__ == "__main__":
    main()`,
        },
        {
          type: "para",
          text: "Before submitting, double-check the report list: how to run the program, every option it offers, the timing graphs with observations, and the URLs of any websites you took code snippets from. That last one is required — missing credits are heavily penalised.",
        },
        {
          type: "quiz",
          questions: [
            {
              q: "Why does AES barely slow down when the key grows from 128 to 256 bits, while RSA key generation slows dramatically?",
              options: [
                "AES uses bigger tables",
                "AES just runs more rounds (10 vs 14), while RSA must find large prime numbers, which gets much harder as keys grow",
                "RSA keys are stored in files",
                "Both slow down equally",
              ],
              answer: 1,
              explain: "AES-128 uses 10 rounds and AES-256 uses 14 — a small constant difference. RSA key generation is a prime search whose cost grows steeply with key size.",
            },
            {
              q: "What does an RSA signature let anyone verify?",
              options: [
                "That the file is encrypted",
                "That the file came from the private key holder and was not altered",
                "The file's SHA-256 hash",
                "Nothing — verification needs the private key too",
              ],
              answer: 1,
              explain: "Signing uses the private key; anyone with the public key can verify. This gives authenticity and integrity in one step.",
            },
          ],
        },
      ],
    },
  ],
};
