"use client";

import { useMemo, useState } from "react";

const CIPHER1 = `af p xpkcaqvnpk pfg, af ipqe qpri, gauuikifc tpw, ceiri udvk tiki afgarxifrphni cd eaowvmd popkwn, hiqpvri du ear jvaql vfgikrcpfgafm du cei xkafqaxnir du xrwqedearcdkw pfg du ear aopmafpcasi xkdhafmr afcd fit pkipr. ac tpr qdoudkcafm cd lfdt cepc au pfwceafm epxxifig cd ringdf eaorinu hiudki cei opceiopcaqr du cei uaing qdvng hi qdoxnicinw tdklig dvcpfg edt rndtnw ac xkdqiigig, pfg edt odvfcpafdvr cei dhrcpqnir--ceiki tdvng pc niprc kiopaf dfi mddg oafg cepc tdvng qdfcafvi cei kiripkqe`;

const ENG_ORDER = "etaoinshrdlcumwfgypbvkjxqz";

export function SubstitutionPlayground() {
  const [cipher, setCipher] = useState(CIPHER1);
  const [mapping, setMapping] = useState<Record<string, string>>({});

  const freq = useMemo(() => {
    const letters = cipher.toLowerCase().replace(/[^a-z]/g, "");
    const counts: Record<string, number> = {};
    for (const c of letters) counts[c] = (counts[c] ?? 0) + 1;
    const total = letters.length || 1;
    return Object.entries(counts)
      .map(([ch, n]) => ({ ch, n, pct: (100 * n) / total }))
      .sort((a, b) => b.n - a.n);
  }, [cipher]);

  const decoded = useMemo(() => {
    let out = "";
    for (const ch of cipher) {
      if (/[a-z]/i.test(ch)) {
        const lower = ch.toLowerCase();
        const mapped = mapping[lower] ?? "";
        if (mapped) {
          out += ch === ch.toUpperCase() ? mapped.toUpperCase() : mapped;
        } else out += ch === ch.toUpperCase() ? "·" : "·";
      } else out += ch;
    }
    return out;
  }, [cipher, mapping]);

  const maxPct = freq[0]?.pct || 1;

  const setMap = (from: string, to: string) => {
    const t = to.replace(/[^a-zA-Z]/g, "").toLowerCase().slice(-1);
    setMapping((m) => ({ ...m, [from]: t }));
  };

  return (
    <>
      <h4>Substitution cipher lab</h4>
      <p className="pg-sub">
        Step 1: paste a cipher and study the frequency bars (compare with the English order
        e&nbsp;t&nbsp;a&nbsp;o&nbsp;i&nbsp;n&nbsp;s&nbsp;h...). Step 2: guess mappings in the
        alphabet table below — the decoded preview updates live. In Cipher-2 from the manual,
        the trigram <span className="inline-code">klu</span> appears constantly: try mapping
        k→t, l→h, u→e and watch the text unlock.
      </p>
      <div className="pg-row">
        <textarea
          className="pg-area"
          value={cipher}
          onChange={(e) => setCipher(e.target.value)}
          style={{ minHeight: 110 }}
        />
      </div>
      <div className="tbl-caption">
        Cipher letter frequency (hover bars; tallest first: {freq.slice(0, 6).map((f) => f.ch).join(" ") || "—"})
      </div>
      <div className="freq-chart">
        {freq.map((f) => (
          <div
            key={f.ch}
            className="freq-bar"
            style={{ height: `${Math.max(4, (f.pct / maxPct) * 100)}%` }}
            title={`${f.ch}: ${f.n} (${f.pct.toFixed(1)}%)`}
          >
            <span className="pct">{f.pct.toFixed(0)}</span>
          </div>
        ))}
      </div>
      <div className="freq-labels">
        {freq.map((f) => (
          <span key={f.ch}>{f.ch}</span>
        ))}
      </div>
      <div className="tbl-caption" style={{ marginTop: 10 }}>
        Mapping — cipher letter → your guess (English frequency order for reference: {ENG_ORDER})
      </div>
      <div className="subst-mapping">
        {"abcdefghijklmnopqrstuvwxyz".split("").map((c) => (
          <div key={c} className="subst-cell">
            <span className="from">{c}</span>
            <input
              value={mapping[c] ?? ""}
              onChange={(e) => setMap(c, e.target.value)}
              placeholder="·"
            />
          </div>
        ))}
      </div>
      <div className="tbl-caption">Decoded preview (· = unmapped)</div>
      <div className="pg-out">{decoded || "—"}</div>
    </>
  );
}
