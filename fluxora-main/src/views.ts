import * as L from './lib.js';
const { esc, money } = L;

const css = `
:root{--ink:#1a2c22;--mut:#375747;--line:#dfe3ea;--bg:#f5f6f8;--card:#fff;--acc:#e0912f;--acc-ink:#7a4a08;--ok:#16794c;--bad:#b42318;--r:8px}
@media(prefers-color-scheme:dark){:root{--ink:#e8ecf4;--mut:#72917a;--line:#375747;--bg:#1a2c22;--card:#1a2c22;--acc:#f0a64a;--acc-ink:#ffd9a3;--ok:#4cc38a;--bad:#ff8a7a}}
*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--bg);color:var(--ink)}
a{color:inherit}.wrap{max-width:960px;margin:0 auto;padding:20px 16px 60px}
nav{display:flex;gap:18px;align-items:center;padding:14px 16px;border-bottom:1px solid var(--line);background:var(--card)}
nav b{font-size:18px;letter-spacing:-.02em;margin-right:auto}nav a{text-decoration:none;color:var(--mut)}nav a:hover{color:var(--ink)}
h1{font-size:24px;margin:8px 0 16px;letter-spacing:-.02em}h2{font-size:16px;margin:0 0 10px}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px;margin-bottom:16px}
.btn{display:inline-block;border:1px solid var(--ink);background:var(--ink);color:var(--bg);padding:8px 14px;border-radius:var(--r);font:inherit;cursor:pointer;text-decoration:none}
.btn.sec{background:transparent;color:var(--ink);border-color:var(--line)}.btn.acc{background:var(--acc);border-color:var(--acc);color:#2b1a02}.btn.bad{background:transparent;color:var(--bad);border-color:var(--line)}
input,textarea,select{width:100%;font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:8px}
label{display:block;font-size:13px;color:var(--mut);margin:0 0 4px}.row{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-bottom:12px}
table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:top}th{font-weight:500;color:var(--mut);font-size:13px}.r{text-align:right}
.tw{overflow-x:auto}.badge{display:inline-block;padding:2px 9px;border-radius:99px;font-size:12px;border:1px solid var(--line)}
.b-draft{color:var(--mut)}.b-sent{color:var(--acc-ink);background:color-mix(in srgb,var(--acc) 22%,transparent);border-color:transparent}.b-overdue{color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,transparent);border-color:transparent}.b-paid{color:var(--ok);background:color-mix(in srgb,var(--ok) 15%,transparent);border-color:transparent}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:16px}.stat{font-size:13px;color:var(--mut)}.stat b{display:block;font-size:22px;color:var(--ink);letter-spacing:-.02em}
.err{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad);padding:10px 12px;border-radius:var(--r);margin-bottom:14px}.ok{background:color-mix(in srgb,var(--ok) 14%,transparent);color:var(--ok);padding:10px 12px;border-radius:var(--r);margin-bottom:14px}
.mut{color:var(--mut)}.bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}code.url{display:block;word-break:break-all;padding:10px;border:1px dashed var(--line);border-radius:6px;background:var(--bg);margin:8px 0}
.tl{list-style:none;padding:0;margin:0}.tl li{padding:7px 0;border-bottom:1px solid var(--line);font-size:14px}.tl time{color:var(--mut);font-size:12px;display:block}
.inv{max-width:760px;margin:24px auto;background:var(--card);border:1px solid var(--line);padding:40px;border-radius:var(--r)}.inv h1{font-family:Georgia,serif;font-size:34px}
.big{font-family:Georgia,serif;font-size:30px}.pay{white-space:pre-wrap;background:var(--bg);border-radius:6px;padding:12px}
@media print{nav,.noprint{display:none!important}body{background:#fff;color:#000}.inv{border:0;margin:0;padding:0;max-width:none}}
@media(max-width:600px){.inv{padding:20px;margin:0;border:0}}
`;
const themeCss = `
:root{color-scheme:dark;--ink:#f2f0ff;--mut:#acbca3;--line:#375747;--bg:#1a2c22;--card:#1a2c22;--acc:#daa483;--acc-ink:#daa483;--ok:#55e2b0;--bad:#ff879b;--r:18px;--shadow:0 14px 40px #0003}
:root[data-theme=light]{color-scheme:light;--ink:#513a2d;--mut:#375747;--line:#dcdcf0;--bg:#f1f0fb;--card:#ffffff;--acc:#daa483;--acc-ink:#bf8060;--ok:#087d59;--bad:#b42345;--shadow:0 12px 32px #98624714}
body{background:radial-gradient(ellipse at 75% 0%,color-mix(in srgb,var(--acc) 17%,transparent),transparent 45%),var(--bg);min-height:100vh;font-size:14px}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:2px solid #daa483;outline-offset:3px}.shell{padding-left:226px}.side{position:fixed;inset:0 auto 0 0;width:226px;display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:24px 16px;background:color-mix(in srgb,var(--card) 85%,var(--bg));border-right:1px solid var(--line);border-bottom:0;z-index:5}.brand{display:flex;align-items:center;gap:10px;font-size:23px;font-weight:800;letter-spacing:-1px;text-decoration:none;color:var(--ink)}.logo{display:grid;place-items:center;width:37px;height:37px;background:linear-gradient(145deg,#daa483,#daa483 60%,#986247);border-radius:12px;box-shadow:0 5px 15px #daa48355;color:white;font-size:23px}.side small{color:var(--mut);margin:0 0 24px 48px}.side a.navlink{padding:12px;border-radius:12px;display:flex;gap:12px;align-items:center}.side a.active,.side a.navlink:hover{background:linear-gradient(110deg,#bf8060,#daa483);color:white}.navicon{width:20px;text-align:center;font-size:19px}.sidefoot{margin-top:auto}.sidefoot .card{padding:14px}.top{display:flex;justify-content:space-between;align-items:center;padding:18px 28px;border-bottom:1px solid var(--line);gap:12px}.theme{border:1px solid var(--line);background:var(--card);color:var(--ink);padding:8px 12px;border-radius:99px;cursor:pointer}.wrap{max-width:1500px;padding:24px 28px 60px}.shell > .wrap{width:100%;max-width:none;margin:0;padding:28px clamp(18px,3vw,54px) 70px}.card{background:linear-gradient(145deg,color-mix(in srgb,var(--card) 92%,#daa483 8%),var(--card));border:1px solid var(--line);box-shadow:var(--shadow);padding:20px}.btn{background:linear-gradient(135deg,#daa483,#bf8060);color:white;border:1px solid #daa483;border-radius:11px;font-weight:600;transition:transform .15s,filter .15s}.btn.acc{background:linear-gradient(135deg,#daa483,#daa483);color:white;border-color:#daa483}.btn:hover{filter:brightness(1.12);transform:translateY(-1px)}.btn.sec,.btn.bad{background:transparent}.btn.bad{color:var(--bad)}h1{font-size:29px;letter-spacing:-1px;margin:0 0 6px}h2{font-size:17px;letter-spacing:-.3px}.stats{grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}.stat{margin:0;min-height:118px}.stat b{font-size:clamp(17px,2vw,26px);overflow-wrap:anywhere}.tileicon{display:grid;place-items:center;width:38px;height:38px;border-radius:11px;background:linear-gradient(145deg,#daa483,#bf8060);color:white;box-shadow:inset 0 1px 2px #ffffff88,0 5px 12px #daa48344;font-size:20px;margin-bottom:8px}.dashboard{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(240px,1fr);gap:16px}.maincol,.rightcol{min-width:0}.chartrow{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(130px,1fr);gap:14px}.chartrow .card{min-width:0}.chart{width:100%;height:auto;display:block}.hero3d{display:grid;place-items:center;min-height:235px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 70%,#daa48345,transparent 65%)}.hero3d svg{width:100%;max-width:250px;filter:drop-shadow(0 14px 18px #daa48355);animation:float 5s ease-in-out infinite}@keyframes float{50%{transform:translateY(-7px)}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}.sectionhead{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px}.sectionhead h2{margin:0}.filters{display:flex;gap:5px;flex-wrap:wrap}.filter{background:transparent;color:var(--mut);border:1px solid var(--line);border-radius:99px;padding:5px 10px;cursor:pointer}.filter[aria-pressed=true]{background:var(--acc);color:white}.search{max-width:230px}.badge{text-transform:capitalize;font-weight:600}.reminder{display:flex;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}.reminder:last-child{border:0}.reminder-drafts{margin-top:18px;padding-top:16px;border-top:1px solid var(--line)}.reminder-drafts .sectionhead{margin-bottom:3px}.reminder-drafts .reminder{padding:9px 0}.reminder-drafts .tileicon{background:linear-gradient(145deg,#bf8060,#375747)}.reminder a{text-decoration:none;font-weight:600}.reminder small{display:block;color:var(--mut)}.reminder .tileicon{flex:none;margin:0;width:30px;height:30px;font-size:15px}.mcpmark{color:#f49a71;font-size:27px}.feature{color:var(--mut);margin:10px 0}.feature span{color:var(--ok);margin-right:7px}.mut{color:var(--mut)}input,textarea,select{background:var(--bg);border-radius:10px;padding:10px}th,td{padding:12px 10px}th{background:color-mix(in srgb,var(--card) 85%,var(--acc) 15%)}.inv{box-shadow:var(--shadow)}.inv h1,.big{font-family:inherit}.authhead{padding:20px 28px;display:flex;justify-content:space-between}.authwrap{margin-top:5vh}.tablelink{color:var(--acc-ink);text-decoration:none}.tablelink:hover{text-decoration:underline}.currency{width:auto}.subline{margin:0 0 20px}.empty{padding:20px;text-align:center;color:var(--mut)}@media(max-width:1400px){.stats{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:1200px){.dashboard{grid-template-columns:1fr}.rightcol{display:grid;grid-template-columns:1fr 1fr;gap:14px}.chartrow{grid-template-columns:2fr 1fr}}@media(max-width:760px){.shell{padding-left:0}.side{position:static;width:auto;flex-direction:row;flex-wrap:wrap;padding:12px;gap:5px}.side .brand{width:100%}.side small,.sidefoot{display:none}.side a.navlink{padding:7px;font-size:12px}.top{padding:12px 16px}.wrap{padding:18px 12px 40px}.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.shell > .wrap{padding:18px 12px 40px}.chartrow,.rightcol{grid-template-columns:1fr}.hero3d{min-height:160px}.hero3d svg{max-width:170px}.card{padding:14px}h1{font-size:24px}}@media print{body{background:white!important;color:black!important}.inv{background:white!important;color:black!important;box-shadow:none}.inv *{color:black!important}.authhead,.side,.top{display:none!important}}
`;
const motionCss = `
.insight-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:16px 0 20px}.insight-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-bottom:16px}.insight-grid .card{min-width:0}@media(max-width:1200px){.insight-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:700px){.insight-kpis,.insight-grid{grid-template-columns:1fr}}

/* Fluxora motion system: GPU-friendly transitions, responsive and reduced-motion aware */
@view-transition{navigation:auto}
::view-transition-old(root){animation:fluxPageOut .16s ease both}
::view-transition-new(root){animation:fluxPageIn .34s cubic-bezier(.2,.8,.2,1) both}
@keyframes fluxPageOut{to{opacity:.45;filter:blur(3px)}}
@keyframes fluxPageIn{from{opacity:.35;filter:blur(7px);transform:translateY(9px)}to{opacity:1;filter:blur(0);transform:none}}
@keyframes fluxReveal{from{opacity:0;transform:translate3d(0,18px,0);filter:blur(5px)}to{opacity:1;transform:translate3d(0,0,0);filter:blur(0)}}
@keyframes fluxGlow{0%,100%{box-shadow:0 0 0 0 #daa48320}50%{box-shadow:0 0 22px 3px #daa4832a}}
@keyframes fluxShine{from{transform:translateX(-165%) rotate(20deg)}to{transform:translateX(420%) rotate(20deg)}}
@keyframes fluxDraw{from{stroke-dashoffset:1000}to{stroke-dashoffset:0}}
html{scroll-behavior:smooth}
body{transition:background-color .35s ease,color .25s ease}
.card,.stat,.tileicon,.filter,.theme,.btn,.navlink,input,select,textarea{transition-property:background-color,border-color,color,box-shadow,filter,transform;transition-duration:.28s;transition-timing-function:cubic-bezier(.2,.75,.25,1)}
.card{position:relative;isolation:isolate;overflow:hidden}
.card::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;opacity:0;background:radial-gradient(320px circle at var(--pointer-x,50%) var(--pointer-y,50%),color-mix(in srgb,var(--acc) 15%,transparent),transparent 75%);transition:opacity .3s ease}
.card:hover::before{opacity:1}
.card > *{position:relative;z-index:1}
@media(hover:hover) and (pointer:fine){
 .stat:hover{transform:perspective(950px) rotateX(var(--tilt-x,0deg)) rotateY(var(--tilt-y,0deg)) translateY(-7px);border-color:color-mix(in srgb,var(--acc) 58%,var(--line));box-shadow:0 24px 50px #0004,0 0 30px #daa4831b}
 .dashboard .card:hover,.wrap > .card:hover{border-color:color-mix(in srgb,var(--acc) 32%,var(--line));box-shadow:0 20px 46px #0002,0 0 26px #daa48312}
 .tileicon:hover,.stat:hover .tileicon{transform:translateY(-3px) rotate(-7deg) scale(1.08);filter:brightness(1.16)}
 .navlink:hover{transform:translateX(5px)}
 .btn:hover{transform:translateY(-3px) scale(1.018);box-shadow:0 11px 25px #daa4833b}
 .filter:hover{transform:translateY(-2px);color:var(--ink);border-color:var(--acc)}
 .theme:hover{transform:rotate(-7deg) scale(1.04);box-shadow:0 6px 18px #daa48328}
 .tablelink:hover{filter:brightness(1.15)}
 .reminder:hover{transform:translateX(4px);background:color-mix(in srgb,var(--acc) 4%,transparent)}
 tbody tr:hover td{background:color-mix(in srgb,var(--acc) 9%,var(--card))}
}
.btn{position:relative;overflow:hidden;isolation:isolate}
.btn::after{content:"";position:absolute;inset:-80% auto -80% -60%;width:24%;background:linear-gradient(90deg,transparent,#ffffff44,transparent);transform:translateX(-165%) rotate(20deg);pointer-events:none}
.btn:hover::after{animation:fluxShine .75s ease-out}
.btn:active,.filter:active,.theme:active{transform:scale(.97)}
.filter[aria-pressed=true]{box-shadow:0 4px 13px #daa48335}
input:focus,select:focus,textarea:focus{border-color:var(--acc);box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 13%,transparent)}
thead th{transition:background-color .3s ease}
tbody tr{transition:background-color .25s ease,opacity .2s ease}
tbody tr[hidden]{display:none}
.hero3d{perspective:900px}
.hero3d svg{transform-style:preserve-3d;transition:filter .4s ease,transform .55s cubic-bezier(.2,.7,.2,1)}
.hero3d:hover svg{filter:drop-shadow(0 22px 25px #daa4839b);animation-play-state:paused;transform:translateY(-8px) rotate(-5deg) scale(1.045)}
.chart path[stroke="var(--ink)" class="trend-line"]{stroke-dasharray:1000;stroke-dashoffset:1000;animation:fluxDraw 1.8s ease forwards}
.chart circle{transform-origin:center;transition:filter .25s ease,scale .25s ease}
.chart circle:hover{scale:1.55;filter:drop-shadow(0 0 4px #daa483)}
.motion-enter.is-visible{animation:fluxReveal .62s cubic-bezier(.16,.8,.2,1) both;animation-delay:var(--motion-delay,0ms)}
.motion-enter{opacity:0}
.motion-enter.is-visible.motion-finished{animation:none;opacity:1}
:root[data-theme=light] .card{box-shadow:0 9px 28px #98624718}
:root[data-theme=light] .card:hover{box-shadow:0 23px 45px #bf806024}
@media(max-width:760px){.card:hover,.stat:hover{transform:none}.motion-enter.is-visible{animation-duration:.42s}.navlink:hover{transform:none}}
@media(prefers-reduced-motion:reduce){
 html{scroll-behavior:auto}
 *,*::before,*::after{animation:none!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}
 .motion-enter,.motion-enter.is-visible{opacity:1!important;transform:none!important;filter:none!important}
}
`;
const motionScript = `<script>
(function(){
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const elements=[...document.querySelectorAll('.stats .card,.dashboard .card,.wrap > .card,.sectionhead')];
 elements.forEach((el,i)=>{
   el.classList.add('motion-enter');
   el.style.setProperty('--motion-delay',Math.min(i%6*65,325)+'ms');
   el.addEventListener('animationend',e=>{if(e.animationName==='fluxReveal')el.classList.add('motion-finished')},{once:true});
 });
 if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.06,rootMargin:'0px 0px -20px 0px'});
   elements.forEach(el=>observer.observe(el));
 }else elements.forEach(el=>el.classList.add('is-visible'));
 if(!window.matchMedia('(hover:hover) and (pointer:fine)').matches)return;
 const cards=[...document.querySelectorAll('.stats .stat,.dashboard .card')];
 cards.forEach(card=>{
   let frame=0;
   card.addEventListener('pointermove',ev=>{
     if(frame)return;
     frame=requestAnimationFrame(()=>{
       frame=0;
       const r=card.getBoundingClientRect();
       const x=(ev.clientX-r.left)/r.width;
       const y=(ev.clientY-r.top)/r.height;
       card.style.setProperty('--pointer-x',Math.round(x*100)+'%');
       card.style.setProperty('--pointer-y',Math.round(y*100)+'%');
       if(card.classList.contains('stat')){
         card.style.setProperty('--tilt-x',((.5-y)*5).toFixed(2)+'deg');
         card.style.setProperty('--tilt-y',((x-.5)*6).toFixed(2)+'deg');
       }
     });
   },{passive:true});
   card.addEventListener('pointerleave',()=>{
     if(frame){cancelAnimationFrame(frame);frame=0}
     card.style.removeProperty('--tilt-x');
     card.style.removeProperty('--tilt-y');
     card.style.removeProperty('--pointer-x');
     card.style.removeProperty('--pointer-y');
   });
 });
})();
</script>`;
const polishCss = `
/* Fluxora interface refinement: restrained product UI, accessible contrast and consistent density */
:root{
 --surface-soft:#1a2c22;--surface-raised:#1a2c22;--line-soft:#375747;
 --ink:#f2f5ff;--mut:#acbca3;--line:#375747;--bg:#1a2c22;
 --card:#1a2c22;--acc:#daa483;--acc-ink:#daa483;
 --shadow:0 10px 34px rgba(0,0,0,.15);--r:16px;
}
:root[data-theme=light]{
 --surface-soft:#f5f7fd;--surface-raised:#fff;--line-soft:#e6eaf4;
 --ink:#1a2c22;--mut:#72917a;--line:#e0e5f0;--bg:#f5f7fc;
 --card:#fff;--acc:#daa483;--acc-ink:#bf8060;
 --shadow:0 5px 24px rgba(36,51,92,.055);
}
html{font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
body{font-size:14px;line-height:1.55;background:var(--bg);letter-spacing:-.008em}
body::before{content:"";position:fixed;left:235px;top:-240px;width:860px;height:440px;border-radius:100%;pointer-events:none;z-index:-1;background:radial-gradient(ellipse at center,color-mix(in srgb,var(--acc) 7%,transparent),transparent 70%)}
.shell{padding-left:244px;min-height:100vh}
.side{
 width:244px;padding:28px 16px 20px;gap:4px;
 background:var(--card);border-right:1px solid var(--line);
 box-shadow:none;overflow-y:auto;
}
.brand{font-size:22px;letter-spacing:-.06em;line-height:1.2;gap:11px;padding:0 7px;font-weight:780}
.logo{width:38px;height:38px;border-radius:12px;font-size:23px;box-shadow:0 5px 15px #daa48338}
.side small{margin:0 0 22px 56px;font-size:10px;letter-spacing:.035em;opacity:.85}
.side .navlink{min-height:43px;padding:10px 12px;margin:1px 0;color:var(--mut);font-size:13px;font-weight:560;border:1px solid transparent;border-radius:10px;transition:background-color .22s,border-color .22s,color .22s,transform .22s}
.side .navlink .navicon{font-size:17px;width:22px;opacity:.85}
.side .navlink:hover{color:var(--ink);background:var(--surface-soft);border-color:var(--line-soft);transform:none}
.side .navlink.active{background:color-mix(in srgb,var(--acc) 13%,var(--card));color:var(--acc-ink);border-color:color-mix(in srgb,var(--acc) 26%,var(--line));box-shadow:inset 3px 0 0 var(--acc)}
.side .navlink.active .navicon{opacity:1}
.sidefoot .card{background:var(--surface-soft);padding:15px;border-radius:12px;box-shadow:none}
.sidefoot .card p{font-size:12px;line-height:1.5}
.sidefoot .btn{font-size:12px;padding:8px 11px}
.top{background:color-mix(in srgb,var(--card) 89%,transparent);border-bottom:1px solid var(--line);min-height:64px;padding:12px clamp(20px,3vw,54px);backdrop-filter:blur(12px)}
.top .mut{font-size:12px;font-weight:600;letter-spacing:.015em}
.wrap,.shell > .wrap{padding-top:30px}
.shell > .wrap{padding-left:clamp(20px,3vw,54px);padding-right:clamp(20px,3vw,54px)}
h1{font-size:clamp(26px,2.5vw,34px);letter-spacing:-.045em;font-weight:760;line-height:1.2;margin-bottom:8px}
h2{font-size:16px;letter-spacing:-.022em;font-weight:720;line-height:1.35}
.subline{font-size:13px}
.card{
 background:var(--card);border:1px solid var(--line-soft);
 border-radius:var(--r);box-shadow:var(--shadow);padding:21px;
}
.card::before{background:radial-gradient(280px circle at var(--pointer-x,50%) var(--pointer-y,50%),color-mix(in srgb,var(--acc) 7%,transparent),transparent 78%)}
.stat{min-height:136px;padding:19px 20px;font-size:12px;font-weight:570;letter-spacing:.005em}
.stat b{font-weight:760;letter-spacing:-.045em;margin:9px 0 2px;line-height:1.24;font-size:clamp(19px,1.75vw,28px);font-variant-numeric:tabular-nums}
.stat small{font-size:10px;letter-spacing:.055em;text-transform:uppercase}
.tileicon{height:35px;width:35px;font-size:18px;border-radius:10px;margin-bottom:10px;box-shadow:0 3px 10px #daa4833a}
.btn{
 display:inline-flex;align-items:center;justify-content:center;gap:7px;
 min-height:36px;padding:9px 14px;border-radius:10px;
 background:#daa483;border:1px solid #daa483;font-size:12px;
 font-weight:680;line-height:1.3;text-align:center;
 box-shadow:0 2px 7px #bf80601a;
}
.btn.acc{background:linear-gradient(135deg,#daa483,#daa483);border-color:#daa483}
.btn.sec{background:var(--card);color:var(--ink);border-color:var(--line);box-shadow:none}
.btn.sec:hover{background:var(--surface-soft)}
.btn.bad{background:transparent;box-shadow:none}
.theme{padding:8px 13px;min-height:35px;font-size:12px;font-weight:620;background:var(--surface-soft);border-color:var(--line);border-radius:10px}
.theme:hover{box-shadow:none}
input,textarea,select{background:var(--card);border:1px solid var(--line);border-radius:9px;padding:10px 12px;font-size:13px}
input::placeholder,textarea::placeholder{color:var(--mut);opacity:.8}
.search{max-width:270px}
label{color:var(--mut);font-weight:600;font-size:12px;margin-bottom:6px}
table{font-size:12px}
th{background:var(--surface-soft);font-size:11px;color:var(--mut);font-weight:700;text-transform:uppercase;letter-spacing:.045em;white-space:nowrap}
th,td{padding:12px 13px}
td{font-size:12px}
td .btn{padding:6px 11px;min-height:31px}
tbody tr:hover td{background:var(--surface-soft)}
tbody tr:last-child td{border-bottom:0}
.badge{font-size:10px;letter-spacing:.005em;font-weight:710;padding:3px 9px}
.b-draft{background:var(--surface-soft)}
.filters{gap:7px;margin:0 0 12px}
.filter{padding:6px 11px;border-color:var(--line-soft);font-weight:610;font-size:11px}
.filter[aria-pressed=true]{background:color-mix(in srgb,var(--acc) 13%,var(--card));border-color:color-mix(in srgb,var(--acc) 35%,var(--line));color:var(--acc-ink);box-shadow:none}
.dashboard{gap:18px;grid-template-columns:minmax(0,1.8fr) minmax(285px,.85fr)}
.chartrow{gap:18px}
.stats{gap:15px;margin:18px 0 20px}
.sectionhead{margin-bottom:16px}
.rightcol .card{margin-bottom:18px}
.reminder{padding:12px 0}
.insight-kpis{gap:16px!important}
.insight-grid{gap:18px!important}
.insight-kpis .card h2{font-variant-numeric:tabular-nums;font-weight:760}
.insight-kpis .card .mut{font-size:12px}
.inv{background:var(--card);border-radius:18px}
.tl li{border-color:var(--line-soft)}
a.tablelink{font-weight:690}
a.tablelink:hover{color:var(--acc);text-underline-offset:3px}
@media(hover:hover) and (pointer:fine){
 .stat:hover{box-shadow:0 14px 30px #0002;border-color:color-mix(in srgb,var(--acc) 30%,var(--line))}
 .dashboard .card:hover,.wrap > .card:hover{box-shadow:0 12px 28px #0002;border-color:color-mix(in srgb,var(--acc) 19%,var(--line))}
 .side a.navlink:hover{transform:translateX(2px)}
 .btn:hover{transform:translateY(-1px)}
}
@media(max-width:1250px){
 .dashboard{grid-template-columns:1fr}
 .rightcol{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:970px) and (min-width:761px){
 .shell{padding-left:205px}.side{width:205px;padding-left:12px;padding-right:12px}
 .side small{font-size:9px}.brand{font-size:20px}
 .stats{grid-template-columns:repeat(2,minmax(0,1fr))}
 .chartrow{grid-template-columns:1fr}
}
@media(max-width:760px){
 body::before{left:0}
 .shell{padding-left:0}
 .side{position:static;width:100%;display:flex;flex-direction:row;flex-wrap:wrap;overflow-x:visible;gap:5px;padding:13px 13px 10px}
 .side .brand{width:100%;margin:0 0 5px;padding:0 4px}
 .side small,.sidefoot{display:none}
 .side a.navlink{padding:7px 10px;min-height:35px;font-size:11px;border-radius:8px}
 .side a.navlink .navicon{font-size:13px;width:auto}
 .side a.navlink.active{box-shadow:inset 0 -2px 0 var(--acc)}
 .top{min-height:52px;padding:9px 16px}
 .shell > .wrap{padding:21px 13px 45px}
 .stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 .stat{min-height:116px;padding:15px}
 .stat b{font-size:clamp(17px,4.6vw,24px)}
 .dashboard,.chartrow,.rightcol,.insight-grid{grid-template-columns:1fr}
 .card{padding:16px}
 .insight-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
 .sectionhead{align-items:flex-start}
 .search{width:100%;max-width:100%}
}
@media(max-width:420px){
 .stats,.insight-kpis{grid-template-columns:1fr}
 .top .mut{font-size:11px}
 .btn{font-size:11px}
}
@media print{
 .shell{padding:0}
 .side,.top,.theme{display:none!important}
 .card,.inv{box-shadow:none!important;border-color:#ddd!important}
 body{background:white!important}
}
`;
const designCss = `
/* Fluxora monochrome product system: Minimal Light + Midnight Pro */
[hidden]{display:none!important}

.bar-chart{display:flex;align-items:end;justify-content:space-between;gap:12px;height:205px;margin-top:22px;padding:0 8px}.bar-column{height:100%;display:flex;flex:1;flex-direction:column;justify-content:flex-end;gap:8px;align-items:center;min-width:0}.bar-column small{color:var(--mut);font-size:11px}.bar-track{width:min(100%,58px);height:166px;display:flex;align-items:end;background:var(--surface-soft);border-radius:8px 8px 3px 3px;overflow:hidden}.bar-fill{width:100%;background:var(--ink);border-radius:8px 8px 3px 3px;min-height:0;transition:height .45s ease}.data-donut{background:conic-gradient(var(--ok) 0 var(--paid-percent),var(--warning) var(--paid-percent) var(--sent-percent),var(--bad) var(--sent-percent) var(--overdue-percent),var(--line) var(--overdue-percent) 100%)}

:root{
 color-scheme:dark;
 --bg:#1a2c22;--card:#1a2c22;--ink:#f4f6f8;--mut:#a6b1be;
 --line:#1a2c22;--line-soft:#1a2c22;--surface-soft:#1a2c22;--surface-raised:#1a2c22;
 --acc:#e8ecf0;--acc-ink:#f0f4f7;--shadow:0 12px 36px #0000002c;
 --brand-accent:#72c6b2;--dark-button:#f0f4f6;--dark-button-text:#1a2c22;
 --ok:#62d1a7;--bad:#ff8290;--warning:#e4ba72;
 --r:14px;
}
:root[data-theme=light]{
 color-scheme:light;
 --bg:#f6f7f8;--card:#ffffff;--ink:#1a2c22;--mut:#375747;
 --line:#e1e4e7;--line-soft:#e9ecef;--surface-soft:#f4f6f7;--surface-raised:#fff;
 --acc:#1a2c22;--acc-ink:#1a2c22;--shadow:0 3px 16px #1b252c0c;
 --brand-accent:#20282f;--dark-button:#1a2c22;--dark-button-text:#ffffff;
 --ok:#137453;--bad:#bf3843;--warning:#956014;
}
body{background:var(--bg);color:var(--ink)}
body::before{display:none}
.side{background:var(--card)}
.brand{letter-spacing:-.055em}
.logo{background:var(--ink);color:var(--card);box-shadow:none;border-radius:11px}
.top{background:var(--card);backdrop-filter:none}
.side .navlink.active{background:var(--surface-soft);color:var(--ink);border-color:var(--line-soft);box-shadow:inset 3px 0 0 var(--ink)}
.side .navlink:hover{background:var(--surface-soft);color:var(--ink)}
.card{background:var(--card);border-color:var(--line);box-shadow:var(--shadow)}
.card::before{background:radial-gradient(300px circle at var(--pointer-x,50%) var(--pointer-y,50%),color-mix(in srgb,var(--ink) 3%,transparent),transparent 78%)}
.stat:hover,.dashboard .card:hover,.wrap>.card:hover{border-color:var(--line)}
.stat .tileicon,.tileicon{background:var(--surface-soft);color:var(--ink);border:1px solid var(--line);box-shadow:none}
.hero3d{background:var(--surface-soft)}
.hero3d svg{filter:grayscale(1) contrast(1.07) drop-shadow(0 15px 24px #0002)}
.hero3d:hover svg{filter:grayscale(1) drop-shadow(0 15px 24px #0003)}
.btn,.btn.acc{background:var(--dark-button);border-color:var(--dark-button);color:var(--dark-button-text);box-shadow:none}
.btn:hover,.btn.acc:hover{filter:brightness(.91);box-shadow:0 6px 16px #0000001a}
:root:not([data-theme=light]) .btn:hover,:root:not([data-theme=light]) .btn.acc:hover{filter:brightness(1.12)}
.btn.sec{background:var(--card);color:var(--ink);border-color:var(--line)}
.btn.bad{background:transparent;color:var(--bad);border-color:var(--line)}
.btn::after{background:linear-gradient(90deg,transparent,#ffffff18,transparent)}
.side .navlink.active .navicon{color:var(--ink)}
.filter[aria-pressed=true]{background:var(--ink);color:var(--card);border-color:var(--ink)}
.filter:hover{border-color:var(--ink)}
.b-paid{color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,transparent)}
.b-overdue{color:var(--bad);background:color-mix(in srgb,var(--bad) 12%,transparent)}
.b-sent{color:var(--warning);background:color-mix(in srgb,var(--warning) 12%,transparent)}
.b-draft{color:var(--mut);background:var(--surface-soft)}
input:focus,select:focus,textarea:focus{border-color:var(--ink);box-shadow:0 0 0 3px color-mix(in srgb,var(--ink) 9%,transparent)}
a.tablelink{color:var(--ink);text-decoration:underline;text-decoration-color:color-mix(in srgb,var(--ink) 22%,transparent);text-underline-offset:3px}
a.tablelink:hover{color:var(--ink);text-decoration-color:var(--ink)}
.mcpmark{color:var(--ink)}
.feature span{color:var(--ok)}
.theme{background:var(--surface-soft)}
.three-dot{border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--ink);padding:7px 9px;cursor:pointer}
.top-actions{display:flex;align-items:center;gap:10px}
.top-search{min-width:210px;justify-content:flex-start;text-align:left;font-weight:540;color:var(--mut);border:1px solid var(--line);background:var(--surface-soft);padding:9px 13px;border-radius:10px;font-size:12px;cursor:pointer}
.top-search kbd{margin-left:auto;font:11px inherit;color:var(--mut);border:1px solid var(--line);border-radius:5px;padding:1px 5px}
.icon-btn{display:inline-grid;place-items:center;width:37px;height:37px;border:1px solid var(--line);border-radius:10px;background:var(--surface-soft);color:var(--ink);cursor:pointer;position:relative}
.icon-btn:hover,.top-search:hover{background:var(--card)}
.notification-dot{position:absolute;right:8px;top:7px;width:7px;height:7px;border-radius:50%;background:var(--warning);border:1px solid var(--card)}
.menu-pop{position:fixed;right:30px;top:65px;z-index:45;max-height:min(70vh,590px);overflow:auto;width:min(360px,calc(100vw - 30px));padding:17px;background:var(--card);color:var(--ink);box-shadow:0 16px 55px #0003;border:1px solid var(--line);border-radius:14px}
.menu-pop[hidden],.command-modal[hidden],.invoice-drawer[hidden]{display:none!important}
.menu-pop a{color:var(--ink)}
.menu-pop .note{display:block;padding:11px 3px;border-bottom:1px solid var(--line-soft);text-decoration:none;font-size:13px}
.menu-pop .note:hover{background:var(--surface-soft)}
.command-modal{position:fixed;inset:0;z-index:70;display:flex;align-items:flex-start;justify-content:center;padding:12vh 14px 20px;background:#1a2c22a1;backdrop-filter:blur(5px)}
.command-box{width:min(600px,100%);background:var(--card);border:1px solid var(--line);border-radius:17px;box-shadow:0 25px 80px #0005;overflow:hidden}
.command-box input{width:100%;border:0!important;box-shadow:none!important;border-radius:0;padding:20px;font-size:16px;background:var(--card)}
.command-results{max-height:390px;overflow-y:auto;padding:7px}
.command-results a{display:flex;justify-content:space-between;gap:9px;padding:12px;border-radius:9px;text-decoration:none;color:var(--ink)}
.command-results a:hover,.command-results a:focus{background:var(--surface-soft)}
.command-results small{color:var(--mut);font-size:11px}
.command-help{border-top:1px solid var(--line-soft);padding:11px 17px;color:var(--mut);font-size:11px}
.workspace-head{margin-bottom:23px}
.workspace-head p{color:var(--mut);margin:7px 0 0}
.workspace-actions{display:flex;flex-wrap:wrap;gap:9px;align-items:center}
.workspace-card{padding:0;overflow:hidden}
.workspace-toolbar{padding:19px 21px 0}
.workspace-toolbar .sectionhead{margin-bottom:10px}
.workspace-toolbar input{width:min(320px,100%);max-width:none}
.invoice-row{cursor:pointer}
.invoice-row:hover td{background:var(--surface-soft)}
.client-avatar{display:inline-grid;place-items:center;width:33px;height:33px;border-radius:10px;background:var(--surface-soft);border:1px solid var(--line);font-size:11px;color:var(--ink);font-weight:730;margin-right:10px;vertical-align:middle;flex-shrink:0}
.client-identity{display:flex;align-items:center}
.client-identity a{text-decoration:none;font-weight:650;color:var(--ink)}
.client-identity a:hover{text-decoration:underline}
.due-progress{height:5px;background:var(--line-soft);border-radius:99px;overflow:hidden;margin-top:7px;width:90px}
.due-progress span{display:block;height:100%;border-radius:99px;background:var(--brand-accent)}
.invoice-drawer{position:fixed;inset:0;z-index:65;display:flex;justify-content:flex-end}
.invoice-drawer-overlay{position:absolute;inset:0;background:#1a2c227a;backdrop-filter:blur(2px)}
.invoice-drawer-panel{position:relative;max-width:min(460px,100%);width:100%;height:100%;overflow:auto;background:var(--card);border-left:1px solid var(--line);padding:28px;box-shadow:-20px 0 60px #0003}
.drawer-top{display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:32px}
.drawer-label{color:var(--mut);font-size:11px;letter-spacing:.09em;text-transform:uppercase;font-weight:720}
.drawer-value{font-size:30px;letter-spacing:-.045em;font-weight:740;margin:10px 0 23px}
.detail-pair{display:flex;justify-content:space-between;gap:12px;padding:13px 0;border-bottom:1px solid var(--line-soft);font-size:13px}
.detail-pair span:first-child{color:var(--mut)}
.blank-illustration{width:56px;height:56px;border-radius:18px;border:1px solid var(--line);background:var(--surface-soft);display:grid;place-items:center;font-size:24px;color:var(--ink);margin:0 auto 13px}
.empty-state{text-align:center;padding:46px 22px;color:var(--mut);max-width:420px;margin:auto}
.empty-state h3{color:var(--ink);font-size:16px;margin:0 0 5px}
.empty-state p{margin:0 0 17px;font-size:13px}
.panel-heading{margin:0 0 15px}
.mini-legend{display:flex;flex-wrap:wrap;gap:16px;color:var(--mut);font-size:11px}
.mini-legend i{width:9px;height:9px;border-radius:3px;display:inline-block;margin-right:6px}
.data-donut{width:156px;height:156px;border-radius:50%;background:conic-gradient(var(--ok) 0 var(--paid-percent),var(--warning) var(--paid-percent) var(--sent-percent),var(--bad) var(--sent-percent) var(--overdue-percent),var(--line) var(--overdue-percent) 100%);position:relative;display:grid;place-items:center;margin:8px auto 20px}
.data-donut:before{content:"";position:absolute;inset:27px;background:var(--card);border-radius:50%}
.data-donut b{position:relative;z-index:1;font-size:27px;letter-spacing:-.05em}
.timeline{position:relative;display:grid;gap:0;margin-top:10px}
.timeline-entry{border-left:2px solid var(--line);margin-left:9px;padding:0 0 21px 24px;position:relative}
.timeline-entry:before{content:"";position:absolute;left:-7px;top:3px;width:12px;height:12px;border-radius:50%;background:var(--card);border:3px solid var(--ink)}
.timeline-entry h3{font-size:13px;margin:0 0 5px}
.timeline-entry p{font-size:12px;margin:0;color:var(--mut)}
.timeline-entry .badge{margin-left:7px}
.calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}
.calendar-cell{min-height:61px;padding:7px;border:1px solid var(--line-soft);border-radius:8px;background:var(--card);font-size:11px}
.calendar-cell[data-filled=true]{background:var(--surface-soft)}
.calendar-cell small{display:block;color:var(--mut)}
.calendar-cell a{font-size:10px;display:block;text-decoration:none;color:var(--ink);font-weight:660}
.client-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:17px}
.client-card{display:block;text-decoration:none;color:var(--ink)}
.client-card:hover{border-color:var(--ink)}
.client-card h2{margin:14px 0 6px}
.client-card .client-stats{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;margin-top:16px}
.client-card .client-stats span{color:var(--mut)}
.client-card .client-stats b{display:block;color:var(--ink);font-size:16px}
.editor-layout{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(290px,.8fr);gap:20px;align-items:start}
.editor-preview{position:sticky;top:20px;padding:23px}
.invoice-paper{background:#fff;color:#1a2c22;padding:22px;border:1px solid #dedfe2;box-shadow:0 10px 26px #00000012;border-radius:7px;min-height:360px}
.invoice-paper .paper-top{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid #e5e5e7;padding-bottom:18px;margin-bottom:22px}
.invoice-paper .paper-biz{font-weight:780;font-size:17px;letter-spacing:-.03em}
.invoice-paper .paper-muted{font-size:10px;color:#375747}
.invoice-paper .paper-total{font-size:24px;font-weight:780;letter-spacing:-.03em}
.invoice-paper table{font-size:10px}
.invoice-paper th{background:#f4f5f6;color:#375747}
.invoice-paper td{font-size:10px}
.invoice-paper th,.invoice-paper td{padding:7px}
.skeleton{background:linear-gradient(95deg,var(--surface-soft) 28%,var(--line-soft) 45%,var(--surface-soft) 62%);background-size:200% 100%;animation:skeleton-move 1.2s linear infinite;border-radius:8px}
@keyframes skeleton-move{to{background-position-x:-200%}}
.nav-progress{position:fixed;top:0;left:0;z-index:100;width:0;height:3px;background:var(--ink);transition:width .35s ease;pointer-events:none}
body.is-navigating .nav-progress{width:77%}
@media(max-width:1150px){.client-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.editor-layout{grid-template-columns:1fr}.editor-preview{position:static}}
@media(max-width:760px){.top-search{min-width:0}.top-search span{display:none}.top-search kbd{display:none}.top-actions{gap:6px}.menu-pop{top:58px;right:10px}.client-grid{grid-template-columns:1fr}.invoice-drawer-panel{padding:19px}.calendar-cell{min-height:43px;padding:5px}.calendar-cell a{font-size:9px}}
@media print{.command-modal,.menu-pop,.nav-progress,.invoice-drawer{display:none!important}.invoice-paper{box-shadow:none}}
@media(prefers-reduced-motion:reduce){.skeleton{animation:none}}
`;
const paletteCss = `
/* BOTANICAL LEDGER: ivory, evergreen and clay. Midnight mode: forest and copper.
   One unified layer intentionally wins over all legacy transition selectors. */
:root{
  color-scheme:dark;
  --bg:#111b15;--card:#202c23;--ink:#f5eddd;--mut:#b9c5ae;
  --line:#405142;--line-soft:#354637;--surface-soft:#2b3b2e;--surface-raised:#314434;
  --acc:#df9f76;--acc-ink:#e9b38f;--brand-accent:#df9f76;
  --ok:#99cda7;--bad:#f0a399;--warning:#e6bb77;
  --dark-button:#df9f76;--dark-button-text:#211a12;
  --shadow:0 12px 32px #050b0661;--r:16px;
}
:root[data-theme=light]{
  color-scheme:light;
  --bg:#f8f5ec;--card:#fffdf7;--ink:#20362b;--mut:#667367;
  --line:#d6dfd1;--line-soft:#e6e7da;--surface-soft:#f0f1e7;--surface-raised:#fdfbf2;
  --acc:#b75f3b;--acc-ink:#99482d;--brand-accent:#bc6847;
  --ok:#217653;--bad:#b13e37;--warning:#9d6a27;
  --dark-button:#254a37;--dark-button-text:#fff9ec;
  --shadow:0 7px 25px #334e2b12;--r:16px;
}
html,body{accent-color:var(--acc)}
body{background:var(--bg);color:var(--ink)}
body::before{
 display:block;position:fixed;z-index:-1;pointer-events:none;
 left:auto;right:-200px;top:-290px;width:900px;height:710px;border-radius:100%;
 background:radial-gradient(circle,color-mix(in srgb,var(--acc) 8%,transparent),transparent 66%);
}
.side{background:var(--card);border-color:var(--line)}
.brand{color:var(--ink)}
.logo{background:var(--ink);color:var(--card);box-shadow:0 4px 13px #0001}
.top{background:color-mix(in srgb,var(--card) 95%,var(--bg));border-color:var(--line)}
.side .navlink{color:var(--mut)}
.side .navlink.active{
 background:color-mix(in srgb,var(--acc) 11%,var(--surface-soft));
 color:var(--ink);border-color:color-mix(in srgb,var(--acc) 28%,var(--line));
 box-shadow:inset 3px 0 0 var(--acc);
}
.side .navlink:hover{
 color:var(--ink);
 background:color-mix(in srgb,var(--acc) 8%,var(--surface-soft));
 border-color:color-mix(in srgb,var(--acc) 20%,var(--line));
 transform:translateX(2px);
}
.side .navlink.active .navicon{color:var(--acc)}
.theme,.top-search,.icon-btn{
 background:var(--surface-soft);color:var(--ink);border-color:var(--line);
}
.theme:hover,.top-search:hover,.icon-btn:hover{
 color:var(--ink);border-color:color-mix(in srgb,var(--acc) 46%,var(--line));
 background:color-mix(in srgb,var(--acc) 9%,var(--surface-soft));box-shadow:none;
}
.card{
 background:var(--card);border-color:var(--line);
 box-shadow:var(--shadow);
}
.card::before{
 background:radial-gradient(360px circle at var(--pointer-x,50%) var(--pointer-y,50%),color-mix(in srgb,var(--acc) 9%,transparent),transparent 75%);
}
.stat{border-top:3px solid color-mix(in srgb,var(--acc) 50%,var(--line))}
.stat b,.insight-kpis .card h2{color:var(--ink)}
.stat .tileicon,.tileicon{
 color:var(--acc);border:1px solid color-mix(in srgb,var(--acc) 22%,var(--line));
 background:color-mix(in srgb,var(--acc) 9%,var(--surface-soft));
 box-shadow:none;
}
.btn,.btn.acc{
 background:var(--dark-button);color:var(--dark-button-text);
 border:1px solid var(--dark-button);box-shadow:none;
}
.btn.sec{
 background:var(--card);color:var(--ink);border:1px solid var(--line);
}
.btn.bad{background:transparent;color:var(--bad);border-color:var(--line)}
.btn::after{background:linear-gradient(90deg,transparent,#ffffff18,transparent)}
@media(hover:hover) and (pointer:fine){
 .btn:hover,.btn.acc:hover{
  filter:none;background:color-mix(in srgb,var(--dark-button) 90%,var(--card));
  color:var(--dark-button-text);border-color:var(--acc);
  transform:translateY(-2px);box-shadow:0 8px 18px color-mix(in srgb,var(--acc) 18%,transparent);
 }
 .btn.sec:hover{
  filter:none;color:var(--ink);
  background:color-mix(in srgb,var(--acc) 8%,var(--card));
  border-color:color-mix(in srgb,var(--acc) 52%,var(--line));
  box-shadow:0 4px 14px #00000010;
 }
 .card:hover,.stat:hover,.dashboard .card:hover,.wrap>.card:hover{
  border-color:color-mix(in srgb,var(--acc) 35%,var(--line));
  box-shadow:0 16px 34px color-mix(in srgb,var(--ink) 11%,transparent);
 }
 .tileicon:hover,.stat:hover .tileicon{
  filter:none;transform:translateY(-2px) rotate(-4deg);
  background:color-mix(in srgb,var(--acc) 15%,var(--surface-soft));
 }
 .filter:hover{color:var(--ink);background:var(--surface-soft);border-color:var(--acc)}
 .chart circle:hover{filter:drop-shadow(0 0 4px var(--acc))}
}
.btn:focus-visible,.filter:focus-visible,.navlink:focus-visible,a:focus-visible,
button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{
 outline:2px solid var(--acc);outline-offset:3px;
}
input:focus,select:focus,textarea:focus{
 border-color:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 15%,transparent);
}
.filter[aria-pressed=true]{
 background:var(--acc);border-color:var(--acc);
 color:#fffaf3;box-shadow:0 3px 11px color-mix(in srgb,var(--acc) 17%,transparent);
}
:root:not([data-theme=light]) .filter[aria-pressed=true]{color:#241810}
.badge.b-paid{background:color-mix(in srgb,var(--ok) 11%,transparent);color:var(--ok)}
.badge.b-overdue{background:color-mix(in srgb,var(--bad) 12%,transparent);color:var(--bad)}
.badge.b-sent{background:color-mix(in srgb,var(--warning) 13%,transparent);color:var(--warning)}
.badge.b-draft{background:var(--surface-soft);color:var(--mut)}
table th{background:var(--surface-soft);color:var(--mut)}
tbody tr:hover td,.invoice-row:hover td{background:color-mix(in srgb,var(--acc) 7%,var(--card))}
a.tablelink{color:var(--ink);text-decoration-color:color-mix(in srgb,var(--acc) 48%,transparent)}
a.tablelink:hover{color:var(--acc-ink);text-decoration-color:var(--acc)}
.chart .trend-line{stroke:var(--acc)}
.chart circle{fill:var(--acc)}
.bar-fill{background:linear-gradient(0deg,var(--acc),color-mix(in srgb,var(--acc) 48%,var(--surface-soft)))}
.due-progress span{background:var(--acc)}
.logo,.hero3d{border-color:var(--line)}
.hero3d{background:radial-gradient(ellipse at 50% 75%,color-mix(in srgb,var(--acc) 11%,transparent),var(--surface-soft))}
.hero3d svg{filter:drop-shadow(0 10px 22px #0002)}
.hero3d:hover svg{filter:drop-shadow(0 16px 27px color-mix(in srgb,var(--acc) 22%,transparent))}
.client-avatar{
 background:color-mix(in srgb,var(--acc) 10%,var(--surface-soft));
 color:var(--ink);border-color:color-mix(in srgb,var(--acc) 20%,var(--line));
}
.client-card:hover{background:color-mix(in srgb,var(--acc) 5%,var(--card));border-color:var(--acc)}
.invoice-paper{background:#fffaf2;color:#27382e;border-color:#e2dccd}
.invoice-paper .paper-top{border-bottom-color:#d8d4c9}
.invoice-paper th{background:#f1eee4;color:#5a665b}
.invoice-paper td{color:#27382e}
.invoice-drawer-panel,.menu-pop,.command-box{background:var(--card);border-color:var(--line)}
.command-results a:hover,.command-results a:focus{background:var(--surface-soft)}
.nav-progress{background:var(--acc)}
.skeleton{background:linear-gradient(95deg,var(--surface-soft) 28%,var(--line-soft) 45%,var(--surface-soft) 62%)}
:root[data-theme=light] .card{box-shadow:0 8px 20px #3151370c}
:root[data-theme=light] .card:hover{box-shadow:0 18px 31px #31513718}
@media print{body{background:#fff!important}.inv{background:#fff!important;color:#171b15!important}}
@media(prefers-reduced-motion:reduce){.side .navlink:hover,.btn:hover{transform:none!important}}
`;
const electricCss = `
/* ELECTRIC LIME — selected dashboard direction. Overrides all historical palette layers. */
:root{
 color-scheme:dark;
 --bg:#101214;--card:#1b1f21;--ink:#f5f6f2;--mut:#b2b5b6;
 --line:#3c4144;--line-soft:#313638;--surface-soft:#282d30;--surface-raised:#303538;
 --acc:#d9ff0d;--acc-ink:#d9ff0d;--brand-accent:#d9ff0d;
 --ok:#b1eb35;--bad:#ff7d6c;--warning:#f4bf55;
 --dark-button:#d9ff0d;--dark-button-text:#141616;--shadow:0 6px 20px #0002;
 --r:13px;
}
:root[data-theme=light]{
 color-scheme:light;
 --bg:#f4f5f5;--card:#fff;--ink:#151718;--mut:#656a6c;
 --line:#dadcde;--line-soft:#e7e9e9;--surface-soft:#f4f5f5;--surface-raised:#fff;
 --acc:#d5fc0b;--acc-ink:#171c13;--brand-accent:#c6ec00;
 --ok:#4d8515;--bad:#bd493e;--warning:#9b731f;
 --dark-button:#d5fc0b;--dark-button-text:#171b14;--shadow:0 6px 17px #11151b0b;
 --r:13px;
}
body,html{background:var(--bg);color:var(--ink)}
body{font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;font-size:13px}
body::before{display:none!important}
.shell{padding-left:228px}
.side{
 width:228px;background:#1b1d1e!important;border-right:1px solid #333638;
 padding:20px 13px 17px;gap:5px;color:#f6f6f4;
}
.side .brand{color:#fff;font-size:27px;font-weight:780;letter-spacing:-.055em;padding:0 5px;gap:10px}
.side .logo{width:34px;height:34px;background:#d5fc0b!important;color:#181b14!important;font-size:23px;border-radius:5px;box-shadow:none}
.side small{color:#b1b6b5!important;margin:0 0 23px 49px;font-size:11px;letter-spacing:0}
.side .navlink{border-color:transparent;color:#ebedeb;border-radius:9px;min-height:45px;padding:10px 13px;font-size:13px;font-weight:550}
.side .navlink .navicon{font-size:18px;color:#e1e3e1}
.side .navlink:hover,.side .navlink.active{
 background:#d5fc0b!important;color:#171a16!important;box-shadow:none;border-color:#d5fc0b!important;transform:none!important;
}
.side .navlink:hover .navicon,.side .navlink.active .navicon{color:#161915!important}
.sidefoot{margin-top:auto}
.sidefoot .card{
 background:transparent;color:#f1f1f0;border:0;border-top:1px solid #444a49;
 border-radius:0;padding:17px 7px;box-shadow:none;
}
.sidefoot .card b{color:#f8f8f5;font-size:13px}
.sidefoot .card p{color:#a5aaaa!important}
.sidefoot .card .btn.sec{background:#2e3333;color:#e6e9e6;border-color:#464b4a}
.top{min-height:65px;border-color:var(--line);background:var(--card)!important;padding:11px clamp(18px,2vw,34px)}
.top .mut{color:var(--mut)}
.top-search{min-width:min(440px,37vw);background:var(--surface-soft);border-color:var(--line);color:var(--mut);text-align:left}
.top-actions{gap:9px}
.icon-btn,.theme{background:var(--surface-soft);color:var(--ink);border-color:var(--line);border-radius:9px}
.notification-dot{background:#d5fc0b;border-color:var(--card)}
.shell>.wrap{padding:26px clamp(18px,2vw,34px) 60px}
h1{font-size:29px;font-weight:760;letter-spacing:-.046em}
h2{font-size:16px;font-weight:730}
.card{
 background:var(--card)!important;border:1px solid var(--line)!important;border-radius:13px!important;
 box-shadow:var(--shadow)!important;
}
.card::before{display:none}
.card:hover,.dashboard .card:hover,.wrap>.card:hover,.stat:hover{
 border-color:color-mix(in srgb,var(--ink) 20%,var(--line))!important;
 box-shadow:0 7px 21px #11151b12!important;transform:none!important;
}
.stat{border-top:1px solid var(--line);min-height:130px}
.stat b{font-size:clamp(20px,2vw,30px)}
.tileicon,.stat .tileicon{
 width:32px;height:32px;border:0;box-shadow:none;
 background:transparent!important;color:var(--ink);font-size:19px;
}
.btn,.btn.acc{
 background:#d5fc0b!important;color:#161a14!important;border-color:#d5fc0b!important;
 box-shadow:none!important;border-radius:10px;font-size:12px;font-weight:740;
}
.btn.sec{background:var(--card)!important;color:var(--ink)!important;border:1px solid var(--line)!important}
.btn.bad{background:transparent!important;color:var(--bad)!important;border-color:var(--line)!important}
.btn:hover,.btn.acc:hover{filter:brightness(.93)!important;transform:translateY(-1px)!important;box-shadow:0 5px 13px #9da91f30!important}
.btn.sec:hover{background:var(--surface-soft)!important;filter:none!important}
.filter[aria-pressed=true]{background:#d5fc0b!important;color:#161a14!important;border-color:#d5fc0b!important;box-shadow:none!important}
.filter:hover{background:var(--surface-soft);border-color:var(--ink)}
input:focus,select:focus,textarea:focus{border-color:#8da51c;box-shadow:0 0 0 3px #d5fc0b28}
a:focus-visible,button:focus-visible,input:focus-visible{outline:2px solid #92b200}
a.tablelink{color:var(--ink);text-decoration:none}
a.tablelink:hover{color:var(--ink);text-decoration:underline}
.b-draft{color:var(--mut);background:var(--surface-soft)}
.b-paid{color:#2a601a;background:#dcf6cb}
.b-sent{color:#835f18;background:#f9edcd}
.b-overdue{color:#a43831;background:#fae0db}
:root:not([data-theme=light]) .b-paid{color:#c5f7a8;background:#274a24}
:root:not([data-theme=light]) .b-sent{color:#ffdf96;background:#4a4024}
:root:not([data-theme=light]) .b-overdue{color:#ffada4;background:#51302e}
th{background:var(--surface-soft);color:var(--mut)}
tbody tr:hover td{background:color-mix(in srgb,var(--acc) 6%,var(--card))}
.due-progress span{background:#d5fc0b}
.data-donut{background:conic-gradient(#17191b 0 var(--paid-percent),#d5fc0b var(--paid-percent) var(--sent-percent),#ff8065 var(--sent-percent) var(--overdue-percent),#d9dce0 var(--overdue-percent) 100%)}
:root:not([data-theme=light]) .data-donut{background:conic-gradient(#f1f3f1 0 var(--paid-percent),#d5fc0b var(--paid-percent) var(--sent-percent),#ff8065 var(--sent-percent) var(--overdue-percent),#51585a var(--overdue-percent) 100%)}
.bar-fill{background:#d5fc0b!important}
.chart .trend-line,.chart circle{stroke:#c9ee08!important;fill:#c9ee08}
.mini-legend i{border:1px solid var(--line)}
.client-avatar{background:var(--surface-soft);color:var(--ink);border-color:var(--line)}
.timeline-entry:before{border-color:#c6ed0a}
.menu-pop,.command-box,.invoice-drawer-panel{background:var(--card)}
.nav-progress{background:#d5fc0b}
.electric-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:25px}
.electric-head p{color:var(--mut);margin:6px 0 0;font-size:13px}
.electric-grid{display:grid;grid-template-columns:minmax(0,1fr) 342px;gap:18px;align-items:start}
.electric-core{min-width:0;display:grid;gap:15px}
.electric-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.electric-stats .card{min-width:0;padding:17px 15px;margin:0;min-height:116px}
.electric-stats .card.highlight{
 background:#191b1c!important;color:#fff;border-color:#333639!important;
}
.electric-stats .card.highlight .mut,.electric-stats .card.highlight small{color:#c4c9c7!important}
.electric-stats .card.highlight .stat-value{color:#fff}
.electric-stats .stat-icon{display:inline-grid;place-items:center;font-size:21px;width:25px;height:26px;margin-bottom:8px;color:var(--ink)}
.electric-stats .card.highlight .stat-icon{color:#d5fc0b}
.electric-stats .stat-name{font-size:11px;color:var(--mut);line-height:1.4;font-weight:610}
.electric-stats .stat-value{font-size:clamp(19px,1.85vw,27px);font-weight:760;white-space:nowrap;letter-spacing:-.04em;margin:7px 0;color:var(--ink)}
.electric-stats .stat-help{font-size:10px;color:var(--mut)}
.electric-middle{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(235px,1fr);gap:13px;align-items:stretch}
.electric-middle .card{min-width:0;padding:17px;margin:0}
.electric-section-title{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
.electric-section-title h2{margin:0;font-size:15px}
.electric-chart .chart{min-height:180px;max-height:250px}
.electric-legend{font-size:11px;color:var(--mut);display:flex;gap:12px;align-items:center}
.electric-legend span:before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;background:#d5fc0b}
.electric-legend span:nth-child(2):before{background:#b7bcc1}
.electric-status-layout{display:flex;align-items:center;gap:18px;justify-content:space-around}
.electric-status-layout .data-donut{width:138px;height:138px;margin:7px 0}
.electric-status-layout .data-donut:before{inset:25px}
.electric-status-layout .mini-legend{display:flex;flex-direction:column;gap:11px;align-items:flex-start;font-size:11px}
.electric-recent .card{padding:17px;margin:0}
.electric-recent .sectionhead{margin-bottom:12px}
.electric-recent .filters{margin:0 0 10px}
.electric-recent td,.electric-recent th{padding:11px 9px;font-size:11px}
.electric-recent table{width:100%}
.electric-recent .client-identity .client-avatar{width:29px;height:29px;margin-right:6px}
.electric-recent .filter{font-size:10px}
.electric-right{position:sticky;top:12px;min-width:0}
.electric-right .card{padding:17px;margin:0}
.electric-paper{border:1px solid var(--line);background:#fff;color:#1c1e1b;border-radius:10px;padding:18px;box-shadow:0 5px 12px #00000008}
.electric-paper *{color:#191c1a}
.electric-paper-top{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;padding-bottom:12px;border-bottom:1px solid #d8dcdb}
.electric-paper-brand{font-size:18px;font-weight:770}
.electric-paper-mark{font-size:23px;font-weight:900;color:#7a9400}
.electric-paper .paper-muted{font-size:10px;color:#6c7270}
.electric-paper h3{font-size:15px;margin:15px 0 4px}
.electric-paper table{margin:14px 0 10px;font-size:10px}
.electric-paper th,.electric-paper td{font-size:10px;padding:8px 4px;border-bottom:1px solid #e2e4e4}
.electric-paper th{background:#f3f4f3}
.electric-paper .paper-total{display:flex;justify-content:space-between;align-items:center;background:#d5fc0b;padding:12px;border-radius:8px;font-size:14px;font-weight:750}
.electric-paper .paper-total *{color:#171a13}
.electric-quick-actions{display:grid;gap:9px;margin-top:15px}
.electric-quick-actions .btn{width:100%;min-height:40px}
.electric-preview-empty{text-align:center;color:var(--mut);padding:30px 10px}
.electric-invoice-select{width:100%;padding:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;font-size:12px}
.electric-footer{color:var(--mut);font-size:11px}
.electric-due{display:flex;align-items:center;gap:9px;padding:12px 0;border-top:1px solid var(--line-soft);font-size:11px}
.electric-due a{color:var(--ink);font-weight:640}
@media(max-width:1480px){.electric-grid{grid-template-columns:minmax(0,1fr) 315px}.electric-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:1170px){.electric-grid{grid-template-columns:1fr}.electric-right{position:static}.electric-middle{grid-template-columns:minmax(0,1.5fr) minmax(220px,1fr)}}
@media(max-width:830px){.electric-middle{grid-template-columns:1fr}.electric-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.electric-status-layout{justify-content:flex-start}}
@media(max-width:760px){.shell{padding-left:0}.side{position:static;width:100%;background:#1b1d1e!important}.side .brand{width:100%}.top-search{min-width:unset}.electric-head{flex-wrap:wrap}.electric-grid{grid-template-columns:1fr}.electric-stats{gap:10px}}
@media(max-width:440px){.electric-stats{grid-template-columns:1fr}.electric-stats .stat-value{font-size:24px}.electric-status-layout{flex-wrap:wrap}.electric-head{gap:9px}}
@media print{.side,.top,.electric-right{display:none!important}}
`;
const contrastCss = `/* Sidebar quick-action contrast: override global .card and secondary button styles. */
.side .sidefoot .card{background:#252a2b!important;color:#f5f6f4!important;border:1px solid #454b4c!important;border-radius:14px!important;padding:18px!important}
.side .sidefoot .card b{color:#f5f6f4!important;font-weight:750;letter-spacing:.025em}
.side .sidefoot .card .btn.sec{background:#33393a!important;color:#f5f7f6!important;border:1px solid #596162!important}
.side .sidefoot .card .btn.sec:hover{background:#404748!important;color:#ffffff!important;border-color:#7b8684!important}
.side .sidefoot .card .btn.acc{color:#161a14!important;background:#d5fc0b!important}
`;
const remindersCss = `
/* Reminders: deliberately simple, status-first layout. Electric lime design system. */
.reminder-page{max-width:1600px!important}
.reminder-intro{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;flex-wrap:wrap;margin-bottom:22px}
.reminder-intro h1{margin:7px 0 6px}
.reminder-intro p{margin:0;color:var(--mut);font-size:13px}
.reminder-intro-actions{display:flex;flex-wrap:wrap;gap:9px}
.reminder-eyebrow{display:block;font-size:10px;letter-spacing:.12em;font-weight:780;color:var(--mut)}
.reminder-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin-bottom:16px}
.reminder-summary .card{margin:0;padding:18px;min-height:163px}
.reminder-metric{display:flex;flex-direction:column;align-items:flex-start}
.metric-icon{width:31px;height:31px;display:grid;place-items:center;border-radius:9px;background:var(--surface-soft);color:var(--ink);font-weight:850;font-size:17px;margin-bottom:10px}
.metric-icon.attention{background:#ffebe6;color:#a03a30}
.metric-icon.upcoming{background:#e8ffc6;color:#3c570a}
.metric-icon.sent{background:var(--surface-soft);color:var(--ink)}
.reminder-metric .metric-label{font-size:12px;color:var(--mut);font-weight:650}
.reminder-metric strong{font-size:29px;line-height:1.35;font-variant-numeric:tabular-nums;letter-spacing:-.035em}
.reminder-metric strong.metric-word{font-size:17px;margin:7px 0}
.reminder-metric small{color:var(--mut);font-size:11px;line-height:1.5}
.reminder-explainer{display:flex;gap:13px;align-items:flex-start;background:var(--surface-soft);border:1px solid var(--line);padding:15px 17px;border-radius:12px;margin-bottom:18px}
.reminder-explainer-icon{display:grid;place-items:center;flex:0 0 25px;height:25px;width:25px;background:var(--ink);color:var(--card);border-radius:50%;font-weight:750;font-size:13px}
.reminder-explainer strong{font-size:13px}
.reminder-explainer p{font-size:12px;color:var(--mut);margin:4px 0 0;line-height:1.6}
.reminder-explainer p b{color:var(--ink)}
.reminder-view-tabs{display:flex;gap:6px;margin-bottom:17px}
.reminder-view-tabs a{display:inline-flex;padding:9px 14px;border-radius:9px;background:var(--card);border:1px solid var(--line);color:var(--ink);text-decoration:none;font-size:12px;font-weight:680}
.reminder-view-tabs a.active{background:#d5fc0b;border-color:#d5fc0b;color:#161a14}
.reminder-view-tabs a:not(.active):hover{background:var(--surface-soft)}
.reminder-layout{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:17px;align-items:start}
.reminder-main{min-width:0;display:grid;gap:17px}
.reminder-aside{display:grid;gap:17px}
.reminder-panel,.reminder-guide{padding:22px!important;margin:0!important}
.reminder-panel-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:15px;margin-bottom:19px}
.reminder-panel-heading h2{font-size:19px;letter-spacing:-.025em;margin:6px 0 5px}
.reminder-panel-heading p{font-size:12px;color:var(--mut);margin:0}
.reminder-count{display:grid;place-items:center;min-width:31px;height:31px;padding:0 10px;border-radius:8px;background:var(--surface-soft);border:1px solid var(--line);font-weight:780}
.reminder-item-stack{border-top:1px solid var(--line-soft)}
.reminder-item{display:flex;gap:13px;align-items:center;border-bottom:1px solid var(--line-soft);padding:14px 0}
.reminder-item:last-child{border-bottom:0}
.reminder-symbol{flex:0 0 34px;height:34px;display:grid;place-items:center;background:var(--surface-soft);border-radius:10px;font-size:16px;font-weight:760}
.reminder-symbol.danger{color:#b53f34;background:#ffe9e4}
.reminder-symbol.ready{color:#3d5700;background:#e9ffbc}
.reminder-symbol.success{color:#3d5700;background:#e9ffbc}
.reminder-item-main{min-width:0;display:flex;flex:1;flex-direction:column;gap:3px}
.reminder-item-main b{font-size:13px;color:var(--ink)}
.reminder-item-main span,.reminder-item-main small{font-size:11px;color:var(--mut);line-height:1.5;overflow-wrap:anywhere}
.reminder-item-action{display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:7px;min-width:104px}
.reminder-tag{font-size:10px;font-weight:750;border-radius:7px;background:var(--surface-soft);color:var(--mut);padding:5px 8px;white-space:nowrap}
.reminder-tag.danger{background:#ffebe6;color:#a33e32}
.reminder-tag.ready,.reminder-tag.success{background:#e8ffc4;color:#3b5300}
.reminder-open{min-height:31px!important;padding:6px 10px!important;font-size:10px!important}
.reminder-date{display:grid;place-items:center;flex:0 0 41px;border-radius:10px;background:var(--surface-soft);border:1px solid var(--line);padding:5px 3px;line-height:1.1}
.reminder-date span{font-weight:780;font-size:18px}
.reminder-date small{font-size:10px;color:var(--mut)}
.reminder-empty{text-align:center;padding:32px 18px}
.reminder-empty-icon{width:43px;height:43px;margin:0 auto 12px;border-radius:12px;background:var(--surface-soft);display:grid;place-items:center;font-size:20px;font-weight:760}
.reminder-empty strong{display:block;font-size:14px}
.reminder-empty p{font-size:12px;color:var(--mut);max-width:350px;margin:6px auto 0;line-height:1.6}
.reminder-step{display:flex;gap:11px;align-items:flex-start;border-top:1px solid var(--line-soft);padding:14px 0}
.reminder-step>span{display:grid;place-items:center;flex:0 0 27px;height:27px;border-radius:9px;background:#d5fc0b;color:#161a14;font-weight:800}
.reminder-step strong{display:block;font-size:12px}
.reminder-step p{font-size:11px;color:var(--mut);line-height:1.55;margin:4px 0 0}
.reminder-readiness{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line-soft);font-size:11px;color:var(--mut)}
.reminder-readiness strong{font-size:14px;color:var(--ink);font-variant-numeric:tabular-nums}
.reminder-readiness:last-child{border-bottom:0}
.reminder-calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}
.reminder-calendar-week{font-size:10px;color:var(--mut);text-align:center;font-weight:700;padding:8px 2px}
.reminder-calendar-day{min-height:85px;padding:8px 6px;border:1px solid var(--line-soft);border-radius:8px;display:flex;flex-direction:column;gap:5px;min-width:0}
.reminder-calendar-day[data-events=true]{background:var(--surface-soft)}
.reminder-calendar-day.today{border-color:#a3c600;box-shadow:inset 0 0 0 1px #a3c600}
.reminder-calendar-day b{font-size:12px}
.reminder-calendar-day a{display:block;font-size:10px;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink);font-weight:660}
.reminder-calendar-day a:hover{text-decoration:underline}
.reminder-calendar-day small{font-size:9px;color:var(--mut)}
@media(max-width:1250px){.reminder-summary{grid-template-columns:repeat(2,minmax(0,1fr))}.reminder-layout{grid-template-columns:minmax(0,1fr) 260px}}
@media(max-width:1000px){.reminder-layout{grid-template-columns:1fr}.reminder-aside{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:700px){.reminder-summary,.reminder-aside{grid-template-columns:1fr}.reminder-page{padding:18px 12px!important}.reminder-item{align-items:flex-start}.reminder-item-action{min-width:82px}.reminder-panel,.reminder-guide{padding:16px!important}.reminder-calendar-day{min-height:60px;padding:4px}}
`;
const themeScript = `<script>function setTheme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('fluxora-theme',t)}catch(e){};document.querySelectorAll('.theme').forEach(b=>b.textContent=t==='dark'?'☀ Light mode':'☾ Dark mode')}function toggleTheme(){setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark')}try{document.documentElement.dataset.theme=localStorage.getItem('fluxora-theme')||'light'}catch(e){document.documentElement.dataset.theme='light'}document.addEventListener('DOMContentLoaded',()=>setTheme(document.documentElement.dataset.theme))</script>`;
const brand = `<a class="brand" href="/"><span class="logo">◈</span>Fluxora</a>`;
const toggle = `<button class="theme" type="button" onclick="toggleTheme()" aria-label="Toggle color theme">Toggle theme</button>`;
const uiScript = `<script>
(function(){
const qs=(s)=>document.querySelector(s);
const command=qs('#command-modal'),commandInput=qs('#command-input'),commandList=qs('#command-results');
const notifications=qs('#notification-pop');
let controller;
function hideCommand(){if(command){command.hidden=true;document.body.style.overflow='';}}
function openCommand(){if(!command)return;command.hidden=false;document.body.style.overflow='hidden';commandInput.value='';commandList.innerHTML='<div class="empty-state" style="padding:20px">Type to search invoices or clients.</div>';commandInput.focus();lookup('');}
async function lookup(value){
 if(!commandList)return;
 if(controller)controller.abort();controller=new AbortController();
 commandList.innerHTML='<div style="padding:15px"><div class="skeleton" style="height:16px;width:80%;margin-bottom:12px"></div><div class="skeleton" style="height:16px;width:58%"></div></div>';
 try{
 const r=await fetch('/api/command?q='+encodeURIComponent(value),{signal:controller.signal});
 if(!r.ok)throw Error('Unable to search');
 const data=await r.json();
 commandList.replaceChildren();
 if(!data.items.length){commandList.innerHTML='<div class="empty-state" style="padding:18px">No results. Try a client name or invoice number.</div>';return;}
 data.items.forEach(item=>{
  const a=document.createElement('a');a.href=item.href;
  const title=document.createElement('span');title.textContent=item.label;
  const subtitle=document.createElement('small');subtitle.textContent=item.detail;
  a.append(title,subtitle);commandList.append(a);
 });
 }catch(e){if(e.name!=='AbortError')commandList.textContent='Search unavailable. Try refreshing.';}
}
qs('#command-open')?.addEventListener('click',openCommand);
qs('#command-close')?.addEventListener('click',hideCommand);
command?.addEventListener('click',e=>{if(e.target===command)hideCommand()});
commandInput?.addEventListener('input',e=>lookup(e.target.value));
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openCommand()}
 if(e.key==='Escape'){hideCommand();if(notifications)notifications.hidden=true;const drawer=qs('#invoice-drawer');if(drawer)drawer.hidden=true}
});
qs('#notification-toggle')?.addEventListener('click',async()=>{
 if(!notifications)return;
 notifications.hidden=!notifications.hidden;
 if(notifications.hidden)return;
 notifications.innerHTML='<strong>Notifications</strong><div style="margin-top:15px;height:35px" class="skeleton" aria-label="Loading"></div>';
 try{
 const r=await fetch('/api/notifications');if(!r.ok)throw Error('failed');
 const d=await r.json();notifications.replaceChildren();
 const heading=document.createElement('strong');heading.textContent='Notifications';notifications.append(heading);
 if(!d.items.length){const p=document.createElement('p');p.className='mut';p.textContent='You are all caught up.';notifications.append(p)}
 d.items.forEach(item=>{const a=document.createElement('a');a.className='note';a.href=item.href;a.textContent=item.text;notifications.append(a)})
 }catch(e){notifications.textContent='Notifications unavailable.'}
});
document.addEventListener('click',e=>{if(notifications&&!notifications.hidden&&!notifications.contains(e.target)&&!qs('#notification-toggle')?.contains(e.target))notifications.hidden=true});
const progress=qs('#nav-progress');
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a&&!a.hasAttribute('download')&&a.origin===location.origin&&!a.hash&&a.pathname!==location.pathname)document.body.classList.add('is-navigating')});
document.addEventListener('submit',()=>document.body.classList.add('is-navigating'));
window.addEventListener('pageshow',()=>document.body.classList.remove('is-navigating'));
})();
</script>`;
const page = (title: string, body: string, user?: L.User, bare = false) => `<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · Fluxora</title><style>${css}${themeCss}${motionCss}${polishCss}${designCss}${paletteCss}${electricCss}${contrastCss}${remindersCss}</style>${themeScript}</head><body>${user ? `<div class="shell"><nav class="side">${brand}<small>Invoice · Collect · Grow</small>${[['/','⌂','Overview'],['/invoices','▤','Invoices'],['/clients','♧','Clients'],['/reminders','▣','Reminders'],['/insights','▥','Insights'],['/connect','✳','Claude MCP'],['/settings','⚙','Settings'],['/logout','↪','Log out']].map(([href,icon,label])=>`<a class="navlink ${title==='Dashboard'&&href==='/'||title==='Invoices'&&href==='/invoices'||title==='Insights'&&href==='/insights'||title==='Reminders'&&href==='/reminders'||title==='Clients'&&href==='/clients'||title==='Client profile'&&href==='/clients'||title==='Connect to Claude'&&href==='/connect'||title==='Settings'&&href==='/settings'?'active':''}" href="${href}"><span class="navicon">${icon}</span>${label}</a>`).join('')}<div class="sidefoot"><div class="card"><b>QUICK ACTIONS</b><form method="post" action="/invoices/new" style="margin-top:13px"><button class="btn acc" style="width:100%">＋ New Invoice</button></form><a class="btn sec" style="margin-top:10px;width:100%" href="/export/invoices.csv">↓ Export invoices</a><a class="btn sec" style="margin-top:10px;width:100%" href="/connect">✳ Connect Claude</a></div></div></nav><header class="top"><span class="mut" style="font-weight:650">${esc(title)} <span style="opacity:.5">/ Fluxora</span></span><div class="top-actions"><button class="top-search" id="command-open" type="button" aria-label="Search invoices"><span>⌕ &nbsp; Search invoices, clients or type Ctrl + K</span><kbd>Ctrl K</kbd></button><button type="button" class="icon-btn" id="notification-toggle" aria-label="Notifications">♧<i class="notification-dot"></i></button>${toggle}</div></header><div class="menu-pop" id="notification-pop" hidden></div><div class="command-modal" id="command-modal" role="dialog" aria-modal="true" aria-label="Search" hidden><div class="command-box"><div style="display:flex;align-items:center"><input id="command-input" aria-label="Search invoices and clients" placeholder="Search invoices, clients or pages..." autocomplete="off"><button class="three-dot" id="command-close" type="button" style="margin-right:12px">Esc</button></div><div class="command-results" id="command-results"></div><div class="command-help">Search your own invoices and client accounts. Press Esc to close.</div></div></div>${body}</div>` : `${bare?'':`<header class="authhead">${brand}${toggle}</header>`}${body}`}${motionScript}${uiScript}<div class="nav-progress" id="nav-progress" aria-hidden="true"></div></body></html>`;
const flash = (e?: string, ok?: string) => (e ? `<div class="err">${esc(e)}</div>` : '') + (ok ? `<div class="ok">${esc(ok)}</div>` : '');
const badge = (s: string) => `<span class="badge b-${s}">${s}</span>`;
const ts = (s: string) => s.replace('T', ' ').slice(0, 16) + ' UTC';

