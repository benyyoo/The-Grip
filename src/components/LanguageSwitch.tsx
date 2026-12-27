import { useEffect } from "react";
import { EN } from "../lib/en";

const KEY = "lang";
const ATTRS = ["placeholder", "title", "aria-label"];

function readLang() {
  try {
    return localStorage.getItem(KEY) === "en" ? "en" : "bs";
  } catch {
    return "bs";
  }
}

function english(value: string) {
  const text = value.trim();
  const found = Object.hasOwn(EN, text) ? EN[text] : undefined;
  return found === undefined ? value : value.replace(text, () => found);
}

function translate(node: Node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const next = english(node.nodeValue ?? "");
    if (next !== node.nodeValue) node.nodeValue = next;
    return;
  }
  if (!(node instanceof Element)) return;
  for (const name of ATTRS) {
    const value = node.getAttribute(name);
    if (value && english(value) !== value) node.setAttribute(name, english(value));
  }
  // <option> bez value koristi tekst kao vrijednost, pa ga sačuvaj
  if (node instanceof HTMLOptionElement && !node.hasAttribute("value")) {
    node.setAttribute("value", node.value);
  }
  node.childNodes.forEach(translate);
}

export default function LanguageSwitch({ className }: { className?: string }) {
  const lang = readLang();

  useEffect(() => {
    document.documentElement.lang = lang;
    if (lang !== "en") return;
    translate(document.body);
    const observer = new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === "childList") change.addedNodes.forEach(translate);
        else translate(change.target);
      }
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS,
    });
    return () => observer.disconnect();
  }, [lang]);

  const toggle = () => {
    try {
      localStorage.setItem(KEY, lang === "en" ? "bs" : "en");
    } catch {
      return;
    }
    location.reload();
  };

  return (
    <button type="button" className={className} onClick={toggle}>
      {lang === "en" ? "BS" : "EN"}
    </button>
  );
}
