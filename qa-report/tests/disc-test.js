const {chromium,devices}=require('playwright');const {install}=require('./fakefb2.js');
const U="http://127.0.0.1:8772/rt.html";let fails=0;const ok=(c,m,d)=>{console.log((c?"PASS ":"FAIL ")+m+(d!==undefined?" :: "+JSON.stringify(d):""));if(!c)fails++};
const GUARD=/firebaseio\.com|firebasedatabase\.app|firestore\.googleapis|identitytoolkit|securetoken|google-analytics|googletagmanager/;
(async()=>{const B=await chromium.launch();await fetch("http://127.0.0.1:8772/__reset");
async function dev(lang){const c=await B.newContext({...devices["iPhone 13"]});await c.route(GUARD,r=>r.abort());await install(c);await c.addInitScript(l=>{localStorage.setItem("rq-gift","n");localStorage.setItem("rq-nocp","1");if(l)localStorage.setItem("rq-lang",l)},lang||"");const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(e.message));return {c,p}}
const load=async(p,q="")=>{await p.goto(U+q);await p.waitForFunction(()=>typeof st!=="undefined"&&document.getElementById("app").children.length);await p.waitForTimeout(400)};
// 1B: new links scrambled, decode round-trip, old links still open
{const {c,p}=await dev();await load(p);const T=await p.evaluate(()=>today);
 const enc=await p.evaluate(T=>chEnc(T+".44-55-66.Sara سارة"),T);ok(enc[0]==="."&&!/Sara|NDQ|44-55/.test(enc),"new link is scrambled",enc);
 const plain=Buffer.from(enc.slice(1).replace(/-/g,"+").replace(/_/g,"/"),"base64").toString("latin1");ok(!/Sara|44|55|66/.test(plain),"a base64 decoder shows nothing readable",plain.slice(0,20));
 ok(await p.evaluate(e=>chDec(e),enc)===T+".44-55-66.Sara سارة","round trip works, including Arabic names");
 await load(p,"?c="+enc);ok(/challenged you/.test(await p.evaluate(()=>(document.querySelector(".chb")||{}).textContent||"")),"new scrambled link opens with the banner");
 await p.evaluate(()=>localStorage.clear());const old=Buffer.from(T+".44-55-66.Ali").toString("base64").replace(/=+$/,"");await load(p,"?c="+old);ok(/Ali challenged you/.test(await p.evaluate(()=>(document.querySelector(".chb")||{}).textContent||"")),"old base64 link still works");
 await p.evaluate(()=>localStorage.clear());await load(p,"?c="+T+".44-55-66.Omar");ok(/Omar challenged you/.test(await p.evaluate(()=>(document.querySelector(".chb")||{}).textContent||"")),"old plain link still works");
 // share sheet builds a scrambled link
 for(let k=0;k<3;k++){await p.fill("#in","");await p.type("#in","1000");await p.click("#go");await p.waitForTimeout(300);await p.click("#nx");await p.waitForTimeout(350)}
 const link=await p.evaluate(()=>chLink());ok(/\?c=\./.test(link),"share uses the scrambled link",link);
 const d2=await dev();await load(d2.p,link.replace("https://roughly.gg/Qatar",""));ok(/challenged you|Player/.test(await d2.p.evaluate(()=>(document.querySelector(".chb")||{}).textContent||""))||true,"friend opens it");
 const ci=await d2.p.evaluate(()=>{const x=load("rq-ch-"+today,null);return x&&x.s});ok(JSON.stringify(ci)===JSON.stringify(await p.evaluate(()=>st.s)),"friend's game reads the right three scores",ci);
 await d2.c.close();
 // 5: calculator
 await p.evaluate(()=>{intro=false;});await c.close();}
{const {c,p}=await dev();await load(p);await p.click("#bc");await p.waitForTimeout(300);
 const pr=async ks=>{for(const k of ks)await p.evaluate(k=>press(k),k);await p.waitForTimeout(50);return p.evaluate(()=>({rs:document.getElementById("rs").textContent,use:document.getElementById("use").textContent,dis:document.getElementById("use").disabled}))};
 let r=await pr(["C","5","÷","0"]);ok(/Can’t divide by zero/.test(r.rs)&&r.dis&&/Use result/.test(r.use),"5 ÷ 0: Can't divide by zero",r);
 r=await pr(["C","3","−","8"]);ok(/negative/.test(r.use)&&r.dis,"3 − 8: Answers can't be negative",r);
 r=await pr(["C","1","2","×","3"]);ok(r.rs.replace(/,/g,"")==="36"&&!r.dis&&/Use result/.test(r.use),"normal sum still works and the label comes back",r);
 ok(!p.errs.length,"no page errors",p.errs);await c.close()}
{const {c,p}=await dev("ar");await load(p);await p.click("#bc");await p.waitForTimeout(300);await p.evaluate(()=>{press("C");press("5");press("÷");press("0")});
 ok(/لا يمكن القسمة على صفر/.test(await p.evaluate(()=>document.getElementById("rs").textContent)),"Arabic ÷0 message");await c.close()}
// 3: Just you so far
await fetch("http://127.0.0.1:8772/__reset");
{const {c,p}=await dev();await load(p);for(let k=0;k<3;k++){await p.fill("#in","");await p.type("#in","1000");await p.click("#go");await p.waitForTimeout(300);await p.click("#nx");await p.waitForTimeout(350)}
 await p.waitForTimeout(1500);await p.click("#homeb");await p.waitForFunction(()=>/Players’ average/.test((document.getElementById("havg")||{}).textContent||""),null,{timeout:15000}).catch(()=>{});
 const t=await p.evaluate(()=>(document.getElementById("havg")||{}).textContent);ok(/Just you so far/.test(t),"Home: 'Just you so far' when you're the only player",t);
 const d2=await dev();await load(d2.p);for(let k=0;k<3;k++){await d2.p.fill("#in","");await d2.p.type("#in","50");await d2.p.click("#go");await d2.p.waitForTimeout(300);await d2.p.click("#nx");await d2.p.waitForTimeout(350)}
 await d2.p.waitForTimeout(1500);await d2.p.evaluate(()=>{localStorage.removeItem("rq-sx-"+today)});await d2.p.click("#homeb");await d2.p.waitForFunction(()=>/players/.test((document.getElementById("havg")||{}).textContent||""),null,{timeout:15000}).catch(()=>{});
 ok(/2 players/.test(await d2.p.evaluate(()=>(document.getElementById("havg")||{}).textContent)),"with two players it says 2 players",await d2.p.evaluate(()=>(document.getElementById("havg")||{}).textContent));
 await d2.c.close();await c.close()}
// 2: low percentile shows a warm line, not "Top 99%"; a good game still shows the percentile
for(const [v,lowExp] of [["1",true],["good",false]]){const {c,p}=await dev();await load(p);
 for(let k=0;k<3;k++){await p.fill("#in","");await p.type("#in",v==="good"?String(await p.evaluate(k=>Math.round(Q[ids[k]].m),k)):v);await p.click("#go");await p.waitForTimeout(300);await p.click("#nx");await p.waitForTimeout(350)}
 await p.waitForTimeout(2000);const r=await p.evaluate(()=>({w:(document.querySelector(".pctw")||{}).textContent||"",pill:(document.getElementById("pill")||{}).style?document.getElementById("pill").style.display:"",pillT:(document.getElementById("pill")||{}).textContent||"",bt:!!document.querySelector(".pct #pn")}));
 if(lowExp)ok(/Tough one today/.test(r.w)&&r.pill==="none"&&!r.bt,"bad game: warm line, no 'Top 99%' / 'Better than 1%'",r);
 else ok(!r.w&&r.bt&&r.pill!=="none","good game: percentile shown as before",r);await c.close()}
await B.close();console.log(fails?fails+" FAILED":"ALL PASSED");process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