export const authPage = (mode: 'login' | 'signup', err?: string) => page(mode === 'login' ? 'Log in' : 'Sign up', `<div class="wrap authwrap" style="max-width:460px"><h1>${mode === 'login' ? 'Log in to Fluxora' : 'Create your account'}</h1>${flash(err)}
<form class="card" method="post" action="/${mode}"><div class="row"><div><label>Email</label><input name="email" type="email" required autofocus></div></div><div class="row"><div><label>Password</label><input name="password" type="password" required minlength="8"></div></div>
<button class="btn">${mode === 'login' ? 'Log in' : 'Create account'}</button></form>
<p class="mut">${mode === 'login' ? 'New here? <a href="/signup">Create an account</a>' : 'Have an account? <a href="/login">Log in</a>'}</p></div>`, undefined);

const invoiceArt = `<svg viewBox="0 0 250 230" role="img" aria-label="Three-dimensional invoice illustration"><defs><linearGradient id="base" x2="0" y2="1"><stop stop-color="#daa483"/><stop offset="1" stop-color="#986247"/></linearGradient><linearGradient id="paper" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#daa483"/></linearGradient></defs><ellipse cx="125" cy="198" rx="94" ry="22" fill="#986247"/><path d="M31 180v18c0 29 188 29 188 0v-18" fill="url(#base)"/><ellipse cx="125" cy="180" rx="94" ry="22" fill="#daa483" stroke="#daa483" stroke-width="2"/><ellipse cx="125" cy="180" rx="70" ry="15" fill="none" stroke="#8fe1ff" stroke-width="2"/><g transform="translate(77 18) rotate(12 55 75)"><rect x="7" y="6" width="112" height="151" rx="15" fill="#daa483"/><rect width="112" height="151" rx="15" fill="url(#paper)" stroke="#daa483" stroke-width="3"/><text x="15" y="32" fill="#513a2d" font-size="15" font-weight="800">INVOICE</text><g fill="#daa483"><rect x="15" y="47" width="75" height="7" rx="3"/><rect x="15" y="62" width="55" height="7" rx="3"/><rect x="15" y="77" width="79" height="7" rx="3"/><rect x="15" y="92" width="62" height="7" rx="3"/></g><rect x="53" y="115" width="45" height="23" rx="8" fill="#12a87b"/><text x="75" y="131" text-anchor="middle" fill="white" font-size="12" font-weight="bold">✓</text></g><circle cx="44" cy="80" r="22" fill="#b66b16"/><circle cx="40" cy="77" r="22" fill="#ffc66b" stroke="#ffe3a6" stroke-width="3"/><text x="40" y="85" text-anchor="middle" fill="#a65d13" font-size="21" font-weight="bold">₹</text><g transform="translate(195 89) rotate(12)"><rect width="42" height="42" rx="10" fill="#daa483" stroke="#daa483" stroke-width="2"/><path d="M9 13l25-5-9 26-5-13z" fill="#fff"/></g></svg>`;
export function listPage(u: L.User, rows: Awaited<ReturnType<typeof L.listInvoices>>, by: Awaited<ReturnType<typeof L.summary>>['by'], msg?: string, selected?: string) {
  const currencies = [...new Set(['INR',...rows.map(r=>r.inv.currency)])].sort((a,b)=>a==='INR'?-1:b==='INR'?1:a.localeCompare(b));
  const cur = selected && currencies.includes(selected) ? selected : 'INR';
  const rr = rows.filter(r=>r.inv.currency===cur);
  const sum = (rs: typeof rows) => rs.reduce((n,r)=>n+r.total,0);
  const portfolio = sum(rr), paid = sum(rr.filter(r=>r.status==='paid'));
  const draft = rr.filter(r=>r.status==='draft'), draftValue = sum(draft);
  const unpaid = rr.filter(r=>r.status==='sent'||r.status==='overdue');
  const outstanding = sum(unpaid);
  const counts = {
    paid:rr.filter(r=>r.status==='paid').length,sent:rr.filter(r=>r.status==='sent').length,
    overdue:rr.filter(r=>r.status==='overdue').length,draft:draft.length
  };
  const count = Math.max(1,rr.length);
  const pct = (v:number)=> (v/count*100).toFixed(2)+'%';
  const statusBlock = '<section class="card"><div class="electric-section-title"><h2>Invoice Status</h2><span class="mut" style="font-size:11px">'+rr.length+' total</span></div>'+
    '<div class="electric-status-layout"><div class="data-donut" style="--paid-percent:'+pct(counts.paid)+';--sent-percent:'+pct(counts.paid+counts.sent)+';--overdue-percent:'+pct(counts.paid+counts.sent+counts.overdue)+'"><b>'+rr.length+'</b></div>'+
    '<div class="mini-legend"><span><i style="background:#1b1e1e"></i>Paid <b>'+counts.paid+'</b></span><span><i style="background:#d5fc0b"></i>Sent <b>'+counts.sent+'</b></span><span><i style="background:#ff8065"></i>Overdue <b>'+counts.overdue+'</b></span><span><i style="background:#c9ced0"></i>Draft <b>'+counts.draft+'</b></span></div></div></section>';
  const months=Array.from({length:6},(_,i)=>{
    const d=new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth()-5+i);
    return {key:d.toISOString().slice(0,7),label:d.toLocaleString('en-IN',{month:'short',timeZone:'UTC'})};
  });
  const billed=months.map(m=>sum(rr.filter(r=>(r.inv.published_at || (r.status==='paid'?r.inv.paid_at:null))?.slice(0,7)===m.key)));
  const collected=months.map(m=>sum(rr.filter(r=>r.status==='paid'&&r.inv.paid_at?.slice(0,7)===m.key)));
  const chartMax=Math.max(1,...billed,...collected);
  const plot=(values:number[])=>values.map((v,i)=>(i?'L':'M')+(42+i*67)+' '+(134-v/chartMax*106)).join(' ');
  const graph='<svg class="chart" viewBox="0 0 424 174" role="img" aria-label="Actual invoice issued values and recorded payments over six months">'+
    [30,56,82,108,134].map(y=>'<path d="M42 '+y+'H390" stroke="currentColor" opacity=".12"/>').join('')+
    '<path d="'+plot(billed)+'" fill="none" stroke="#9da1a3" stroke-width="2.5" stroke-linejoin="round"/>'+
    '<path d="'+plot(collected)+'" fill="none" stroke="#c5eb00" stroke-width="3" stroke-linejoin="round"/>'+
    collected.map((v,i)=>'<circle cx="'+(42+i*67)+'" cy="'+(134-v/chartMax*106)+'" r="3.5" fill="#c5eb00"><title>'+esc(months[i].label+': '+money(v,cur))+'</title></circle>').join('')+
    months.map((m,i)=>'<text x="'+(42+i*67)+'" y="158" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">'+esc(m.label)+'</text>').join('')+
    '<text x="42" y="18" font-size="11" fill="currentColor" opacity=".7">'+esc(money(chartMax,cur))+'</text></svg>';
  const stats = [
    {icon:'▤',label:'Total Invoice Portfolio',value:portfolio,note:rr.length+' invoices including drafts',primary:true},
    {icon:'▣',label:'Payments Received',value:paid,note:(portfolio?Math.round(paid/portfolio*100):0)+'% of portfolio value'},
    {icon:'◷',label:'Outstanding',value:outstanding,note:unpaid.length+' published unpaid invoices'},
    {icon:'▧',label:'Draft Pipeline',value:draftValue,note:draft.length+' unpublished drafts'}
  ];
  const statsHtml=stats.map(x=>'<section class="card '+(x.primary?'highlight':'')+'"><div class="stat-icon">'+x.icon+'</div>'+
    '<div class="stat-name">'+esc(x.label)+'</div><div class="stat-value">'+esc(money(x.value,cur))+'</div><small class="stat-help">'+esc(x.note)+'</small></section>').join('');
  const ordered=rr.slice().sort((a,b)=>b.inv.id-a.inv.id);
  const filterButtons=['all','draft','sent','overdue','paid'].map(x=>'<button type="button" class="filter" data-e-filter="'+x+'" aria-pressed="'+(x==='all')+'">'+
    x[0].toUpperCase()+x.slice(1)+' '+(x==='all'?rr.length:counts[x as keyof typeof counts])+'</button>').join('');
  const invoiceRows=ordered.slice(0,12).map(r=>
    '<tr data-e-status="'+r.status+'" data-e-id="'+r.inv.id+'"><td><a class="tablelink" href="/invoices/'+r.inv.id+'">'+esc(r.inv.number)+'</a></td>'+
    '<td><span class="client-identity"><span class="client-avatar">'+esc(r.inv.client_name.trim().split(/\s+/).slice(0,2).map(n=>n.charAt(0)).join('').toUpperCase())+'</span><span>'+esc(r.inv.client_name)+'</span></span></td>'+
    '<td style="font-weight:700;white-space:nowrap">'+esc(money(r.total,cur))+'</td><td>'+badge(r.status)+'</td>'+
    '<td>'+esc(r.inv.due_date)+'</td><td><button type="button" class="btn sec" data-e-preview="'+r.inv.id+'" aria-label="Preview '+esc(r.inv.number)+'">View</button></td></tr>'
  ).join('');
  const defaultInvoice=ordered.find(r=>r.total>0)||ordered[0];
  const dueUpcoming=rr.filter(r=>r.status==='sent' && L.daysBetween(L.today(),r.inv.due_date)>=0)
    .sort((a,b)=>a.inv.due_date.localeCompare(b.inv.due_date)).slice(0,4);
  const recentPaid=rr.filter(r=>r.status==='paid'&&r.inv.paid_at).sort((a,b)=>String(b.inv.paid_at).localeCompare(String(a.inv.paid_at))).slice(0,2);
  const activity=[
    ...recentPaid.map(r=>({id:r.inv.id,text:'Payment recorded',note:r.inv.number+' · '+money(r.total,cur),date:r.inv.paid_at?.slice(0,10)||'',kind:'✓'})),
    ...dueUpcoming.map(r=>({id:r.inv.id,text:'Invoice due',note:r.inv.number+' · '+r.inv.client_name,date:r.inv.due_date,kind:'◷'})),
  ].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  const timeline=activity.map(x=>'<div class="electric-due"><span class="client-avatar" style="color:#202500;background:#d5fc0b;border:0">'+x.kind+'</span><div><a href="/invoices/'+x.id+'">'+esc(x.text)+'</a><small class="mut" style="display:block">'+esc(x.note)+'</small></div><small class="mut" style="margin-left:auto;white-space:nowrap">'+esc(x.date)+'</small></div>').join('')||
    '<p class="mut">No recent payments or upcoming published due dates.</p>';
  const body='<div class="wrap">'+flash(undefined,msg)+
    '<div class="electric-head"><div><h1>Good to see you, '+esc(u.business_name||u.email.split('@')[0])+'</h1><p>Here is your business at a glance. Values are from your invoices, not estimates.</p></div><div class="workspace-actions">'+
    '<form method="get"><select class="currency" name="currency" aria-label="Dashboard currency" onchange="this.form.submit()">'+currencies.map(c=>'<option value="'+esc(c)+'" '+(c===cur?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></form>'+
    '<a href="/insights" class="btn sec">Insights</a></div></div>'+
    '<div class="electric-grid"><main class="electric-core"><div class="electric-stats">'+statsHtml+'</div>'+
    '<div class="electric-middle"><section class="card electric-chart"><div class="electric-section-title"><h2>Collections Trend</h2>'+
    '<div class="electric-legend"><span>Collected</span><span>Issued / paid</span></div></div>'+graph+
    '<p class="mut" style="font-size:11px;margin:8px 0 0">Recorded monthly totals in '+esc(cur)+'. No projected revenue is included.</p></section>'+statusBlock+'</div>'+
    '<section class="card electric-recent" id="invoices"><div class="sectionhead"><div><h2>Recent Invoices</h2><small class="mut">Select View to update the invoice preview.</small></div><a href="/invoices" class="tablelink">View all →</a></div>'+
    '<div class="filters">'+filterButtons+'</div><div class="tw"><table><thead><tr><th>Invoice No.</th><th>Client</th><th>Amount</th><th>Status</th><th>Due date</th><th>Action</th></tr></thead><tbody id="electric-rows">'+invoiceRows+'</tbody></table></div>'+
    '<p class="empty" id="electric-empty" '+(ordered.length?'hidden':'')+'>No invoices match this status. <a href="/invoices">Open the invoice workspace</a>.</p></section>'+
    '<section class="card" style="padding:18px"><div class="electric-section-title"><h2>Payment Timeline</h2><a class="tablelink" href="/reminders">Reminders →</a></div>'+timeline+'</section></main>'+
    '<aside class="electric-right"><section class="card"><div class="electric-section-title"><h2>Invoice Preview</h2><span class="badge b-draft">Live data</span></div>'+
    '<label for="electric-picker">Select invoice</label><select class="electric-invoice-select" id="electric-picker">'+ordered.map(r=>
       '<option value="'+r.inv.id+'" '+(defaultInvoice&&r.inv.id===defaultInvoice.inv.id?'selected':'')+'>'+esc(r.inv.number+' · '+r.inv.client_name)+'</option>').join('')+'</select>'+
    '<div id="electric-preview-content" aria-live="polite" style="margin-top:15px"><div class="skeleton" style="height:300px"></div></div>'+
    '<div class="electric-quick-actions"><a id="electric-open" href="'+(defaultInvoice?'/invoices/'+defaultInvoice.inv.id:'/invoices')+'" class="btn sec">Open full invoice</a>'+
    '<a id="electric-review" href="'+(defaultInvoice?'/invoices/'+defaultInvoice.inv.id:'/invoices')+'" class="btn acc">Review invoice →</a></div>'+
    '<p class="electric-footer" style="margin-top:13px">Publishing is only available after reviewing the actual invoice. Preview does not change its status.</p></section>'+
    '<div style="margin-top:15px" class="card"><div class="electric-section-title"><h2>Quick Actions</h2></div>'+
    '<form method="post" action="/invoices/new"><button class="btn acc" style="width:100%">＋ New Invoice</button></form>'+
    '<a href="/invoices" class="btn sec" style="margin-top:10px;width:100%">All invoices</a>'+
    '<a href="/export/invoices.csv?currency='+encodeURIComponent(cur)+'" class="btn sec" style="margin-top:10px;width:100%">↓ Export CSV</a></div></aside></div></div>'+
    '<script>(function(){const picker=document.getElementById("electric-picker"),view=document.getElementById("electric-preview-content"),open=document.getElementById("electric-open"),review=document.getElementById("electric-review");let current=0;const escapeHtml=v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");const fmt=(c,cur)=>{try{return new Intl.NumberFormat(cur==="INR"?"en-IN":"en-US",{style:"currency",currency:cur}).format(c/100)}catch(e){return cur+" "+(c/100).toFixed(2)}};async function render(id){id=Number(id);if(!id)return;const n=++current;view.innerHTML="<div class=\\"skeleton\\" style=\\"height:280px\\"></div>";try{const r=await fetch("/api/invoices/"+id+"/preview");if(!r.ok)throw Error("Invoice not found");const d=await r.json();if(n!==current)return;open.href=review.href=d.edit_url;review.textContent=d.status==="draft"?"Review & publish →":"View invoice →";const details=d.items.map(x=>"<tr><td>"+escapeHtml(x.description)+"</td><td>"+escapeHtml(x.qty)+"</td><td class=\\"r\\">"+fmt(Math.round(x.qty*x.unit_cents),d.currency)+"</td></tr>").join("");view.innerHTML="<div class=\\"electric-paper\\"><div class=\\"electric-paper-top\\"><div><span class=\\"electric-paper-mark\\">▰</span><span class=\\"electric-paper-brand\\"> Fluxora</span><div class=\\"paper-muted\\">Invoice · "+escapeHtml(d.number)+"</div></div><span class=\\"badge b-"+escapeHtml(d.status)+"\\">"+escapeHtml(d.status)+"</span></div><div class=\\"paper-muted\\" style=\\"margin-top:17px\\">BILL TO</div><h3>"+escapeHtml(d.client_name)+"</h3><div class=\\"paper-muted\\">"+escapeHtml(d.client_email)+"</div><div class=\\"detail-pair\\" style=\\"font-size:11px\\"><span>Issued</span><b>"+escapeHtml(d.issued_date||"Not published")+"</b></div><div class=\\"detail-pair\\" style=\\"font-size:11px\\"><span>Due</span><b>"+escapeHtml(d.due_date)+"</b></div><table><thead><tr><th>Item</th><th>Qty</th><th class=\\"r\\">Amount</th></tr></thead><tbody>"+details+"</tbody></table><div class=\\"paper-total\\"><span>Total</span><span>"+fmt(d.total,d.currency)+"</span></div></div>"}catch(e){if(n===current)view.innerHTML="<p class=\\"mut\\">Invoice preview could not be loaded. <a href=\\"/invoices/"+id+"\\">Open invoice</a>.</p>"}}picker?.addEventListener("change",e=>render(e.target.value));document.querySelectorAll("[data-e-preview]").forEach(b=>b.addEventListener("click",()=>{picker.value=b.dataset.ePreview;render(b.dataset.ePreview);document.querySelector(".electric-right")?.scrollIntoView({behavior:"smooth",block:"nearest"})}));document.querySelectorAll("[data-e-filter]").forEach(b=>b.addEventListener("click",()=>{const filter=b.dataset.eFilter;document.querySelectorAll("[data-e-filter]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));let visible=0;document.querySelectorAll("#electric-rows tr").forEach(r=>{r.hidden=filter!=="all"&&r.dataset.eStatus!==filter;if(!r.hidden)visible++});document.getElementById("electric-empty").hidden=visible>0}));if(picker?.value)render(picker.value);})();</script>';
  return page('Dashboard',body,u);
}

// Analytics operate within a single currency. Never sum USD and INR without an exchange rate.
export function insightsPage(u: L.User, rows: Awaited<ReturnType<typeof L.listInvoices>>, selected?: string) {
  const currencies = [...new Set(['INR', ...rows.map(r => r.inv.currency)])].sort((a, b) => a === 'INR' ? -1 : b === 'INR' ? 1 : a.localeCompare(b));
  const cur = selected && currencies.includes(selected) ? selected : 'INR';
  const all = rows.filter(r => r.inv.currency === cur);
  const unpaid = all.filter(r => r.status === 'sent' || r.status === 'overdue');
  const paid = all.filter(r => r.status === 'paid');
  const draft = all.filter(r => r.status === 'draft');
  const total = (items: typeof rows) => items.reduce((n, r) => n + r.total, 0);
  // Existing MCP workflows can mark an unpublished draft paid. Do not
  // represent those payments as issued/public invoices.
  const published = all.filter(r => Boolean(r.inv.published_at));
  const publishedValue = total(published);
  const collected = total(paid);
  const outstanding = total(unpaid);
  const portfolioValue = total(all);
  const publishedPaid = published.filter(r => r.status === 'paid');
  const issuedCollectionRate = publishedValue > 0 ? Math.round(total(publishedPaid) / publishedValue * 100) : null;
  const portfolioPaymentRate = portfolioValue > 0 ? Math.round(collected / portfolioValue * 100) : 0;
  const overdue = unpaid.filter(r => r.status === 'overdue');
  const aging = [
    { name: 'Not due yet', matches: unpaid.filter(r => r.status === 'sent') },
    { name: '1–30 days overdue', matches: overdue.filter(r => L.daysBetween(r.inv.due_date, L.today()) <= 30) },
    { name: '31–60 days overdue', matches: overdue.filter(r => L.daysBetween(r.inv.due_date, L.today()) > 30 && L.daysBetween(r.inv.due_date, L.today()) <= 60) },
    { name: 'Over 60 days overdue', matches: overdue.filter(r => L.daysBetween(r.inv.due_date, L.today()) > 60) }
  ];
  const clients = new Map<string, { name: string; total: number; paid: number; unpaid: number; invoices: number }>();
  for (const r of all) {
    const key = r.inv.client_name.trim().toLocaleLowerCase();
    const item = clients.get(key) || { name: r.inv.client_name, total: 0, paid: 0, unpaid: 0, invoices: 0 };
    item.invoices += 1;
    item.total += r.total;
    if (r.status === 'paid') item.paid += r.total;
    if (r.status === 'sent' || r.status === 'overdue') item.unpaid += r.total;
    clients.set(key, item);
  }
  // Collections leaderboard: drafts are sales pipeline, not payments.
  // Only rank clients with recorded payments; this avoids putting ₹0-paid clients first.
  const leaders = [...clients.values()].filter(x => x.paid > 0)
    .sort((a,b) => b.paid - a.paid || a.name.localeCompare(b.name)).slice(0, 6);
  const biggest = Math.max(1, ...leaders.map(x => x.paid));
  const atRisk = overdue.slice().sort((a,b) => L.daysBetween(a.inv.due_date,L.today()) - L.daysBetween(b.inv.due_date,L.today())).reverse().slice(0,5);
  const fmt = (amount: number) => esc(money(amount, cur));
  const stat = (label: string, value: string, note: string) => '<div class="card" style="min-width:0"><span class="mut">'+esc(label)+'</span><h2 style="font-size:clamp(21px,2.3vw,32px);margin:9px 0;overflow-wrap:anywhere">'+value+'</h2><small class="mut">'+esc(note)+'</small></div>';
  const bar = (value: number, max: number, color: string) => '<div style="height:9px;border-radius:12px;background:color-mix(in srgb,var(--acc) 10%,var(--bg));overflow:hidden;margin-top:8px"><div style="width:'+Math.round(Math.min(1,value/Math.max(1,max))*100)+'%;height:100%;border-radius:12px;background:'+color+'"></div></div>';
  const agingHtml = aging.map(x => '<div style="margin:17px 0"><div style="display:flex;justify-content:space-between;gap:12px"><span>'+esc(x.name)+' <small class="mut">('+x.matches.length+')</small></span><b>'+fmt(total(x.matches))+'</b></div>'+bar(total(x.matches),Math.max(outstanding,1),'var(--ink)')+'</div>').join('');
  const leadersHtml = leaders.map((x,i) => '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline"><span><b style="color:var(--acc-ink);margin-right:7px">'+(i+1)+'.</b>'+esc(x.name)+'</span><b>'+fmt(x.paid)+'</b></div><small class="mut">'+x.invoices+' invoice(s) · '+fmt(x.total)+' total invoice value'+(x.unpaid ? ' · '+fmt(x.unpaid)+' outstanding' : '')+'</small>'+bar(x.paid,biggest,'var(--ink)')+'</div>').join('') || '<p class="mut">No payments recorded yet. Clients with drafts only are excluded from the collections ranking.</p>';
  const lastMonths=Array.from({length:6},(_,i)=>{
    const d=new Date();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-5+i);
    return {key:d.toISOString().slice(0,7),label:d.toLocaleString('en-IN',{month:'short',timeZone:'UTC'})};
  });
  // Recorded payment trend, not fabricated historic revenue or expected cash flow.
  const monthlyPaid=lastMonths.map(m=>total(paid.filter(r=>r.inv.paid_at?.slice(0,7)===m.key)));
  const maxMonthly=Math.max(1,...monthlyPaid);
  const monthlyBars='<div class="bar-chart">'+lastMonths.map((m,i)=>'<div class="bar-column"><div class="bar-track" title="'+esc(m.label+': '+money(monthlyPaid[i],cur))+'"><div class="bar-fill" style="height:'+(monthlyPaid[i]>0?Math.max(4,monthlyPaid[i]/maxMonthly*100):0)+'%"></div></div><small>'+esc(m.label)+'</small></div>').join('')+'</div>';
  const paidCount=paid.length,sentCount=all.filter(r=>r.status==='sent').length,overdueCount=overdue.length,draftCount=draft.length;
  const countTotal=Math.max(all.length,1);
  const p1=paidCount/countTotal*100,p2=(paidCount+sentCount)/countTotal*100,p3=(paidCount+sentCount+overdueCount)/countTotal*100;
  const donut='<div class="data-donut" style="--paid-percent:'+p1+'%;--sent-percent:'+p2+'%;--overdue-percent:'+p3+'%"><b>'+all.length+'</b></div><div class="mini-legend"><span><i style="background:var(--ok)"></i>Paid '+paidCount+'</span><span><i style="background:var(--warning)"></i>Sent '+sentCount+'</span><span><i style="background:var(--bad)"></i>Overdue '+overdueCount+'</span><span><i style="background:var(--line)"></i>Draft '+draftCount+'</span></div>';
  const dataVisuals='<div class="insight-grid"><section class="card"><h2>Payment collections by month</h2><p class="mut">Recorded payment dates · Last six months · '+esc(cur)+'</p>'+monthlyBars+'</section><section class="card"><h2>Invoice status distribution</h2><p class="mut">Actual statuses · '+all.length+' invoices</p>'+donut+'</section></div>';
  const riskHtml = atRisk.map(x => '<tr><td><a class="tablelink" href="/invoices/'+x.inv.id+'">'+esc(x.inv.client_name)+'</a><small class="mut" style="display:block">'+esc(x.inv.number)+'</small></td><td>'+esc(x.inv.due_date)+'</td><td>'+L.daysBetween(x.inv.due_date,L.today())+' days</td><td class="r">'+fmt(x.total)+'</td></tr>').join('') || '<tr><td colspan="4" class="mut">No overdue published invoices. Drafts are not counted as debt.</td></tr>';
  const selector = '<form method="get" style="display:flex;align-items:end;gap:10px"><label>Currency<select class="currency" name="currency" onchange="this.form.submit()">'+currencies.map(c=>'<option value="'+esc(c)+'" '+(c===cur?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label></form>';
  const body = '<div class="wrap"><div class="sectionhead"><div><h1>Financial insights</h1><p class="mut">Collection performance, payment aging and client concentration. Real invoice data, not AI estimates.</p></div><div style="display:flex;gap:10px;align-items:end;flex-wrap:wrap">'+selector+'<a class="btn acc" href="/export/invoices.csv?currency='+encodeURIComponent(cur)+'">↓ Export CSV</a></div></div>'
  + '<div class="insight-kpis">'+stat('Total invoice portfolio',fmt(portfolioValue),'All paid, published and draft invoices')+stat('Payments recorded',fmt(collected),portfolioPaymentRate+'% of total portfolio value')+stat('Outstanding receivables',fmt(outstanding),unpaid.length+' published unpaid invoices')+stat('Draft pipeline',fmt(total(draft)),draft.length+' unpublished drafts')+'</div>'
  + '<p class="mut" style="font-size:13px;margin:0 0 20px"><b>Issued collection rate:</b> '+(issuedCollectionRate===null?'Not available: no invoices have been published.':issuedCollectionRate+'% of '+fmt(publishedValue)+' published invoice value.')+' Paid invoices recorded before publishing count as payments, but not as issued invoice revenue. Drafts are potential business, not money owed.</p>'
  + dataVisuals
  + '<div class="insight-grid"><section class="card"><h2>Receivables aging</h2><p class="mut">Only published, unpaid invoices are included.</p>'+agingHtml+'</section><section class="card"><h2>Top paying clients</h2><p class="mut">Ranked by money received, not draft invoice value. Bar length represents collected payments.</p>'+leadersHtml+'</section></div>'
  + '<section class="card"><div class="sectionhead"><h2>Overdue priority list</h2><span class="badge b-overdue">'+overdue.length+' overdue</span></div><div class="tw"><table><thead><tr><th>Client</th><th>Due date</th><th>Overdue by</th><th class="r">Amount</th></tr></thead><tbody>'+riskHtml+'</tbody></table></div></section>'
  + '<p class="mut" style="font-size:12px">Insights are grouped by selected currency. Drafts are shown as potential pipeline, not money owed. CSV exports are private to your signed-in account.</p></div>';
  return page('Insights', body, u);
}


type UiRows = Awaited<ReturnType<typeof L.listInvoices>>;
export type ReminderHistory = {invoice_id:number;type:string;message:string;created_at:string;number:string;client_name:string};
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0].toUpperCase()).join('') || 'CL';
const billLink = (client: string) => '/clients/' + encodeURIComponent(client.trim().toLocaleLowerCase());
const uiEmpty = (heading: string, note: string, button?: string) =>
  '<div class="empty-state"><div class="blank-illustration">▤</div><h3>'+esc(heading)+'</h3><p>'+esc(note)+'</p>'+(button||'')+'</div>';

