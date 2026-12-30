const timeline=document.querySelector("#timeline");
if(timeline){
 const rows=[...timeline.querySelectorAll(".row")], rail=[...document.querySelectorAll("[data-month]")], filters=[...document.querySelectorAll("[data-filter]")];
 function sync(){
  let visible=rows.filter(r=>!r.hidden),top=timeline.getBoundingClientRect().top;
  let current=visible[0];for(const row of visible){if(row.getBoundingClientRect().top<=top+14)current=row}
  document.querySelector("#current-date").textContent=current?.dataset.date||"";
  rail.forEach(b=>{b.classList.toggle("active",b.dataset.month===current?.dataset.date.slice(0,7));b.hidden=!visible.some(r=>r.dataset.date.startsWith(b.dataset.month))});
  document.querySelector("#timeline-hint").hidden=timeline.scrollHeight<=timeline.clientHeight+2;
 }
 rail.forEach(b=>b.onclick=()=>{let r=rows.find(r=>!r.hidden&&r.dataset.date.startsWith(b.dataset.month));if(r)timeline.scrollTo({top:timeline.scrollTop+r.getBoundingClientRect().top-timeline.getBoundingClientRect().top,behavior:"smooth"})});
 filters.forEach(b=>b.onclick=()=>{rows.forEach(r=>r.hidden=b.dataset.filter!=="全部"&&r.dataset.category!==b.dataset.filter);filters.forEach(x=>x.classList.toggle("active",x===b));timeline.scrollTop=0;sync()});
 timeline.addEventListener("scroll",sync,{passive:true});window.addEventListener("resize",sync);sync();
}
const archiveFilters=[...document.querySelectorAll("#archive-filters button")];
archiveFilters.forEach(b=>b.onclick=()=>{document.querySelectorAll("#archive [data-category]").forEach(r=>r.hidden=b.dataset.filter!=="全部"&&r.dataset.category!==b.dataset.filter);document.querySelectorAll(".year-group").forEach(g=>g.hidden=![...g.querySelectorAll("[data-category]")].some(r=>!r.hidden));archiveFilters.forEach(x=>x.classList.toggle("active",x===b))});
const years=[...document.querySelectorAll("#year-index a")];
function highlight(){let current;years.forEach(a=>{let target=document.getElementById(a.hash.slice(1));if(target&&!target.hidden&&target.getBoundingClientRect().top<150)current=a});years.forEach(a=>a.classList.toggle("active",a===current))}
window.addEventListener("scroll",highlight,{passive:true});highlight();
const domainData=document.querySelector("#domain-data");
if(domainData){let domains=JSON.parse(domainData.textContent);document.querySelectorAll("[data-domain]").forEach(t=>{let select=()=>{let d=domains[Number(t.dataset.domain)];document.querySelector("#mapnote").textContent=d[0]+" · "+d[2]+"/5 ｜ "+d[1]+" ｜ "+d[3].join("、")};t.onclick=select;t.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select()}}})}
const homeLinks=[...document.querySelectorAll("#index a")];
function homeHighlight(){let current=homeLinks[0];homeLinks.forEach(a=>{let el=document.getElementById(a.hash.slice(1));if(el&&el.getBoundingClientRect().top<150)current=a});homeLinks.forEach(a=>a.classList.toggle("active",a===current))}
window.addEventListener("scroll",homeHighlight,{passive:true});homeHighlight();
const prose=document.querySelector(".prose");
if(prose){let hs=[...prose.querySelectorAll("h2,h3,h4,h5,h6")];if(hs.length){let aside=document.createElement("aside");aside.className="reading-toc";let details=document.createElement("details");details.open=innerWidth>700;let summary=document.createElement("summary");summary.textContent="文章目录";details.append(summary);hs.forEach((h,i)=>{h.id="section-"+i;let a=document.createElement("a");a.href="#"+h.id;a.textContent=h.textContent;details.append(a)});aside.append(details);prose.closest("article").append(aside);}}

function attachTimelineIndicator(t){
 if(!t||!t.parentElement?.classList.contains("timeline-layout"))return;
 const wrap=t.parentElement,bar=document.createElement("span");bar.className="timeline-scroll-indicator";bar.setAttribute("aria-hidden","true");wrap.append(bar);
 let timer;
 function update(reveal=false){
  let h=t.clientHeight,total=t.scrollHeight;
  if(total<=h+1){bar.hidden=true;return}
  bar.hidden=false;let size=Math.max(20,h*h/total);
  bar.style.height=size+"px";bar.style.top=(t.scrollTop/(total-h)*(h-size))+"px";
  if(reveal){wrap.classList.add("is-scrolling");clearTimeout(timer);timer=setTimeout(()=>wrap.classList.remove("is-scrolling"),800)}
 }
 t.addEventListener("scroll",()=>update(true),{passive:true});
 window.addEventListener("resize",()=>update(false));update(false);
}

attachTimelineIndicator(document.querySelector("#timeline"));
