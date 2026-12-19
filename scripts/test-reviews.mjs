import assert from "node:assert/strict";
import mysql from "mysql2/promise";
import handler from "../api/reviews.js";
const key="test-only-not-a-real-credential";
Object.assign(process.env,{REVIEWS_ADMIN_KEY:key,REVIEWS_HOST:"test",REVIEWS_USER:"test",REVIEWS_PASSWORD:"test"});
const rows=[];
mysql.createPool=()=>({execute:async(sql,params)=>{
  if(sql.startsWith("INSERT")){
    const [id,receipt,name,text]=params;
    rows.push({id,receipt,name,text,state:"pending"});
    return [{}];
  }
  if(sql.startsWith("UPDATE")){
    assert(sql.includes("AND state='pending'"));
    const row=rows.find(r=>r.id===params[3]&&r.state==="pending");
    if(row)row.state=params[0];
    return [{affectedRows:Number(!!row)}];
  }
  if(sql.startsWith("SELECT state"))return [rows.filter(r=>r.receipt===params[0]).map(({state})=>({state}))];
  const state=sql.includes("state='published'")?"published":"pending";
  return [rows.filter(r=>r.state===state).map(({id,name,text})=>({id,name,text}))];
}});
async function call(body,auth,code=200){
  const res={code:200,setHeader(){},status(c){this.code=c;return this;},json(data){return data;}};
  const data=await handler({method:body?"POST":"GET",body,headers:{"content-type":"application/json",authorization:"Bearer "+auth}},res);
  assert.equal(res.code,code);
  return data;
}
const sample={action:"submit",name:"Test",text:"Test"};
await call(sample,null,400);
await call({action:"pending"},null,401);
for(const state of ["rejected","published"]){
 const {receipt}=await call({...sample,consent:true},null,201);
 const status={action:"status",receipt};
 assert.equal((await call(status)).state,"pending");
 assert.deepEqual(await call(),[]);
 const [{id}]=await call({action:"pending"},key);
 const decision={action:"decide",id,state};
 await call(decision,null,401);
 await call(decision,key);
 await call(decision,key,409);
 assert.equal((await call(status)).state,state);
 assert.equal((await call()).length,Number(state==="published"));
}
console.log("OK: consenso, autorizzazione, attesa, rifiuto, pubblicazione e decisione duplicata");