export function invoiceWorkspacePage(u: L.User, rows: UiRows) {
  const count = (status: string) => rows.filter(r => status==='all'||r.status===status).length;
  const filters = ['all','draft','sent','paid','overdue'].map(x =>
    '<button class="filter" type="button" data-filter="'+x+'" aria-pressed="'+(x==='all'?'true':'false')+'">'+x[0].toUpperCase()+x.slice(1)+' <span style="opacity:.7">'+count(x)+'</span></button>'
  ).join('');
  const tableRows = rows.map(r=>{
    const i=r.inv;
    const progress=r.status==='paid'?100:r.status==='overdue'?100:r.status==='draft'?8:Math.min(100,Math.max(5,Math.round(100*(1-L.daysBetween(L.today(),i.due_date)/30))));
    return '<tr class="invoice-row" data-status="'+r.status+'" data-client="'+esc(i.client_name)+'" data-email="'+esc(i.client_email)+'" data-number="'+esc(i.number)+'" data-total="'+esc(money(r.total,i.currency))+'" data-due="'+esc(i.due_date)+'" data-href="/invoices/'+i.id+'" data-amount="'+r.total+'">'+
      '<td><a class="tablelink" href="/invoices/'+i.id+'">'+esc(i.number)+'</a></td>'+
      '<td><div class="client-identity"><span class="client-avatar">'+esc(initials(i.client_name))+'</span><span><a href="'+billLink(i.client_name)+'">'+esc(i.client_name)+'</a><small class="mut" style="display:block">'+esc(i.client_email||'No billing email')+'</small></span></div></td>'+
      '<td style="font-weight:700;font-variant-numeric:tabular-nums">'+esc(money(r.total,i.currency))+'</td>'+
      '<td>'+esc(i.due_date)+'<div class="due-progress"><span style="width:'+progress+'%;background:'+(r.status==='overdue'?'var(--bad)':r.status==='paid'?'var(--ok)':'var(--mut)')+'"></span></div></td>'+
      '<td>'+badge(r.status)+'</td>'+
      '<td><button type="button" class="btn sec" data-preview>Preview</button></td></tr>';
  }).join('');
  const form = '<form action="/invoices/new" method="post"><button class="btn acc">＋ New invoice</button></form>';
  const body = '<div class="wrap"><div class="sectionhead workspace-head"><div><h1>Invoice workspace</h1><p>Manage every invoice, track due dates and preview details without leaving the table.</p></div><div class="workspace-actions"><a class="btn sec" href="/export/invoices.csv">↓ Export CSV</a>'+form+'</div></div>'+
    '<section class="card workspace-card"><div class="workspace-toolbar"><div class="sectionhead"><div><h2>All invoices <span class="badge b-draft">'+rows.length+'</span></h2><p class="mut" style="font-size:12px;margin:4px 0">All amounts retain their original invoice currency.</p></div><div class="workspace-actions"><input class="search" id="work-search" aria-label="Search invoices" placeholder="Search invoice, client or email"><select id="sort-invoices" style="width:auto" aria-label="Sort invoices"><option value="newest">Newest first</option><option value="amount">Highest amount</option><option value="due">Due date</option><option value="client">Client A–Z</option></select></div></div><div class="filters">'+filters+'</div></div>'+
    '<div class="tw"><table><thead><tr><th>Invoice</th><th>Client</th><th>Amount</th><th>Due date</th><th>Status</th><th></th></tr></thead><tbody id="work-rows">'+tableRows+'</tbody></table></div>'+
    '<div id="work-empty" '+(rows.length?'hidden':'')+'>'+uiEmpty('No matching invoices','Try another filter or create your first invoice',form)+'</div></section>'+
    '<div class="invoice-drawer" id="invoice-drawer" hidden><div class="invoice-drawer-overlay" id="drawer-overlay"></div><section class="invoice-drawer-panel" role="dialog" aria-modal="true" aria-label="Invoice preview"><div class="drawer-top"><span class="drawer-label">Quick preview</span><button id="drawer-close" type="button" class="icon-btn" aria-label="Close preview">×</button></div><span class="drawer-label" id="drawer-number"></span><div class="drawer-value" id="drawer-value"></div><div class="detail-pair"><span>Client</span><strong id="drawer-client"></strong></div><div class="detail-pair"><span>Billing email</span><span id="drawer-email"></span></div><div class="detail-pair"><span>Due date</span><span id="drawer-due"></span></div><div class="detail-pair"><span>Status</span><span id="drawer-status"></span></div><a class="btn acc" id="drawer-edit" style="margin-top:23px;width:100%" href="#">Open full invoice →</a></section></div></div>'+
    '<script>(function(){let active="all";const body=document.getElementById("work-rows"),all=[...body.querySelectorAll("tr")];function apply(){const q=document.getElementById("work-search").value.toLowerCase(),sort=document.getElementById("sort-invoices").value;let filtered=all.filter(x=>(active==="all"||x.dataset.status===active)&&x.textContent.toLowerCase().includes(q));filtered.sort((a,b)=>sort==="amount"?Number(b.dataset.amount)-Number(a.dataset.amount):sort==="due"?a.dataset.due.localeCompare(b.dataset.due):sort==="client"?a.dataset.client.localeCompare(b.dataset.client):Number(b.dataset.href.split("/").pop())-Number(a.dataset.href.split("/").pop()));all.forEach(x=>x.hidden=true);filtered.forEach(x=>{x.hidden=false;body.append(x)});document.getElementById("work-empty").hidden=filtered.length>0}document.getElementById("work-search").addEventListener("input",apply);document.getElementById("sort-invoices").addEventListener("change",apply);document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{active=b.dataset.filter;document.querySelectorAll("[data-filter]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));apply()}));const drawer=document.getElementById("invoice-drawer");function close(){drawer.hidden=true;document.body.style.overflow=""}document.getElementById("drawer-overlay").addEventListener("click",close);document.getElementById("drawer-close").addEventListener("click",close);body.addEventListener("click",e=>{const button=e.target.closest("[data-preview]");if(!button)return;const r=button.closest("tr");for(const field of ["number","client","email","due","status"]){document.getElementById("drawer-"+field).textContent=r.dataset[field]}document.getElementById("drawer-value").textContent=r.dataset.total;document.getElementById("drawer-edit").href=r.dataset.href;drawer.hidden=false;document.body.style.overflow="hidden"});})();</script>';
  return page('Invoices',body,u);
}

