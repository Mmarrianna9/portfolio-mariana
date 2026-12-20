import {useEffect,useState} from "react";
import {useLocation,Link} from "react-router-dom";
import "./Reviews.css";

async function request(data,key){
  const res=await fetch("/api/reviews",data?{
    method:"POST",headers:{"Content-Type":"application/json",...(key?{Authorization:"Bearer "+key}:{})},
    body:JSON.stringify(data)
  }:{cache:"no-store"});
  if(!res.ok)throw Error(({401:"Chiave di accesso errata.",404:"Link non valido.",409:"Recensione già gestita."})[res.status]||"Servizio non disponibile. Riprova tra poco.");
  return res.json();
}

function useUpdates(data,key){
  const [value,setValue]=useState(null);
  const [error,setError]=useState("");
  const [version,setVersion]=useState(0);
  const payload=JSON.stringify(data);
  useEffect(()=>{
    let stopped=false,timer;
    async function refresh(){
      try{
        const result=await request(JSON.parse(payload),key);
        if(stopped)return;
        setValue(result);
        setError("");
        if(result.state && result.state!=="pending")return;
      }catch(e){if(stopped)return;setError(e.message);return;}
      timer=setTimeout(refresh,30000);
    }
    refresh();
    return ()=>{stopped=true;clearTimeout(timer);};
  },[payload,key,version]);
  return [value,error,()=>setVersion(v=>v+1)];
}

function Admin(){
  const [key,setKey]=useState("");
  if(!key)return <aside><h2>Area privata</h2>
    <form onSubmit={e=>{e.preventDefault();setKey(e.target.elements.access.value);}}>
      <label>Chiave di accesso<input type="password" name="access" autoComplete="current-password" required/></label>
      <button>Entra</button>
    </form></aside>;
  return <Queue access={key} exit={()=>setKey("")}/>;
}

function Queue({access,exit}){
  const [rows,error,refresh]=useUpdates({action:"pending"},access);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [done,setDone]=useState([]);
  const pending=rows?.filter(r=>!done.includes(r.id));
  async function decide(id,state){
    if(!window.confirm(state==="published"?"Pubblicare nome e recensione sul sito?":"Rifiutare ed eliminare il testo della recensione?"))return;
    setBusy(true);
    try{
      await request({action:"decide",id,state},access);
      setDone(old=>[...old,id]);
      setNotice(state==="published"?"Recensione pubblicata.":"Recensione rifiutata.");
    }catch(e){setNotice(e.message);}
    finally{setBusy(false);refresh();}
  }
  return <section>
    <button className="secondary" onClick={exit}>Esci</button>
    <button onClick={refresh}>Aggiorna</button>
    <p role="status">{error||notice}</p>
    <h2 aria-live="polite">{pending?pending.length+" da leggere":error?"":"Verifica accesso…"}</h2>
    {pending?.map(r=><article key={r.id}>
      <strong>{r.name}</strong><blockquote>{r.text}</blockquote>
      <button disabled={busy} onClick={()=>decide(r.id,"published")}>Approva e pubblica</button>
      <button disabled={busy} className="secondary" onClick={()=>decide(r.id,"rejected")}>Non pubblicare</button>
    </article>)}
  </section>;
}

function Receipt({token}){
  const [result,error,refresh]=useUpdates({action:"status",receipt:token});
  const [copied,setCopied]=useState(false);
  const link=window.location.origin+"/recensioni#stato/"+token;
  return <aside aria-live="polite">
    {error?<><p>{error}</p><button onClick={refresh}>Riprova</button></>:
    !result?<p>Controllo lo stato…</p>:
    result.state==="pending"?<>
      <h2>Recensione in attesa di conferma</h2>
      <p>Grazie! Leggerò la tua recensione prima di pubblicarla. Questa pagina si aggiorna automaticamente ogni 30 secondi.</p>
      <label>Conserva il link privato per tornare qui<input readOnly value={link} onFocus={e=>e.target.select()}/></label>
      <button onClick={async()=>{try{await navigator.clipboard.writeText(link);setCopied(true);}catch{document.querySelector(".mr input").select();}}}>{copied?"Link copiato":"Copia link"}</button>
    </>:result.state==="published"?<>
      <h2>La tua recensione è stata pubblicata!</h2><p>Grazie per aver raccontato la tua esperienza.</p>
      <Link to="/recensioni">Leggi le recensioni</Link>
    </>:<><h2>Recensione non pubblicata</h2><p>Grazie per il tempo che mi hai dedicato. Il tuo messaggio rimane privato.</p></>}
  </aside>;
}

