"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Floating "Ask AI" popup.
 *
 * When the user selects text anywhere in the guide, a small button appears
 * near the selection. Clicking it sends the selected text to the AI assistant
 * page: if the user is already on /assistant the question is sent immediately;
 * otherwise the app navigates there first (the pending text travels via
 * sessionStorage) and sends on arrival.
 */

export const ASK_AI_STORAGE_KEY = "ask-ai-pending";
export const ASK_AI_EVENT = "ask-ai";

const MIN_CHARS = 3;
const MAX_CHARS = 1500;

interface PopState {
  x: number;
  y: number;
  text: string;
}

/** Ignore selections made inside editable/typing areas or inside the popup itself. */
function isEditableTarget(node: Node | null): boolean {
  let el: Node | null = node;
  while (el) {
    if (el instanceof HTMLElement) {
      if (el.closest(".ask-ai-pop")) return true;
      const tag = el.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable) {
        return true;
      }
    }
    el = el.parentNode;
  }
  return false;
}

export function buildAskAiQuestion(selected: string): string {
  return `Explain this part of the guide in simple terms, step by step:\n\n"${selected.trim()}"`;
}

export function SelectionAskAi() {
  const [pop, setPop] = useState<PopState | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => setPop(null), []);

  const updateFromSelection = useCallback(() => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
    const sel = typeof window === "undefined" ? null : document.getSelection();
    const text = sel ? sel.toString().trim() : "";
    if (!sel || sel.rangeCount === 0 || text.length < MIN_CHARS) {
      hide();
      return;
    }
    if (isEditableTarget(sel.anchorNode) || isEditableTarget(sel.focusNode)) {
      hide();
      return;
    }
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      hide();
      return;
    }
    const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
    const x = clamp(rect.left + rect.width / 2, 90, window.innerWidth - 90);
    // Prefer above the selection; fall back below when there is no room.
    const y = rect.top > 52 ? rect.top - 40 : rect.bottom + 36;
    setPop({ x, y, text: text.slice(0, MAX_CHARS) });
  }, [hide]);

  useEffect(() => {
    // selectionchange fires constantly while dragging - debounce with rAF.
    let raf = 0;
    const onSelectionChange = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateFromSelection);
    };
    const onPointerUp = () => {
      // Let the selection settle before measuring its rect.
      hideTimer.current = setTimeout(updateFromSelection, 10);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey || e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown") {
        onSelectionChange();
      }
    };

    document.addEventListener("selectionchange", onSelectionChange);
    document.addEventListener("mouseup", onPointerUp);
    document.addEventListener("keyup", onKeyDown);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);

    return () => {
      cancelAnimationFrame(raf);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      document.removeEventListener("selectionchange", onSelectionChange);
      document.removeEventListener("mouseup", onPointerUp);
      document.removeEventListener("keyup", onKeyDown);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [updateFromSelection, hide]);

  const askAi = () => {
    if (!pop) return;
    const question = buildAskAiQuestion(pop.text);
    hide();
    window.getSelection()?.removeAllRanges();
    if (window.location.pathname.replace(/\/$/, "") === "/assistant") {
      window.dispatchEvent(new CustomEvent(ASK_AI_EVENT, { detail: question }));
    } else {
      try {
        sessionStorage.setItem(ASK_AI_STORAGE_KEY, JSON.stringify({ question, ts: Date.now() }));
      } catch {}
      window.location.assign("/assistant");
    }
  };

  if (!pop) return null;

  return (
    <button
      className="ask-ai-pop"
      style={{ left: pop.x, top: pop.y }}
      onMouseDown={(e) => e.preventDefault()} // keep the text selected until click lands
      onClick={askAi}
      title="Ask the AI assistant about the selected text"
    >
      ⛨ Ask AI
    </button>
  );
}