export function remindersPage(u: L.User, rows: UiRows, view: string, history: ReminderHistory[] = []) {
  const now=L.today();
  const published=rows.filter(r=>r.inv.status==='sent');
  const overdue=rows.filter(r=>r.status==='overdue').sort((a,b)=>a.inv.due_date.localeCompare(b.inv.due_date));
  const noEmail=published.filter(r=>!r.inv.client_email.trim());
  const draftMessages=rows.filter(r=>r.inv.status==='draft'&&r.inv.custom_reminder.trim());
  const draftNoMessage=rows.filter(r=>r.inv.status==='draft'&&!r.inv.custom_reminder.trim());
  type Moment={date:string;title:string;phase:'before'|'due'|'late';row:UiRows[number]};
  const moments:Moment[]=published.filter(r=>r.inv.client_email.trim()).flatMap(row=>[
    {date:L.addDays(row.inv.due_date,-3),title:'3 days before due',phase:'before' as const,row},
    {date:row.inv.due_date,title:'Due date',phase:'due' as const,row},
    {date:L.addDays(row.inv.due_date,7),title:'7 days after due',phase:'late' as const,row},
  ]);
  const upcoming=moments.filter(m=>m.date>=now).sort((a,b)=>a.date.localeCompare(b.date));
  const upcomingWeek=upcoming.filter(m=>L.daysBetween(now,m.date)<=7);
  const events=new Map<string,ReminderHistory[]>();
  for(const h of history){const key=String(h.invoice_id);const saved=events.get(key)||[];saved.push(h);events.set(key,saved)}
  const taskRows=upcoming.slice(0,16);
  const fmtDate=(d:string)=>new Date(d+'T00:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const rowLink=(r:UiRows[number],caption='Open invoice')=>'<a href="/invoices/'+r.inv.id+'" class="btn sec reminder-open">'+caption+' →</a>';
  const item=(r:UiRows[number],tag:string,description:string,kind:string)=>'<article class="reminder-item"><div class="reminder-symbol '+kind+'">'+(kind==='danger'?'!':kind==='ready'?'✓':kind==='muted'?'✎':'◷')+'</div><div class="reminder-item-main"><b>'+esc(r.inv.client_name)+'</b><span>'+esc(r.inv.number)+' · '+esc(money(r.total,r.inv.currency))+'</span><small>'+esc(description)+'</small></div><div class="reminder-item-action"><span class="reminder-tag '+kind+'">'+esc(tag)+'</span>'+rowLink(r)+'</div></article>';
  const actionItems=[
    ...overdue.map(r=>item(r,'Overdue','Due '+fmtDate(r.inv.due_date)+'. This is an unpaid published invoice.','danger')),
    ...noEmail.map(r=>item(r,'Email missing','Add a client email to enable reminder delivery attempts.','ready')),
    ...draftMessages.map(r=>item(r,'Draft · inactive','Reminder text saved, but publishing is required before follow-ups can run.','muted'))
  ];
  const needAttention=overdue.length+noEmail.length+draftMessages.length;
  const summary='<div class="reminder-summary">'+
    '<div class="card reminder-metric"><div class="metric-icon attention">!</div><div class="metric-label">Needs attention</div><strong>'+needAttention+'</strong><small>Overdue, missing email, or saved draft messages</small></div>'+
    '<div class="card reminder-metric"><div class="metric-icon upcoming">◷</div><div class="metric-label">Next 7 days</div><strong>'+upcomingWeek.length+'</strong><small>Reminder dates, not confirmed sends</small></div>'+
    '<div class="card reminder-metric"><div class="metric-icon draft">▤</div><div class="metric-label">Unpublished invoices</div><strong>'+rows.filter(r=>r.status==='draft').length+'</strong><small>Drafts do not trigger reminders</small></div>'+
    '<div class="card reminder-metric"><div class="metric-icon sent">✉</div><div class="metric-label">Email service</div><strong class="metric-word">'+(process.env.RESEND_API_KEY?'Configured':'Not configured')+'</strong><small>'+(process.env.RESEND_API_KEY?'Delivery still depends on the scheduled job':'Reminder dates appear, but no emails are sent')+'</small></div>'+
    '</div>';
  const intro='<div class="reminder-intro"><div><span class="reminder-eyebrow">COLLECTION WORKSPACE</span><h1>Payment reminders</h1><p>Know who needs a follow-up, which dates are coming up, and whether a reminder was sent.</p></div><div class="reminder-intro-actions"><a class="btn sec" href="/invoices">Manage invoices →</a><a class="btn sec" href="/insights">View overdue amounts →</a></div></div>';
  const explanation='<div class="reminder-explainer"><div class="reminder-explainer-icon">i</div><div><strong>How reminders work</strong><p>Publish an invoice and add a client email. Fluxora checks for reminder dates <b>3 days before</b>, <b>on the due date</b>, and <b>7 days after</b>. A reminder is sent only if the scheduled job runs and an email provider is configured. Draft invoices never send reminders.</p></div></div>';
  const attention='<section class="card reminder-panel"><div class="reminder-panel-heading"><div><span class="reminder-eyebrow">01 · ACTION REQUIRED</span><h2>Needs your attention</h2><p>Start here to resolve invoices that need a decision.</p></div><span class="reminder-count">'+needAttention+'</span></div>'+
    (actionItems.length?'<div class="reminder-item-stack">'+actionItems.slice(0,14).join('')+'</div>':
    '<div class="reminder-empty"><div class="reminder-empty-icon">✓</div><strong>Nothing needs your attention</strong><p>There are no overdue published invoices, missing billing emails, or draft reminders waiting to be activated.</p></div>')+
    (actionItems.length>14?'<p class="mut" style="font-size:12px;margin-top:13px">Showing 14 of '+actionItems.length+' items. Open the invoice workspace for the full list.</p>':'')+'</section>';
  const upcomingItems=taskRows.map(m=>{
    const diff=L.daysBetween(now,m.date);
    const when=diff===0?'Today':diff===1?'Tomorrow':diff<=7?'In '+diff+' days':fmtDate(m.date);
    return '<article class="reminder-item"><div class="reminder-date"><span>'+esc(m.date.slice(8))+'</span><small>'+esc(new Date(m.date+'T00:00:00Z').toLocaleString('en-IN',{month:'short',timeZone:'UTC'}))+'</small></div>'+
      '<div class="reminder-item-main"><b>'+esc(m.row.inv.client_name)+'</b><span>'+esc(m.row.inv.number)+' · '+esc(money(m.row.total,m.row.inv.currency))+'</span><small>'+esc(m.title)+' · '+esc(when)+'</small></div>'+
      '<div class="reminder-item-action"><span class="reminder-tag '+(diff===0?'ready':'muted')+'">'+(diff===0?'Today':'Upcoming')+'</span>'+rowLink(m.row)+'</div></article>';
  }).join('');
  const upcomingPanel='<section class="card reminder-panel"><div class="reminder-panel-heading"><div><span class="reminder-eyebrow">02 · NEXT STEPS</span><h2>Upcoming reminders</h2><p>These are planned reminder dates, not evidence that an email has been delivered.</p></div><span class="reminder-count">'+upcoming.length+'</span></div>'+
   (upcomingItems?'<div class="reminder-item-stack">'+upcomingItems+'</div>':
   '<div class="reminder-empty"><div class="reminder-empty-icon">◷</div><strong>No upcoming reminders</strong><p>Publish an invoice with a client email to see upcoming follow-up dates.</p></div>')+
   (upcoming.length>16?'<p class="mut" style="font-size:12px;margin-top:13px">Showing the next 16 of '+upcoming.length+' reminder dates.</p>':'')+'</section>';
  const orderedHistory=history.slice(0,20);
  const historyPanel='<section class="card reminder-panel"><div class="reminder-panel-heading"><div><span class="reminder-eyebrow">03 · ACTIVITY</span><h2>Reminder history</h2><p>Recorded results from the reminder service.</p></div><span class="reminder-count">'+history.length+'</span></div>'+
   (orderedHistory.length?'<div class="reminder-item-stack">'+orderedHistory.map(h=>{
     const failed=h.type==='reminder_error',emailed=h.message.startsWith('Reminder emailed'),skipped=h.message.includes('not emailed');
     const label=failed?'Failed':emailed?'Emailed':skipped?'Not sent':'Logged';
     const status=failed?'danger':emailed?'success':'muted';
     return '<article class="reminder-item"><div class="reminder-symbol '+status+'">'+(emailed?'✓':failed?'!':'i')+'</div><div class="reminder-item-main"><b>'+esc(h.client_name)+'</b><span>'+esc(h.number)+' · '+esc(h.created_at.slice(0,16).replace('T',' '))+' UTC</span><small>'+esc(h.message)+'</small></div><div class="reminder-item-action"><span class="reminder-tag '+status+'">'+label+'</span><a class="btn sec reminder-open" href="/invoices/'+h.invoice_id+'">View →</a></div></article>';
   }).join('')+'</div>':
   '<div class="reminder-empty"><div class="reminder-empty-icon">✉</div><strong>No reminder attempts recorded</strong><p>Results will appear here after the reminder job processes an eligible date.</p></div>')+'</section>';
  const steps='<section class="card reminder-guide"><div class="reminder-panel-heading"><div><span class="reminder-eyebrow">QUICK GUIDE</span><h2>Three steps to activate reminders</h2></div></div>'+
    '<div class="reminder-step"><span>1</span><div><strong>Create and review</strong><p>Add the client, amount, due date, and billing email.</p></div></div>'+
    '<div class="reminder-step"><span>2</span><div><strong>Publish the invoice</strong><p>Draft invoices are private and never trigger reminders.</p></div></div>'+
    '<div class="reminder-step"><span>3</span><div><strong>Check delivery history</strong><p>Scheduled runs require a working reminder job and email provider.</p></div></div>'+
    '<a href="/invoices" class="btn acc" style="width:100%;margin-top:13px">Open invoice workspace →</a></section>';
  const firstDay=new Date(now.slice(0,7)+'-01T00:00:00Z');
  const days=new Date(Date.UTC(firstDay.getUTCFullYear(),firstDay.getUTCMonth()+1,0)).getUTCDate();
  const blanks=firstDay.getUTCDay();
  const cells=Array.from({length:blanks},()=>'<div aria-hidden="true"></div>').concat(Array.from({length:days},(_,i)=>{
    const date=now.slice(0,7)+'-'+String(i+1).padStart(2,'0');
    const onDate=moments.filter(m=>m.date===date);
    return '<div class="reminder-calendar-day '+(date===now?'today':'')+'" '+(onDate.length?'data-events="true"':'')+'><b>'+String(i+1)+'</b>'+onDate.slice(0,2).map(m=>
      '<a href="/invoices/'+m.row.inv.id+'" title="'+esc(m.row.inv.client_name+' · '+m.title)+'">'+esc(m.row.inv.client_name)+'</a>').join('')+
      (onDate.length>2?'<small>+'+(onDate.length-2)+' more</small>':'')+'</div>';
  })).join('');
  const calendar='<section class="card reminder-panel"><div class="reminder-panel-heading"><div><span class="reminder-eyebrow">MONTHLY VIEW</span><h2>'+esc(firstDay.toLocaleString('en-IN',{month:'long',year:'numeric',timeZone:'UTC'}))+'</h2><p>Reminder dates for published, unpaid invoices with a client email.</p></div></div>'+
    '<div class="reminder-calendar">'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>'<div class="reminder-calendar-week">'+x+'</div>').join('')+cells+'</div></section>';
  const main=view==='calendar'?calendar:attention+upcomingPanel;
  const tabs='<div class="reminder-view-tabs" aria-label="Reminder view"><a href="/reminders?view=list" class="'+(view==='calendar'?'':'active')+'">☷ Simple view</a><a href="/reminders?view=calendar" class="'+(view==='calendar'?'active':'')+'">▦ Calendar view</a></div>';
  const html='<div class="wrap reminder-page">'+intro+summary+explanation+tabs+
    '<div class="reminder-layout"><main class="reminder-main">'+main+historyPanel+'</main><aside class="reminder-aside">'+steps+
    '<section class="card reminder-guide"><div class="reminder-panel-heading"><div><span class="reminder-eyebrow">AT A GLANCE</span><h2>Invoice readiness</h2></div></div>'+
    '<div class="reminder-readiness"><span>Published with email</span><strong>'+published.filter(r=>r.inv.client_email.trim()).length+'</strong></div>'+
    '<div class="reminder-readiness"><span>Published without email</span><strong>'+noEmail.length+'</strong></div>'+
    '<div class="reminder-readiness"><span>Drafts with saved message</span><strong>'+draftMessages.length+'</strong></div>'+
    '<div class="reminder-readiness"><span>Other drafts</span><strong>'+draftNoMessage.length+'</strong></div></section></aside></div></div>';
  return page('Reminders',html,u);
}

