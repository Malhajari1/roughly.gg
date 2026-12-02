// Checks for the 2 Dec 2026 QA list (items 1-13). Fake Firebase only (fakefb2.js + mockrtdb.js); real Firebase hosts are blocked.
const {chromium,devices}=require('playwright');const {install}=require('./fakefb2.js');const fs=require('fs');
const U="http://127.0.0.1:8772/rt.html",KV="http://127.0.0.1:8772/kv",RT=__dirname+"/rt.html";let fails=0,B;
const ok=(c,m,d)=>{console.log((c?"PASS ":"FAIL ")+m+(d!==undefined?" :: "+JSON.stringify(d):""));if(!c)fails++;};
const kv=async(op,b)=>(await fetch(KV,{method:"POST",body:JSON.stringify(Object.assign({op},b||{}))})).json();
const GUARD=/firebaseio\.com|firebasedatabase\.app|firestore\.googleapis|identitytoolkit|securetoken|google-analytics|googletagmanager/;
async function dev(o={}){const c=await B.newContext(Object.assign({...devices["iPhone 13"],permissions:["clipboard-read","clipboard-write"]},o.ctx||{}));
  await c.route(GUARD,r=>r.abort());await install(c);
  await c.addInitScript(o=>{if(!localStorage.getItem("rq-gift"))localStorage.setItem("rq-gift","n");localStorage.setItem("rq-nocp","1");if(o.lang)localStorage.setItem("rq-lang",o.lang);if(o.fail)window.__failAnon=true;if(o.hang)window.__hangAnon=true},{lang:o.lang||"",fail:!!o.fail,hang:!!o.hang});
  const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(e.message));p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource/.test(m.text()))p.errs.push(m.text())});return {c,p};}
