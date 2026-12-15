"use client";

import { useState } from "react";

interface Q {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

function QItem({ q, options, answer, explain }: Q) {
  const [picked, setPicked] = useState<number | null>(null);
  const keys = ["A", "B", "C", "D", "E"];
  return (
    <div className="q-item">
      <div className="q-text">{q}</div>
      {options.map((opt, i) => {
        let cls = "q-opt";
        if (picked !== null) {
          if (i === answer) cls += " correct";
          else if (i === picked) cls += " wrong";
        }
        return (
          <button
            key={i}
            className={cls}
            onClick={() => setPicked(i)}
            disabled={picked !== null}
          >
            <span className="key">{keys[i]}</span>
            <span>{opt}</span>
          </button>
        );
      })}
      {picked !== null && (
        <div className="q-explain">
          {picked === answer ? "Correct. " : "Not quite. "}
          {explain}
        </div>
      )}
    </div>
  );
}

export function Quiz({ questions }: { questions: Q[] }) {
  return (
    <div className="quiz-box">
      <h4>Quick check — answer to lock in what you just read</h4>
      {questions.map((q, i) => (
        <QItem key={i} {...q} />
      ))}
    </div>
  );
}
