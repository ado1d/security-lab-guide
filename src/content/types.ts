export type Block =
  | { type: "para"; text: string }
  | { type: "heading"; text: string }
  | { type: "bullets"; items: string[] }
  | { type: "command"; cmd: string; explain?: string }
  | { type: "code"; lang: string; code: string; caption?: string }
  | {
      type: "note";
      variant: "info" | "warn" | "tip" | "success";
      title?: string;
      text: string;
    }
  | {
      type: "steps";
      items: { title: string; detail?: string; command?: string; code?: string }[];
    }
  | { type: "table"; headers: string[]; rows: string[][]; caption?: string }
  | { type: "checkpoint"; id: string; marks?: string; text: string }
  | {
      type: "quiz";
      questions: { q: string; options: string[]; answer: number; explain: string }[];
    }
  | {
      type: "playground";
      kind: "caesar" | "substitution" | "hash" | "terminal" | "timing";
      title?: string;
    };

export interface Section {
  id: string;
  title: string;
  blocks: Block[];
}

export interface Lab {
  slug: string;
  order: number;
  course: string;
  number: string;
  title: string;
  tagline: string;
  minutes: number;
  color: string;
  icon: string;
  objectives: string[];
  submission: string[];
  sections: Section[];
}
