import {DatabaseSync} from "node:sqlite";
import {createServer} from "node:http";
import {randomBytes} from "node:crypto";
import {mkdirSync,writeFileSync,renameSync,readFileSync,existsSync} from "node:fs";
import {join} from "node:path";
import {homedir} from "node:os";

const folder=process.env.MARIANA_DB_DIR || join(process.env.LOCALAPPDATA || join(homedir(),".local","share"),"PortfolioMariana");
mkdirSync(folder,{recursive:true});
const db=new DatabaseSync(join(folder,"recensioni.sqlite"));
db.exec("CREATE TABLE IF NOT EXISTS reviews(id INTEGER PRIMARY KEY, name TEXT NOT NULL, text TEXT NOT NULL, consent INTEGER NOT NULL, state TEXT DEFAULT 'attesa')");
const output="public/recensioni.json";
function publish(){
 const rows=db.prepare("SELECT id,name,text FROM reviews WHERE state='pubblicata' AND consent=1 ORDER BY id DESC").all();
 writeFileSync(output+".tmp",JSON.stringify(rows,null,2)+"\n");
 renameSync(output+".tmp",output);
}
const secret=randomBytes(24).toString("hex");
const port=process.env.MARIANA_PORT || 4179;
const host="127.0.0.1:"+port;
const url="http://"+host+"/"+secret;
const escape=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
function page(){
 const cards=db.prepare("SELECT * FROM reviews ORDER BY id DESC").all().map(r=>
 '<article><strong>'+escape(r.name)+'</strong> · '+r.state+'<p>'+escape(r.text)+'</p><form method="post"><input type="hidden" name="id" value="'+r.id+'">'+
 (r.state==='pubblicata'?'<button name="action" value="attesa">Ritira</button>':'<label><input type="checkbox" name="consent" required> Ho il consenso per pubblicare nome e testo</label><button name="action" value="pubblicata">Approva</button>')+
 (r.state==='rifiutata'?'':'<button formnovalidate name="action" value="rifiutata">Rifiuta</button>')+'</form></article>').join("");
 return '<!doctype html><html lang="it"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gestione recensioni</title><style>body{font:16px/1.6 system-ui;color:#142b4a;background:#f1f6fc;max-width:740px;margin:40px auto;padding:16px}article{background:white;border-radius:16px;padding:24px;margin:18px 0}label{display:block}input[type=text],textarea{display:block;box-sizing:border-box;width:100%;padding:12px;border:1px solid #9aafc9;border-radius:6px;font:inherit}button{background:#142b4a;color:white;padding:13px;border:0;border-radius:8px;cursor:pointer;margin:12px 8px 0 0}p{white-space:pre-wrap;overflow-wrap:anywhere}</style><h1>Recensioni · Area privata</h1>Incolla solo il testo ricevuto su WhatsApp e il nome concordato. Le modifiche al sito saranno visibili dopo la pubblicazione su Vercel.<article><form method="post"><label>Nome pubblico o iniziali<input type="text" name="name" maxlength="80" required></label><label>Recensione<textarea name="text" rows="5" required maxlength="4000"></textarea></label><button name="action" value="save">Salva in attesa</button></form></article>'+cards+'</html>';
}
createServer(async(req,res)=>{
 res.setHeader("Cache-Control","no-store");
 res.setHeader("Content-Security-Policy","default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'");
 if(req.headers.host!==host||req.url!=="/"+secret)return res.writeHead(404).end();
 if(req.method==="GET")return res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"}).end(page());
 if(req.method!=="POST"||req.headers.origin!=="http://"+host)return res.writeHead(403).end();
 try{
  let body="";req.setEncoding("utf8");
  for await(const part of req){body+=part;if(body.length>60000)return res.writeHead(413).end();}
  const f=new URLSearchParams(body), action=f.get("action");
  if(action==="save"){
    const name=f.get("name")?.trim(),text=f.get("text")?.trim();
    if(!name||!text||name.length>80||text.length>4000)return res.writeHead(400).end();
    db.prepare("INSERT INTO reviews(name,text,consent) VALUES(?,?,0)").run(name,text);
  }else{
    if(!["pubblicata","attesa","rifiutata"].includes(action)||action==="pubblicata"&&f.get("consent")!=="on")return res.writeHead(400).end();
    const previous=existsSync(output)?JSON.parse(readFileSync(output,"utf8")):[];
    const current=db.prepare("SELECT id,name,text FROM reviews WHERE state='pubblicata' AND consent=1 ORDER BY id DESC").all();
    if(JSON.stringify(previous)!==JSON.stringify(current))return res.writeHead(409).end("Archivio e sito non allineati. Verifica prima di continuare.");
    db.exec("BEGIN");
    db.prepare("UPDATE reviews SET state=?,consent=? WHERE id=?").run(action,Number(action==="pubblicata"),Number(f.get("id")));
    publish();db.exec("COMMIT");
  }
  res.writeHead(303,{Location:"/"+secret}).end();
 }catch{if(db.isTransaction)db.exec("ROLLBACK");res.writeHead(500).end("Impossibile salvare la modifica.");}
}).listen(Number(port),"127.0.0.1",()=>console.log(url));