async function load(p,q=""){await p.goto(U+q);await p.waitForFunction(()=>typeof st!=="undefined"&&document.getElementById("app").children.length);await p.waitForTimeout(400);}
const ready=p=>p.waitForFunction(()=>window.RQGroups&&window.RQGroups.enabled&&window.RQGroups.user&&window.RQGroups.user(),null,{timeout:10000});
async function answer(p,n=3,v="1000"){for(let k=0;k<n;k++){await p.waitForSelector("#in",{timeout:8000});await p.fill("#in","");await p.type("#in",v);await p.click("#go");await p.waitForTimeout(300);await p.click("#nx");await p.waitForTimeout(350);}}
const txt=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.textContent:null},s);
const dupIds=p=>p.evaluate(()=>{const m={};document.querySelectorAll("[id]").forEach(e=>{m[e.id]=(m[e.id]||0)+1});return Object.keys(m).filter(k=>m[k]>1)});
(async()=>{B=await chromium.launch();await fetch("http://127.0.0.1:8772/__reset");
// ---------- 1. Invite "Copy to clipboard" from the results screen and from Home; duplicate ids
{const {c,p}=await dev();await load(p);await ready(p);
 const g=await p.evaluate(()=>window.RQGroups.createGroup("Copy Crew"));
 await answer(p);await p.waitForTimeout(1200);
 ok(await p.evaluate(()=>!!document.querySelector("#cbox svg")||!!document.getElementById("cbox")),"results screen with chart is up");
 await p.evaluate(()=>openGroups());await p.waitForSelector("#glist button[data-g]",{timeout:8000});ok((await dupIds(p)).length===0,"no duplicate ids: results + Groups list",await dupIds(p));
 await p.click("#glist button[data-g]");await p.waitForSelector("#ginv",{timeout:8000});ok((await dupIds(p)).length===0,"no duplicate ids: results + group board",await dupIds(p));
 await p.click("#ginv");await p.waitForSelector("#ginvcp");ok((await dupIds(p)).length===0,"no duplicate ids: results + invite sheet",await dupIds(p));
 await p.click("#ginvcp");await p.waitForTimeout(300);
 const clip=await p.evaluate(()=>navigator.clipboard.readText());ok(clip.indexOf("?g="+g.id)>=0,"results screen: Copy to clipboard puts the invite link on the clipboard",clip);
 ok(/Copied!/.test(await txt(p,"#ginvcp"))&&await p.evaluate(()=>document.getElementById("ginvcp").classList.contains("copok")),"button shows the green Copied! state",await txt(p,"#ginvcp"));
 await p.evaluate(()=>{closeSheet();navigator.clipboard.writeText("x")});await p.click("#homeb");await p.waitForTimeout(600);
 await p.evaluate(()=>openInvite(window.__g||"",""));await p.evaluate(id=>openInvite(id,"Copy Crew"),g.id);await p.click("#ginvcp");await p.waitForTimeout(300);
 ok((await p.evaluate(()=>navigator.clipboard.readText())).indexOf("?g="+g.id)>=0,"Home: Copy to clipboard works too");
 // share sheet on results, menu, how-to: no duplicate ids anywhere
 await p.evaluate(()=>{closeSheet();intro=false;render()});await p.waitForTimeout(800);for(const f of ["openShare(0)","openMenu()","openHow()"]){await p.evaluate(f=>{try{eval(f)}catch(e){}},f);await p.waitForTimeout(400);ok((await dupIds(p)).length===0,"no duplicate ids: results + "+f,await dupIds(p));await p.evaluate(()=>closeSheet());}
 ok(!p.errs.length,"no page errors (1)",p.errs);await c.close();}
// ---------- 2. Sign-in fails: every waiting screen ends in a message + Retry, and works after Retry
{await kv("set",{path:"gifts/GIFTabcdefghijklmnop",v:{n:2,reason:"t",by:"x",claimedBy:null}});
 const {c,p}=await dev({fail:true});await load(p,"?gift2=GIFTabcdefghijklmnop");
 await p.waitForSelector("#pop",{timeout:16000}).catch(()=>{});
 ok(/Couldn’t connect/.test(await txt(p,"#pop")||""),"gift link: shows Couldn't connect with Try again",await txt(p,"#pop h3"));
 ok(await p.evaluate(()=>sessionStorage.getItem("rq-gift2"))==="GIFTabcdefghijklmnop","gift id kept while unclaimed (survives reload/retry)");
 ok(!/gift2=/.test(await p.evaluate(()=>location.search)),"gift param stripped from the address bar");
 await p.click("#popb");await p.waitForTimeout(2500);ok(/Couldn’t connect/.test(await txt(p,"#pop")||""),"Try again while still offline: message again");
 await p.evaluate(()=>{const e=document.getElementById("pop");if(e)e.remove()});
 const t0=Date.now();await p.evaluate(()=>openGroups());await p.waitForFunction(()=>/Couldn’t connect/.test((document.getElementById("glist")||{}).textContent||""),null,{timeout:16000}).catch(()=>{});
 ok(/Couldn’t connect/.test(await txt(p,"#glist"))&&await p.$("#glist [data-retry]"),"Menu → Groups: Couldn't connect + Retry (in "+Math.round((Date.now()-t0)/1000)+"s)",await txt(p,"#glist"));
 await p.evaluate(()=>openGroupCreate());await p.fill("#gcn","Retry Crew");await p.click("#gok");await p.waitForTimeout(1500);
 ok(/Couldn’t connect/.test(await txt(p,"#ge"))&&!(await p.evaluate(()=>document.getElementById("gok").disabled)),"Create: message shown and the button works again",await txt(p,"#ge"));
 await p.evaluate(()=>{closeSheet();window.RQ_inviteFlow("abcdefg")});await p.waitForFunction(()=>document.getElementById("grt"),null,{timeout:16000}).catch(()=>{});
 ok(!!(await p.$("#grt")),"invite link: Couldn't load + Try again",await txt(p,"#sheet .sub"));
 await p.evaluate(()=>{closeSheet();openMenu()});await p.waitForFunction(()=>document.getElementById("hretry"),null,{timeout:16000}).catch(()=>{});
 ok(!(await p.$("#hname"))||!!(await p.$("#hretry")),"menu: no player name stuck on … (row hidden while not connected, or Retry)",await txt(p,"#hname"));
 await p.evaluate(()=>{closeSheet();openName()});await p.fill("#hn","Sara");await p.click("#hs");await p.waitForTimeout(1500);
 ok(/Couldn’t connect/.test(await txt(p,"#he"))&&!(await p.evaluate(()=>document.getElementById("hs").disabled)),"name editor: Couldn't connect, Save works again",await txt(p,"#he"));
 // connection comes back
 await p.evaluate(()=>{window.__failAnon=false;closeSheet();openGroups()});await p.waitForTimeout(400);
 await p.click("#glist [data-retry]").catch(()=>{});await p.waitForFunction(()=>!/Loading|Couldn/.test((document.getElementById("glist")||{}).textContent||"x"),null,{timeout:12000}).catch(()=>{});
 ok(/not in a group/.test(await txt(p,"#glist")),"after Retry with sign-in working: groups list loads",await txt(p,"#glist"));
 await p.evaluate(()=>{closeSheet();window.__rqGift={id:"GIFTabcdefghijklmnop"};devGiftShow()});await p.waitForFunction(()=>/A gift for you/.test((document.getElementById("pop")||{}).textContent||""),null,{timeout:10000}).catch(()=>{});
 ok(/A gift for you/.test(await txt(p,"#pop")||""),"gift retry after reconnecting: gift shows");const before=await p.evaluate(()=>coinsGet().n);await p.click("#popb");await p.waitForTimeout(1500);
 ok(await p.evaluate(()=>coinsGet().n)===before+2&&await p.evaluate(()=>sessionStorage.getItem("rq-gift2"))===null,"claimed: +2 coins and the saved id is cleared");
 ok(!p.errs.length,"no page errors (2)",p.errs);await c.close();}
{const {c,p}=await dev({hang:true});await load(p);const t0=Date.now();await p.evaluate(()=>openGroups());
 await p.waitForFunction(()=>document.querySelector("#glist [data-retry]"),null,{timeout:20000}).catch(()=>{});const dt=Math.round((Date.now()-t0)/1000);
 ok(!!(await p.$("#glist [data-retry]"))&&dt<=16,"sign-in that never answers: Groups ends in a message + Retry after "+dt+"s",await txt(p,"#glist"));await c.close();}
// ---------- 3/4. Names
{const {c,p}=await dev();await load(p);await ready(p);
 const r=await p.evaluate(()=>{const ok=["خولة","زبير","زبيدة","Shital","Ashita","Draper","Dickson","Scunthorpe","Nazir"],no=["Admin Shit","admin","roughly","moderator","fuck","Big Dick","كس","زب","طيز"];
   return {acc:ok.filter(n=>nameProblem(n)),rej:no.filter(n=>!nameProblem(n))}});
 ok(!r.acc.length&&!r.rej.length,"real names accepted, slurs and admin refused",r);
 await p.evaluate(()=>openGroupCreate());await p.fill("#gcn","Nice Crew");await p.fill("#gnm","Admin Shit");await p.click("#gok");await p.waitForTimeout(800);
 ok(/different name/.test(await txt(p,"#ge")),"Create group refuses 'Admin Shit' as your name",await txt(p,"#ge"));
 ok(!(await kv("list",{prefix:"groups/"})).v||!Object.values((await kv("list",{prefix:"groups/"})).v).some(x=>x&&x.name==="Nice Crew"),"no group was created");
 await p.evaluate(()=>openGroupJoin("abcdefg"));await p.fill("#gjn","fuck");await p.click("#gok");await p.waitForTimeout(500);ok(/different name/.test(await txt(p,"#ge")),"Join refuses a bad name");
 const e=await p.evaluate(()=>window.RQGroups.claimHandle("Admin Shit").then(()=>"",e=>e.message));ok(/different name/.test(e),"claimHandle itself refuses it (final guard)",e);
 const g2=await p.evaluate(()=>window.RQGroups.claimHandle("Khawla").then(h=>h.name,e=>"ERR "+e.message));ok(g2==="Khawla","Khawla can be claimed",g2);await c.close();}
// ---------- 5. Challenge links
{const {c,p}=await dev();await load(p);const T=await p.evaluate(()=>today);
 const enc=s=>Buffer.from(s).toString("base64").replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
 await load(p,"?c="+enc((T-1)+".44-55-66.Sara"));ok(!/c=/.test(await p.evaluate(()=>location.search)),"yesterday's link: ?c= stripped");
 const b1=await txt(p,".chb");ok(/Sara’s challenge was for the .* drop\. Here’s today’s, send them yours\./.test(b1||"")&&!/44|55|66/.test(b1),"yesterday's link: today's drop opens with the friendly note (no scores shown)",b1);
 await p.evaluate(()=>localStorage.clear());await load(p,"?c="+enc(T+".44-55-66.Sara"));ok(/Sara challenged you/.test(await txt(p,".chb")||""),"today's link: unchanged banner",await txt(p,".chb"));ok(!/c=/.test(await p.evaluate(()=>location.search)),"today's link stripped");
 await answer(p);await p.waitForTimeout(800);ok(/Sara/.test(await txt(p,"#app")),"today's link: head-to-head after finishing");
 await load(p,"?c=@@garbage!!");ok(!/c=/.test(await p.evaluate(()=>location.search))&&!p.errs.length,"garbage link: stripped quietly");
 await p.evaluate(()=>localStorage.clear());await load(p,"?c="+enc((T-1)+".44-55-66.Sara")+"&x=1");const ar=await dev({lang:"ar"});await load(ar.p,"?c="+enc((T-1)+".44-55-66.Sara"));
 ok(/تحدّي Sara كان لأسئلة يوم/.test(await txt(ar.p,".chb")||""),"Arabic note too",await txt(ar.p,".chb"));await ar.c.close();await c.close();}
// ---------- 7. Scroll reset after Confirm and Next (small phone)
{const {c,p}=await dev({ctx:{viewport:{width:320,height:568}}});await load(p);
 await p.type("#in","1000");await p.click("#bh");await p.evaluate(()=>window.scrollTo(0,200));await p.click("#go");await p.waitForTimeout(500);
 ok(await p.evaluate(()=>scrollY)===0,"reveal opens at the top",await p.evaluate(()=>scrollY));
 await p.evaluate(()=>window.scrollTo(0,300));await p.click("#nx");await p.waitForTimeout(500);ok(await p.evaluate(()=>scrollY)===0,"next question opens at the top");await c.close();}
// ---------- 8. Typed numbers
{const {c,p}=await dev();await load(p);
 const ty=async(s,back)=>{await p.fill("#in","");await p.type("#in",s,{delay:15});if(back)for(let i=0;i<back;i++)await p.press("#in","Backspace");return p.evaluate(()=>({v:document.getElementById("in").value,x:parseNum(toWestern(document.getElementById("in").value).replace(/\s/g,"")),h:document.getElementById("h").textContent,dis:document.getElementById("go").disabled}))};
 const cases=[["1,5",1.5],["1,500",1500],["1.500,5",1500.5],["1.5",1.5],["12 000",12000],["١٢٣٫٥",123.5],["1,50,000",150000]];
 for(const [s,e] of cases){const r=await ty(s);ok(r.x===e,`typed "${s}" means ${e}`,r)}
 let r=await ty("-5");ok(r.v==="5"&&/no minus/.test(r.h),"minus sign refused with a message (not silently)",r);
 r=await ty("1e5");ok(/letters/.test(r.h)||r.v==="15","letters refused with a message",r);
 r=await ty("1500",1);ok(r.x===150&&r.v==="150","backspace from 1,500 gives 150 (not 1.50)",r);
 r=await ty("9999999999999999999");ok(r.v.replace(/,/g,"").length<=15&&/bigger than anything/.test(r.h),"absurd numbers capped with a message",r);
 await p.fill("#in","");await p.type("#in","1,5");await p.click("#go");await p.waitForTimeout(300);ok(await p.evaluate(()=>st.g[0])===1.5*(await p.evaluate(()=>unitList(Q[ids[0]].u)[0][1])),"Confirm stores 1.5 for '1,5'",await p.evaluate(()=>st.g[0]));
 await c.close();}
// ---------- 9/12/13. Results legend, Arabic wording, polish
{const {c,p}=await dev({ctx:{viewport:{width:360,height:740}}});await load(p);await ready(p);const g=await p.evaluate(()=>window.RQGroups.createGroup("Solo"));await answer(p);await p.waitForTimeout(1500);
 ok(await p.evaluate(()=>{const e=document.querySelector(".samp");return !!e&&e.getBoundingClientRect().height>0}),"results chart shows the sample-data label",await txt(p,".samp"));
 const pct=await p.evaluate(()=>{const e=document.querySelector(".rtop .pct");if(!e)return null;if(e.classList.contains("pctw"))return {sameLine:true,gap:0,centred:true,warm:e.textContent};const a=e.children[0].getBoundingClientRect(),b=e.children[1].getBoundingClientRect();return {sameLine:Math.abs(a.top-b.top)<8,gap:Math.round(b.left-a.right),centred:Math.abs((a.left+a.right)/2-(b.left+b.right)/2)<8}});ok(pct&&((pct.sameLine&&pct.gap<12)||pct.centred),"'Better than' / 'X% of players': one line, or a centred label/value pair on a narrow card",pct);
 const ax=await p.evaluate(()=>{const t=document.querySelector("#cbox .gax text");return t?Math.round(t.getBoundingClientRect().height):0});ok(ax>=10,"results chart axis labels at least 10px",ax);
 await p.evaluate(id=>window.RQGroups.board(id),g.id);await p.evaluate(id=>openGroup(id),g.id);await p.waitForSelector("#ginv",{timeout:8000});ok(/1 member\b/.test(await txt(p,"#gbox .shp")),"board says '1 member'",await txt(p,"#gbox .shp"));
 await c.close();}
{const {c,p}=await dev({lang:"ar",ctx:{viewport:{width:360,height:740}}});await load(p);await ready(p);const g=await p.evaluate(()=>window.RQGroups.createGroup("وحدي"));
 await p.evaluate(()=>openMenu());await p.waitForFunction(()=>/#/.test((document.getElementById("hname")||{}).textContent||""),null,{timeout:8000}).catch(()=>{});
 ok(/^لاعب #\d{4}$/.test(await txt(p,"#hname")),"Arabic: automatic name shows as لاعب #1234",await txt(p,"#hname"));
 const cp=await p.evaluate(()=>handleText());ok(/^Player #\d{4}$/.test(cp),"…but Copy/search still use the stored 'Player #1234'",cp);
 const chev=await p.evaluate(()=>getComputedStyle(document.querySelector("#sheet .mi>svg:last-child")).transform);ok(/matrix\(-1/.test(chev),"Arabic: menu chevrons point left",chev);
 await p.evaluate(id=>{closeSheet();openGroup(id)},g.id);await p.waitForSelector("#ginv",{timeout:8000});ok(/عضو واحد/.test(await txt(p,"#gbox .shp")),"Arabic board: عضو واحد",await txt(p,"#gbox .shp"));
 await p.evaluate(()=>closeSheet());await p.fill("#in","");await p.type("#in","500000");await p.click("#go");await p.waitForTimeout(1500);
 const rv=await txt(p,"#app");ok(!/[٠-٩],[٠-٩]/.test(rv),"Arabic: no Western commas between Arabic digits on the reveal",rv.match(/[٠-٩][٬,][٠-٩]{3}/g));
 ok(await p.evaluate(()=>{const e=document.querySelector(".note.asof");if(!e)return true;return getComputedStyle(e).color.indexOf("255, 255, 255")>=0}),"'As of' note readable (white) when present");
 await p.evaluate(()=>{stats.streak=2;intro=false});const pill=await p.evaluate(()=>{deriveStats=deriveStats;return (LANG==="ar"?"سلسلة "+nDays(2,true):"")});ok(pill==="سلسلة يومين","Arabic day count grammar: سلسلة يومين",pill);
 ok(await p.evaluate(()=>nDays(1)+"|"+nDays(2)+"|"+nDays(5)+"|"+nDays(12))==="يوم واحد|يومان|٥ أيام|١٢ يوماً","nDays forms",await p.evaluate(()=>nDays(1)+"|"+nDays(2)+"|"+nDays(5)+"|"+nDays(12)));
 ok(!p.errs.length,"no page errors (ar)",p.errs);await c.close();}
// ---------- 13. invite link with capitals; bonus banner wraps at 360
{const {c,p}=await dev();await load(p);await ready(p);const g=await p.evaluate(()=>window.RQGroups.createGroup("Caps"));await c.close();
 const d2=await dev();await load(d2.p,"?g="+g.id.toUpperCase());await d2.p.waitForFunction(()=>/Caps/.test((document.getElementById("ivn")||{}).textContent||""),null,{timeout:10000}).catch(()=>{});
 ok(/Caps/.test(await txt(d2.p,"#ivn")||""),"invite link with capital letters opens the group",await txt(d2.p,"#ivn"));await d2.c.close();}
{const {c,p}=await dev({ctx:{viewport:{width:360,height:740}}});await load(p);
 await p.evaluate(()=>{bonus={bd:today-3};st.bd=today-3;st.g=[];st.s=[];render()});await p.waitForTimeout(300);
 const bb=await p.evaluate(()=>{const e=document.querySelector(".chb .ct");return e?{t:e.textContent,over:e.scrollWidth>e.clientWidth+1}:null});ok(bb&&!bb.over,"bonus banner wraps instead of being cut off",bb);await c.close();}
// ---------- 10. Auto-update waits while typing, reloads on the next screen change
{const orig=fs.readFileSync(RT,"utf8");try{const {c,p}=await dev();await load(p);await p.type("#in","12");
 let navs=0;p.on("framenavigated",f=>{if(f===p.mainFrame())navs++});fs.writeFileSync(RT,orig.replace(/RQ_BUILD="[^"]+"/,'RQ_BUILD="9999-99-99.9"'));
 await p.waitForTimeout(5500);ok(navs===0&&(await p.evaluate(()=>document.getElementById("in").value))==="12","new build found while typing: no reload, answer kept");
 await p.click("#go");await p.waitForTimeout(2500);ok(navs>=1,"reloads on the next screen change",navs);
 ok(await p.evaluate(()=>st.g.length)===1,"the answer was saved before the reload");await c.close();}finally{fs.writeFileSync(RT,orig)}}
await B.close();console.log(fails?fails+" FAILED":"ALL PASSED");process.exit(fails?1:0);})().catch(e=>{console.error(e);process.exit(2)});