function usePublishedReviews(){
  const [items,setItems]=useState(null);
  useEffect(()=>{
    request().then(setItems).catch(()=>setItems(false));
  },[]);
  return items;
}

function ReviewCard({review}){
  return <article><blockquote>{review.text}</blockquote><strong>{review.name}</strong></article>;
}

export function HomeReviews(){
  const items=usePublishedReviews();
  const recent=Array.isArray(items)?items.slice(0,3):[];
  return <section className="mr mr-home" aria-labelledby="home-reviews">
    <div>
      <small>Recensioni</small>
      <h2 id="home-reviews">{recent.length?"Le parole di chi ha lavorato con me":"Abbiamo lavorato insieme?"}</h2>
      {recent.length>0 && <div className="mr-preview">
        {recent.map(r=><ReviewCard key={r.id} review={r}/>)}
      </div>}
      <div className="mr-links">
        {recent.length>0 && <Link to="/recensioni" onClick={()=>window.scrollTo(0,0)}>Leggi tutte le recensioni →</Link>}
        <Link to="/recensioni#scrivi">Scrivi una recensione</Link>
      </div>
    </div>
  </section>;
}

function PublicReviews(){
  const items=usePublishedReviews();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function send(e){
    e.preventDefault();
    const data=Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);setError("");
    try{
      const result=await request({...data,action:"submit",consent:data.consent==="on"});
      window.location.hash="stato/"+result.receipt;
      window.scrollTo(0,0);
    }catch{setError("Invio non confermato. Riprova tra poco.");setBusy(false);}
  }
  return <div className="mr-grid">
    <section aria-label="Recensioni pubblicate">
      {items===null?<p>Caricamento…</p>:items===false?<p>Le recensioni non sono disponibili al momento.</p>:items.length===0?
        <article><h2>Da dove siamo partiti?</h2><p>Un logo, un sito o una nuova immagine sui social. Qual era il tuo obiettivo? Che cosa è cambiato dopo il progetto?</p></article>:
        items.map(r=><ReviewCard key={r.id} review={r}/>)}
    </section>
    <aside id="scrivi"><h2>Scrivi una recensione</h2>
      <p>Leggerò il tuo messaggio prima di pubblicarlo. Dopo l’invio riceverai un link privato per controllare lo stato.</p>
      <form onSubmit={send}>
        <label>Nome da mostrare<input name="name" required maxLength={50} autoComplete="given-name"/></label>
        <label>La tua esperienza<textarea name="text" required rows={5} maxLength={1500} placeholder="Racconta il progetto con parole tue…"/></label>
        <input hidden style={{display:"none"}} name="website" tabIndex={-1} autoComplete="off"/>
        <label><input type="checkbox" name="consent" required/> Autorizzo la pubblicazione del nome indicato e della recensione su questo sito.</label>
        <button disabled={busy||items===false}>{busy?"Invio…":"Invia recensione"}</button>
        {error&&<p role="alert">{error}</p>}
      </form>
    </aside>
  </div>;
}

export default function Reviews(){
  const {hash}=useLocation();
  const admin=hash==="#gestione";
  const token=hash.match(/^#stato\/([a-f0-9]{64})$/)?.[1];
  useEffect(()=>{if(hash==="#scrivi")document.getElementById("scrivi")?.scrollIntoView();},[hash]);
  return <main className="mr">
    <header>
      <div className="mr-tools">
        <small>Mariana · Web &amp; Graphic Design</small>
        {admin ? <Link to="/recensioni">← Torna alle recensioni</Link> :
          <Link to="/recensioni#gestione">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="4" y="10" width="16" height="12" rx="3"/>
              <path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v2"/>
            </svg>
            Area privata
          </Link>}
      </div>
      <h1>{admin?"Gestisci le recensioni":token?"La tua recensione":<>Abbiamo lavorato insieme?<br/><span>Raccontami com’è andata.</span></>}</h1>
    </header>
    {admin||token?<div className="mr-private">{admin?<Admin/>:<Receipt key={token} token={token}/>}</div>:<PublicReviews/>}
  </main>;
}
