const $=id=>document.getElementById(id);
window.repositoryOSToken=null;
async function ghFetch(url,options={}){const headers={Accept:'application/vnd.github+json',...(options.headers||{})};if(window.repositoryOSToken)headers.Authorization='Bearer '+window.repositoryOSToken;return fetch(url,{...options,headers});}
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
  const res=await ghFetch('https://api.github.com/search/repositories?q='+encodeURIComponent(q)+'&sort=stars&per_page=12',{headers:{Accept:'application/vnd.github+json'}});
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


/* GitHub OAuth device authorization */
(()=> {
 const $=id=>document.getElementById(id);
 const dialog=$('connect-dialog'),clientInput=$('oauth-client-id'),start=$('start-auth'),deviceBox=$('device-auth');
 let pollTimer=null,authCancelled=false;
 try{clientInput.value=localStorage.getItem('repositoryos-client-id')||''}catch(e){}
 function setAccount(user){$('connection-label').textContent='@'+user.login;$('account-status').textContent='Connected as @'+user.login;$('connect-btn').textContent='GitHub connected';$('start-auth').textContent='Disconnect';$('device-status').textContent='Signed in as @'+user.login;$('device-auth').classList.remove('hidden')}
 $('connect-btn').addEventListener('click',()=>{deviceBox.classList.add('hidden');start.textContent=window.repositoryOSToken?'Disconnect':'Connect';dialog.showModal()});
 $('dialog-close').addEventListener('click',()=>{authCancelled=true;if(pollTimer)clearTimeout(pollTimer);dialog.close()});
 start.addEventListener('click',async()=>{
  if(window.repositoryOSToken){window.repositoryOSToken=null;authCancelled=true;if(pollTimer)clearTimeout(pollTimer);$('connection-label').textContent='Guest session';$('account-status').textContent='Not connected';$('connect-btn').textContent='Connect GitHub';deviceBox.classList.add('hidden');start.textContent='Connect';return}
  const clientId=clientInput.value.trim();if(!clientId){$('device-status').textContent='Enter your OAuth App Client ID first.';deviceBox.classList.remove('hidden');return}
  try{localStorage.setItem('repositoryos-client-id',clientId)}catch(e){}
  authCancelled=false;start.disabled=true;start.textContent='Starting…';deviceBox.classList.remove('hidden');$('device-status').textContent='Requesting a device code…';
  try{
   const body=new URLSearchParams({client_id:clientId,scope:'read:user repo'});
   const res=await fetch('https://github.com/login/device/code',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body});
   const data=await res.json();if(!res.ok||data.error)throw new Error(data.error_description||data.error||'Could not start GitHub authorization. Check the Client ID and Device Flow setting.');
   $('device-code').textContent=data.user_code;$('device-open').href=data.verification_uri||'https://github.com/login/device';$('device-status').textContent='Waiting for you to approve RepositoryOS on GitHub…';start.textContent='Waiting…';
   const deadline=Date.now()+data.expires_in*1000;let interval=(data.interval||5)*1000;
   const poll=async()=>{
    if(authCancelled)return;
    if(Date.now()>deadline){$('device-status').textContent='Code expired. Close and try Connect again.';start.disabled=false;start.textContent='Connect';return}
    try{
     const tokenRes=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:clientId,device_code:data.device_code,grant_type:'urn:ietf:params:oauth:grant-type:device_code'})});
     const tokenData=await tokenRes.json();
     if(tokenData.access_token){
      window.repositoryOSToken=tokenData.access_token;
      const me=await ghFetch('https://api.github.com/user');if(!me.ok)throw new Error('GitHub authorized, but profile lookup failed.');
      const user=await me.json();setAccount(user);start.disabled=false;start.textContent='Disconnect';$('device-status').textContent='Connected. You can now load your repositories.';return;
     }
     if(tokenData.error==='authorization_pending'){pollTimer=setTimeout(poll,interval);return}
     if(tokenData.error==='slow_down'){interval=Math.max(interval+5000,(tokenData.interval||0)*1000);$('device-status').textContent='GitHub asked us to slow down. Still waiting…';pollTimer=setTimeout(poll,interval);return}
     if(tokenData.error==='access_denied')throw new Error('Authorization was denied on GitHub.');
     if(tokenData.error==='expired_token')throw new Error('The device code expired. Start again.');
     throw new Error(tokenData.error_description||tokenData.error||'Authorization failed.');
    }catch(err){$('device-status').textContent=err.message;start.disabled=false;start.textContent='Try again'}
   };
   pollTimer=setTimeout(poll,interval);
  }catch(err){$('device-status').textContent=err.message;start.disabled=false;start.textContent='Connect'}
 });
 $('my-repos-btn').addEventListener('click',async()=>{
  const area=$('repo-results');if(!window.repositoryOSToken){area.innerHTML='<div class="empty-state"><strong>Connect GitHub first</strong><p>Sign in to view repositories your account can access.</p></div>';return}
  area.innerHTML='<div class="empty-state">Loading your repositories…</div>';
  try{const res=await ghFetch('https://api.github.com/user/repos?visibility=all&sort=updated&per_page=100');if(!res.ok)throw new Error('Could not load repositories ('+res.status+').');const repos=await res.json();if(!repos.length){area.innerHTML='<div class="empty-state">No repositories found for this account.</div>';return}
   area.innerHTML=repos.map(r=>'<article class="repo-card" data-full="'+String(r.full_name).replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'"><h3>⌘ '+String(r.full_name).replace(/</g,'&lt;')+'</h3><p>'+String(r.description||'No description provided.').replace(/</g,'&lt;')+'</p><div class="repo-meta"><span>'+(r.private?'🔒 Private':'🌐 Public')+'</span><span>★ '+r.stargazers_count+'</span><span>'+String(r.language||'Unknown')+'</span></div></article>').join('');
   area.querySelectorAll('.repo-card').forEach(card=>card.addEventListener('click',()=>openRepo(card.dataset.full)));
  }catch(err){area.innerHTML='<div class="empty-state"><strong>Could not load repositories</strong><p>'+err.message+'</p></div>'}
 });
})();
