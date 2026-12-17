import {useEffect,useState} from "react";
import "./Reviews.css";

export default function Reviews(){
  const [items,setItems]=useState(null);
  useEffect(()=>{
    fetch("/recensioni.json",{cache:"no-store"}).then(r=>r.json()).then(data=>setItems(Array.isArray(data)?data:false)).catch(()=>setItems(false));
  },[]);
  return <main className="mr">
    <header><small>Mariana · Web &amp; Graphic Design</small>
      {items?.length ? <h1>Le parole di chi ha<br/><span>lavorato con me</span></h1> : <h1>Abbiamo lavorato insieme?<br/><span>Raccontami com’è andata.</span></h1>}
    </header>
    <div className="mr-grid">
      <section aria-label="Recensioni pubblicate">
        {items===null?<p>Caricamento…</p>:items===false?<p>Non riesco a caricare le recensioni.</p>:items.length===0?
          <article><h2>Da dove siamo partiti?</h2><p>Un logo per la tua attività, un sito per ricevere richieste o una nuova immagine sui social. Qual era il tuo obiettivo? Che cosa è cambiato dopo il progetto?</p></article>:
          items.map(r=><article key={r.id}>
            <blockquote>{r.text}</blockquote><strong>{r.name}</strong>
          </article>)}
      </section>
      <aside><h2>Scrivimi su WhatsApp</h2>
        <p>Raccontami la tua esperienza su WhatsApp. Leggerò il tuo messaggio in privato e ti chiederò il consenso prima di pubblicarlo.</p>
        <a href="https://wa.me/393496127358" target="_blank" rel="noopener noreferrer">Scrivi una recensione ↗</a>
      </aside>
    </div>
  </main>;
}
