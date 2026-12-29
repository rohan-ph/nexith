"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "./AppContext";
import { translateTextToTelugu } from "@/lib/i18n";

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "INPUT", "TEXTAREA", "CODE", "PRE"]);

// Stores original English text per Text node so switching back to EN is lossless
const originals = new WeakMap<Text, string>();

function shouldSkip(node: Text): boolean {
  const parent = node.parentElement;
  if (!parent) return true;
  if (SKIP_TAGS.has(parent.tagName)) return true;
  if (parent.closest("[data-no-translate]")) return true;
  return false;
}

function applyToTextNode(node: Text, lang: "en" | "te") {
  if (shouldSkip(node)) return;
  const current = node.nodeValue ?? "";
  if (!current.trim()) return;

  if (lang === "te") {
    if (!originals.has(node)) {
      originals.set(node, current);
    }
    const base = originals.get(node) ?? current;
    const translated = translateTextToTelugu(base);
    if (translated !== current) {
      node.nodeValue = translated;
    }
  } else {
    const orig = originals.get(node);
    if (orig !== undefined && current !== orig) {
      node.nodeValue = orig;
    }
  }
}

function walkAndTranslate(root: Node, lang: "en" | "te") {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    applyToTextNode(node as Text, lang);
    node = walker.nextNode();
  }
}

export function AutoTeluguSync() {
  const { lang } = useApp();
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.lang = lang;
    let isApplying = false;

    const run = () => {
      if (isApplying) return;
      isApplying = true;
      try {
        walkAndTranslate(document.body, lang);
      } finally {
        isApplying = false;
      }
    };

    run();
    // Catch async data renders shortly after route mount
    const t1 = setTimeout(run, 180);
    const t2 = setTimeout(run, 600);

    const observer = new MutationObserver((mutations) => {
      if (isApplying) return;
      isApplying = true;
      try {
        for (const m of mutations) {
          if (m.type === "characterData" && m.target.nodeType === Node.TEXT_NODE) {
            const val = m.target.nodeValue ?? "";
            const hasTelugu = /[\u0C00-\u0C7F]/.test(val);
            if (lang === "en") {
              if (!hasTelugu) {
                originals.set(m.target as Text, val);
              }
            } else if (!hasTelugu) {
              const translated = translateTextToTelugu(val);
              if (translated !== val) {
                originals.set(m.target as Text, val);
                m.target.nodeValue = translated;
              }
            }
          }
          for (const added of m.addedNodes) {
            if (added.nodeType === Node.TEXT_NODE) {
              applyToTextNode(added as Text, lang);
            } else if (added.nodeType === Node.ELEMENT_NODE) {
              walkAndTranslate(added, lang);
            }
          }
        }
      } finally {
        isApplying = false;
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      observer.disconnect();
    };
  }, [lang, pathname]);

  return null;
}
