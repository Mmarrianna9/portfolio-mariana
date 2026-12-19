import {useEffect,useRef,useState} from "react";

const number="https://wa.me/393496127358";
const options=[
  ["Richiedi un preventivo","Ciao Mariana, vorrei richiedere un preventivo per un progetto."],
  ["Chiedi informazioni","Ciao Mariana, vorrei informazioni sui tuoi servizi."],
  ["Scrivi una recensione",""]
];

export default function WhatsApp() {
  const [open,setOpen]=useState(false);
  const box=useRef(null);
  const trigger=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const close=e=>{if(!box.current?.contains(e.target))setOpen(false);};
    const escape=e=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus();}};
    document.addEventListener("pointerdown",close);
    document.addEventListener("focusin",close);
    document.addEventListener("keydown",escape);
    return ()=>{
      document.removeEventListener("pointerdown",close);
      document.removeEventListener("focusin",close);
      document.removeEventListener("keydown",escape);
    };
  },[open]);
  return <div ref={box} className="fixed z-40 right-4 sm:right-6" style={{bottom:"calc(1rem + env(safe-area-inset-bottom))"}}>
    <button type="button" ref={trigger} aria-expanded={open} aria-controls="whatsapp-options" onClick={()=>setOpen(!open)} aria-label={open?"Chiudi le opzioni WhatsApp":"Contatta Mariana su WhatsApp"} className="flex items-center gap-2 rounded-full bg-[#087a51] text-white font-semibold shadow-lg p-3 sm:px-5 hover:bg-[#076342] focus-visible:outline-blue-700">
      <svg viewBox="0 0 32 32" width="27" height="27" fill="none" aria-hidden="true">
        {open?<path d="M7 7L25 25M25 7L7 25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>:<>
        <path d="M5 23a13 13 0 1 1 5 4L3 29Z" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round"/>
        <path fill="currentColor" d="M11 9c-1 0-2 2-2 3.5 0 4 6 10.5 11 10.5 2 0 3.5-1.6 3.5-3.3 0-.5-3.6-2.3-4-2.1l-1.8 2c-2.5-1-4.5-3.1-5.2-4.8l1.5-2c.2-.5-1.4-3.8-1.8-3.8Z"/>
        </>}
      </svg>
      <span className="hidden sm:inline">WhatsApp</span>
    </button>
    <div id="whatsapp-options" hidden={!open} className="absolute right-0 bottom-full mb-3 bg-white text-[#142B4A] rounded-2xl shadow-2xl border border-slate-200 p-3 overflow-auto" style={{width:"min(310px,calc(100vw - 32px))",maxHeight:"calc(100dvh - 110px)"}}>
      <p className="px-3 py-2 font-bold text-lg">Come posso aiutarti?</p>
      {options.map(([label,message])=><a key={label} href={message?number+"?text="+encodeURIComponent(message):"/recensioni#scrivi"} target={message?"_blank":"_self"} rel="noopener noreferrer" onClick={()=>setOpen(false)} className="flex items-center justify-between p-3 rounded-xl text-sm font-medium hover:bg-emerald-50 focus-visible:bg-emerald-50">
        {label}<span aria-hidden="true" className="text-emerald-700 text-lg">↗</span>
      </a>)}
    </div>
  </div>;
}
