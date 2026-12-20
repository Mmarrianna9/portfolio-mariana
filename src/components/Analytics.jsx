import { useLayoutEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const id = "G-8ZVC16ZPXM";
const key = "mariana-statistiche-v1";
const pages = new Map([
  ["/", "Mariana Digital Studio"],
  ["/graphic-design", "Graphic Design"],
  ["/recensioni", "Recensioni"]
]);
let started = false;
let previous = "";

function readChoice() {
  try { return localStorage.getItem(key); } catch { return null; }
}

function tag() { window.dataLayer.push(arguments); }

function measure(path) {
  window["ga-disable-" + id] = false;
  if (previous === path) return;
  const url = location.origin + path;
  const fields = {
    page_location: url,
    page_title: pages.get(path),
    page_referrer: previous ? location.origin + previous :
      (document.referrer.match(/^https?:\/\/[^/?#]+/)?.[0] || "")
  };
  if (!started) {
    started = true;
    window.dataLayer = window.dataLayer || [];
    tag("consent", "default", {
      analytics_storage: "granted", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied"
    });
    tag("js", new Date());
    const script = document.createElement("script");
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.appendChild(script);
  }
  tag("config", id, { ...fields, send_page_view: false, cookie_domain: "none" });
  tag("event", "page_view", fields);
  previous = path;
}

export default function Analytics() {
  const { pathname, hash } = useLocation();
  const [choice, setChoice] = useState(readChoice);
  const [editing, setEditing] = useState(false);
  const path = pathname.replace(/\/$/, "") || "/";
  const visible = pages.has(path) && !/^#(gestione|stato)/i.test(hash);

  useLayoutEffect(() => {
    function sync(e) {
      if (e.key === key || e.key === null) setChoice(readChoice());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useLayoutEffect(() => {
    if (!visible || choice !== "yes") {
      window["ga-disable-" + id] = true;
      previous = "";
      return;
    }
    measure(path);
  }, [choice, visible, path]);

  function choose(value) {
    try { localStorage.setItem(key, value); } catch { /* session only */ }
    setChoice(value);
    setEditing(false);
    if (value === "no" && started) {
      window["ga-disable-" + id] = true;
      for (const name of ["_ga", "_ga_" + id.slice(2)]) {
        document.cookie = name + "=; Max-Age=0; Path=/";
      }
      location.reload();
    }
  }

  if (!visible) return null;
  if (choice && !editing) return (
    <div className="bg-white px-5 py-5 text-sm text-slate-700">
      <button type="button" className="underline" onClick={() => setEditing(true)}>
        Preferenze cookie
      </button>
    </div>
  );
  const button = "flex-1 rounded-xl bg-blue-800 py-3 font-semibold text-white hover:bg-blue-900";
  return (
    <aside aria-label="Cookie statistici" style={{zIndex: 10000, maxHeight:"80dvh"}}
      className="fixed bottom-4 left-4 right-4 max-w-md overflow-auto rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-900 shadow-xl">
      <h2 className="mb-2 text-lg font-bold">Cookie statistici</h2>
      <p>Con il tuo consenso uso Google Analytics per misurare visite, pagine viste e tempo di lettura. Google riceve dati di navigazione e identificatori cookie. Puoi rifiutare e cambiare idea in fondo alla pagina.</p>
      <a className="my-3 inline-block text-blue-800 underline" href="https://policies.google.com/technologies/partner-sites?hl=it" target="_blank" rel="noreferrer">Come Google usa i dati</a>
      <div className="flex gap-3">
        <button type="button" className={button} onClick={() => choose("no")}>Rifiuta</button>
        <button type="button" className={button} onClick={() => choose("yes")}>Accetta</button>
      </div>
    </aside>
  );
}
