const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const DB='my2027_accountability_v1';
let state=JSON.parse(localStorage.getItem(DB)||'{"goals":[],"tasks":[],"travelDays":[],"evidence":[]}');
const save=()=>localStorage.setItem(DB,JSON.stringify(state));
const today=()=>new Date().toISOString().slice(0,10);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(s){let t=$('#toast');t.textContent=s;t.style.display='block';setTimeout(()=>t.style.display='none',2600)}
function goalName(id){return state.goals.find(g=>g.id===id)?.title||'General task'}
function taskCard(t){let ev=state.evidence.filter(e=>e.taskId===t.id);return `<article class="task ${t.done?'done':''}"><div class="task-head"><div><div class="task-title">${esc(t.title)}</div><div class="meta">${esc(t.date)} ${t.time?'· '+esc(t.time):''} · ${esc(goalName(t.goalId))}</div></div><span class="tag">${t.done?'Completed': 'Pending'}</span></div>${t.note?`<p>${esc(t.note)}</p>`:''}<div class="task-actions"><button onclick="completeTask('${t.id}')">${t.done?'Reopen':'Mark complete'}</button><label class="file-label">Add proof<input type="file" accept="image/*,video/*,audio/*,.pdf,.txt" multiple onchange="addProof('${t.id}',this.files)"></label><button class="secondary" onclick="reschedule('${t.id}')">Reschedule</button><button class="danger" onclick="deleteTask('${t.id}')">Delete</button></div><div class="meta">${ev.length} evidence item(s) attached</div></article>`}
function render(){
 $('#todayDate').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'});
 $('#travelToggle').textContent=state.travelDays.includes(today())?'Travel day ✓':'Mark as travel day';
 let todays=state.tasks.filter(t=>t.date===today()).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
 $('#todayTasks').innerHTML=todays.length?todays.map(taskCard).join():'<div class="empty">No tasks planned for today. Add one below.</div>';
 $('#goalList').innerHTML=state.goals.length?state.goals.map(g=>`<article class="goal"><div class="goal-head"><div><b>${esc(g.title)}</b><div class="meta">${esc(g.category)} · ${state.tasks.filter(t=>t.goalId===g.id&&t.done).length}/${state.tasks.filter(t=>t.goalId===g.id).length} tasks completed</div></div><button class="danger" onclick="deleteGoal('${g.id}')">Delete</button></div></article>`).join():'<div class="empty">Add your first goal.</div>';
 $('#taskGoal').innerHTML='<option value="">General task</option>'+state.goals.map(g=>`<option value="${g.id}">${esc(g.title)}</option>`).join('');
 let d=$('#planDate').value||today();$('#planDate').value=d;
 let dayTasks=state.tasks.filter(t=>t.date===d).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
 $('#planSummary').innerHTML=`<p>${dayTasks.length} task(s) · ${dayTasks.filter(t=>t.done).length} completed · ${state.travelDays.includes(d)?'<b>Travel day</b>':'Normal day'}</p>`;
 $('#planTravel').textContent=state.travelDays.includes(d)?'Remove travel-day setting':'Mark this as a travel day';
 $('#planTasks').innerHTML=dayTasks.length?dayTasks.map(taskCard).join():'<div class="empty">No tasks planned for this date.</div>';
 $('#evidenceList').innerHTML=state.evidence.length?state.evidence.slice().reverse().map(e=>`<article class="evidence"><b>${esc(e.name)}</b><div class="meta">Task: ${esc(state.tasks.find(t=>t.id===e.taskId)?.title||'Task no longer available')} · ${new Date(e.added).toLocaleString()}</div><div class="meta">${esc(e.type)} · ${Math.round(e.size/1024)} KB</div>${e.dataUrl?(e.type.startsWith('image/')?`<img src="${e.dataUrl}">`:e.type.startsWith('video/')?`<video controls src="${e.dataUrl}"></video>`:`<a href="${e.dataUrl}" download="${esc(e.name)}">Open/download evidence</a>`):'<p>Evidence file is recorded but preview is unavailable.</p>'}</article>`).join():'<div class="empty">No evidence submitted yet.</div>';
}
$$('nav button').forEach(b=>b.onclick=()=>{$$('nav button').forEach(x=>x.classList.toggle('active',x===b));$$('.tab').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab));});
$('#goalForm').onsubmit=e=>{e.preventDefault();state.goals.push({id:crypto.randomUUID(),title:$('#goalTitle').value.trim(),category:$('#goalCategory').value});$('#goalTitle').value='';save();render();toast('Goal added');};
$('#taskForm').onsubmit=e=>{e.preventDefault();state.tasks.push({id:crypto.randomUUID(),title:$('#taskTitle').value.trim(),time:$('#taskTime').value,goalId:$('#taskGoal').value,date:today(),done:false});$('#taskTitle').value='';$('#taskTime').value='';save();render();toast('Task added');};
$('#planDate').onchange=render;
$('#travelToggle').onclick=()=>toggleTravel(today());
$('#planTravel').onclick=()=>toggleTravel($('#planDate').value||today());
function toggleTravel(d){state.travelDays=state.travelDays.includes(d)?state.travelDays.filter(x=>x!==d):[...state.travelDays,d];save();render();toast(state.travelDays.includes(d)?'Travel day saved. Adjust your tasks as needed.':'Travel-day setting removed');}
window.completeTask=id=>{let t=state.tasks.find(x=>x.id===id);if(t){t.done=!t.done;save();render();toast(t.done?'Marked complete':'Task reopened');}};
window.deleteTask=id=>{state.tasks=state.tasks.filter(t=>t.id!==id);save();render();};
window.deleteGoal=id=>{if(confirm('Delete this goal? Tasks under it will remain as general tasks.')){state.goals=state.goals.filter(g=>g.id!==id);state.tasks.forEach(t=>{if(t.goalId===id)t.goalId='';});save();render();}};
window.reschedule=id=>{let t=state.tasks.find(x=>x.id===id);let d=prompt('Enter the new date (YYYY-MM-DD):',t?.date||today());if(d&&/^\d{4}-\d{2}-\d{2}$/.test(d)){t.date=d;t.done=false;save();render();toast('Task rescheduled');}};
window.addProof=async(id,files)=>{for(const f of files){if(f.size>35*1024*1024){toast('Each file must be 35 MB or smaller.');continue;}const dataUrl=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)});state.evidence.push({id:crypto.randomUUID(),taskId:id,name:f.name,type:f.type||'file',size:f.size,dataUrl,added:Date.now()});}save();render();toast('Evidence attached to your task');};
$('#exportData').onclick=()=>{let blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-2027-progress.json';a.click();URL.revokeObjectURL(a.href);};
$('#enableNotifications').onclick=async()=>{if(!('Notification'in window)){toast('Notifications are not supported by this browser.');return;}let p=await Notification.requestPermission();toast(p==='granted'?'Notifications enabled. Background push still needs server setup.':'Notification permission was not granted.');};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();