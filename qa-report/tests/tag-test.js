const {chromium,devices}=require('playwright');const {install}=require('./fakefb2.js');
const U="http://127.0.0.1:8772/rt.html",KV="http://127.0.0.1:8772/kv";let fails=0;
const ok=(c,m,d)=>{console.log((c?"PASS ":"FAIL ")+m+(d!==undefined?" :: "+JSON.stringify(d):""));if(!c)fails++;};
const kv=async(op,b)=>(await fetch(KV,{method:"POST",body:JSON.stringify(Object.assign({op},b||{}))})).json();
(async()=>{const B=await chromium.launch();await fetch("http://127.0.0.1:8772/__reset");
const c=await B.newContext({...devices["iPhone 13"]});await install(c);await c.addInitScript(()=>{localStorage.setItem("rq-gift","n")});
const p=await c.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
await p.goto(U);await p.waitForFunction(()=>window.RQGroups&&window.RQGroups.user&&window.RQGroups.user());
await p.evaluate(()=>{window.__gEmail="rust@example.com"});await p.evaluate(()=>window.RQGroups.signIn());await p.evaluate(()=>window.RQGroups.claimHandle("Rust"));
const before=await p.evaluate(()=>handleText()),uid=await p.evaluate(()=>window.RQGroups.user().uid),oldKey=await p.evaluate(()=>handleGet().key);
await kv("set",{path:"admins/"+uid,v:{name:"Rust"}});
// someone else already has "Sam #0002"
await kv("set",{path:"handles/sam_0002",v:{uid:"other",name:"Sam",nameLower:"sam",tag:"0002"}});
const dv=await c.newPage();let answers=[];dv.on("dialog",d=>{if(d.type()==="prompt")d.accept(answers.shift()||"");else{dv.__alert=d.message();d.accept()}});
await dv.goto("http://127.0.0.1:8772/dev.html");await dv.waitForSelector("[data-t]",{timeout:8000});
await dv.fill("#q",before);await dv.click("#go");await dv.waitForSelector("[data-ct]");
answers=["Rust","0001"];await dv.click("[data-ct]");await dv.waitForTimeout(800);
ok(/Now Rust #0001/.test(await dv.textContent("[data-ct]")),"admin sets Rust #0001 from the Dev page",await dv.textContent("[data-ct]"));
const H=(await kv("get",{path:"handles/rust_0001"})).v;ok(H&&H.uid===uid,"rust_0001 now belongs to that player");ok(!(await kv("get",{path:"handles/"+oldKey})).v,"old number released");
ok(((await kv("get",{path:"players/"+uid})).v||{}).handle.key==="rust_0001","their profile updated too");
answers=["Sam","0002"];await dv.click("[data-ct]");await dv.waitForTimeout(800);ok(/already taken/.test(dv.__alert||""),"a name and number someone else has is refused",dv.__alert);
answers=["Rust","12"];dv.__alert="";await dv.click("[data-ct]");await dv.waitForTimeout(400);ok(/4 or 5 digits/.test(dv.__alert||""),"bad number refused");
await dv.screenshot({path:"t-dev-changetag.png"});
// the player's phone picks it up when the menu opens
await p.evaluate(()=>{localStorage.removeItem("rq-hchk");openMenu()});await p.waitForFunction(()=>(document.getElementById("hname")||{}).textContent==="Rust #0001",null,{timeout:8000}).catch(()=>{});
ok(await p.evaluate(()=>handleText())==="Rust #0001","player's menu shows the new number",await p.evaluate(()=>handleText()));
await p.screenshot({path:"t-menu-0001.png"});
// they can still rename themselves (gets a random number again)
await p.evaluate(()=>window.RQGroups.claimHandle("Rusty"));ok(/^Rusty #\d{4}$/.test(await p.evaluate(()=>handleText()))&&!(await kv("get",{path:"handles/rust_0001"})).v,"player renaming still works (and frees #0001)",await p.evaluate(()=>handleText()));
const lg=Object.values((await kv("list",{prefix:"adminLog/"})).v||{});ok(lg.some(x=>x.action==="change_tag"&&/Rust #0001/.test(x.reason)),"change recorded in the activity log");
ok(!errs.length,"no page errors",errs);await B.close();console.log(fails?fails+" FAILED":"ALL PASSED");process.exit(fails?1:0);})().catch(e=>{console.error(e);process.exit(2)});
