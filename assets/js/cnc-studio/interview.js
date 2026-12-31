import {progressPage,weakPage,questionKey,readMarks,recordMark,rating as gradeLabel,overview as coursePrompt} from './weak-questions.js?v=2';
import {scenarios} from './scenario-questions.js';

// One question tree or cross-course case per round. Queue indices refer to the original tree even
// on a second pass, so retrying one question never shifts the other ratings.
export function createInterview({course,content,branches,samples,t,local,btn,icon,arrow,textPair,sketch,series,figure,sourceName}){
  const trees=content.questions;
  const key=set=>set?'mechatlas.scenario.v1.'+set:'mechatlas.interview.v1.'+course.id;
  const ids=s=>Array.from({length:s.set?series[s.set].steps.length:trees[s.thread].followUps.length+2},(_,n)=>n);
  const isRound=s=>s.view==='speak'&&['interview','scenario'].includes(s.kind);
  const scenarioRow=(s,q)=>scenarios[s.set][series[s.set].steps[q].unit];
  const rating=n=>gradeLabel(t,n);
  let saveFailed=false;
  const overview=()=>coursePrompt(t);
  const topic=i=>local(trees[i].topic);
  const title=()=>t('模拟面审','Mock interview');
  const label=q=>q===0?t('课程概述','Overview'):q===1?t('直接追问','Follow-up'):t('深入追问','Going deeper');
  const row=(i,q)=>q===1?trees[i]:trees[i].followUps[q-2];
  const prompt=(s,q)=>s.set?local(scenarioRow(s,q).q):q?local(row(s.thread,q).q):overview();
  const unit=s=>s.set?s.id:branches[s.thread][Math.max(0,s.q-1)];
  const firstThread=id=>{
    const primary=branches.findIndex(xs=>xs[0]===id);
    return primary>=0?primary:Math.max(0,branches.findIndex(xs=>xs.includes(id)));
  };
  function start(thread,set){
    return {view:'speak',kind:set?'scenario':'interview',set,thread,queue:ids({thread,set}),q:0,phase:'oral',grades:[],retry:false};
  }
  // Only the studio can supply a validated set available in this course.
  function read(p,set){
    const thread=Number(p.get('thread'));
    const s=start(!set&&Number.isInteger(thread)&&trees[thread]?thread:0,set);
    const run=p.get('run');
    if(run&&/^[0-3]{1,4}$/.test(run)){
      const queue=Array.from(run,Number);
      if(queue.every((x,i)=>s.queue.includes(x)&&(!i||x>queue[i-1])))s.queue=queue;
    }
    const q=Number(p.get('q'));
    s.q=s.queue.includes(q)?q:s.queue[0];
    const scores=p.get('grades')||'';
    s.grades=ids(s).map(n=>/^[012]$/.test(scores[n]??'')?Number(scores[n]):null);
    // Partial retries need ratings for every excluded question.
    if(s.grades.some((g,n)=>g===null&&!s.queue.includes(n)))return start(s.thread,set);
    if(p.get('phase')==='check'){
      s.phase='check';
      s.q=s.queue.find(n=>n===s.q||s.grades[n]===null);
    }
    if(p.get('phase')==='done'&&s.grades.every(n=>n!==null))s.phase='done';
    s.shown=!set&&s.phase==='check'&&s.q===1&&p.get('show')==='2'?2:0;
    return s;
  }
  function write(p,s){
    if(s.set)p.set('set',s.set);
    else p.set('thread',s.thread);
    p.set('run',s.queue.join(''));
    p.set('phase',s.phase);
  }

  // This tab can resume a round. Deep links remain usable with storage off.
  function remember(s,params){
    if(!isRound(s)||s.sheet)return;
    // A case may be resumed from another course. Leave that course's
    // local unit and diagram settings under the control of its own studio.
    if(s.set)for(const field of ['unit','from','frame','value'])params.delete(field);
    try{sessionStorage.setItem(key(s.set),params.toString())}catch{}
  }
  function resume(set){
    try{
      const p=new URLSearchParams(sessionStorage.getItem(key(set))||'');
      if(p.get('studio')!=='speak')return;
      if(set?p.get('kind')==='scenario'&&p.get('set')===set:p.get('kind')==='interview')return p;
    }catch{}
  }
  function menu(){
    const saved=resume(),last=saved&&read(saved);
    const next=last?.phase==='done'&&last.grades.every(g=>g===2);
    const detail=last&&!next?(last.phase==='done'?t('回看自评','Review results'):t('继续上次练习','Resume'))+' · '+topic(last.thread):
      t('连续口答，结束后自评','Answer aloud, then check your answers');
    return btn('interview','<span>'+title()+'<small>'+detail+'</small></span>'+icon('next'),'choice mock-choice');
  }
  function savedCase(set){
    const params=resume(set);
    if(!params)return;
    const old=read(params,set);
    if(old.phase!=='done'||old.grades.some(g=>g!==2))return old;
  }
  function caseButton(set){
    const old=savedCase(set);
    const action=!old?t('跨课面审','Cross-course interview'):old.phase==='done'?t('回看自评','Review results'):t('继续面审','Resume interview');
    return btn('scenario-'+set,icon('speak')+action,'scenario-choice',
      `aria-label="${action} · ${t(...series[set].title)}"`);
  }
  function enter(s){
    const saved=resume();
    if(saved){
      const old=read(saved);
      if(old.phase!=='done'||old.grades.some(g=>g!==2))return old;
      return start((old.thread+1)%trees.length);
    }
    return start(firstThread(s.id));
  }

  function advance(s,grade){
    const grades=s.grades.slice();
    if(s.phase==='check'){
      grades[s.q]=grade;
      const id=questionKey(course.id,s.thread,s.q,s.set);
      if(!recordMark(id,grade,s.q&&!s.set?unit(s):undefined))saveFailed=true;
    }
    const next=s.queue[s.queue.indexOf(s.q)+1];
    if(next!=null)return {grades,q:next};
    return {grades,q:s.queue[0],phase:s.phase==='oral'?'check':'done'};
  }
  function retry(s,n){
    const queue=ids(s).filter(i=>n==null?s.grades[i]!==2:i===n);
    return {phase:'oral',queue,q:queue[0]};
  }
  function progress(s){
    const pos=s.queue.indexOf(s.q)+1,len=s.queue.length;
    const segments=s.queue.map((n,i)=>'<i class="'+(i+1<pos?'past':n===s.q?'now':'')+'"></i>').join('');
    return '<div class="mock-progress"><span>'+pos+' / '+len+'</span><span class="mock-segments" aria-hidden="true">'+segments+'</span></div>';
  }
  function reviewLink(){
    const count=readMarks()?.length;
    if(saveFailed)return '<small role="status">'+t('无法保存到薄弱题清单，本轮仍可重练。','Could not save to the review list. You can still repeat this round.')+'</small>';
    const weak=count?`<a class="weak-link" href="${weakPage}">${icon('book')}${t('面审薄弱题','Interview review')} · ${count}${icon('next')}</a>`:'';
    return `<div class="progress-links">${weak}<a href="${progressPage}" class="progress-link">${t('学习进度','Progress')} ${icon('next')}</a></div>`;
  }
  function recap(s){
    const list=ids(s),weak=list.filter(n=>s.grades[n]!==2);
    return `<section class="recap mock-recap${s.set?' scenario-recap':''}">
      <div class="recap-top"><div class="kicker">${s.set?t(...series[s.set].title):title()+' · '+topic(s.thread)} · ${t('本轮自评','Self-assessment')}</div>${reviewLink()}</div>
      <h1>${weak.length?t('还有 '+weak.length+' 题值得再练',weak.length===1?'One question to revisit':weak.length+' questions to revisit'):t('本轮都能独立说清了','You explained every answer on your own')}</h1>
      ${list.map(n=>btn('revisit-'+n,'<span>'+(s.set?'<b>'+t(...series[s.set].steps[n].title)+'</b>':'')+prompt(s,n)+'</span><small>'+rating(s.grades[n])+icon('again')+'</small>','result'+(s.grades[n]===2?'':' weak'))).join('')}
      <div class="foot">
        ${btn('restart',icon('again')+t('重练整轮','Repeat round'),'link')}
        ${s.set?btn('choose',icon('cross')+t('选择练习','Choose practice'),'link'):
          btn('another',arrow(t('下个主题','Next topic')),weak.length?'link':'primary')}
        ${weak.length?btn('weak',arrow(t('只练薄弱题','Practise missed questions')),'primary'):''}
      </div></section>`;
  }
  function picker(i){
    return `<details class="mock-picker">
      <summary>${t('追问主题','Topic')} · ${topic(i)}${icon('expand')}</summary>
      <div>${trees.map((_,n)=>btn('thread-'+n,topic(n),'link',i===n?'aria-current="true"':'')).join('')}</div>
    </details>`;
  }
  // Separate the givens from the question. Keep decimal points and
  // quantities together when the desktop window is narrow.
  function caseHeading(question){
    const stop=Math.max(question.lastIndexOf('。'),question.lastIndexOf('. '));
    const format=str=>str.replace(/([−+]?\d[\d.,]* (?:m\/s|mm|cm|ms|rpm|Hz|μm|N|°C|齿|转\/分))/g,
      '<span class="quantity">$1</span>');
    if(stop<0)return format(question);
    return '<span class="given">'+format(question.slice(0,stop+1))+'</span>'+format(question.slice(stop+1).trim());
  }
  function screen(s){
    if(s.phase==='done')return recap(s);
    const i=s.thread,q=s.q,checking=s.phase==='check';
    const group=s.set&&series[s.set];
    const courseName=group?sourceName(group.steps[q].course):t(course.nameZh,course.nameEn);
    const stage=checking?t('对照自评','Check your answer'):label(q);
    const showSketch=!group&&sketch&&i===1&&q===2;
    const example=checking?(group?scenarioRow(s,q).a:q===0?content.overview:q===1?samples[i]:row(i,q).a):null;
    return `<section class="mock ${group?'scenario':''} ${checking?'checking':'asking'}">
      <div class="mock-meta"><span>${icon(group?'cross':'speak')}${group?t('跨课面审','Cross-course interview'):title()} · ${t('自编练习','Original practice')}</span>${progress(s)}</div>
      <div class="mock-body">
        <div class="mock-context">${group?t(...group.title):courseName}</div>
        <div class="mock-phase">${group?courseName:stage+(q?' · '+topic(i):'')}</div>
        ${!group&&q>1&&!s.queue.includes(1)?'<p class="mock-parent">'+prompt(s,1)+'</p>':''}
        <h1>${group&&!checking?caseHeading(prompt(s,q)):prompt(s,q)}</h1>
        ${showSketch?sketch(false,t):''}
        ${checking?`${group?figure():''}<div class="mock-reference">
          <div class="mock-caption">${t('参考回答','Sample answer')}
            ${!group&&q?btn('inspect',icon('explore')+t('查看图解','Explore diagram'),'link'):''}
          </div>${textPair(example)}
          ${!group&&q===1?`<details class="explanation"${s.shown===2?' open':''}><summary>${t('完整讲解','Full explanation')}${icon('expand')}</summary>${textPair(trees[i].a)}</details>`:''}
        </div>
        <div class="mock-ratings" role="group" aria-label="${t('自评后继续','Rate yourself to continue')}">
          ${[0,1,2].map(n=>btn('assess-'+n,rating(n),'mark')).join('')}
        </div>`:`
        <div class="mock-actions">
          ${btn('respond',arrow(s.q===s.queue.at(-1)?t('答完，开始自评','Finish and check'):t('答完，下一题','Next question')),'primary')}
          ${!group&&!q&&s.queue.length===ids(s).length?picker(i):''}
        </div>`}
      </div></section>`;
  }
  return {isRound,unit,start,read,write,menu,enter,remember,advance,retry,screen,
    reviewLink,caseButton,enterCase:set=>savedCase(set)??start(0,set),
    restart:s=>start(s.thread,s.set),another:s=>start((s.thread+1)%trees.length)};
}
