import type { Lab } from "./types";

export const lab2: Lab = {
  slug: "classic-crypto-attacks",
  order: 2,
  course: "CSE-478",
  number: "Lab 2",
  title: "Attacking Classic Crypto Systems",
  tagline: "Break a Caesar cipher by brute force, then defeat substitution ciphers with frequency analysis.",
  minutes: 90,
  color: "#f472b6",
  icon: "key",
  objectives: ["Attack classic crypto systems"],
  submission: [
    "Checkpoints shown to your teacher.",
    "A report explaining the approaches taken. You do not need to be concise — your teacher wants your thought process, so add as many detail as possible.",
  ],
  sections: [
    {
      id: "background",
      title: "The idea: old ciphers, real weaknesses",
      blocks: [
        {
          type: "para",
          text: "In this lab we attack two classic crypto systems. The goal is not just to break them, but to demonstrate why they are weak. You will write programs (any language you like — Python is a good choice) that decrypt the given ciphertexts, show the results to your teacher, and then write a report explaining how you thought through each attack.",
        },
        {
          type: "para",
          text: "Why start here? Because classic ciphers make the fundamental concepts visible. A Caesar cipher shifts every letter by a fixed amount. A substitution cipher scrambles the whole alphabet with an arbitrary key. Both leave patterns in the ciphertext, and patterns are exactly what an attacker exploits.",
        },
        {
          type: "para",
          text: "There is a famous scene that captures this. In the movie A Christmas Story, the young character Ralphie uses a circular decoder pin — a substitution cipher wheel — to decode a secret message broadcast over the radio. He is a bit disappointed when the message turns out to be \"BE SURE TO DRINK YOUR OVALTINE,\" which was little more than a commercial.",
        },
        {
          type: "para",
          text: "The lesson from Ralphie's story: simple substitution ciphers, which are based on substituting letters of the alphabet, are easily broken. The main weakness in such ciphers is that they do not hide the underlying frequencies of the different characters of the plaintext.",
        },
        {
          type: "para",
          text: "For example, in English text the letter \"E\" occurs over 12% of the time, and the next most frequent letter is \"T\", which occurs less than 10% of the time. So the most frequently occurring character in a ciphertext created from English with a substitution cipher probably corresponds to the letter \"E.\"",
        },
        {
          type: "table",
          caption: "Table 1: Letter frequencies in the book The Adventures of Tom Sawyer, by Mark Twain",
          headers: ["Letter", "Freq.", "Letter", "Freq.", "Letter", "Freq."],
          rows: [
            ["a", "8.05%", "j", "0.19%", "s", "6.02%"],
            ["b", "1.67%", "k", "0.95%", "t", "9.67%"],
            ["c", "2.23%", "l", "4.08%", "u", "2.92%"],
            ["d", "5.10%", "m", "2.33%", "v", "0.82%"],
            ["e", "12.22%", "n", "6.95%", "w", "2.60%"],
            ["f", "2.14%", "o", "7.63%", "x", "0.11%"],
            ["g", "2.30%", "p", "1.66%", "y", "2.04%"],
            ["h", "6.62%", "q", "0.06%", "z", "0.06%"],
            ["i", "6.28%", "r", "5.29%", "", ""],
          ],
        },
        {
          type: "note",
          variant: "info",
          title: "A similar table works for any text",
          text: "This table was built from one book, but a similar table could have been constructed for any text or corpus written in any alphabet-based language. The exact percentages shift a little; the ordering rarely does.",
        },
      ],
    },
    {
      id: "checkpoint1-caesar",
      title: "Checkpoint 1 — Break the Caesar cipher (5 marks)",
      blocks: [
        {
          type: "para",
          text: "The following ciphertext was created with a Caesar cipher. Write a program that deciphers it.",
        },
        {
          type: "code",
          lang: "text",
          caption: "Ciphertext to break",
          code: "odroboewscdrolocdcwkbdmyxdbkmdzvkdpybwyeddrobo",
        },
        {
          type: "para",
          text: "Think about what makes this attack easy. A Caesar cipher has exactly 25 possible keys (a shift of 0 or 26 changes nothing). That is a tiny keyspace. Your program can simply try every shift, print all 25 candidate plaintexts, and you pick the readable one. In cryptanalysis this is called a brute-force attack, and it works whenever the keyspace is small enough to exhaust.",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Represent the shift",
              detail: "Each letter maps to a number: a=0, b=1, ..., z=25. Encryption shifts each letter forward by the key k; decryption shifts backward by k. Everything stays in the range 0–25 using modulo 26 arithmetic.",
            },
            {
              title: "Step 2 — Loop over all 25 keys",
              detail: "For each shift from 1 to 25, decrypt the whole ciphertext and print the result next to the key that produced it.",
            },
            {
              title: "Step 3 — Pick the readable line",
              detail: "One of the 25 lines will be recognisable English. That key is your answer. (You can also score candidates automatically — see the tip below.)",
            },
          ],
        },
        {
          type: "code",
          lang: "python",
          caption: "A complete Caesar brute-forcer in Python",
          code: `CIPHER = "odroboewscdrolocdcwkbdmyxdbkmdzvkdpybwyeddrobo"

def decrypt(text: str, shift: int) -> str:
    out = []
    for ch in text:
        if ch.isalpha():
            base = ord('A') if ch.isupper() else ord('a')
            out.append(chr((ord(ch) - base - shift) % 26 + base))
        else:
            out.append(ch)          # leave spaces and punctuation alone
    return "".join(out)

for k in range(1, 26):
    print(f"shift {k:2d}: {decrypt(CIPHER, k)}")`,
        },
        {
          type: "para",
          text: "Run it, scan the output, and the plaintext jumps out. For this particular ciphertext the winning key is a shift of 10 — the hidden message turns out to be a very confident statement about smart contract platforms. Show the result to your teacher to tick off this checkpoint.",
        },
        {
          type: "note",
          variant: "tip",
          title: "Automate the 'which line is English?' step",
          text: "Instead of eyeballing 25 lines, score each candidate by how well its letter frequencies match Table 1 (chi-squared works well), or just count how many times common English bigrams like 'the', 'and' and 'th' appear. The best-scoring candidate is almost always the right one.",
        },
        {
          type: "playground",
          kind: "caesar",
          title: "Caesar playground — encrypt, decrypt, brute force",
        },
      ],
    },
    {
      id: "checkpoint2-substitution",
      title: "Checkpoint 2 — Break the substitution ciphers (8 + 7 marks)",
      blocks: [
        {
          type: "para",
          text: "Now the challenge grows. The following two ciphertexts were created with a substitution cipher using different keys. Write a program to decipher each of them, then answer: which input was easier to break, and why?",
        },
        {
          type: "code",
          lang: "text",
          caption: "Cipher-1",
          code: `af p xpkcaqvnpk pfg, af ipqe qpri, gauuikifc tpw, ceiri udvk tiki afgarxifrphni cd eaowvmd popkwn, hiqpvri du ear jvaql vfgikrcpfgafm du cei xkafqaxnir du xrwqedearcdkw pfg du ear aopmafpcasi xkdhafmr afcd fit pkipr. ac tpr qdoudkcafm cd lfdt cepc au pfwceafm epxxifig cd ringdf eaorinu hiudki cei opceiopcaqr du cei uaing qdvng hi qdoxnicinw tdklig dvcpfg edt rndtnw ac xkdqiigig, pfg edt odvfcpafdvr cei dhrcpqnir--ceiki tdvng pc niprc kiopaf dfi mddg oafg cepc tdvng qdfcafvi cei kiripkqe`,
        },
        {
          type: "code",
          lang: "text",
          caption: "Cipher-2",
          code: `aceah toz puvg vcdl omj puvg yudqecov, omj loj auum klu thmjuv hs klu zlcvu shv zcbkg guovz, upuv zcmdu lcz vuwovroaeu jczoyyuovomdu omj qmubyudkuj vukqvm. klu vcdluz lu loj avhqnlk aodr svhw lcz kvopuez loj mht audhwu o ehdoe eunumj, omj ck toz yhyqeoveg auecupuj, tlokupuv klu hej sher wcnlk zog, klok klu lcee ok aon umj toz sqee hs kqmmuez zkqssuj tckl kvuozqvu. omj cs klok toz mhk umhqnl shv sowu, kluvu toz oezh lcz yvhehmnuj pcnhqv kh wovpue ok. kcwu thvu hm, aqk ck zuuwuj kh lopu eckkeu ussudk hm wv. aonncmz. ok mcmukg lu toz wqdl klu zowu oz ok scskg. ok mcmukg-mcmu klug aunom kh doee lcw tuee-yvuzuvpuj; aqk qmdlomnuj thqej lopu auum muovuv klu wovr. kluvu tuvu zhwu klok zlhhr klucv luojz omj klhqnlk klcz toz khh wqdl hs o nhhj klcmn; ck zuuwuj qmsocv klok movie A Christmas Story. In this movie, the young character, Ralphie, uses a circular decoder pin representing a substitution cipher to decode a secret message broadcast over the radio. He is a bit disappointed, however, when he discovers that the message is "BE SURE TO DRINK YOUR OVALTINE," yuvyukqoe ghqkl oz tuee oz (vuyqkujeg) cmubloqzkcaeu tuoekl. ck tcee lopu kh au yocj shv, klug zocj. ck czm'k mokqvoe, omj kvhqaeu tcee dhwu hs ck! aqk zh sov kvhqaeu loj mhk dhwu; omj oz wv. aonncmz toz numuvhqz tckl lcz whmug, whzk yuhyeu tuvu tceecmn kh shvncpu lcw lcz hjjckcuz omj lcz nhhj shvkqmu. lu vuwocmuj hm pczckcmn kuvwz tckl lcz vueokcpuz (ubduyk, hs dhqvzu, klu zodrpceeu-aonncmzuz), omjc lu loj ojwcvuvz juphkuj owhmn klu lhaackz hs yhhf omj qmcwyhvkomk sowcecuz. ofaqkalup loj mh dehzu svumjz, qmkcein zhwu dhqzcmz hs lcz ghqmnuv aqy. klu uejuzk hs omj sophqvcku, aceah'z ghqmn toz mcmukg-mcmu lu ojhykuj oz lcz svhjh aonncmz. tlum aceah svhjh oz lcz lhyuz hs klu zodrpceeu-aonncmzuz tuvu scmoeeg jozluj. aceah loyumuj kh lopu klu zowu acvkljog, zuykuwauv 22mj. ghq loj aukkuv dhwu omj ecpu luvu, svhjh wg eoj, zocj aceah hmu jog; omj klum tu dom dueuavoku hqv acvkljog-yovkcuz dhwshvkoaeg khnukluv. ok klok kcwu svhjh toz zkcee cm lcz ktuumz, oz klu lhaackz doeeud klcvvuzyhmzcaeu auktuum hs dlcejlhhj omj dhwcmn toonu ok klcvkg-klvuu`,
        },
        {
          type: "para",
          text: "A substitution cipher has 26! possible keys — far too many to brute force. But you do not need to try keys. Because the cipher only renames letters, the frequency profile of the plaintext survives intact. The attack is frequency analysis:",
        },
        {
          type: "steps",
          items: [
            {
              title: "Step 1 — Count letter frequencies",
              detail: "Tally how often each ciphertext letter appears, and sort from most to least common. Long ciphertexts give more reliable statistics.",
            },
            {
              title: "Step 2 — Anchor the top letters",
              detail: "Map the most common ciphertext letters to the most common English letters (e, t, a, o, i, n...). Use Table 1 as your guide. These first guesses will be wrong sometimes — expect to revise them.",
            },
            {
              title: "Step 3 — Use patterns and word shapes",
              detail: "Single-letter words are almost certainly 'a' or 'I'. A three-letter word starting with the most frequent letter is likely 'the'. Repeated patterns like 'lz' or 'klu' appearing everywhere are strong anchors — in Cipher-2, 'klu' appears constantly and maps to 'the'.",
            },
            {
              title: "Step 4 — Iterate",
              detail: "Substitute what you know, look at the partially decoded text, spot new words, refine the mapping, repeat. Each confirmed word gives you more letters for the rest.",
            },
            {
              title: "Step 5 — Verify",
              detail: "When the full mapping produces readable English, you have the key. Record the plaintext and the key in your report.",
            },
          ],
        },
        {
          type: "code",
          lang: "python",
          caption: "Frequency counter to get you started",
          code: `from collections import Counter

CIPHER = """aceah toz puvg vcdl omj puvg yudqecov, ..."""  # paste the full text

letters = [c.lower() for c in CIPHER if c.isalpha()]
counts = Counter(letters)

print("rank  letter  count  share")
total = sum(counts.values())
for i, (ch, n) in enumerate(counts.most_common(), 1):
    print(f"{i:4d}  {ch:6s}  {n:5d}  {100*n/total:5.1f}%")`,
        },
        {
          type: "note",
          variant: "tip",
          title: "Bigrams and trigrams are your friends",
          text: "Beyond single letters, count pairs and triples. In English, 'th', 'he', 'in', 'er' and the trigram 'the' dominate. A ciphertext trigram that appears unusually often is almost certainly an encoding of 'the', which hands you three letters at once.",
        },
        {
          type: "para",
          text: "So which input was easier to break, and why? Think it through before you write your answer. The key factors are length and language statistics: a longer ciphertext gives a frequency profile that matches Table 1 more closely, and a text with normal English structure gives you more word-shape clues. State your reasoning in the report — your teacher is marking your thought process, not just the final plaintext.",
        },
        {
          type: "playground",
          kind: "substitution",
          title: "Substitution lab — frequency analysis and live decoding",
        },
        {
          type: "quiz",
          questions: [
            {
              q: "Why can't you brute-force a substitution cipher the way you did the Caesar cipher?",
              options: [
                "The ciphertext is too long",
                "There are 26! (about 4 x 10^26) possible keys — far too many to try",
                "Substitution ciphers are unbreakable",
                "You need a supercomputer to do arithmetic",
              ],
              answer: 1,
              explain: "Caesar has only 25 keys. A full substitution alphabet has 26 factorial keys. At a billion tries per second, exhausting them would take longer than the age of the universe.",
            },
            {
              q: "What is the core weakness that lets frequency analysis work?",
              options: [
                "The key is too short",
                "Substitution ciphers do not hide the underlying character frequencies of the plaintext",
                "They always map 'e' to 'k'",
                "Spaces give away word lengths",
              ],
              answer: 1,
              explain: "The cipher only renames letters. The frequency profile — which letters are common, rare, or cluster together — passes straight through to the ciphertext.",
            },
            {
              q: "In English text, roughly how often does the letter 'E' occur?",
              options: ["Under 2%", "About 5%", "Over 12%", "Exactly 26%"],
              answer: 2,
              explain: "Around 12.22% in the Tom Sawyer table — the most common letter, with 'T' next at under 10%.",
            },
          ],
        },
      ],
    },
    {
      id: "report",
      title: "Writing the report",
      blocks: [
        {
          type: "para",
          text: "Your report should outline the approach you took to break each crypto system. Do not be concise — your teacher explicitly wants your thought process, with as much detail as possible. A strong report includes:",
        },
        {
          type: "bullets",
          items: [
            "The attack idea for each cipher in plain words (why is this cipher weak?).",
            "Your program logic: how you generated candidates and scored or selected them.",
            "The frequency tables you computed, compared with the English frequencies from Table 1.",
            "The key moments — which letter mappings cracked the puzzle open, and how you spotted them.",
            "The recovered plaintexts and keys.",
            "Your answer to 'which input was easier to break and why', with reasoning.",
          ],
        },
      ],
    },
  ],
};
