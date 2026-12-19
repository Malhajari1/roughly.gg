// Compares the question schedule of the live site with the local build (Firebase blocked), then plays one full game locally.
const {chromium}=require('playwright');const D=d=>new Date(d*864e5).toISOString().slice(0,10);
(async()=>{const b=await chromium.launch();const c=await b.newContext({timezoneId:"Asia/Qatar"});await c.route(/firebase|googleapis|gstatic\.com\/firebasejs|googletagmanager|google-analytics/,r=>r.abort());
const get=async u=>{const p=await c.newPage();const e=[];p.on("pageerror",x=>e.push(x.message));await p.goto(u);await p.waitForFunction(()=>typeof Q!=="undefined");const r=await p.evaluate(()=>{const o=[];for(let d=START;d<today+400;d++)o.push(pick(d).join(","));return {today,START,o,build:window.RQ_BUILD}});r.p=p;r.e=e;return r};
const L=await get("https://www.roughly.gg/?nc="+Date.now()),N=await get("http://127.0.0.1:8772/index.html");
const first=N.o.findIndex((x,i)=>x!==L.o[i]);console.log("live build",L.build,"| today",D(N.today),"live",L.o[N.today-N.START],"new",N.o[N.today-N.START]);
console.log("first day the new build differs from live:",first<0?"none":D(N.START+first));
const p=N.p;await p.evaluate(()=>{localStorage.setItem("rq-gift","n")});await p.reload();await p.waitForTimeout(600);
for(let k=0;k<3;k++){await p.fill("#in","");await p.type("#in","1000");await p.click("#go");await p.waitForTimeout(400);await p.click("#nx");await p.waitForTimeout(400)}
console.log("full game on new build:",await p.evaluate(()=>st.g.length===3),"build",N.build,"errors",JSON.stringify(N.e));await b.close()})();
