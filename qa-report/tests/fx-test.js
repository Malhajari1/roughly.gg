// Visual + behaviour checks for the odometer, confetti and skeletons. Fake Firebase only; real hosts blocked.
const {chromium,devices}=require('playwright');const {install}=require('./fakefb2.js');
const U="http://127.0.0.1:8772/rt.html";let fails=0;const ok=(c,m,d)=>{console.log((c?"PASS ":"FAIL ")+m+(d!==undefined?" :: "+JSON.stringify(d):""));if(!c)fails++};
const GUARD=/firebaseio\.com|firebasedatabase\.app|firestore\.googleapis|identitytoolkit|securetoken|google-analytics|googletagmanager/;
(async()=>{const B=await chromium.launch();await fetch("http://127.0.0.1:8772/__reset");
async function dev(o={}){const c=await B.newContext(Object.assign({...devices["iPhone 13"]},o.ctx||{}));await c.route(GUARD,r=>r.abort());await install(c);
 await c.addInitScript(o=>{localStorage.setItem("rq-gift","n");localStorage.setItem("rq-nocp","1");if(o.lang)localStorage.setItem("rq-lang",o.lang);if(o.hang)window.__hangAnon=true},{lang:o.lang||"",hang:!!o.hang});
 const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(e.message));p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource/.test(m.text()))p.errs.push(m.text())});return {c,p}}
const load=async(p,q="")=>{await p.goto(U+q);await p.waitForFunction(()=>typeof st!=="undefined"&&document.getElementById("app").children.length);await p.waitForTimeout(400)};
for(const lang of ["en","ar"]){const {c,p}=await dev({lang});await load(p);
 const m=await p.evaluate(()=>Math.round(Q[ids[0]].m));await p.fill("#in","");await p.type("#in",String(m));await p.click("#go");
 await p.waitForTimeout(150);const mid=await p.evaluate(()=>!!document.querySelector(".confetti"));await p.screenshot({path:`fx-${lang}-roll-mid.png`});
 await p.waitForTimeout(450);const conf=await p.evaluate(()=>document.querySelectorAll(".confetti i").length);await p.screenshot({path:`fx-${lang}-confetti.png`});
 await p.waitForTimeout(1600);
 const r=await p.evaluate(()=>{const b=document.querySelector(".cmp .them b"),o=b.querySelector(".odo");const shown=[...o.querySelectorAll(".odc,.odp")].map(e=>{if(e.classList.contains("odp"))return e.textContent;const r=e.querySelector(".odr"),cr=e.getBoundingClientRect();const it=[...r.children].find(i=>{const ir=i.getBoundingClientRect();return Math.abs(ir.top-cr.top)<2});return it?it.textContent:"?"}).join("");
   return {label:b.getAttribute("aria-label"),shown,text:b.textContent.length>0,over:b.scrollWidth>b.clientWidth+2}});
 ok(r.shown===r.label.replace(/\s.*$/,""),`${lang}: estimate lands on the right digits after rolling`,r);
 ok(conf>=30,`${lang}: Spot on fires confetti`,conf);ok(await p.evaluate(()=>!document.querySelector(".confetti")),`${lang}: confetti cleans itself up`);
 await p.screenshot({path:`fx-${lang}-landed.png`});
 await p.click("#nx");await p.waitForTimeout(400);await p.fill("#in","");await p.type("#in","1");await p.click("#go");await p.waitForTimeout(700);
 ok(await p.evaluate(()=>!document.querySelector(".confetti")),`${lang}: no confetti for a far-off guess`);
 ok(!p.errs.length,`${lang}: no page errors`,p.errs);await c.close()}
// big number with words: "1.5 million" style
{const {c,p}=await dev();await load(p);const h=await p.evaluate(()=>odo(short(1.5e6))+"|"+odo(short(600000))+"|"+odo("12"));ok(/odo.*million/.test(h)&&!/odo[^>]*>[^<]*million/.test(h.split("|")[0].slice(0,40)),"words stay outside the rolling part",h.slice(0,80));await c.close()}
// reduced motion: plain number, no confetti
{const {c,p}=await dev({ctx:{reducedMotion:"reduce"}});await load(p);const m=await p.evaluate(()=>Math.round(Q[ids[0]].m));await p.type("#in",String(m));await p.click("#go");await p.waitForTimeout(600);
 ok(await p.evaluate(()=>!document.querySelector(".odo")&&!document.querySelector(".confetti")),"reduced motion: plain number and no confetti");await c.close()}
// skeletons while loading (sign-in that hangs), then real content
{const {c,p}=await dev({hang:true});await load(p);await p.evaluate(()=>openGroups());await p.waitForTimeout(300);
 ok(await p.evaluate(()=>!!document.querySelector("#glist .skel .sk")&&/Loading/.test(document.querySelector("#glist .sr").textContent)),"Groups list shows a skeleton (with Loading… for screen readers)");
 await p.screenshot({path:"fx-skel-groups.png"});await p.evaluate(()=>openGroup("abcdefg"));await p.waitForTimeout(300);ok(await p.evaluate(()=>!!document.querySelector("#gbox .skel")),"group board shows a skeleton");
 await p.screenshot({path:"fx-skel-board.png"});await p.evaluate(()=>{closeSheet();window.RQ_inviteFlow("abcdefg")});await p.waitForTimeout(300);ok(await p.evaluate(()=>!!document.querySelector("#ivn .sk")),"invite shows a shimmer bar for the group name");await c.close()}
{const {c,p}=await dev();await load(p);for(let k=0;k<3;k++){await p.fill("#in","");await p.type("#in","1000");await p.click("#go");await p.waitForTimeout(300);await p.click("#nx");await p.waitForTimeout(350)}
 await p.waitForTimeout(500);const sk=await p.evaluate(()=>{intro=true;render();return {avg:!!document.querySelector("#havg .sk"),grp:!!document.querySelector("#hgl .skel")}});await p.screenshot({path:"fx-skel-home.png"});
 ok(sk.avg,"Home players' average shows a shimmer while loading",sk);
 await p.waitForFunction(()=>/Players’ average/.test((document.getElementById("havg")||{}).textContent||""),null,{timeout:15000}).catch(()=>{});ok(/Players’ average/.test(await p.evaluate(()=>document.getElementById("havg").textContent)),"…then the real average replaces it");
 await p.waitForFunction(()=>!document.querySelector("#hgl .skel"),null,{timeout:15000}).catch(()=>{});ok(await p.evaluate(()=>!document.querySelector("#hgl .skel")),"Home groups skeleton is replaced by the list");
 ok(!p.errs.length,"no page errors (home)",p.errs);await c.close()}
await B.close();console.log(fails?fails+" FAILED":"ALL PASSED");process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
