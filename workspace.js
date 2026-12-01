'use strict';
/* Workspace UI. Question data, IDs, attempts, and SRS remain in the original store. */
const ICONS={
 home:'<path d="m3 10 9-7 9 7v10H4V10"/><path d="M9 20v-7h6v7"/>',
 book:'<path d="M4 4h7a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H4z"/><path d="M14 7a3 3 0 0 1 3-3h4v14h-3a4 4 0 0 0-4 3"/>',
 play:'<path d="m9 5 11 7-11 7z"/>',
 repeat:'<path d="m17 2 4 4-4 4M3 11V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4m14-1v3a2 2 0 0 1-2 2H3"/>',
 note:'<path d="M14 3H5v18h14V8z"/><path d="M14 3v5h5M8 12h8M8 16h5"/>',
 chart:'<path d="M4 3v17h17M8 15v-4m5 4V7m5 8V4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 archive:'<rect x="4" y="8" width="16" height="13" rx="2"/><path d="M3 3h18v5H3zM9 12h6"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 chevron:'<path d="m9 5 7 7-7 7"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
 heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
 activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
 brain:'<path d="M12 4a3 3 0 0 0-5-1 4 4 0 0 0-4 6 5 5 0 0 0 1 9 4 4 0 0 0 8 2V4Zm0 0a3 3 0 0 1 5-1 4 4 0 0 1 4 6 5 5 0 0 1-1 9 4 4 0 0 1-8 2M7 8l5 3m5-3-5 3M6 15l6 2m6-2-6 2"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 focus:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><circle cx="12" cy="12" r="3"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>'
};
function icon(name){return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]||ICONS.book}</svg>`;}
const ROUTES={mock:['필기 모의 블록','Written practice'],rounds:['모의 당직','Clinical rounds'],dash:['오늘의 학습','Home'],browse:['문제 라이브러리','Question library'],quiz:['집중 학습','Study session'],review:['복습 큐','Review queue'],notebook:['추론 노트','Reasoning notebook'],insights:['학습 분석','Learning insights'],school:['학교 내신','School exams'],'school-quiz':['내신 문제 풀이','School practice'],'school-review':['시험별 복습','Exam review'],'school-backup':['전체 백업 · 데이터','Data & backup'],skills:['실기 연습','Clinical skills'],add:['문항 가져오기','Import questions'],backup:['백업 · 데이터','Data & backup']};
const NOTE_TYPES={knowledge:'지식 공백',retrieval:'인출 실패',reasoning:'인과 추론 오류',priority:'우선순위 오류',reading:'문제 해석 오류',insight:'새로운 통찰'};
let notebookFilter='',uiReady=false;
const JOURNAL_KEY='kmle:workspace-journal-v2';
function workspace(){
  const w=S.meta.workspace||(S.meta.workspace={});
  w.version=2;w.bookmarks=w.bookmarks||{};w.notes=w.notes||{};w.preferences=w.preferences||{};
  if(!w.preferences.dailyGoal)w.preferences.dailyGoal=20;
  if(!w.preferences.focusMinutes)w.preferences.focusMinutes=25;
  return w;
}
function persistWorkspace(){
 const w=workspace();w.updatedAt=Date.now();
 try{localStorage.setItem(JOURNAL_KEY,JSON.stringify(w));}catch(e){/* IndexedDB remains the primary store. */}
 return save('meta');
}
function isBookmarked(id){return !!workspace().bookmarks[id]?.value;}
function readingSize(){return workspace().preferences.largeText?21:18;}
function pageHeading(title,subtitle,action=''){return `<div class="page-heading"><div><h1>${title}</h1>${subtitle ? '<p>'+subtitle+'</p>' : ''}</div>${action}</div>`;}
function navItem(r,name,ic){return `<a href="#${r}" data-r="${r}">${icon(ic)}<span>${name}</span>${r==='review'?'<span class="nav-count" id="review-count">0</span>':''}</a>`;}
function mountShell(){
  document.querySelector('.sidebar').innerHTML=`<a class="brand" href="#dash" aria-label="KMLE QBank 홈 · powered by praesoma"><img class="praesoma-badge" src="assets/brand/praesoma.png" width="52" height="52" alt=""><span><strong>KMLE QBank</strong><small>powered by praesoma</small></span></a>
  <nav class="track-switch" aria-label="학습 공간">${navItem('dash','KMLE','book')}${navItem('school','학교 내신','layers')}</nav>
  <div class="kmle-nav"><nav aria-label="KMLE 학습">${navItem('dash','오늘의 학습','home')}${navItem('rounds','모의 당직','heart')}${navItem('browse','문제 라이브러리','book')}${navItem('quiz','집중 학습','play')}${navItem('mock','필기 모의 블록','clock')}${navItem('review','복습 큐','repeat')}${navItem('notebook','추론 노트','note')}${navItem('insights','학습 분석','chart')}${navItem('skills','실기 연습','activity')}</nav>
  <div class="nav-label">데이터</div><nav aria-label="KMLE 데이터">${navItem('add','문항 가져오기','plus')}${navItem('backup','전체 백업 · 데이터','archive')}</nav></div>
  <div class="school-nav"><nav aria-label="학교 내신 학습">${navItem('school','자료 · 출제 · 검토','layers')}${navItem('school-quiz','내신 문제 풀이','play')}${navItem('school-review','시험별 복습','repeat')}${navItem('school-backup','전체 백업 · 데이터','archive')}</nav></div>
  <div class="sidebar-spacer"></div><div class="focus-widget"><div class="focus-title">${icon('clock')} 집중 타이머</div><div class="timer-display" id="focus-clock" role="timer">25:00</div><div class="timer-controls"><button data-w="timer-toggle" id="timer-toggle">시작</button><select id="focus-minutes" aria-label="집중 시간"><option value="25">25분</option><option value="50">50분</option></select><button data-w="timer-reset" aria-label="타이머 초기화">↺</button></div></div>
  <div class="sidebar-bottom"><div class="profile"><div class="avatar">ME</div><div>나의 학습 공간<small>이 브라우저에 기록</small></div></div></div>`;
  document.querySelector('.workspace-topbar').innerHTML=`<div class="crumb"><button class="icon-btn mobile-menu" data-w="menu" aria-label="메뉴 열기" aria-expanded="false">${icon('menu')}</button><a class="crumb-brand" href="#dash" aria-label="KMLE QBank 홈 · powered by praesoma"><img src="assets/brand/praesoma-mark.png" width="24" height="24" alt=""><span class="crumb-wordmark">KMLE QBank<small>powered by praesoma</small></span></a><span>/</span><strong id="route-title">오늘의 학습</strong></div><div class="top-actions"><span class="local-indicator">브라우저에 저장</span><button class="icon-btn" data-w="search" aria-label="문항 검색" title="문항 검색 /">${icon('search')}</button><button class="icon-btn" data-w="focus" aria-label="집중 모드" title="집중 모드 F">${icon('focus')}</button></div>`;
  document.querySelector('.app-footer').textContent='KMLE QBank · powered by praesoma';
}
const oldLoadLocal=loadLocal;
// Answer exposure is distinct from a scored attempt. Old backups have only attempts.
function itemExposureTimes(id){
  const record=workspace().exposures?.[id]||{};
  let first=record.first||Infinity,last=record.last||0;
  for(const a of S.attempts){
    if(a.qid!==id||!a.ts)continue;
    first=Math.min(first,a.ts);last=Math.max(last,a.ts);
  }
  return {first:first===Infinity?null:first,last:last||null};
}
function firstItemExposure(id){return itemExposureTimes(id).first;}
function lastItemExposure(id){return itemExposureTimes(id).last;}
function firstItemPresentation(id){
  const w=workspace(),times=[w.presentations?.[id],w.transferStarts?.[id]?.openedAt,firstItemExposure(id)].filter(Number.isFinite);
  return times.length?Math.min(...times):null;
}
function markItemPresentation(id,ts=Date.now()){
  const w=workspace(),starts=w.presentations||(w.presentations={});
  const latest=w.lastPresentations||(w.lastPresentations={});
  starts[id]=Math.min(starts[id]??ts,ts);
  latest[id]=Math.max(latest[id]??ts,ts);
  persistWorkspace();
}
function openStudyItem(id,now=Date.now()){
  if(session.presentation?.qid===id&&session.presentation.index===session.i)return;
  const w=workspace(),held=w.transferStarts?.[id]?.openedAt;
  const previous=[lastItemExposure(id),w.lastPresentations?.[id],w.presentations?.[id],
    held===session.transferAssessment?.openedAt?null:held].filter(Number.isFinite);
  session.presentation={qid:id,index:session.i,openedAt:now,prior:previous.length?Math.max(...previous):null};
  markItemPresentation(id,now);
}
function markAnswerExposure(id,ts=Date.now()){
  const w=workspace(),records=w.exposures||(w.exposures={}),r=records[id];
  records[id]={first:Math.min(r?.first||ts,ts),last:Math.max(r?.last||ts,ts)};
  persistWorkspace();
}
// Only successful retrieval after the scheduled interval can lengthen it.
updateSrs=function(id,a){
  if(!isCurrentAttempt(a)||a.mode==='mock'||![1,2,3].includes(a.conf))return;
  const prior=S.srs[id];
  if(prior?.last>=a.ts)return;
  const s=prior||{iv:0,reps:0,lapses:0};
  s.reps=(s.reps||0)+1;s.last=a.ts;
  const incompleteDecision=a.clinicalJudgment?.decisions?.some(d=>d.correct!==true);
  const needsRelearning=incompleteDecision||a.recallFirst&&(
    a.prediction?.mode!=='written'||a.predictionMatch!=='same'||
    !a.prediction.conf||a.prediction.conf===1);
  const shortExposure=a.priorExposureAt!=null&&(a.ts-a.priorExposureAt)<DAY;
  let iv;
  if(!a.correct){s.lapses=(s.lapses||0)+1;iv=a.conf===3?0:1;}
  else if(a.conf===1||needsRelearning){iv=1;}
  else if(prior&&a.ts<s.due){S.srs[id]=s;return;}
  else if(shortExposure){iv=1;}
  else if(a.conf===2||a.prediction?.conf===2){iv=Math.max(2,Math.round((s.iv||1)*1.8));}
  else{iv=Math.max(3,Math.round((s.iv||1)*2.5));}
  const target=a.ts+(iv===0?600000:Math.min(iv,180)*DAY);
  // Early practice must not postpone an earlier scheduled retrieval, even on a lapse.
  s.due=prior&&prior.due>a.ts?Math.min(prior.due,target):target;
  s.iv=Math.min(iv,180);S.srs[id]=s;
};
function recoverLearningState(resume){
  const seen=new Set(S.attempts.map(a=>a.qid+'|'+a.ts));
  for(const a of Object.values(resume?.ans||{})){
    const k=a.qid+'|'+a.ts;
    if(!a.skipped&&a.ts&&S.bank[a.qid]&&!seen.has(k)){S.attempts.push(a);seen.add(k);}
  }
  // An interruption can persist the attempt without the matching schedule.
  S.attempts.sort((a,b)=>a.ts-b.ts);
  for(const a of S.attempts){
    if(!a.skipped&&(S.srs[a.qid]?.last||0)<a.ts)updateSrs(a.qid,a);
  }
}
function freezePrediction(mode){
  if(!awaitingRecall())return;
  const text=(session.reasoning||'').trim();
  if(!mode)mode=text?'written':'omitted';
  session.prediction={mode,text:mode==='written'?text:'',conf:session.preConfidence||null,lockedAt:Date.now()};
  session.predictionMatch=null;session.predictionChoice=null;
  if(text&&mode==='written'){
    const id=session.ids[session.i],notes=workspace().notes;
    notes[id]={...notes[id],reasoning:text,updatedAt:Date.now()};
  }
  session.reasoning='';session.optionsOpened=true;
}
function currentPredictionMatch(){
  return session.predictionChoice&&session.predictionChoice===session.choice?session.predictionMatch:null;
}
function resumableSession(saved){
  if(!Array.isArray(saved?.ids)||!saved.ids.length||!Number.isInteger(saved.i)||
     saved.i<0||saved.i>saved.ids.length||!isCurrentSession(saved))return null;
  const restored=JSON.parse(JSON.stringify(saved));
  restored.ans=restored.ans||{};restored.qt=Date.now();
  if(restored.i===restored.ids.length)restored.done=true;
  return restored;
}
function retentionInsights(){
  const known=kmleAttempts().filter(a=>isCurrentAttempt(a)&&a.recallFirst&&a.delayDays!=null);
  const groups=[['7–29일',7,30],['30일 이상',30,Infinity]];
  const rows=groups.map(([label,min,max])=>{
    const delayed=known.filter(a=>a.delayDays>=min&&a.delayDays<max);
    const measured=delayed.filter(a=>a.prediction?.mode==='written'&&a.predictionMatch);
    const correct=measured.filter(a=>a.correct&&a.predictionMatch==='same').length;
    return '<tr><td>'+label+'</td><td>'+correct+' / '+measured.length+'</td><td>'+(delayed.length-measured.length)+'</td></tr>';
  }).join('');
  const legacy=known.filter(a=>a.delayBasis!=='recorded-presentation').length;
  return '<section class="card"><h2>같은 문항에서 본인이 표시한 판단 일치</h2><p class="mut">최종 객관식 정답 중 보기를 보기 전에 적은 답과 같다고 본인이 표시한 횟수입니다. 앱에 기록된 직전 문항 제시·풀이·해설 열람부터 다시 문항을 열 때까지의 간격을 사용합니다.</p>'
    +(legacy?'<p class="hint">이전 방식의 기록 '+legacy+'건은 풀이·해설 열람 간격을 사용합니다.</p>':'')
    +'<div class="tblwrap"><table class="tbl"><tr><th>경과 시간</th><th>본인 표시 일치·객관식 정답 / 비교 가능 시도</th><th>비교 불가</th></tr>'+rows+'</table></div></section>'
    +(typeof firstDecisionInsights==='function'?firstDecisionInsights():'');
}
loadLocal=async function(){await oldLoadLocal();
 try{const journal=JSON.parse(localStorage.getItem(JOURNAL_KEY)||'null');if(journal&&journal.updatedAt>(S.meta.workspace?.updatedAt||0))S.meta.workspace=journal;}catch(e){}
 const w=workspace();
 // Recover an answer if a reload interrupted the IndexedDB transaction after submission.
 recoverLearningState(w.resume);
 if(w.schoolResume)recoverLearningState(w.schoolResume);
 const legacy=w.resume;
 w.resume=sessionForSpace(legacy,false);
 w.schoolResume=sessionForSpace(w.schoolResume,true)||sessionForSpace(legacy,true);
 await save('attempts','srs');
  sessionSlot=schoolRoute()?'schoolResume':'resume';
  session=resumableSession(w[sessionSlot]);
  roundIndex=ROUNDS[w.preferences.roundIndex]?Number(w.preferences.roundIndex):0;mountShell();uiReady=true;$('#focus-minutes').value=String(w.preferences.focusMinutes);tickTimer();
};
let sessionSlot='resume';
function sessionForSpace(saved,school){
  if(!Array.isArray(saved?.ids)||!Number.isInteger(saved.i)||saved.i<0||saved.i>saved.ids.length)return null;
  const matches=id=>S.bank[id]&&(school?!isKmleItem(S.bank[id])&&S.bank[id].school_verified:isKmleItem(S.bank[id]));
  const ids=saved.ids.filter(matches);
  if(!ids.length)return null;
  if(ids.length===saved.ids.length)return resumableSession(saved);
  const i=saved.ids.slice(0,saved.i).filter(matches).length;
  const part={...saved,ids,i,done:saved.done||i===ids.length,
    ans:Object.fromEntries(Object.entries(saved.ans||{}).filter(([id])=>ids.includes(id))),
    itemRevisions:Object.fromEntries(Object.entries(saved.itemRevisions||{}).filter(([id])=>ids.includes(id)))};
  if(saved.ids[saved.i]!==ids[i])Object.assign(part,{choice:null,conf:null,reasoning:'',optionsOpened:false,preConfidence:null,prediction:null,predictionMatch:null,predictionChoice:null,clinicalJudgment:null,decisionPicks:null,presentation:null,transferAssessment:null});
  return resumableSession(part);
}
function switchSessionSpace(school){
  const key=school?'schoolResume':'resume';
  if(sessionSlot===key)return;
  const w=workspace();
  w[sessionSlot]=session;
  sessionSlot=key;
  session=sessionForSpace(w[key],school);
}
function persistSession(){if(!uiReady)return;workspace()[sessionSlot]=session?JSON.parse(JSON.stringify(session)):null;persistWorkspace();}
const oldStartSession=startSession;
startSession=function(ids,recallFirst=false){
  ids=ids.filter(id=>isStudyEligible(S.bank[id]));
  if(!ids.length){toast('조건에 맞는 문항이 없습니다','err');return;}
  const school=!isKmleItem(S.bank[ids[0]]);
  if(ids.some(id=>isKmleItem(S.bank[id])===school)){toast('한 학습 공간의 문항을 선택하세요.','err');return;}
  switchSessionSpace(school);
  if(session&&!session.done&&session.ids.length&& !confirm('진행 중인 세션을 새 세션으로 바꿀까요? 제출한 풀이와 노트는 보존됩니다.'))return;oldStartSession(ids,recallFirst);};
submit=async function(){
  if(!session||session.done||awaitingRecall()||(typeof pendingDecisions==='function'&&pendingDecisions())||!session.choice||!session.conf)return;
  const id=session.ids[session.i],it=S.bank[id];
  if(session.ans[id])return;
  if(!isStudyEligible(it)||!isCurrentSession(session)){toast('문항이 변경되었습니다. 검토 후 새 세션을 시작하세요.','err');return;}
  const ts=Date.now(),shown=session.presentation?.qid===id?session.presentation:null,prediction=session.prediction||null;
  const latestKey=lastItemExposure(id);
  const priorExposureAt=shown&&latestKey==null?shown.prior:Math.max(shown?.prior??0,latestKey??0)||null;
  const rec={qid:id,ts,choice:session.choice,conf:session.conf,correct:session.choice===it.answer,
    ms:Math.max(0,ts-session.qt),reasoning:session.reasoning||prediction?.text||'',
    prediction,predictionMatch:currentPredictionMatch(),recallFirst:!!(session.recallFirst||it.initial_decisions?.length),
    clinicalJudgment:session.clinicalJudgment?.qid===id?session.clinicalJudgment:null,
    priorExposureAt,delayDays:priorExposureAt==null?null:Math.max(0,(shown?.openedAt??ts)-priorExposureAt)/DAY,
    delayBasis:shown?'recorded-presentation':'answer-or-key',
    revision:itemRevision(it),answerKey:it.answer,
    transferAssessment:session.transferAssessment?.qid===id?session.transferAssessment:null};
  S.attempts.push(rec);updateSrs(id,rec);session.ans[id]=rec;
  render();await save('attempts','srs');
};
const oldNext=next;
next=function(){session.reasoning='';session.optionsOpened=false;session.preConfidence=null;session.prediction=null;session.predictionMatch=null;session.predictionChoice=null;session.clinicalJudgment=null;session.decisionPicks=null;session.presentation=null;oldNext();};
const oldSkip=skip;
skip=function(reveal){if(reveal)markAnswerExposure(session.ids[session.i]);oldSkip(reveal);};
const oldMergeBackup=mergeBackup;
mergeBackup=function(b){
  const result=oldMergeBackup(b),incoming=b.meta?.workspace;
  if(incoming){
    const w=workspace();roundRecords();
    for(const [id,note] of Object.entries(incoming.studyNotes||{})){
      if(!validStudyNote(id,note))continue;
      const notes=w.studyNotes||(w.studyNotes={});
      if(!notes[id]||note.updatedAt>notes[id].updatedAt)notes[id]={title:note.title,body:note.body,updatedAt:note.updatedAt};
    }
    for(const key of ['notes','bookmarks','rounds','roundAttempts']){
      w[key]=w[key]||{};
      for(const [id,v] of Object.entries(incoming[key]||{})){
        if(!w[key][id]||(v.updatedAt||0)>(w[key][id].updatedAt||0))w[key][id]=v;
      }
    }
    for(const [id,other] of Object.entries(incoming.exposures||{})){
      if(!Number.isFinite(other?.first)||!Number.isFinite(other?.last))continue;
      const records=w.exposures||(w.exposures={}),prior=records[id];
      records[id]={first:Math.min(prior?.first||other.first,other.first),last:Math.max(prior?.last||0,other.last)};
    }
    for(const [id,ts] of Object.entries(incoming.presentations||{})){
      if(!Number.isFinite(ts)||ts<=0)continue;
      const starts=w.presentations||(w.presentations={});starts[id]=Math.min(starts[id]||ts,ts);
    }
    for(const [id,ts] of Object.entries(incoming.lastPresentations||{})){
      if(!Number.isFinite(ts)||ts<=0)continue;
      const stamps=w.lastPresentations||(w.lastPresentations={});stamps[id]=Math.max(stamps[id]||0,ts);
    }
    if(typeof mergeJudgmentReviews==='function')mergeJudgmentReviews(w,incoming.judgmentReviews);
    for(const [id,other] of Object.entries(incoming.transferStarts||{})){
      if(!Number.isFinite(other?.openedAt))continue;
      const starts=w.transferStarts||(w.transferStarts={}),local=starts[id];
      if(!Number.isFinite(local?.openedAt)||other.openedAt<local.openedAt)starts[id]=other;
    }
    for(const [id,other] of Object.entries(incoming.visualReadings||{})){
      if(!/^[a-z0-9-]+$/i.test(id)||!other||typeof other!=='object')continue;
      const records=w.visualReadings||(w.visualReadings={}),local=records[id]||{};
      const frozen=[local,other].filter(v=>Number.isFinite(v.revealedAt)).sort((a,b)=>a.revealedAt-b.revealedAt)[0];
      const record={...(frozen||((other.updatedAt||0)>(local.updatedAt||0)?other:local))};
      const assistedAt=[local.assistedAt,other.assistedAt].filter(Number.isFinite).sort((a,b)=>a-b)[0];
      if(assistedAt!==undefined){
        record.assistedAt=assistedAt;
        if(frozen&&assistedAt<=frozen.revealedAt){record.descriptionUsed=true;record.viewMode='observation-text';}
      }
      records[id]=record;
    }
    if(!w.schoolSelection&&incoming.schoolSelection)w.schoolSelection={...incoming.schoolSelection};
    for(const key of ['resume','schoolResume']){
      const school=key==='schoolResume';
      const local=sessionForSpace(key===sessionSlot?session||w[key]:w[key],school);
      const other=sessionForSpace(incoming[key],school)||(school?sessionForSpace(incoming.resume,true):null);
      w[key]=local&&!local.done?local:other&&!other.done?other:local||other;
    }
    session=w[sessionSlot];
  }
  recoverLearningState(null);return result;
};
const oldDeleteItem=delItem;
delItem=async function(id){await oldDeleteItem(id);if(!S.bank[id]){delete workspace().notes[id];delete workspace().bookmarks[id];if(workspace().exposures)delete workspace().exposures[id];if(workspace().presentations)delete workspace().presentations[id];if(workspace().lastPresentations)delete workspace().lastPresentations[id];if(session?.ids.includes(id)){session.ids=session.ids.filter(x=>x!==id);session.i=Math.min(session.i,session.ids.length);if(session.i>=session.ids.length)session.done=true;}persistSession();}};
function metric(value,label,foot,ic){return `<div class="metric"><div class="metric-label">${icon(ic)}${label}</div><div class="metric-value">${value}</div><div class="metric-foot">${foot}</div></div>`;}
function dailyCounts(){const today=new Date();return Array.from({length:7},(_,i)=>{const d=new Date(today);d.setDate(today.getDate()-6+i);const day=dstr(d);return{day,label:['일','월','화','수','목','금','토'][d.getDay()],n:kmleAttempts().filter(a=>dstr(a.ts)===day).length};});}
function emptyLibrary(){return `<div class="card empty"><div class="empty-icon">${icon('book')}</div><h2>아직 저장된 문항이 없어요</h2><p>보유한 문항 JSON 또는 기존 백업을 가져오세요.<br>풀이 기록과 복습 일정이 이 브라우저에 차곡차곡 쌓입니다.</p><div class="actions" style="justify-content:center"><button class="btn pri" data-act="go" data-r="add">${icon('plus')}문항 가져오기</button><button class="btn" data-act="go" data-r="backup">기존 백업 복원</button></div></div>`;}
emptyState=emptyLibrary;
const oldDashboard=vDash;
vDash=function(){
 const items=kmleItems(),sm=statsMap(),today=kmleAttempts().filter(a=>dstr(a.ts)===dstr(Date.now())),w=workspace(),goal=w.preferences.dailyGoal;
 const eligibleItems=items.filter(it=>isStudyEligible(it)&&!isReservedTransfer(it));
 const due=eligibleItems.filter(it=>isDue(it.id,Date.now())).length,danger=eligibleItems.filter(it=>dangerOpen(sm[it.id])).length,wrong=eligibleItems.filter(it=>sm[it.id]&&!sm[it.id].last.correct).length;
 const active=!!(session&&!session.done&&session.ids.length),touched=items.filter(it=>sm[it.id]).length;
 const date=new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',weekday:'long'}).format(new Date());
 const eligible=eligibleItems.length;
 const target=items.length?'browse':'add';
 const title=active?'풀던 문제 이어가기':eligible?'집중 학습 시작':items.length?'문항 상태 확인':'첫 문항 가져오기';
 const description=active?`총 ${session.ids.length}문항 중 ${session.i+1}번째 문항에서 이어집니다.`:eligible?`오늘의 목표에 맞춰 최대 ${Math.min(eligible,goal)}문항을 풉니다.`:items.length?'라이브러리에서 오류 신고된 문항을 검토하세요.':'문항 JSON을 추가하면 첫 세션을 시작할 수 있어요.';
 const action=active?'data-w="resume"':eligible?'data-w="smart-start"':`data-act="go" data-r="${target}"`;
 let h=pageHeading('KMLE · 오늘의 학습','',`<span class="date-label">${date}</span>`);
 h+=`<section class="session-panel"><div><span class="session-kicker">${icon('play')} ${active?'진행 중인 세션':'학습 세션'}</span><h2>${title}</h2><p>${description}</p><div class="actions"><button class="btn session-primary" ${action}>${active?'이어서 풀기':eligible?'문제 풀기':items.length?'라이브러리 열기':'문항 가져오기'} ${icon('arrow')}</button>${eligible&&!active?'<a class="session-link" href="#quiz">범위 설정</a>':!items.length?'<a class="session-link" href="#backup">백업 복원</a>':''}</div></div>
 <div class="goal-ring" style="--progress:${Math.min(100,today.length/goal*100)}%"><div><span>오늘의 목표</span><strong>${today.length}<small> / ${goal}</small></strong><span>문항 풀이</span></div></div></section>`;
 h+=`<section class="round-entry"><div><span class="round-setting">모의 당직</span><h2>${esc(ROUNDS[roundIndex].title)}</h2><p>필요한 소견을 확인하고 다음 행동을 결정하세요.</p></div><a class="btn" href="#rounds">환자 만나기 ${icon('arrow')}</a></section>`;
 const spaces=[
   ['browse','book','문제 라이브러리',`저장된 문항 ${items.length}개`],
   ['skills','activity','실기 연습',`연습 항목 ${Object.keys(campus().skills).length}개`]
 ];
 h+=`<section class="study-spaces"><h2>학습 공간</h2><div class="space-grid">${spaces.map(([routeName,symbol,label,status])=>`<a class="space-link space-${routeName}" href="#${routeName}"><span class="space-glyph">${icon(symbol)}</span><span><strong>${label}</strong><small>${status}</small></span>${icon('chevron')}</a>`).join('')}</div></section>`;
 h+=`<div class="section-title"><h2>학습 현황</h2><a href="#insights">분석 보기 ${icon('chevron')}</a></div><div class="metrics">${metric(due,'복습 대기','복습 시점에 도달한 문항','repeat')}${metric(today.length?pct(today.filter(a=>a.correct).length/today.length):'—','오늘의 정답률',`오늘 ${today.length}회 풀이`,'target')}${metric(touched,'학습한 문항',`전체 ${items.length}문항 중`,'book')}${metric(danger,'확신했던 오답','우선 복습할 문항','note')}</div>`;
 h+=nextStudyPanel();
 const goalControl=`<label class="goal-inline">하루 풀이 목표 <input id="daily-goal" type="number" min="1" max="300" value="${goal}"> 문항</label>`;
 if(!items.length)return h+goalControl;
 const groups={};for(const it of items){const k=it.subject+'|'+primSys(it);(groups[k]||(groups[k]={subject:it.subject||'미분류',name:primSys(it),items:[]})).items.push(it);}
 const colors=[['#eef4ee','#7c9b7e'],['#eef2f8','#879cba'],['#f5f0e9','#b29d7f'],['#f2eef7','#a08cb6'],['#edf4f4','#7dabab'],['#f8eff0','#ba939a']];
 const groupsSorted=Object.values(groups).sort((a,b)=>b.items.length-a.items.length).slice(0,6);
 const cards=groupsSorted.map((g,i)=>{const studied=g.items.filter(it=>sm[it.id]).length,rate=studied/g.items.length*100;return `<button class="system-card" data-w="system" data-subject="${esc(g.subject)}" data-system="${esc(g.name)}" style="--tint:${colors[i%6][0]};--tone:${colors[i%6][1]}"><div class="system-top"><span class="system-icon">${icon(g.name==='순환기'?'heart':g.name==='신경'?'brain':i%2?'activity':'layers')}</span><span class="mut">${g.items.length}문항</span></div><h3>${esc(g.name===NOSYS?g.subject:g.name)}</h3><div class="system-desc">${esc([...new Set(g.items.map(it=>it.subtopic).filter(Boolean))].slice(0,2).join(' · ')||g.subject)}</div><div class="system-bottom"><span>${studied} / ${g.items.length}문항 학습</span><span>${Math.round(rate)}%</span></div><div class="bar"><i style="width:${rate}%"></i></div></button>`;}).join('');
 const days=dailyCounts(),max=Math.max(1,...days.map(x=>x.n)),recent=kmleAttempts().slice(-4).reverse();
 h+=`<div class="dashboard-grid"><section><div class="section-title"><h2>나의 문제 라이브러리</h2><a href="#browse">전체 보기 ${icon('arrow')}</a></div><div class="system-grid">${cards}</div><div class="recent-list"><div class="section-title"><h2>최근 학습</h2><a href="#notebook">추론 노트 ${icon('arrow')}</a></div>${recent.length?recent.map(a=>`<div class="recent-row"><span style="color:${a.correct?'#83a790':'#c6a084'}">${icon(a.correct?'check':'repeat')}</span><div class="recent-body"><strong>${esc(S.bank[a.qid].topic||S.bank[a.qid].question)}</strong><small>${esc(S.bank[a.qid].system||'')} · 확신도 ${a.conf} · ${dstr(a.ts)}</small></div><button class="btn ghost sm" data-w="open-question" data-id="${esc(a.qid)}">보기</button></div>`).join(''):'<p class="mut" style="font-size:12px">첫 세션을 마치면 학습 흐름을 여기서 돌아볼 수 있어요.</p>'}</div></section><aside class="dashboard-aside"><section class="side-card"><h2>다시 살펴볼 문제</h2><div class="review-line"><span class="dot"></span><span>복습 시점 도달</span><small>${due}</small></div><div class="review-line"><span class="dot amber"></span><span>확신했던 오답</span><small>${danger}</small></div><div class="review-line"><span class="dot rose"></span><span>최근 오답</span><small>${wrong}</small></div><button class="btn" data-act="go" data-r="review">복습 큐 열기 ${icon('arrow')}</button></section><section class="side-card"><div class="section-title"><h2>이번 주의 리듬</h2><span class="mut" style="font-size:10px">최근 7일</span></div><div class="weekly-chart" aria-label="최근 7일 일별 풀이 횟수">${days.map((d,i)=>`<div class="day-column ${i===6?'today':''}" title="${d.day}: ${d.n}회"><span class="day-bar" style="height:${Math.max(3,d.n/max*72)}px"></span><small>${d.label}</small><span class="sr-only">${d.n}회</span></div>`).join('')}</div><p class="weekly-summary">${days.filter(d=>d.n).length}일 학습 · ${days.reduce((n,d)=>n+d.n,0)}회 풀이</p></section></aside></div>${goalControl}`;
 return h;
};
function filteredLibrary(){const sm=statsMap(),q=browse.q.trim().toLowerCase();return kmleItems().filter(it=>{
 if(isReservedTransfer(it))return false;
 if(browse.subj&&(it.subject||'미분류')!==browse.subj)return false;if(browse.sys&&!allSys(it).includes(browse.sys))return false;if(browse.sys&&browse.sub&&!(primSys(it)===browse.sys&&subOf(it)===browse.sub))return false;
 const st=sm[it.id];switch(browse.status){case'new':if(st||firstItemPresentation(it.id)!=null)return false;break;case'wrong':if(!st||st.last.correct)return false;break;case'danger':if(!dangerOpen(st))return false;break;case'due':if(!isDue(it.id,Date.now()))return false;break;case'saved':if(!isBookmarked(it.id))return false;break;case'flag':if(!S.flags[it.id])return false;break;case'review':if(isStudyEligible(it))return false;break;case'unsure':if(!needsClass(it))return false;break;}
 return !q||[it.id,it.topic,it.system,it.subtopic,it.subject,it.learning_objective,it.stem,...(it.misconception_tags||[])].join(' ').toLowerCase().includes(q);
 }).sort((a,b)=>(b._added||0)-(a._added||0));}
browseList=function(){const sm=statsMap(),all=filteredLibrary(),list=all.slice(0,browse.limit);return `<div class="list-caption">${all.length}문항 · 선택하면 정답과 해설이 펼쳐집니다</div>${list.map((it,i)=>{const st=sm[it.id],status=!st?(workspace().exposures?.[it.id]?'해설 열람':firstItemPresentation(it.id)!=null?'지문 열람':'미응시'):dangerOpen(st)?'확신 오답':st.last.correct?'정답':'다시 보기',cls=!st?'':dangerOpen(st)?'danger':st.last.correct?'correct':'wrong';return `<details class="qd library-row" data-id="${esc(it.id)}" data-ctx="browse"><summary><span class="question-index">${String(i+1).padStart(2,'0')}</span><div class="question-summary"><small>${esc([it.subject,it.system,it.subtopic].filter(Boolean).join(' / '))}${it.subtopic_auto?' · 분류 추정':''}</small><strong>${isBookmarked(it.id)?'☆ ':''}${esc(it.topic||it.question||it.id)}</strong><p>${esc(norm(it.stem).slice(0,100))}</p></div><span class="status-pill ${cls}">${status}</span>${icon('chevron').replace('class="icon"','class="icon row-chevron"')}</summary><div class="dbody"></div></details>`;}).join('')||'<div class="card empty"><h2>일치하는 문제가 없어요.</h2><p>검색어나 필터를 조정해 보세요.</p></div>'}${all.length>list.length?'<button class="btn" data-act="more">문항 더 보기</button>':''}`;};
vBrowse=function(){if(!kmleItems().length)return pageHeading('문제 라이브러리','')+emptyLibrary();const items=kmleItems(),subjects=[...new Set(items.map(i=>i.subject||'미분류'))].sort(),systems=[...new Set(items.filter(i=>!browse.subj||(i.subject||'미분류')===browse.subj).flatMap(allSys))].sort(sysSort),subtopics=browse.sys?[...new Set(items.filter(i=>(!browse.subj||i.subject===browse.subj)&&primSys(i)===browse.sys).map(subOf))]:[];
 return pageHeading('문제 라이브러리','과목과 분과를 고르거나 증례 속 단서로 검색하세요.',`<button class="btn" data-act="go" data-r="add">${icon('plus')}문항 가져오기</button>`)+`<div class="library-toolbar"><label class="search-box">${icon('search')}<input type="text" data-b="q" aria-label="문항 검색" value="${esc(browse.q)}" placeholder="주제, 증례, 학습 목표 검색…"></label><select data-b="subj" aria-label="과목"><option value="">전체 과목</option>${subjects.map(s=>`<option ${browse.subj===s?'selected':''}>${esc(s)}</option>`).join('')}</select><select data-b="sys" aria-label="분과"><option value="">전체 분과</option>${systems.map(s=>`<option ${browse.sys===s?'selected':''}>${esc(s)}</option>`).join('')}</select>${subtopics.length?`<select data-b="sub" aria-label="세부 주제"><option value="">전체 세부 주제</option>${subtopics.map(s=>`<option ${browse.sub===s?'selected':''}>${esc(s)}</option>`).join('')}</select>`:''}<select data-b="status" aria-label="문항 상태">${[['all','모든 상태'],['new','처음 보는 문항'],['wrong','최근 오답'],['danger','확신 오답'],['due','복습 대기'],['saved','북마크'],['flag','오류 신고'],['review','검토 필요'],['unsure','분류 추정·미지정']].map(([v,l])=>`<option value="${v}" ${browse.status===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="filter-tabs">${[['all','전체 문항'],['new','처음 보는 문항'],['wrong','다시 볼 문제'],['saved','북마크']].map(([v,l])=>`<button aria-pressed="${browse.status===v}" class="filter-tab ${browse.status===v?'active':''}" data-w="library-filter" data-value="${v}">${l}</button>`).join('')}</div><div id="blist">${browseList()}</div>`;
};
function noteEditor(id){const n=workspace().notes[id]||{};return `<section class="reflection-card"><h3>다음 판단을 위한 한 줄</h3><p>틀린 이유와 다시 쓸 원칙을 내 말로 남겨 보세요. 입력 내용은 자동 저장됩니다.</p><div class="reflection-grid"><label class="field">내가 놓친 지점<select data-note="kind" data-id="${esc(id)}"><option value="">선택하지 않음</option>${Object.entries(NOTE_TYPES).map(([v,l])=>`<option value="${v}" ${n.kind===v?'selected':''}>${l}</option>`).join('')}</select></label><label class="field">다음에 확인할 단서<input type="text" data-note="cue" data-id="${esc(id)}" value="${esc(n.cue||'')}" maxlength="1000" placeholder="판단을 바꾸는 소견 하나"></label><label class="field wide">나의 KEY · 재사용할 원칙<textarea rows="2" maxlength="5000" data-note="rule" data-id="${esc(id)}" placeholder="이 문제에서 배운 인과관계를 한 문장으로">${esc(n.rule||'')}</textarea></label></div><div class="actions"><button class="btn sm" data-w="copy-tutor" data-id="${esc(id)}">${icon('copy')}심층 해설 요청 복사</button><span class="saved-status" role="status" id="note-status-${esc(id)}">${n.updatedAt?'저장된 노트':'나만의 언어로 정리하기'}</span></div></section>`;}
const oldDetailBody=detailBody;
detailBody=function(it,choice,ctx){markAnswerExposure(it.id);return `<div class="actions" style="margin:0 0 18px"><button class="btn sm" data-w="bookmark" data-id="${esc(it.id)}">${icon('bookmark')}${isBookmarked(it.id)?'북마크 해제':'북마크'}</button></div>`+oldDetailBody(it,choice,ctx)+noteEditor(it.id);};
function firstJudgmentForm(){
 const confidence=[1,2,3].map(c=>`<button data-w="pre-confidence" data-value="${c}" aria-pressed="${session.preConfidence===c}" class="${session.preConfidence===c?'on':''}">${c} · ${CONF_KO[c]}</button>`).join('');
 return `<section class="recall-panel"><h3>선택지 전 최초 판단</h3><label for="reasoning-draft">가장 가능성 높은 답과 판단을 바꿀 단서를 적으세요.</label><textarea id="reasoning-draft" rows="2" maxlength="5000" placeholder="진단 또는 다음 행동 · 결정적인 단서">${esc(session.reasoning||'')}</textarea><div class="conf"><span>최초 판단의 확신도</span><div class="seg">${confidence}</div></div><div class="actions"><button class="btn pri" data-w="open-options">판단 저장 · 선택지 열기</button><button class="btn" data-w="open-options" data-mode="oral">구두로 답함</button><button class="btn ghost" data-w="open-options" data-mode="omitted">회상 생략 · 선택지 열기</button><button class="btn ghost" data-act="skip">문항 건너뛰기</button></div></section>`;
}
function lockedPredictionView(prediction,match,editable){
 if(!prediction)return '';
 const text=prediction.mode==='written'?prediction.text:prediction.mode==='oral'?'구두 응답 · 내용 미기록':'회상 생략';
 const labels={same:'최초 판단을 유지함',changed:'선택지를 보고 판단을 바꿈'};
 const buttons=Object.entries(labels).map(([key,label])=>`<button class="btn sm" data-w="prediction-match" data-value="${key}" aria-pressed="${match===key}" ${session.choice?'':'disabled'}>${match===key?'✓ ':''}${label}</button>`).join('');
 return `<section class="reasoning-box"><strong>선택지 전 최초 판단</strong><p style="white-space:pre-wrap">${esc(text)}</p><small>사전 확신도 ${prediction.conf||'미기록'}</small>${editable&&prediction.mode==='written'?'<div class="actions">'+buttons+'</div>':match?'<p>'+esc(labels[match]||'')+'</p>':''}</section>`;
}
vQuestion=function(){const id=session.ids[session.i],it=S.bank[id];if(!it)return '<div class="card">문항을 찾을 수 없습니다. <button class="btn" data-act="next">다음</button></div>';const a=session.ans[id],revealed=!!a;
 openStudyItem(id);
 const recall=awaitingRecall();
 const deciding=typeof pendingDecisions==='function'&&pendingDecisions();
 const meta=revealed||(S.meta.showMeta&&!session.recallFirst&&!it.initial_decisions?.length)?badges(it):'<span class="bdg">분류와 주제는 제출 후 공개됩니다</span>';
 let h=`<div class="study-layout"><div class="study-top"><span class="study-counter">QUESTION <span class="mono">${String(session.i+1).padStart(2,'0')} / ${String(session.ids.length).padStart(2,'0')}</span></span><div class="actions"><button class="btn ghost sm" data-w="bookmark" data-id="${esc(id)}" aria-label="${isBookmarked(id)?'북마크 해제':'북마크'}">${icon('bookmark')}${isBookmarked(id)?'저장됨':'저장'}</button><button class="btn ghost sm" data-w="text-size">글자 ${workspace().preferences.largeText?'작게':'크게'}</button><button class="btn ghost sm" data-w="focus">${icon('focus')}집중</button><button class="btn ghost sm" data-act="endSession">종료</button></div></div><div class="study-progress" aria-label="세션 진행률"><i style="width:${session.i/session.ids.length*100}%"></i></div><div class="card study-card"><div class="qhead">${meta}</div>${qBody(it,{interactive:!revealed,choice:revealed?a.choice:session.choice,hideOptions:recall||deciding})}`;
 const encounterButton=`<button class="btn ghost sm" data-w="copy-encounter" data-id="${esc(id)}">이 증례로 모의진료 요청문 복사</button>`;
 if(recall)return h+(it.initial_decisions?.length?firstClinicalTextForm():firstJudgmentForm())+'</div></div>';
 if(deciding)return h+clinicalChoicesForm(it)+'</div></div>';
 h+=lockedPredictionView(revealed?a.prediction:session.prediction,revealed?a.predictionMatch:currentPredictionMatch(),!revealed);
 if(!revealed)h+=`<details class="reasoning-box" ${session.reasoning?'open':''}><summary>내 판단 근거 남기기 <span class="mut">· 선택 사항</span></summary><textarea id="reasoning-draft" rows="3" maxlength="5000" aria-label="내 판단 근거" placeholder="핵심 소견 → 기전 → 판단. 왜 이 선지를 골랐나요?">${esc(session.reasoning||'')}</textarea></details><div class="conf"><span class="mut">지금 나의 확신도</span><div class="seg">${[1,2,3].map(c=>`<button data-act="conf" data-c="${c}" class="${session.conf===c?'on':''}" aria-pressed="${session.conf===c}">${c} · ${CONF_KO[c]}</button>`).join('')}</div></div><div class="actions"><button class="btn pri" data-act="submit" ${session.choice&&session.conf?'':'disabled'}>정답 확인 ${icon('arrow')}</button><button class="btn ghost" data-act="skip">건너뛰기</button><button class="btn ghost" data-act="peek">풀이 없이 해설 보기</button></div><div class="hint mut">A–F 선택 · 1–3 확신도 · Enter 제출/다음 · F 집중 모드는 선지 F가 없을 때</div>`;
 else{const post=a.reasoning??session.reasoning;const reasoning=post!==a.prediction?.text?post:'';h+=resultBanner(it,a)+(a.clinicalJudgment?clinicalDecisionResult(it,a):'')+(reasoning?`<details class="reasoning-box"><summary>선택지를 본 뒤 기록한 판단</summary><p style="white-space:pre-wrap;font-size:13px">${esc(reasoning)}</p></details>`:'')+explanation(it,a.choice)+`<details class="reasoning-box"><summary>풀이 메모</summary>${noteEditor(id)}</details>`+`<div class="actions sticky">${encounterButton}<button class="btn pri" data-act="next">${session.i+1<session.ids.length?'다음 문제':'세션 돌아보기'}${icon('arrow')}</button><button class="btn ghost sm" data-act="flag" data-id="${esc(id)}">${S.flags[id]?'오류 신고 해제':'문항 오류 신고'}</button></div>`;}
 return h+'</div></div>';
};
resultBanner=function(it,a){
 if(a.skipped)return '<div class="banner info">해설을 열었습니다. 정답은 '+esc(it.answer)+'입니다. 열람 기록은 정답률에서 제외됩니다.</div>';
 const status=a.correct?'정답':a.conf===3?'확신했던 오답 · 우선 복습':'오답';
 const color=a.correct?'ok':a.conf===3?'danger':'bad';
 return `<div class="banner ${color}"><strong>${status}</strong> · 내 선택 ${esc(a.choice)} · 정답 ${esc(it.answer)} · 확신도 ${a.conf} · 다음 복습 ${nextLabel(it.id)}</div>`;
};
function reviewGroups(school=schoolRoute()){
  const sm=statsMap(),items=school?schoolItems(activeBlock()?.id,activeExam()?.id).filter(it=>it.school_verified):kmleItems();
  const ids=items.filter(it=>isStudyEligible(it)&&!isReservedTransfer(it)).map(it=>it.id);
  return {due:ids.filter(id=>isDue(id,Date.now())).sort((a,b)=>S.srs[a].due-S.srs[b].due),
    danger:ids.filter(id=>dangerOpen(sm[id])),wrong:ids.filter(id=>sm[id]&&!sm[id].last.correct)};
}
function vReview(){const school=schoolRoute();
 if(school&&!activeExam())return vSchool();
 const {due,danger,wrong}=reviewGroups(school);const unique=[...new Set([...danger,...due,...wrong])];
 const card=(title,n,desc,mode,ic)=>`<section class="side-card"><span class="system-icon">${icon(ic)}</span><h2 style="margin:17px 0 7px">${title}</h2><div class="metric-value">${n}<small> 문항</small></div><p class="mut" style="font-size:12px">${desc}</p><button class="btn ${mode==='danger'?'pri':''}" data-w="review-start" data-mode="${mode}" ${n?'':'disabled'}>이 묶음 복습 ${icon('arrow')}</button></section>`;
 return pageHeading(school?'학교 내신 · 시험별 복습':'KMLE 복습 큐',school?esc(activeBlock().title+' · '+activeExam().title):'다시 풀 때는, 해설을 보기 전에 이유부터 꺼내 보세요.')+(school?'<p><a href="#school">시험 선택 · 자료로 돌아가기</a></p>':transferReviewPanel())+`<div class="grid" style="margin-bottom:24px">${card('확신했던 오답',danger.length,'틀린 인과관계를 먼저 바로잡아요.','danger','target')}${card('복습 시점 도달',due.length,'시간이 지난 뒤에도 떠오르는지 확인해요.','due','clock')}${card('최근 오답',wrong.length,'마지막 풀이에서 놓친 문제예요.','wrong','repeat')}</div><div class="card"><div class="section-title"><h2>오늘 다시 꺼낼 문제</h2><span class="mut" style="font-size:11px">중복 제외 ${unique.length}문항</span></div>${unique.length?unique.slice(0,20).map((id,i)=>`<div class="recent-row"><span class="dot ${danger.includes(id)?'amber':''}"></span><div class="recent-body"><strong>복습 증례 ${i+1}</strong><small>${esc(S.bank[id].system||'')} · ${danger.includes(id)?'확신 오답':due.includes(id)?'복습 시점 도달':'최근 오답'}</small></div><button class="btn sm" data-w="recall-one" data-id="${esc(id)}">다시 풀기</button></div>`).join(''):'<div class="empty"><div class="empty-icon">'+icon('check')+'</div><h2>지금 밀린 복습은 없어요.</h2><p>새 문제를 풀면 확신도와 결과에 따라 복습 일정이 만들어집니다.</p></div>'}</div><p class="hint mut">오류 신고된 문항은 복습에서 제외됩니다. 간격 복습 일정은 학습 보조 기준이며 숙련도 판정은 아닙니다.</p>`;
}
function notebookEntries(){const q=notebookFilter.toLowerCase();return Object.entries(workspace().notes).filter(([id,n])=>isKmleItem(S.bank[id])&&(n.rule||n.cue||n.reasoning||n.kind)&&(!q||[S.bank[id].topic,n.rule,n.cue,n.reasoning,NOTE_TYPES[n.kind]].join(' ').toLowerCase().includes(q))).sort((a,b)=>(b[1].updatedAt||0)-(a[1].updatedAt||0));}
function notebookList(){const rows=notebookEntries(),study=studyEntries();return rows.length||study.length?studyCards(study)+rows.map(([id,n])=>`<article class="notebook-card"><div class="notebook-meta"><span>${esc(S.bank[id].system||'')} / ${esc(NOTE_TYPES[n.kind]||'학습 기록')}</span><span>${dstr(n.updatedAt||Date.now())}</span></div><h3>${esc(S.bank[id].topic||S.bank[id].question)}</h3>${n.reasoning?`<div class="note-label">내가 남긴 판단</div><p>${esc(n.reasoning)}</p>`:''}${n.rule?`<div class="note-label">MY KEY</div><p>${esc(n.rule)}</p>`:''}${n.cue?`<div class="note-label">다음에 확인할 단서</div><p>${esc(n.cue)}</p>`:''}<div class="actions"><button class="btn sm" data-w="recall-one" data-id="${esc(id)}">다시 풀기</button><button class="btn ghost sm" data-w="open-question" data-id="${esc(id)}">문항 · 노트 수정</button></div></article>`).join(''):`<div class="card empty"><div class="empty-icon">${icon('note')}</div><h2>${notebookFilter?'일치하는 노트가 없어요.':'이해한 이유를, 내 언어로.'}</h2><p>문제를 푼 뒤 ‘다음 판단을 위한 한 줄’에 기록하면<br>오개념과 재사용할 원칙을 여기서 다시 볼 수 있어요.</p><div class="actions" style="justify-content:center"><button class="btn" data-act="go" data-r="quiz">집중 학습으로 이동 ${icon('arrow')}</button></div></div>`;}
let studyDraft={title:'',body:''};
let studyNotesSaving=false;
function validStudyNote(id,n){
  return /^[0-9a-f-]{36}$/i.test(id) && typeof n?.title==='string' && typeof n.body==='string'
    && n.body.trim().length>0 && Number.isFinite(n.updatedAt);
}
function studyEntries(filter=notebookFilter){
  const query=filter.trim().toLowerCase();
  return Object.entries(workspace().studyNotes||{}).filter(([id,n])=>validStudyNote(id,n)
    && (!query || (n.title+'\n'+n.body).toLowerCase().includes(query)))
    .sort((a,b)=>b[1].updatedAt-a[1].updatedAt);
}
function studyEditor(){
  return `<section class="card"><h2>Obsidian 필기</h2><label class="field">제목<input type="text" id="study-title" placeholder="선택 사항" value="${esc(studyDraft.title)}"></label>
    <label class="field">필기 내용<textarea id="study-body" rows="5" placeholder="Obsidian에서 복사한 Markdown을 붙여넣으세요.">${esc(studyDraft.body)}</textarea></label>
    <div class="actions"><button class="btn pri" data-w="save-study-note">필기 저장</button><button class="btn" data-w="attach-study-files">.md 파일 첨부</button><input type="file" id="study-files" accept=".md,.markdown,.txt" multiple hidden></div>
    <p class="hint mut">첨부한 파일은 각각 한 편의 노트로 저장됩니다. 전체 백업에 필기 본문이 포함됩니다.</p></section>`;
}
function studyCards(entries){
  return entries.map(([,n])=>`<details class="notebook-card"><summary><strong>${esc(n.title)}</strong> · ${dstr(n.updatedAt)}</summary>
    <div style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:1em">${esc(n.body)}</div></details>`).join('');
}
async function saveStudyNotes(drafts){
  const w=workspace(), notes=w.studyNotes||(w.studyNotes={}), added=[];
  for(const {title,body} of drafts){
    if(typeof body!=='string'||!body.trim())continue;
    const heading=body.match(/^#\s+(.+)$/m)?.[1]||body.trim().split(/\r?\n/,1)[0];
    const name=title.trim()||heading.trim().slice(0,100);
    if(Object.values(notes).some(n=>n.title===name && n.body===body))continue;
    const id=crypto.randomUUID();
    notes[id]={title:name,body,updatedAt:Date.now()};added.push(id);
  }
  if(!added.length)return 0;
  try{
    await persistWorkspace();
    const saved=(await kvGet('meta'))?.workspace?.studyNotes;
    if(!added.every(id=>saved?.[id]?.body===notes[id].body)){
      const journal=JSON.parse(localStorage.getItem(JOURNAL_KEY)||'null');
      if(!added.every(id=>journal?.studyNotes?.[id]?.body===notes[id].body))throw Error('저장 공간을 확인한 뒤 다시 시도해 주세요.');
    }
    return added.length;
  }catch(error){
    for(const id of added)delete notes[id];
    throw error;
  }
}
async function addStudyNotes(files){
  if(studyNotesSaving){toast('필기를 저장하는 중이에요. 잠시 후 다시 시도해 주세요.');return;}
  if(!files && !studyDraft.body.trim()){toast('필기 내용을 붙여넣어 주세요.');return;}
  studyNotesSaving=true;
  const paste={...studyDraft};
  try{
    const drafts=files?await Promise.all(files.map(async file=>{
      if(!/\.(md|markdown|txt)$/i.test(file.name))throw Error(file.name+' · Markdown 또는 텍스트 파일을 선택해 주세요.');
      const body=await file.text();
      if(!body.trim())throw Error(file.name+' · 빈 파일입니다.');
      return {title:file.name.replace(/\.[^.]+$/,''),body};
    })):[paste];
    const count=await saveStudyNotes(drafts);
    if(!files && paste.body===studyDraft.body && paste.title===studyDraft.title)studyDraft={title:'',body:''};
    notebookFilter='';render();
    toast(count?'필기 '+count+'편을 저장했어요.':'같은 내용의 필기가 이미 저장되어 있어요.');
  }catch(error){toast(error.message||'필기를 저장하지 못했어요.','err');}
  finally{studyNotesSaving=false;}
}
function vNotebook(){return pageHeading('추론 노트','정답보다 오래 남길 것. 나의 판단이 바뀐 이유.',`<button class="btn" data-w="export-notes">${icon('download')}노트 내보내기</button>`)+studyEditor()+`<div class="library-toolbar"><label class="search-box">${icon('search')}<input id="notebook-search" type="text" aria-label="추론 노트 검색" value="${esc(notebookFilter)}" placeholder="제목, 필기 내용, 나의 원칙 검색…"></label></div><div id="notebook-list">${notebookList()}</div>`;}
function notesMarkdown(){const study=studyEntries().map(([,n])=>`## ${n.title}\n\n${n.body}\n\n`);return '# Project Genesis — 추론 노트\n\n'+study.concat(notebookEntries().map(([id,n])=>`## ${S.bank[id].topic||S.bank[id].question}\n\n- 문항: ${id}\n- 분류: ${NOTE_TYPES[n.kind]||'학습 기록'}\n- 기록일: ${dstr(n.updatedAt||Date.now())}\n\n${n.reasoning?'### 내가 남긴 판단\n'+n.reasoning+'\n\n':''}${n.rule?'### KEY\n'+n.rule+'\n\n':''}${n.cue?'### 다음에 확인할 단서\n'+n.cue+'\n\n':''}`)).join('---\n\n');}
function tutorPrompt(id){const it=S.bank[id],n=workspace().notes[id]||{};return `Project Genesis 직접 해설 요청 (Encounter 아님)\n\n${it.stem}\n${it.question}\n${(it.labs||[]).map(l=>`${l.name}: ${l.value} ${l.unit||''} (참고치 ${l.ref||''})`).join('\n')}\n${it.findings_text||''}\n${(it.options||[]).map(o=>o.label+'. '+o.text).join('\n')}\n\n문항에 저장된 정답: ${it.answer} (타당성을 별도로 검증해 주세요.)\n내 판단: ${n.reasoning||'아직 기록하지 않음'}\n내가 정리한 원칙: ${n.rule||'아직 기록하지 않음'}\n\n내 추론에서 오류·맞지만 불충분한 부분·누락을 구분하고, 정상 생리 → 병태생리 → 검사 → 치료를 인과적으로 연결해 주세요. 선택지별 분석, KEY, 재사용할 판단 기준(HBM), reasoning skeleton을 제공하고 Textbook Floor와 Frontier Delta를 구분해 주세요. 출처가 필요한 주장은 최신 근거를 확인하고, 제시되지 않은 환자 정보를 만들지 마세요.`;}
render=function(){if(!uiReady)return;const activeRoute=ROUTES[route]?route:'dash';switchSessionSpace(schoolRoute(activeRoute));document.body.classList.toggle('school-space',schoolRoute(activeRoute));document.body.classList.toggle('focus-mode',quizRoute(activeRoute)&&!!session&&!session.done&&!!workspace().preferences.focusMode);document.documentElement.style.setProperty('--reading',readingSize()+'px');document.querySelectorAll('nav a').forEach(a=>{const selected=a.closest('.track-switch')?a.dataset.r===(schoolRoute(activeRoute)?'school':'dash'):a.dataset.r===activeRoute;a.classList.toggle('on',selected);if(selected)a.setAttribute('aria-current',a.closest('.track-switch')?'true':'page');else a.removeAttribute('aria-current');});$('#route-title').textContent=ROUTES[activeRoute][0];document.title=ROUTES[activeRoute][0]+' · KMLE QBank';
 const views={mock:vMock,rounds:vRounds,dash:vDash,browse:vBrowse,quiz:vQuiz,review:vReview,notebook:vNotebook,school:vSchool,'school-quiz':()=>vSchoolQuiz(),'school-review':vReview,'school-backup':()=>pageHeading('전체 백업 · 데이터','KMLE와 학교 내신의 학습 기록을 함께 보관합니다.')+vBackup(),skills:vSkills,insights:()=>pageHeading('학습 분석','정답률과 확신도 사이에서, 다음 학습의 방향을 찾습니다.') +retentionInsights()+(typeof reasoningPatternsPanel==='function'?reasoningPatternsPanel():'')+oldDashboard(),add:()=>pageHeading('문항 가져오기','보유한 JSON 문항을 나의 라이브러리에 추가하세요.')+vAdd(),backup:()=>pageHeading('백업 · 데이터','학습의 흔적을 보관하고, 다른 기기에서도 이어가세요.')+vBackup()};app.innerHTML=views[activeRoute]();if(activeRoute==='rounds')window.KMLEVisualPractice?.scan(app);
 document.querySelector('.top-actions [data-w="focus"]').hidden=!(quizRoute(activeRoute)&&session&&!session.done);
 if(activeRoute==='quiz'&&!session)updatePool();$('#review-count').textContent=reviewGroups(false).due.length;
 if(activeRoute==='backup'||activeRoute==='school-backup'){const old=$('#est');if(old)old.textContent=`문항 ${Object.keys(S.bank).length}개 · 풀이 ${S.attempts.length}회 · 추론 노트 ${Object.keys(workspace().notes).length}개 · Obsidian 필기 ${studyEntries('').length}편`;}persistSession();tickTimer();};
function timerState(){const w=workspace();return w.timer||(w.timer={remaining:w.preferences.focusMinutes*60,deadline:null,finished:false});}
function tickTimer(){if(!uiReady)return;const t=timerState();let seconds=t.deadline?Math.max(0,Math.ceil((t.deadline-Date.now())/1000)):t.remaining;if(t.deadline&&seconds===0){t.deadline=null;t.remaining=0;t.finished=true;persistWorkspace();toast('집중 시간이 끝났어요. 지금 문제를 마친 뒤 잠깐 쉬어가세요.');}const el=$('#focus-clock');if(el)el.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');const btn=$('#timer-toggle');if(btn)btn.textContent=t.deadline?'일시정지':t.finished?'다시 시작':'시작';}
function startTimer(){const t=timerState();if(t.finished||!t.remaining){t.remaining=workspace().preferences.focusMinutes*60;t.finished=false;}if(!t.deadline)t.deadline=Date.now()+t.remaining*1000;persistWorkspace();tickTimer();}
setInterval(tickTimer,1000);
async function updateNote(el){const id=el.dataset.id,n=workspace().notes[id]||{};workspace().notes[id]={...n,[el.dataset.note]:el.value,updatedAt:Date.now()};await persistWorkspace();const status=document.getElementById('note-status-'+id);if(status)status.textContent='저장됨';}
document.addEventListener('input',e=>{const t=e.target;if(t.id==='study-title')studyDraft.title=t.value;if(t.id==='study-body')studyDraft.body=t.value;if(t.id==='reasoning-draft'&&session){session.reasoning=t.value;persistSession();}if(t.dataset.note)updateNote(t);if(t.id==='notebook-search'){notebookFilter=t.value;$('#notebook-list').innerHTML=notebookList();}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='study-files'){const files=Array.from(t.files||[]);t.value='';if(files.length)addStudyNotes(files);return;}if(t.dataset.note)updateNote(t);if(t.id==='daily-goal'){workspace().preferences.dailyGoal=Math.max(1,Math.min(300,Number(t.value)||20));persistWorkspace();render();}if(t.id==='focus-minutes'){workspace().preferences.focusMinutes=Number(t.value);workspace().timer={remaining:Number(t.value)*60,deadline:null,finished:false};persistWorkspace();tickTimer();}if(t.dataset.b==='subj'){browse.sys='';browse.sub='';render();}if(t.dataset.b==='status')render();});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-w]');if(!b)return;const id=b.dataset.id;
 switch(b.dataset.w){
 case'skip-main':e.preventDefault();app.focus();break;
 case'menu':document.body.classList.toggle('menu-open');b.setAttribute('aria-expanded',String(document.body.classList.contains('menu-open')));break;
 case'close-menu':document.body.classList.remove('menu-open');document.querySelector('[data-w="menu"]').setAttribute('aria-expanded','false');break;
 case'search':go('browse');document.querySelector('[data-b="q"]')?.focus();break;
 case'focus':if(!quizRoute()||!session||session.done){toast('문제 풀이 중에 집중 모드를 사용할 수 있어요.');break;}workspace().preferences.focusMode=!workspace().preferences.focusMode;render();break;
 case'text-size':workspace().preferences.largeText=!workspace().preferences.largeText;render();break;
 case'resume':go('quiz');break;
 case'smart-start':{const before=session;startSession(pool({...JSON.parse(JSON.stringify(FILTER0)),n:workspace().preferences.dailyGoal}).slice(0,workspace().preferences.dailyGoal),true);if(session&&session!==before)startTimer();break;}
 case'system':browse.subj=b.dataset.subject;browse.sys=b.dataset.system;browse.sub='';browse.status='all';browse.q='';browse.blockId='';browse.track='';go('browse');break;
 case'library-filter':browse.status=b.dataset.value;browse.blockId='';render();break;
 case'bookmark':{const val=!isBookmarked(id);workspace().bookmarks[id]={value:val,updatedAt:Date.now()};await persistWorkspace();b.innerHTML=icon('bookmark')+(val?'저장됨':'북마크');b.setAttribute('aria-label',val?'북마크 해제':'북마크');toast(val?'북마크에 저장했어요.':'북마크를 해제했어요.');break;}
 case'recall-one':startSession([id],true);break;
 case'pre-confidence':if(awaitingRecall()){session.preConfidence=Number(b.dataset.value);render();}break;
 case'prediction-match':if(session?.prediction&&session.choice){session.predictionChoice=session.choice;session.predictionMatch=b.dataset.value;render();}break;
 case'open-options':if(awaitingRecall()){freezePrediction(b.dataset.mode);render();app.querySelector('[data-act="choose"]')?.focus();}break;
 case'review-start':startSession((reviewGroups()[b.dataset.mode]||[]).slice(0,20),true);break;
 case'open-question':browse.q=id;browse.subj='';browse.sys='';browse.sub='';browse.status='all';browse.blockId='';browse.track='';go('browse');{const d=app.querySelector('details.qd');if(d)d.open=true;}break;
 case'copy-encounter':await copy(encounterRequest(S.bank[id]));break;
 case'copy-tutor':await copy(tutorPrompt(id));break;
 case'save-study-note':await addStudyNotes();break;
 case'attach-study-files':$('#study-files').click();break;
 case'export-notes':{if(!notebookEntries().length&&!studyEntries().length){toast('내보낼 노트가 없습니다.');break;}const blob=new Blob([notesMarkdown()],{type:'text/markdown;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`Genesis-notes-${dstr(Date.now())}.md`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);break;}
 case'timer-toggle':{const t=timerState();if(t.deadline){t.remaining=Math.max(0,Math.ceil((t.deadline-Date.now())/1000));t.deadline=null;persistWorkspace();tickTimer();}else startTimer();break;}
 case'timer-reset':workspace().timer={remaining:workspace().preferences.focusMinutes*60,deadline:null,finished:false};persistWorkspace();tickTimer();break;
 }
});
document.addEventListener('click',e=>{if(e.target.closest('.sidebar a')){document.body.classList.remove('menu-open');document.querySelector('[data-w="menu"]')?.setAttribute('aria-expanded','false');}});
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='/'&&!schoolRoute()){e.preventDefault();go('browse');document.querySelector('[data-b="q"]')?.focus();}if(e.key==='Escape'){if(document.body.classList.contains('menu-open')){document.body.classList.remove('menu-open');const toggle=document.querySelector('[data-w="menu"]');toggle.setAttribute('aria-expanded','false');toggle.focus();}if(workspace().preferences.focusMode){workspace().preferences.focusMode=false;render();}}if(e.key.toLowerCase()==='f'&&quizRoute()&&session&&!session.done&&!S.bank[session.ids[session.i]]?.options.some(o=>o.label==='F')){workspace().preferences.focusMode=!workspace().preferences.focusMode;render();}});

document.querySelector('.skip-link').dataset.w='skip-main';