export function clientsPage(u: L.User, rows: UiRows) {
  const clients=new Map<string,{name:string;email:string;rows:UiRows}>();
  for(const r of rows){const key=r.inv.client_name.trim().toLocaleLowerCase();if(!key)continue;const c=clients.get(key)||{name:r.inv.client_name,email:r.inv.client_email,rows:[]};c.rows.push(r);if(!c.email)c.email=r.inv.client_email;clients.set(key,c)}
  const total=(rs:UiRows)=>rs.reduce((n,r)=>n+r.total,0);
  const cards=[...clients.values()].sort((a,b)=>a.name.localeCompare(b.name)).map(c=>{
    const paid=total(c.rows.filter(r=>r.status==='paid')),unpaid=total(c.rows.filter(r=>r.status==='sent'||r.status==='overdue'));
    const currencies=[...new Set(c.rows.map(r=>r.inv.currency))];
    const display=(amount:number)=>currencies.length===1?money(amount,currencies[0]):'Multiple currencies';
    return '<a class="card client-card" href="'+billLink(c.name)+'"><span class="client-avatar" style="height:48px;width:48px;font-size:14px">'+esc(initials(c.name))+'</span><h2>'+esc(c.name)+'</h2><p class="mut" style="font-size:12px">'+esc(c.email||'No email provided')+'</p><div class="client-stats"><div><span>Invoices</span><b>'+c.rows.length+'</b></div><div><span>Paid</span><b>'+esc(display(paid))+'</b></div><div><span>Outstanding</span><b>'+esc(display(unpaid))+'</b></div></div></a>';
  }).join('');
  return page('Clients','<div class="wrap"><div class="sectionhead workspace-head"><div><h1>Clients</h1><p>Profiles and payment history for every client on your invoices.</p></div><a class="btn sec" href="/invoices">View invoices →</a></div><div class="sectionhead"><h2>'+clients.size+' client profiles</h2><input id="client-search" style="max-width:280px" placeholder="Search clients" aria-label="Search clients"></div><div class="client-grid" id="client-grid">'+(cards||uiEmpty('No clients yet','Create an invoice to start your client directory.'))+'</div><p class="mut" id="client-empty" hidden>No clients match your search.</p></div><script>document.getElementById("client-search").addEventListener("input",e=>{let n=0;document.querySelectorAll(".client-card").forEach(c=>{c.hidden=!c.textContent.toLowerCase().includes(e.target.value.toLowerCase());if(!c.hidden)n++});document.getElementById("client-empty").hidden=!!n});</script>',u);
}

