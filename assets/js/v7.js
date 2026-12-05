/* v7: shared enhancements for every page (theme, a11y, table tools, reveal, offline notice) */
(()=>{const $=(s,r=document)=>r.querySelector(s),root=document.documentElement;
 let t;try{t=localStorage.getItem("theme")}catch(e){}
 if(!t)t=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light";
 const apply=v=>{root.dataset.theme=v;const b=$("#themeBtn");if(b)b.textContent=v==="dark"?"☀️":"🌙";const m=$('meta[name=theme-color]');if(m)m.content=v==="dark"?"#0e1620":"#0b6e69"};apply(t);
 document.addEventListener("DOMContentLoaded",()=>{
  const m=$("main");if(m&&!m.id)m.id="main";
  document.body.insertAdjacentHTML("afterbegin",'<a class="skip-link" href="#main">Skip to content</a>');
  document.body.insertAdjacentHTML("beforeend",'<button class="fab" id="topBtn" aria-label="Back to top">↑</button><button class="fab" id="themeBtn" aria-label="Toggle dark mode"></button>');
  apply(root.dataset.theme);
  $("#themeBtn").onclick=()=>{const v=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("theme",v)}catch(e){}apply(v)};
  $("#topBtn").onclick=()=>scrollTo({top:0,behavior:"smooth"});
  addEventListener("scroll",()=>$("#topBtn").classList.toggle("show",scrollY>500),{passive:true});
  const off=()=>{let b=$(".net-banner");if(!navigator.onLine&&!b)document.body.insertAdjacentHTML("afterbegin",'<div class="net-banner">You are offline — changes will not save until you reconnect.</div>');if(navigator.onLine&&b)b.remove()};
  addEventListener("online",off);addEventListener("offline",off);off();
  /* scroll reveal for cards on public pages */
  if("IntersectionObserver"in window&&!$(".dashboard")){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.08});
   const watch=()=>document.querySelectorAll(".card:not(.reveal),.band-inner:not(.reveal)").forEach(c=>{c.classList.add("reveal");io.observe(c)});watch();new MutationObserver(watch).observe(document.body,{childList:true,subtree:true})}
  /* table tools: search, sort, row count, CSV — added to every table with 4+ rows */
  const enhance=w=>{const tb=$("table",w);if(!tb||w.dataset.v7||!tb.tBodies[0])return;const rows=[...tb.tBodies[0].rows];if(rows.length<4||rows[0].cells.length<2)return;w.dataset.v7=1;
   const bar=document.createElement("div");bar.className="tbl-tools";bar.innerHTML='<input type="search" placeholder="Search this table…" aria-label="Search table"><span class="count"></span><button class="btn btn-outline btn-sm">Export CSV</button>';w.before(bar);
   const cnt=$(".count",bar),upd=()=>cnt.textContent=rows.filter(r=>!r.hidden).length+" of "+rows.length+" rows";upd();
   $("input",bar).oninput=e=>{const q=e.target.value.toLowerCase();rows.forEach(r=>r.hidden=q&&!r.textContent.toLowerCase().includes(q));upd()};
   $("button",bar).onclick=()=>{const rs=[...tb.rows].filter(r=>!r.hidden).map(r=>[...r.cells].map(c=>'"'+c.innerText.replace(/\s+/g," ").trim().replace(/"/g,'""')+'"').join(","));
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+rs.join("\n")],{type:"text/csv"}));a.download=(document.title.split("—")[0].trim()||"table").toLowerCase().replace(/\W+/g,"-")+".csv";a.click()};
   [...tb.tHead.rows[0].cells].forEach((th,i)=>{if(/action|^$|file|answer/i.test(th.textContent.trim()))return;th.classList.add("sortable");th.onclick=()=>{const d=th.classList.contains("asc")?-1:1;
     tb.querySelectorAll("th").forEach(x=>x.classList.remove("asc","desc"));th.classList.add(d>0?"asc":"desc");
     const v=r=>r.cells[i]?.innerText.trim()||"",n=x=>parseFloat(x.replace(/[^\d.\-]/g,""));
     rows.sort((a,b)=>{const x=v(a),y=v(b),nx=n(x),ny=n(y);return(!isNaN(nx)&&!isNaN(ny)&&/^[\d\s.,%\/\-]+$/.test(x+y)?nx-ny:x.localeCompare(y,undefined,{numeric:true}))*d}).forEach(r=>tb.tBodies[0].appendChild(r))}})};
  const scan=()=>document.querySelectorAll(".table-wrap").forEach(enhance);scan();new MutationObserver(()=>{clearTimeout(scan.t);scan.t=setTimeout(scan,150)}).observe(document.body,{childList:true,subtree:true});
  /* ctrl+/ focuses first search box */
  addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key==="/"){const i=$('input[type=search],#q,#blogSearch');if(i){e.preventDefault();i.focus()}}});
 })})();
