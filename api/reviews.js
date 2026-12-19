import mysql from "mysql2/promise";
import {randomUUID,randomBytes,createHash,timingSafeEqual} from "node:crypto";

let pool;
const digest = value => createHash("sha256").update(value).digest();
function database(){
  const {REVIEWS_HOST:host,REVIEWS_USER:user,REVIEWS_PASSWORD:password}=process.env;
  if(!host || !user || !password) throw Error("missing config");
  return pool ??= mysql.createPool({host,user,password,port:4000,database:"portfolio_mariana",
    ssl:{rejectUnauthorized:true,verifyIdentity:true},connectionLimit:2,connectTimeout:8000});
}

export default async function handler(req,res) {
  res.setHeader("Cache-Control","private, no-store");
  const fail=code=>res.status(code).json({error:true});
  try {
    if(req.method==="GET"){
      const [rows]=await database().execute("SELECT id, author AS name, body AS text FROM reviews WHERE state='published' ORDER BY decided_at DESC, id");
      return res.json(rows);
    }
    if(req.method!=="POST") return fail(405);
    if(!req.headers["content-type"]?.startsWith("application/json")) return fail(415);
    const {action,name,text,consent,receipt,id,state,website}=req.body||{};
    if(action==="submit"){
      if(website || consent!==true || typeof name!=="string" || typeof text!=="string" ||
        !name.trim() || name.trim().length>50 || !text.trim() || text.trim().length>1500) return fail(400);
      const token=randomBytes(32).toString("hex");
      await database().execute("INSERT INTO reviews (id,receipt,author,body) VALUES (?,?,?,?)",
        [randomUUID(),digest(token).toString("hex"),name.trim(),text.trim()]);
      return res.status(201).json({receipt:token,state:"pending"});
    }
    if(action==="status"){
      if(typeof receipt!=="string" || !/^[a-f0-9]{64}$/.test(receipt)) return fail(400);
      const [rows]=await database().execute("SELECT state FROM reviews WHERE receipt=?",[digest(receipt).toString("hex")]);
      return rows.length?res.json(rows[0]):fail(404);
    }
    const key=process.env.REVIEWS_ADMIN_KEY;
    if(!key || key.length<24) return fail(503);
    if(!timingSafeEqual(digest(req.headers.authorization||""),digest("Bearer "+key)))return fail(401);
    if(action==="pending"){
      const [rows]=await database().execute("SELECT id,author AS name,body AS text FROM reviews WHERE state='pending' ORDER BY created_at,id LIMIT 50");
      return res.json(rows);
    }
    if(action!=="decide" || typeof id!=="string" || !["published","rejected"].includes(state))return fail(400);
    const [result]=await database().execute("UPDATE reviews SET state=?, decided_at=CURRENT_TIMESTAMP, author=IF(?='rejected','',author), body=IF(?='rejected','',body) WHERE id=? AND state='pending'",[state,state,state,id]);
    return result.affectedRows?res.json({state}):fail(409);
  } catch {return fail(503);}
}
