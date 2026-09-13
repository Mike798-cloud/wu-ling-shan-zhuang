(()=>{'use strict';
const T=window.__WL_TEST__,D=window.WL_DATA;
if(!T||!D)return;
const INTERVIEW_KEY='wuling_interview_topics_v3';
const state=()=>{try{return T.state()}catch{return null}};
const has=(s,id)=>(s?.evidence||[]).includes(id)||(s?.deductions||[]).includes(id);
const topics=()=>{try{return new Set(JSON.parse(localStorage.getItem(INTERVIEW_KEY)||'[]'))}catch{return new Set()}};
function style(){if(document.getElementById('wl-clarity-style'))return;const el=document.createElement('style');el.id='wl-clarity-style';el.textContent=`
.observation.wl-prereq-locked{display:grid!important;opacity:.72;cursor:not-allowed;border-style:dashed}
.observation.wl-prereq-locked b::after{content:' · 待前置';font-size:.72em;font-weight:500;opacity:.72}
.observation.wl-prereq-locked span{color:#b9ae96}
.personal-check.wl-prereq-locked{display:block!important;opacity:.82;border-style:dashed}
.personal-check.wl-prereq-locked button{cursor:not-allowed;opacity:.62}
.wl-scene-gate-note{margin:.35rem 0 .1rem;color:#a99d82;font-size:.78rem}
@media(max-width:780px){.scene-panel{scroll-margin-top:5.5rem}}
`;document.head.appendChild(el)}
function gateObservation(id,visible,ready,lockedText,lockedLabel=''){
 const el=document.querySelector(`.scene-notes [data-spot="${id}"]`);if(!el)return;
 if(!visible)return;
 el.classList.remove('wl-hidden-source');
 el.classList.toggle('wl-prereq-locked',!ready);
 el.disabled=!ready;el.setAttribute('aria-disabled',String(!ready));
 const spot=Object.values(D.locations||{}).flatMap(loc=>loc.spots||[]).find(x=>x[0]===id);
 const strong=el.querySelector('b');
 if(strong&&spot){const n=(strong.textContent.match(/^\s*(\d+)\./)||[])[1]||'';const label=!ready&&lockedLabel?lockedLabel:spot[1];strong.textContent=`${n?`${n}. `:''}${label}`}
 const span=el.querySelector('span');
 if(span){if(!ready)span.textContent=lockedText;else if(!el.classList.contains('done'))span.textContent='尚未记录'}
}
function renumberAndProgress(){
 const root=document.querySelector('.scene-notes');if(!root)return;
 const visible=[...root.querySelectorAll('[data-spot]')].filter(b=>!b.classList.contains('wl-hidden-source'));
 visible.forEach((b,i)=>{const strong=b.querySelector('b');if(!strong)return;const label=strong.textContent.replace(/^\s*\d+\.\s*/,'').replace(/\s*·\s*待前置\s*$/,'');strong.textContent=`${i+1}. ${label}`});
 const available=visible.filter(b=>!b.disabled),done=available.filter(b=>b.classList.contains('done')).length,locked=visible.length-available.length;
 const cap=document.querySelector('.scene-caption>span');if(cap)cap.textContent=`已观察 ${done}/${available.length}${locked?` · ${locked}项待前置`:''}`;
 let note=root.querySelector('.wl-scene-gate-note');
 if(locked&&!note){note=document.createElement('p');note.className='wl-scene-gate-note';root.querySelector('.tiny')?.insertAdjacentElement('afterend',note)}
 if(note){if(locked)note.textContent='带“待前置”的观察项不是遗漏：先完成条目内提示的自然前置，再回来核对。';else note.remove()}
}
function patchManor(s){
 if(!document.querySelector('.manor-layout'))return;
 const its=topics();
 // 第二起案件发生后，E28 不再“消失”：保留编号并说明需要先确认谁能执行现场初检。
 gateObservation('gastric',!!s.flags?.murder,(s.seenPeople||[]).includes('lu'),'需先在“人物”页打开陆怀青档案，确认由其进行现场初检');
 // 乔雪原片同样不再静默隐藏；需要先真正问过“相机时间”。
 gateObservation('qiao_original',!!s.flags?.murder,its.has('qiao:相机时间'),'需先在“人物”页展开乔雪的“相机时间”访谈','大厅原片（待取得）');
 renumberAndProgress();
}
function patchPersonModal(modal,s){
 if(!(modal instanceof HTMLElement)||!modal.classList.contains('modalback'))return;
 const file=modal.querySelector('.person-file');if(!file)return;
 const name=file.querySelector('h2')?.textContent?.trim();if(name!=='季文山'||!s.flags?.murder)return;
 const box=modal.querySelector('.personal-check');if(!box)return;
 const ready=has(s,'E42'),done=(s.evidence||[]).includes('E44');
 box.classList.remove('wl-hidden-source');box.classList.toggle('wl-prereq-locked',!ready);
 const b=box.querySelector('b'),p=box.querySelector('p'),btn=box.querySelector('[data-person-ev="E44"]');
 if(!ready){
  if(b)b.textContent='案发后公共安全核验';
  if(p)p.textContent='先在09晴峰房确认胃药是否被拆封替换；有现场对照后，才能在多人见证下核对任何人的随身药物。';
  if(btn){btn.disabled=true;btn.textContent='需要先完成09房胃药核对'}
 }else{
  if(b)b.textContent='案发后公共安全核验';
  if(p)p.textContent='你已经在09房确认胃药被拆封替换。为排除继续用药风险，沈知遥要求所有住客在经营方、陆怀青和你共同见证下登记随身药物。季文山书袋中的药盒因此进入比对。';
  if(btn){btn.disabled=done;btn.textContent=done?'已登记 E44':'在见证下核对药盒'}
 }
}
function patchAll(){style();const s=state();if(!s)return;patchManor(s);for(const m of document.querySelectorAll('.modalback'))patchPersonModal(m,s)}
let queued=false;function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;patchAll()})}
// 移动端点地图后，场景在地图下方；主动把玩家视线带到真正发生变化的位置。
document.addEventListener('click',e=>{const loc=e.target?.closest?.('[data-loc]');if(!loc||loc.classList.contains('locked'))return;if(!matchMedia('(max-width:780px)').matches)return;setTimeout(()=>document.querySelector('.scene-panel')?.scrollIntoView({behavior:'smooth',block:'start'}),80)},true);
const app=document.getElementById('app');if(app)new MutationObserver(schedule).observe(app,{childList:true,subtree:true});
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
setTimeout(schedule,0);
function selfTest(){const errors=[];const gastric=D.locations?.room09?.spots?.find(x=>x[0]==='gastric');const qiao=D.locations?.lobby?.spots?.find(x=>x[0]==='qiao_original');if(!gastric||gastric[3]!=='E28')errors.push('E28入口缺失');if(!qiao||qiao[3]!=='E31')errors.push('E31原片入口缺失');if(!D.people?.some(p=>p.id==='lu'))errors.push('陆怀青人物缺失');if(!D.people?.some(p=>p.id==='ji'))errors.push('季文山人物缺失');return{ok:!errors.length,errors}}
window.WL_CLARITY_TEST=selfTest;const r=selfTest();if(!r.ok)console.error('[WL clarity 3.1.2]',r.errors);else console.info('[WL clarity 3.1.2] 门控可见性、观察编号与移动端定位自检通过');
})();
