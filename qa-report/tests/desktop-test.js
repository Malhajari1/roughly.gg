const {chromium}=require('playwright');const {install}=require('./fakefb2.js');
let fails=0;const ok=(c,m,d)=>{console.log((c?"PASS ":"FAIL ")+m+(d!==undefined?" :: "+JSON.stringify(d):""));if(!c)fails++};
async function run(b,W,H,lang,shots){const c=await b.newContext({viewport:{width:W,height:H}});await install(c);
await c.addInitScript(l=>{localStorage.setItem("rq-gift","n");localStorage.setItem("rq-nocp","1");if(l==="ar")localStorage.setItem("rq-lang","ar")},lang);
const p=await c.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push(m.text())});
const T=`${W}x${H}-${lang}`;const shot=async n=>{if(shots){await p.waitForTimeout(500);await p.screenshot({path:`dk/f-${T}-${n}.png`})}};
await p.goto("http://127.0.0.1:8772/rt.html");await p.waitForTimeout(1200);
const sheetOK=async(n)=>{await p.waitForTimeout(450);const r=await p.evaluate(()=>{const s=document.getElementById("sheet"),b=s.getBoundingClientRect();return {open:s.classList.contains("open"),t:Math.round(b.top),bt:Math.round(b.bottom),h:Math.round(b.height),sh:s.scrollHeight,ch:s.clientHeight,ovx:s.scrollWidth>s.clientWidth+1,vh:innerHeight}});
 ok(r.open&&r.t>=0&&r.bt<=r.vh&&!r.ovx,`${T} ${n} sheet inside viewport`,r);await shot(n);return r};
const close=async(how)=>{if(how==="esc")await p.keyboard.press("Escape");else if(how==="scrim")await p.mouse.click(10,H-10);else await p.click("#sheet .x, #sheet [aria-label=Close]").catch(async()=>await p.keyboard.press("Escape"));await p.waitForTimeout(450);
 const o=await p.evaluate(()=>{const s=document.getElementById("sheet");return s.classList.contains("open")||getComputedStyle(s).visibility!=="hidden"});ok(!o,`${T} closes via ${how}`)};
// header
const hv=await p.evaluate(()=>["homeb","lang","menu"].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.width>0&&r.top>=0&&r.right<=innerWidth}));ok(hv.every(Boolean),`${T} header buttons visible`,hv);
await p.click("#menu");await sheetOK("menu");await close("esc");
await p.click("#how");await sheetOK("how");const st=await p.evaluate(()=>[...document.querySelectorAll("#sheet .lsteps > *")].map(e=>Math.round(e.getBoundingClientRect().width)));ok(st.every(w=>w>300),`${T} how-to-play steps full width`,st);await close(W<960?"esc":"scrim");
await p.click("#bc");await sheetOK("calc");await close("x");
await p.click("#bh");await p.waitForTimeout(300);
await p.fill("#in","5000");await p.click("#go");await p.waitForTimeout(2200);
await p.click("#lg");await sheetOK("maths");await close("esc");
await p.click("#nx");await p.waitForTimeout(900);
for(let i=1;i<3;i++){await p.fill("#in","5000");await p.click("#go");await p.waitForTimeout(2200);await p.click("#nx");await p.waitForTimeout(1000)}
await shot("results");
await p.click("#sh");await sheetOK("share");await close("esc");
await p.click("#menu");await p.waitForTimeout(400);await p.click("#sheet [data-act=signin]");await sheetOK("signin");await close("esc");
await p.click("#menu");await p.waitForTimeout(400);await p.click("#sheet [data-act=groups]");await sheetOK("groups");
const cg=await p.$("#sheet button:has-text('Create'), #sheet button:has-text('أنشئ')");if(cg){await cg.click();await sheetOK("group-create")}await close("esc");
await p.click("#menu");await p.waitForTimeout(1200);const ed=await p.$("#sheet .pidl button");if(ed){await ed.click();await sheetOK("name")}await close("esc");
await p.click("#homeb");await p.waitForTimeout(800);await shot("home");
const hz=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);ok(hz,`${T} no horizontal scroll`);
await p.click("#menu");await p.waitForTimeout(400);await p.click("#sheet [data-act=lang]");await p.waitForTimeout(800);const L=await p.evaluate(()=>document.documentElement.lang||LANG);ok(L!==lang,`${T} language switch from menu`,L);
ok(errs.length===0,`${T} no console errors`,errs);await c.close()}
(async()=>{const b=await chromium.launch();
for(const [W,H,l,s] of (process.argv[2]==="m"?[[390,844,"en",1],[375,667,"en",0],[390,844,"ar",0]]:[[1440,900,"en",1],[1440,900,"ar",1],[960,700,"en",1],[1024,768,"en",0],[1280,720,"en",0],[1920,1080,"en",1]]))await run(b,W,H,l,s);
await b.close();console.log("FAILS",fails)})();
