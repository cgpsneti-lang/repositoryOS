(()=>{
 const $=id=>document.getElementById(id);
 const start=$('start-menu'),startBtn=$('start-button'),taskbar=$('taskbar');
 if(!start||!startBtn||!taskbar)return;
 const clock=$('task-clock');
 function updateClock(){if(clock)clock.textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});}
 updateClock();setInterval(updateClock,30000);
 startBtn.addEventListener('click',()=>start.classList.toggle('hidden'));
 document.addEventListener('click',e=>{if(!start.contains(e.target)&&!startBtn.contains(e.target))start.classList.add('hidden')});
 function showExplorer(){start.classList.add('hidden');$('desktop').classList.add('hidden');$('explorer').classList.remove('hidden');if(!$('explorer-repo').textContent){$('file-tree').innerHTML='<p class="muted">Open GitHub Browser and select a public repository to explore its files.</p>';$('file-view').innerHTML='<div class="empty-state"><div class="empty-icon">▤</div><strong>File Explorer</strong><p>Your selected repository files will appear here.</p></div>';}}
 $('task-explorer').addEventListener('click',()=>{if(!$('explorer').classList.contains('hidden')){$('explorer').classList.remove('hidden');$('desktop').classList.add('hidden')}else showExplorer()});
 document.querySelectorAll('[data-desktop-launch]').forEach(b=>b.addEventListener('click',()=>launchApp(b.dataset.desktopLaunch)));
 function launchApp(app){start.classList.add('hidden');if(app==='explorer'){showExplorer()}else if(app==='github'){$('desktop').classList.remove('hidden');$('repo-search').focus();$('repo-search').scrollIntoView({behavior:'smooth',block:'center'})}else if(app==='settings'){$('settings-window').classList.remove('hidden');$('settings-window').style.zIndex=20}}
 start.querySelectorAll('[data-launch]').forEach(b=>b.addEventListener('click',()=>{const app=b.dataset.launch;start.classList.add('hidden');if(app==='explorer')showExplorer();else if(app==='github'){$('desktop').classList.remove('hidden');$('repo-search').focus();$('repo-search').scrollIntoView({behavior:'smooth',block:'center'})}else if(app==='settings'){$('settings-window').classList.remove('hidden');$('settings-window').style.zIndex=20;}}));
 document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).classList.add('hidden')));
 function makeDraggable(win,handle){if(!win||!handle)return;let drag=null;handle.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=win.getBoundingClientRect();drag={x:e.clientX-r.left,y:e.clientY-r.top};handle.setPointerCapture(e.pointerId);});handle.addEventListener('pointermove',e=>{if(!drag)return;const x=Math.max(0,Math.min(innerWidth-win.offsetWidth,e.clientX-drag.x));const y=Math.max(0,Math.min(innerHeight-70,e.clientY-drag.y));win.style.left=x+'px';win.style.top=y+'px';win.style.right='auto';win.style.bottom='auto';});handle.addEventListener('pointerup',()=>drag=null);handle.addEventListener('pointercancel',()=>drag=null);}
 const explorer=$('explorer');explorer.style.left='4vw';explorer.style.top='6vh';makeDraggable(explorer,explorer.querySelector('.window-bar'));
 document.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>{document.documentElement.dataset.theme=b.dataset.theme;try{localStorage.setItem('repositoryos-theme',b.dataset.theme)}catch(e){}}));
 try{const saved=localStorage.getItem('repositoryos-theme');if(saved)document.documentElement.dataset.theme=saved}catch(e){}
 const settings=$('settings-window');settings.style.left='50%';settings.style.top='50%';settings.style.transform='translate(-50%,-50%)';makeDraggable(settings,settings.querySelector('.os-window-head'));
 document.addEventListener('keydown',e=>{if((e.key==='Escape')&&!$('connect-dialog').open){start.classList.add('hidden');settings.classList.add('hidden')}});
})();
