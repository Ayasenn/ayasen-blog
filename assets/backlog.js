(function(){
 const categories=['Anime','Movies','Series','Books','Games','Others'];
 const states=['Want to','In Progress','Completed','On Hold'];
 const icon={edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5 4 4M4 20l4-1 12-12-4-4L4 15z"/></svg>',remove:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 10v7m4-7v7"/></svg>'};
 if(typeof document!=='undefined')document.addEventListener('pointerdown',e=>{document.querySelectorAll('.backlog-status-picker').forEach(w=>{if(!w.contains(e.target)){w.querySelector('.backlog-status-menu').hidden=true;w.querySelector('.backlog-status').setAttribute('aria-expanded','false')}})});
 function markup(){
  const tabs=(values,attr)=>values.map((v,i)=>'<button type="button" '+attr+'="'+v+'" aria-pressed="'+(i===0)+'">'+v+'</button>').join('');
  return '<main class="backlog"><header class="backlog-heading"><div class="backlog-kicker">Backlog</div><h1>待补清单</h1></header><div class="backlog-categories" aria-label="分类">'+tabs(['All',...categories],'data-cat')+'</div><div class="backlog-filters"><div class="backlog-states" aria-label="状态">'+tabs(['All',...states],'data-state')+'</div><label class="backlog-search"><span aria-hidden="true">⌕</span><input data-search aria-label="搜索作品或创作者" placeholder="Search..."></label></div><div class="backlog-table"><div class="backlog-columns"><span>Title</span><span>Category</span><span>Status</span><span></span></div><div data-list></div></div><div class="backlog-pagination"><div data-pages></div><em data-count></em></div></main>';
 }
 function bind(root,items,admin=false,handlers={}){
  const list=root.querySelector('[data-list]'),search=root.querySelector('[data-search]'),pages=root.querySelector('[data-pages]'),count=root.querySelector('[data-count]');
  const cats=[...root.querySelectorAll('[data-cat]')],statuses=[...root.querySelectorAll('[data-state]')];
  let cat='All',state='All',page=1;const size=10;
  function render(){
   const q=search.value.trim().toLowerCase();const filtered=items.filter(x=>(cat==='All'||x.category===cat)&&(state==='All'||x.status===state)&&[x.title,x.creator||''].join(' ').toLowerCase().includes(q));
   const total=Math.max(1,Math.ceil(filtered.length/size));page=Math.min(page,total);list.replaceChildren();
   for(const x of filtered.slice((page-1)*size,page*size)){
    const row=document.createElement('div');row.className='backlog-row';const info=document.createElement('div'),title=document.createElement('strong');title.textContent=x.title;info.append(title);
    if(x.creator||x.year){const meta=document.createElement('small');meta.textContent=[x.creator,x.year].filter(Boolean).join(' · ');info.append(meta)}
    const category=document.createElement('span');category.textContent=x.category;row.append(info,category);
    const status=document.createElement(admin?'button':'span');status.className='backlog-status';status.dataset.status=x.status;status.textContent=x.status;
    if(admin){
     const wrap=document.createElement('div');wrap.className='backlog-status-picker';status.type='button';status.setAttribute('aria-label',x.title+' 状态：'+x.status);status.setAttribute('aria-expanded','false');status.value=x.status;
     const menu=document.createElement('div');menu.className='backlog-status-menu';menu.hidden=true;
     const options=[];
     function close(){menu.hidden=true;status.setAttribute('aria-expanded','false')}
     status.onclick=()=>{const open=menu.hidden;document.querySelectorAll('.backlog-status-menu:not([hidden])').forEach(m=>{m.hidden=true;m.previousElementSibling?.setAttribute('aria-expanded','false')});menu.hidden=!open;status.setAttribute('aria-expanded',String(open));if(open)options[states.indexOf(x.status)]?.focus()};
     for(const s of states){const option=document.createElement('button');option.type='button';option.dataset.status=s;const pill=document.createElement('span');pill.className='backlog-status';pill.textContent=s;option.append(pill);if(s===x.status){const check=document.createElement('span');check.className='backlog-check';check.setAttribute('aria-label','当前状态');check.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg>';option.append(check)}option.onclick=()=>{close();status.focus();if(s===x.status)return;status.value=s;status.dataset.status=s;status.textContent=s;handlers.status(x,s,status,render)};menu.append(option);options.push(option)}
     wrap.onkeydown=e=>{if(e.key==='Escape'){close();status.focus()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(menu.hidden)status.click();else{const visible=options.filter(o=>!o.hidden),i=visible.indexOf(document.activeElement);if(visible.length)visible[(i+(e.key==='ArrowDown'?1:-1)+visible.length)%visible.length].focus()}}};wrap.onfocusout=e=>{if(!wrap.contains(e.relatedTarget))close()};wrap.append(status,menu);row.append(wrap);
    }else row.append(status);
    const actions=document.createElement('div');actions.className='backlog-actions';
    if(admin)for(const [key,label,fn] of [['edit','编辑',()=>handlers.edit(x,render)],['remove','删除',()=>handlers.remove(x,render)]]){const b=document.createElement('button');b.type='button';b.innerHTML=icon[key];b.title=label;b.setAttribute('aria-label',label+' '+x.title);b.onclick=fn;actions.append(b)}
    row.append(actions);list.append(row);
   }
   if(!filtered.length){const p=document.createElement('p');p.className='muted';p.textContent='暂无匹配作品';list.append(p)}
   pages.replaceChildren();function pageButton(label,n,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.classList.toggle('active',n===page&&typeof label==='number');b.onclick=()=>{page=n;render()};pages.append(b)}
   if(total>1){pageButton('‹',page-1,page===1);for(let n=1;n<=total;n++)pageButton(n,n);pageButton('›',page+1,page===total)}
   count.textContent=filtered.length+' items';
  }
  function select(buttons,value){buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===value)))}
  cats.forEach(b=>b.onclick=()=>{cat=b.dataset.cat;page=1;select(cats,b);render()});
  statuses.forEach(b=>b.onclick=()=>{state=b.dataset.state;page=1;select(statuses,b);render()});
  search.oninput=()=>{page=1;render()};render();return render;
 }
 globalThis.GardenBacklog={categories,states,markup,bind};
})();