export function clientDetailPage(u: L.User, rows: UiRows, key: string) {
  const invoices=rows.filter(r=>r.inv.client_name.trim().toLocaleLowerCase()===key.toLocaleLowerCase());
  if(!invoices.length)return page('Client profile','<div class="wrap">'+uiEmpty('Client not found','This client is not part of your invoice account.','<a class="btn sec" href="/clients">All clients</a>')+'</div>',u);
  const name=invoices[0].inv.client_name;
  const currency=[...new Set(invoices.map(r=>r.inv.currency))];
  const single=currency.length===1;
  const total=(rs:UiRows)=>rs.reduce((n,r)=>n+r.total,0);
  const fmt=(v:number)=>single?money(v,currency[0]):'Mixed currencies';
  const paid=invoices.filter(r=>r.status==='paid'),unpaid=invoices.filter(r=>r.status==='sent'||r.status==='overdue');
  const detail='<div class="insight-kpis"><div class="card"><span class="mut">Total invoices</span><h2 style="font-size:29px">'+invoices.length+'</h2></div><div class="card"><span class="mut">Total billed (including drafts)</span><h2 style="font-size:25px">'+esc(fmt(total(invoices)))+'</h2></div><div class="card"><span class="mut">Payments recorded</span><h2 style="font-size:25px">'+esc(fmt(total(paid)))+'</h2></div><div class="card"><span class="mut">Published outstanding</span><h2 style="font-size:25px">'+esc(fmt(total(unpaid)))+'</h2></div></div>';
  const table=invoices.map(r=>'<tr><td><a class="tablelink" href="/invoices/'+r.inv.id+'">'+esc(r.inv.number)+'</a></td><td>'+esc(r.inv.due_date)+'</td><td>'+badge(r.status)+'</td><td class="r">'+esc(money(r.total,r.inv.currency))+'</td></tr>').join('');
  const history=invoices.slice(0,6).map(r=>'<div class="timeline-entry"><h3><a class="tablelink" href="/invoices/'+r.inv.id+'">'+esc(r.inv.number)+'</a> '+badge(r.status)+'</h3><p>'+esc(r.inv.created_at.slice(0,10))+' · '+esc(money(r.total,r.inv.currency))+'</p></div>').join('');
  const collectionMonths=Array.from({length:6},(_,i)=>{const d=new Date();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-5+i);return {key:d.toISOString().slice(0,7),label:d.toLocaleString('en-IN',{month:'short',timeZone:'UTC'})}});
  const collections=collectionMonths.map(m=>total(paid.filter(r=>r.inv.paid_at?.slice(0,7)===m.key)));
  const maxCollection=Math.max(1,...collections);
  const profileChart='<section class="card"><h2>Payment activity</h2><p class="mut">Recorded payments · Last six months</p><div class="bar-chart">'+collectionMonths.map((m,i)=>'<div class="bar-column"><div class="bar-track" title="'+esc(m.label+': '+fmt(collections[i]))+'"><div class="bar-fill" style="height:'+(collections[i]?Math.max(4,collections[i]/maxCollection*100):0)+'%"></div></div><small>'+esc(m.label)+'</small></div>').join('')+'</div></section>';
  return page('Client profile','<div class="wrap"><a class="tablelink" href="/clients">← All clients</a><div class="sectionhead workspace-head" style="margin-top:16px"><div><span class="client-avatar" style="height:50px;width:50px;font-size:15px">'+esc(initials(name))+'</span><h1 style="margin-top:12px">'+esc(name)+'</h1><p>'+esc(invoices[0].inv.client_email||'No billing email')+'</p></div><a class="btn sec" href="/invoices">Invoice workspace</a></div>'+detail+'<div class="insight-grid"><section class="card"><h2>Invoice history</h2><div class="tw"><table><thead><tr><th>Invoice</th><th>Due</th><th>Status</th><th class="r">Amount</th></tr></thead><tbody>'+table+'</tbody></table></div></section><section class="card"><h2>Recent billing activity</h2><div class="timeline">'+history+'</div></section></div>'+profileChart+'</div>',u);
}

