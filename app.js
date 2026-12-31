const $=id=>document.getElementById(id);
const boot=$('boot'),desktop=$('desktop'),explorer=$('explorer');
setTimeout(()=>{boot.classList.add('hidden');desktop.classList.remove('hidden')},1350);
function tick(){ $('clock').textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}); } tick();setInterval(tick,30000);
$('connect-btn').addEventListener('click',()=>$('connect-dialog').showModal());
$('dialog-close').addEventListener('click',()=>$('connect-dialog').close());
$('browse-btn').addEventListener('click',()=>{$('repo-search').focus();$('repo-search').scrollIntoView({behavior:'smooth',block:'center'})});
$('search-btn').addEventListener('click',searchRepos);
$('repo-search').addEventListener('keydown',e=>{if(e.key==='Enter')searchRepos()});
$('home-btn').addEventListener('click',closeExplorer);$('close-explorer').addEventListener('click',closeExplorer);
function closeExplorer(){explorer.classList.add('hidden');desktop.classList.remove('hidden')}
function escapeHTML(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function searchRepos(){
 const q=$('repo-search').value.trim();if(!q)return;
 const area=$('repo-results');area.innerHTML='<div class="empty-state">Searching GitHub…</div>';
 try{
  const res=await fetch('https://api.github.com/search/repositories?q='+encodeURIComponent(q)+'&sort=stars&per_page=12',{headers:{Accept:'application/vnd.github+json'}});
  if(!res.ok)throw new Error(res.status===403?'GitHub rate limit reached. Try again shortly.':'GitHub returned '+res.status);
  const data=await res.json();if(!data.items?.length){area.innerHTML='<div class="empty-state">No repositories found. Try another search.</div>';return}
  area.innerHTML=data.items.map(r=>'<article class="repo-card" data-full="'+escapeHTML(r.full_name)+'"><h3>⌘ '+escapeHTML(r.full_name)+'</h3><p>'+escapeHTML(r.description||'No description provided.')+'</p><div class="repo-meta"><span>★ '+r.stargazers_count.toLocaleString()+'</span><span>⑂ '+r.forks_count.toLocaleString()+'</span><span>'+escapeHTML(r.language||'Unknown')+'</span></div></article>').join('');
  area.querySelectorAll('.repo-card').forEach(card=>card.addEventListener('click',()=>openRepo(card.dataset.full)));
 }catch(err){area.innerHTML='<div class="empty-state"><strong>Could not load repositories</strong><p>'+escapeHTML(err.message)+'</p></div>'}
}
async function openRepo(full){
 desktop.classList.add('hidden');explorer.classList.remove('hidden');$('explorer-repo').textContent=full;
 const tree=$('file-tree'),view=$('file-view');tree.innerHTML='<p class="muted">Loading files…</p>';view.innerHTML='<div class="empty-state">Choose a file to inspect.</div>';
 try{
  const res=await fetch('https://api.github.com/repos/'+full+'/contents');if(!res.ok)throw new Error('Could not load repository contents ('+res.status+')');
  const files=await res.json();tree.innerHTML='';
  files.forEach(f=>{const b=document.createElement('button');b.className='file-item';b.textContent=(f.type==='dir'?'▸ ':'▤ ')+f.name;b.addEventListener('click',()=>f.type==='dir'?loadFolder(full,f.path):loadFile(full,f.path));tree.appendChild(b)});
  if(!files.length)tree.innerHTML='<p class="muted">This repository is empty.</p>';
 }catch(err){tree.textContent=err.message}
}
async function loadFolder(full,path){
 const tree=$('file-tree');tree.innerHTML='<p class="muted">Loading folder…</p>';
 try{const r=await fetch('https://api.github.com/repos/'+full+'/contents/'+path);if(!r.ok)throw new Error('Unable to load folder');const files=await r.json();tree.innerHTML='<button class="file-item" id="root-back">← Repository root</button>';files.forEach(f=>{const b=document.createElement('button');b.className='file-item';b.textContent=(f.type==='dir'?'▸ ':'▤ ')+f.name;b.addEventListener('click',()=>f.type==='dir'?loadFolder(full,f.path):loadFile(full,f.path));tree.appendChild(b)});$('root-back').addEventListener('click',()=>openRepo(full))}catch(e){tree.textContent=e.message}
}
async function loadFile(full,path){
 const view=$('file-view');view.innerHTML='<p class="muted">Loading '+escapeHTML(path)+'…</p>';
 try{const r=await fetch('https://api.github.com/repos/'+full+'/contents/'+path);if(!r.ok)throw new Error('Unable to fetch file');const f=await r.json();if(f.encoding!=='base64'||!f.content)throw new Error('This file cannot be previewed here.');const bytes=Uint8Array.from(atob(f.content.replace(/\n/g,'')),c=>c.charCodeAt(0));const content=new TextDecoder().decode(bytes);view.innerHTML='<h2>'+escapeHTML(path)+'</h2><pre></pre>';view.querySelector('pre').textContent=content}catch(e){view.textContent=e.message}
}