export async function editorPage(u: L.User, inv: L.Invoice, base: string, err?: string, msg?: string) {
  const [items, ev] = await Promise.all([L.itemsOf(inv.id), L.eventsOf(inv.id)]), st = L.statusOf(inv);
  const row = (d = '', q: number | string = 1, p: number | string = '') => `<tr class="li"><td><input name="description" value="${esc(d)}" placeholder="Description" required></td><td><input name="qty" type="number" step="any" min="0" value="${q}" style="width:80px" required></td><td><input name="unit_price" type="number" step="0.01" min="0" value="${p}" style="width:120px" required></td><td class="r amt">0.00</td><td><button type="button" class="btn bad" onclick="this.closest('tr').remove();calc()">×</button></td></tr>`;
  const pub = `${base}/i/${inv.slug}`;
  return page(inv.number, `<div class="wrap">${flash(err, msg)}
<div class="bar"><h1 style="margin-right:auto">${esc(inv.number)} ${badge(st)}</h1>
<a class="btn sec" href="#invoice-editor">Edit Invoice</a>
${inv.status === 'draft' ? `<form method="post" action="/invoices/${inv.id}/publish"><button class="btn acc">Publish</button></form>` : `<a class="btn sec" href="${pub}" target="_blank">Open public page</a>`}
<form method="post" action="/invoices/${inv.id}/duplicate"><button class="btn sec" type="submit">⧉ Duplicate as draft</button></form>
${inv.status !== 'paid' && inv.status !== 'draft' ? `<form method="post" action="/invoices/${inv.id}/paid"><button class="btn">Mark as paid</button></form>` : ''}</div>
${inv.client_claimed_paid_at && st !== 'paid' ? `<div class="ok">Your client clicked "I've paid" on ${ts(inv.client_claimed_paid_at)}. Confirm once the money arrives, then mark it paid.</div>` : ''}
<div class="editor-layout"><form method="post" action="/invoices/${inv.id}" class="card" id="invoice-editor"><div class="sectionhead"><div><h2>Invoice details</h2><p class="mut" style="font-size:12px;margin:5px 0 0">Edit values on the left. Preview updates automatically.</p></div><span class="badge b-draft">Live editing</span></div><div class="row"><div><label>Client name</label><input name="client_name" value="${esc(inv.client_name)}" required></div><div><label>Client email (for reminders)</label><input name="client_email" type="email" value="${esc(inv.client_email)}"></div></div>
<div class="row"><div><label>Currency (INR ₹ by default)</label><input name="currency" value="${esc(inv.currency)}" maxlength="3" required></div><div><label>Due date</label><input name="due_date" type="date" value="${inv.due_date}" required></div></div>
<div class="tw"><table><thead><tr><th>Description</th><th>Qty</th><th>Unit price (₹ for INR invoices)</th><th class="r">Amount</th><th></th></tr></thead><tbody id="rows">${items.map(i => row(i.description, i.qty, (i.unit_cents / 100).toFixed(2))).join('') || row()}</tbody></table></div>
<p><button type="button" class="btn sec" onclick="document.getElementById('rows').insertAdjacentHTML('beforeend',document.getElementById('tpl').innerHTML)">Add line</button></p>
<p class="r big" id="total"></p><div class="row"><div><label>Notes shown on the invoice</label><textarea name="notes" rows="3">${esc(inv.notes)}</textarea></div></div>

<button class="btn acc" type="submit">Save invoice</button></form>
<aside class="card editor-preview"><div class="sectionhead"><div><h2>Live invoice preview</h2><p class="mut" style="font-size:12px;margin:4px 0 0">A4-style preview · Updates while typing</p></div><span class="badge b-draft">Preview</span></div><div class="invoice-paper"><div class="paper-top"><div><div class="paper-biz">${esc(u.business_name||'Fluxora')}</div><div class="paper-muted">Invoice issued from Fluxora</div></div><div style="text-align:right"><strong>INVOICE</strong><div class="paper-muted">${esc(inv.number)}</div></div></div><div class="paper-muted">BILL TO</div><h3 id="pv-client" style="margin:5px 0 3px;font-size:16px">${esc(inv.client_name)}</h3><div class="paper-muted" id="pv-email">${esc(inv.client_email)}</div><div style="display:flex;justify-content:space-between;gap:8px;margin:28px 0 10px;font-size:11px"><div><span class="paper-muted">STATUS</span><br><b>${esc(st.toUpperCase())}</b></div><div style="text-align:right"><span class="paper-muted">DUE DATE</span><br><b id="pv-due">${esc(inv.due_date)}</b></div></div><table><thead><tr><th>Description</th><th>Qty</th><th class="r">Amount</th></tr></thead><tbody id="pv-items"></tbody></table><div style="margin-top:24px;border-top:2px solid #1a2c22;padding-top:14px;text-align:right"><div class="paper-muted">TOTAL AMOUNT</div><div class="paper-total" id="pv-total">${money(L.totalCents(items),inv.currency)}</div></div><div class="paper-muted" id="pv-notes" style="margin-top:22px;white-space:pre-wrap">${esc(inv.notes)}</div></div><p class="mut" style="font-size:11px;margin:12px 0 0">Preview is illustrative. Save changes before publishing or printing the public invoice.</p></aside></div>
<template id="tpl">${row()}</template>
<div class="card"><h2>Reminder email</h2><p class="mut">Sent automatically 3 days before the due date, on the due date, and 7 days after. Leave blank to use the default text. Ask Claude to write one for you.</p>
<form method="post" action="/invoices/${inv.id}/reminder"><textarea name="message" rows="4">${esc(inv.custom_reminder)}</textarea><p><button class="btn sec">Save reminder message</button></p></form></div>
<div class="card"><h2>Activity</h2><ul class="tl">${ev.map(e => `<li>${esc(e.message)}<time>${ts(e.created_at)}</time></li>`).join('')}</ul></div>
<form method="post" action="/invoices/${inv.id}/delete" onsubmit="return confirm('Delete this invoice permanently?')"><button class="btn bad">Delete invoice</button></form></div>
<script>function calc(){let t=0;document.querySelectorAll('#rows .li').forEach(r=>{const q=parseFloat(r.querySelector('[name=qty]').value)||0,p=parseFloat(r.querySelector('[name=unit_price]').value)||0,a=Math.round(q*Math.round(p*100))/100;r.querySelector('.amt').textContent=a.toFixed(2);t+=Math.round(q*Math.round(p*100))});const c=document.querySelector('[name=currency]').value||'INR';let s;try{s=new Intl.NumberFormat(c==='INR'?'en-IN':'en-US',{style:'currency',currency:c}).format(t/100)}catch(e){s=(t/100).toFixed(2)}document.getElementById('total').textContent='Total '+s;document.getElementById('pv-total').textContent=s;const name=document.querySelector('[name=client_name]'),email=document.querySelector('[name=client_email]'),due=document.querySelector('[name=due_date]'),notes=document.querySelector('[name=notes]');document.getElementById('pv-client').textContent=name.value||'Client name';document.getElementById('pv-email').textContent=email.value;document.getElementById('pv-due').textContent=due.value||'Not set';document.getElementById('pv-notes').textContent=notes.value;const body=document.getElementById('pv-items');body.replaceChildren();document.querySelectorAll('#rows .li').forEach(r=>{const tr=document.createElement('tr');const desc=document.createElement('td'),qty=document.createElement('td'),amount=document.createElement('td');desc.textContent=r.querySelector('[name=description]').value||'Service';qty.textContent=r.querySelector('[name=qty]').value||'0';amount.className='r';amount.textContent=r.querySelector('.amt').textContent;tr.append(desc,qty,amount);body.append(tr)})}
document.addEventListener('input',calc);document.getElementById('rows').addEventListener('click',()=>requestAnimationFrame(calc));calc();</script>`, u);
}

export async function publicPage(inv: L.Invoice, owner: L.User) {
  const items = await L.itemsOf(inv.id), total = L.totalCents(items), st = L.statusOf(inv);
  return page(`Invoice ${inv.number} from ${owner.business_name}`, `<div class="inv"><div class="bar"><h1 style="margin-right:auto">Invoice ${esc(inv.number)}</h1>${badge(st)}</div>
<p><b>${esc(owner.business_name || owner.email)}</b><br><span class="mut">Billed to</span> <b>${esc(inv.client_name)}</b>${inv.client_email ? `<br><span class="mut">${esc(inv.client_email)}</span>` : ''}</p>
<p class="mut">Issued ${(inv.published_at || inv.created_at).slice(0, 10)} · Due <b style="color:var(--ink)">${inv.due_date}</b></p>
<div class="tw"><table><thead><tr><th>Description</th><th class="r">Qty</th><th class="r">Unit price</th><th class="r">Amount</th></tr></thead><tbody>${items.map(i => `<tr><td>${esc(i.description)}</td><td class="r">${i.qty}</td><td class="r">${money(i.unit_cents, inv.currency)}</td><td class="r">${money(Math.round(i.qty * i.unit_cents), inv.currency)}</td></tr>`).join('')}</tbody></table></div>
<p class="r">Total due</p><p class="r big" style="margin-top:0">${money(total, inv.currency)}</p>
${inv.notes ? `<p class="mut" style="white-space:pre-wrap">${esc(inv.notes)}</p>` : ''}
${st === 'paid' ? `<div class="ok">Paid. Thank you!</div>` : `<h2>How to pay</h2><div class="pay">${esc(owner.payment_instructions || 'Reply to the email you received and we will share payment details.')}</div>
<form method="post" action="/i/${inv.slug}/claim" class="noprint" style="margin-top:14px">${inv.client_claimed_paid_at ? `<div class="ok">Thanks, we've been told you've paid and will confirm shortly.</div>` : `<button class="btn acc">I've paid this invoice</button>`}</form>`}
<p class="noprint"><button class="btn sec" onclick="window.print()">Print or save as PDF</button></p></div>`, undefined, true);
}

export function connectPage(u: L.User, base: string) {
  const url = `${base}/mcp/v2/${u.mcp_token}`;
  return page('Connect to Claude', `<div class="wrap"><h1>Connect to Claude</h1>
<div class="card"><h2>Your private connector URL</h2><code class="url" id="u">${esc(url)}</code><button class="btn" onclick="navigator.clipboard.writeText(document.getElementById('u').textContent).then(()=>this.textContent='Copied')">Copy URL</button>
<form method="post" action="/connect/rotate" onsubmit="return confirm('Rotate connector token? Existing Claude connections will stop working.')"><p><button class="btn bad">Rotate token</button></p></form><p class="mut">This is the updated v2 MCP endpoint. Remove the old Fluxora connector from Claude, add a new custom connector using this URL, then open a new Claude chat. Treat this URL like a password: anyone with it can access your invoices.</p></div>
<div class="card"><h2>Set up in 4 steps</h2><ol><li>Open <b>claude.ai</b> → <b>Settings</b> → <b>Connectors</b>.</li><li>Click <b>Add custom connector</b>.</li><li>Name it <b>Fluxora</b>, paste the URL above, and click <b>Add</b>. No sign-in is needed.</li><li>In a new chat, switch the Fluxora connector on and try the prompts below.</li></ol></div>
<div class="card"><h2>Try asking Claude</h2><ul><li>"Invoice Acme Corp (ap@acme.com) for 3 days of UI design at $400/day plus $150 hosting, due in 14 days."</li><li>"Which of my invoices are overdue and how much am I owed in total?"</li><li>"Write a polite but firm reminder for the Acme invoice and save it."</li><li>"Mark the Globex invoice as paid."</li></ul></div></div>`, u);
}

export function settingsPage(u: L.User, msg?: string, err?: string) {
  return page('Settings', `<div class="wrap" style="max-width:640px"><h1>Settings</h1>${flash(err, msg)}<form class="card" method="post" action="/settings">
<div class="row"><div><label>Business name (shown on invoices and emails)</label><input name="business_name" value="${esc(u.business_name)}" maxlength="120" required></div></div>
<div class="row"><div><label>Payment instructions (shown on every public invoice)</label><textarea name="payment_instructions" rows="5" maxlength="2000">${esc(u.payment_instructions)}</textarea></div></div><button class="btn">Save settings</button></form></div>`, u);
}

export const notFound = () => page('Not found', `<div class="wrap"><h1>Not found</h1><p class="mut">This page doesn't exist or the link has changed.</p></div>`, undefined);
