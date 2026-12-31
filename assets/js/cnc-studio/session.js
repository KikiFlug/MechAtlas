import {series} from './cross-practice.js?v=3';
import {questions,diagram} from './question-catalog.js?v=3';
import {progressPage,weakPage,questionKey,recordMark,rating,overview} from './weak-questions.js?v=2';
import {referenceSketch} from './application.js';

// One complete question tree per course, then the four linked applications.
// Topic indices follow the course order of each case in cross-practice.js.
const defaults={
  position:[2,1,1,1], gear:[0,0,2,3], sleeve:[1,0,4,1], rod:[1,2,0,2],
  pick:[0,1,1,1], heat:[5,1,2,2], cutting:[1,1,1,0]
};
const slot=set=>'mechatlas.session.v1.'+set;
const all=rows=>rows.map((_,i)=>i);
const pad=i=>String(i+1).padStart(2,'0');

export function mount(site){
  const catalog=questions(site);
  const t=(zh,en)=>document.documentElement.lang==='en'?en:zh;
  const local=o=>site.esc(t(o.zh,o.en));
  const name=item=>site.esc(t(item.course.nameZh,item.course.nameEn));
  const prompt=item=>item.q?local(item.q):overview(t);
  const pair=o=>site.pair(o.en,o.zh);
  const title=()=>t('整场模拟面审','Full mock interview');
  const btn=(id,label,cls='link',extra='')=>`<button type="button" class="${cls}" data-session="${id}" ${extra}>${label}</button>`;
  const root=document.createElement('section');
  root.id='cnc-studio';
  root.className='page-wrap weak-review session';
  root.innerHTML=`<div class="weak-nav">
    <a class="course-return" href="index.html#courses">${site.ui('← Courses','← 课程面审')}</a>
    <span>${site.ui('Original practice','自编练习')}</span></div>
    <div class="stage" tabindex="-1"></div>`;
  site.main.replaceChildren(root);
  const stage=root.querySelector('.stage');
  let failed=false,paused=false;
  function plan(set,topics){
    const steps=series[set].steps;
    const rows=[];
    steps.forEach(({course},group)=>{
      const tree=site.content[course].questions[topics[group]];
      for(let n=0;n<2+tree.followUps.length;n++){
        rows.push({...catalog.get(questionKey(course,topics[group],n)),group,n});
      }
    });
    steps.forEach((step,n)=>rows.push({...catalog.get(questionKey(step.course,0,n,set)),group:steps.length,n}));
    return rows;
  }
  function read(p,set){
    const steps=series[set].steps;
    const topics=defaults[set].map((n,i)=>{
      const raw=p.get('topics')?.[i];
      return /^\d$/.test(raw)&&site.content[steps[i].course].questions[raw]?Number(raw):n;
    });
    const rows=plan(set,topics);
    const fresh={set,topics,rows,queue:all(rows),phase:'plan',at:0,grades:rows.map(()=>'-')};
    const phase=p.get('phase');
    if(!['oral','check','done'].includes(phase))return fresh;
    const queue=p.has('run')?p.get('run').split(',').map(Number):fresh.queue;
    if(!queue.every((n,i)=>Number.isInteger(n)&&rows[n]&&(!i||n>queue[i-1])))return fresh;
    const scores=p.get('grades');
    const grades=scores?.length===rows.length&&/^[012-]+$/.test(scores)?[...scores]:fresh.grades;
    const at=Number(p.get('at'));
    if(!Number.isInteger(at)||at<0||at>=queue.length)return fresh;
    if(grades.some((g,i)=>g==='-'&&(phase==='done'||!queue.includes(i)||(phase==='check'&&queue.indexOf(i)<at))))return fresh;
    return {...fresh,phase,queue,grades,at,full:phase==='check'&&p.has('full')};
  }
  const params=new URLSearchParams(location.search);
  const inMemory=new Map();
  const initial=Object.hasOwn(defaults,params.get('set'))?params.get('set'):'position';
  let s=params.has('topics')||params.has('phase')?read(params,initial):choose(initial);
  function choose(set){
    const old=saved(set);
    const p=new URLSearchParams();
    if(old&&old.phase!=='done')p.set('topics',old.topics.join(''));
    return read(p,set);
  }
  function saved(set){
    let raw=inMemory.get(set);
    if(!raw)try{raw=sessionStorage.getItem(slot(set))}catch{}
    if(!raw)return;
    const old=read(new URLSearchParams(raw),set);
    if(old.phase!=='plan')return old;
  }
  function save(){
    const p=new URLSearchParams({set:s.set,topics:s.topics.join('')});
    if(s.phase!=='plan'){
      p.set('phase',s.phase);
      p.set('at',s.at);
      if(s.queue.length!==s.rows.length)p.set('run',s.queue.join(','));
      p.set('grades',s.grades.join(''));
      if(s.full)p.set('full','1');
      inMemory.set(s.set,p.toString());
      try{sessionStorage.setItem(slot(s.set),p.toString())}catch{paused=true}
    }
    const url=new URL(location.href);
    url.search='review=1&reviewMode=session&'+p;
    if(params.has('via'))url.searchParams.set('via',params.get('via'));
    history.replaceState(history.state,'',url);
  }
  function setup(){
    const last=saved(s.set);
    const continuing=last&&last.phase!=='done'&&last.topics.join('')===s.topics.join('');
    const startLabel=t('开始口答 · '+s.rows.length+' 题','Start · '+s.rows.length+' questions');
    const resumeLabel=last&&last.phase!=='done'?t('继续上次','Resume')+' · '+
      (last.phase==='oral'?t('口答','Speaking'):t('自评','Review'))+' '+(last.at+1)+' / '+last.queue.length:t('上次复盘','Last results');
    const options=Object.entries(series).map(([key,g])=>
      btn('set-'+key,t(...g.title),'session-set','aria-pressed="'+(key===s.set)+'"')).join('');
    const sequence=series[s.set].steps.map(({course},i)=>{
      const label=name(s.rows.find(r=>r.group===i));
      const topics=site.content[course].questions.map((q,n)=>
        `<option value="${n}" ${s.topics[i]===n?'selected':''}>${local(q.topic)}</option>`).join('');
      return `<div class="session-course"><span>${pad(i)}</span><div><strong>${label}</strong>
        <select data-topic="${i}" aria-label="${label} · ${t('追问主题','Topic')}">${topics}</select></div></div>`;
    }).join('');
    return `<section class="session-plan">
      <h1>${title()}</h1><p class="weak-note">${t('先口答四门课，再完成跨课应用。整场答完后，逐题对照自评。','Answer aloud across four courses and a shared case. Check your answers at the end.')}</p>
      <div class="session-columns"><div class="session-sets" role="group" aria-label="${t('选择情境','Select a case')}">${options}</div>
      <div class="session-outline">${sequence}
        <div class="session-course case-end"><span>05</span><strong>${t('跨课应用 · 4 题','Shared case · 4 questions')}</strong></div>
      </div></div>
      <div class="session-actions">
        ${continuing?btn('start',t('重新开始','Start over'))+btn('resume',resumeLabel+' →','primary'):
          (last?btn('resume',resumeLabel,'resume'):'')+btn('start',startLabel+' →','primary')}
      </div></section>`;
  }
  function exercise(){
    const item=s.rows[s.queue[s.at]],checking=s.phase==='check',last=s.at===s.queue.length-1;
    const group=item.step?t(...series[s.set].title):name(item);
    const level=item.step?t('跨课应用','Shared case')+' · '+name(item):!item.n?t('课程概述','Overview'):
      item.n===1?t('直接追问','Follow-up'):t('深入追问','Going deeper');
    const retry=s.queue.length<s.rows.length;
    const segments=Array.from({length:5},(_,g)=>`<i class="${g===item.group?'now':g<item.group?'past':''}"></i>`).join('');
    const next=last?t('答完，开始自评','Finish and check'):t('答完，下一题','Next question');
    return `<section class="mock ${checking?'checking':'asking'}">
      <div class="mock-meta">${btn('plan','‹ '+title())}
        <div class="mock-progress"><span>${retry?t('重练','Retry')+' · ':''}${checking?t('自评','Review'):t('口答','Speaking')} ${s.at+1} / ${s.queue.length}</span>
          ${retry?'':'<span class="mock-segments" aria-hidden="true">'+segments+'</span>'}</div></div>
      <div class="mock-body">
        <div class="mock-context">${group}</div>
        <div class="mock-phase">${level}</div>
        ${item.parent&&(retry||checking)?'<p class="mock-parent">'+local(item.parent)+'</p>':''}
        <h1>${prompt(item)}</h1>
        ${item.sketch?referenceSketch(false,t):''}
        ${checking?`<div class="mock-reference">
          <div class="mock-caption">${t('参考回答','Sample answer')}${diagram(site,t,item)}</div>
          ${pair(item.a)}
          ${item.full?`<details class="explanation"${s.full?' open':''}><summary>${t('完整讲解','Full explanation')} ⌄</summary>${pair(item.full)}</details>`:''}
          </div><div class="mock-ratings" role="group" aria-label="${t('自评后继续','Rate yourself to continue')}">
            ${[0,1,2].map(n=>btn('grade-'+n,rating(t,n),'mark')).join('')}</div>`:
          `<div class="mock-actions">${btn('next',next+' →','primary')}</div>`}
      </div></section>`;
  }
  const weak=()=>all(s.rows).filter(n=>s.grades[n]!=='2');
  function results(){
    const missed=weak();
    const groups=Array.from({length:5},(_,group)=>{
      const ids=all(s.rows).filter(i=>s.rows[i].group===group);
      const count=ids.filter(i=>s.grades[i]!=='2').length;
      const label=group===4?t(...series[s.set].title):name(s.rows[ids[0]]);
      return `<details class="session-group"><summary><strong>${label}</strong><span class="${count?'missed':''}">${count?t(count+' 题待练',count+' to retry'):t('独立说清','All clear')} ⌄</span></summary>
        ${ids.map(i=>btn('retry-'+i,`<span>${prompt(s.rows[i])}</span><small>${rating(t,Number(s.grades[i]))} ↻</small>`,'result')).join('')}</details>`;
    }).join('');
    return `<section class="session-summary">
      <div class="recap-top"><div class="kicker">${t('整场复盘','Session review')}</div>
        <div class="progress-links">${failed?'':`<a href="${weakPage}" class="weak-link">${t('面审薄弱题','Interview review')} →</a>`}<a class="progress-link" href="${progressPage}">${t('学习进度','Progress')} →</a></div></div>
      <h1>${t('独立说清了 '+(s.rows.length-missed.length)+' / '+s.rows.length+' 题','Explained independently · '+(s.rows.length-missed.length)+' / '+s.rows.length)}</h1>
      ${groups}
      <div class="session-actions">${btn('plan',t('选择情境','Choose a case'))}
      ${btn('start',t('重练整场','Repeat session'),missed.length?'link':'primary')}
      ${missed.length?btn('weak',t('只练薄弱题','Retry missed questions')+' →','primary'):''}</div>
      </section>`;
  }
  function render(move=false){
    save();
    document.title=title()+' · MechAtlas';
    stage.innerHTML=s.phase==='plan'?setup():s.phase==='done'?results():exercise();
    if(failed||paused)stage.insertAdjacentHTML('beforeend','<p role="status" class="weak-note">'+
      (failed?t('无法更新薄弱题清单。本场仍可重练。','The review list could not be updated. You can still retry here.'):
        t('续练进度只能暂存在本页，请保留当前网址。','Progress is held on this page only. Keep this URL to continue.'))+'</p>');
    if(move){stage.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}
  }
  function start(queue){
    s={...s,phase:'oral',queue,at:0,full:false,grades:s.grades.map((g,i)=>queue.includes(i)?'-':g)};
  }
  stage.onchange=e=>{
    const el=e.target.closest('[data-topic]');
    if(!el)return;
    s.topics[el.dataset.topic]=Number(el.value);
    s.rows=plan(s.set,s.topics);
    render();
    stage.querySelector('[data-topic="'+el.dataset.topic+'"]').focus({preventScroll:true});
  };
  stage.addEventListener('toggle',e=>{
    if(e.target.matches('.explanation')&&e.target.isConnected){s.full=e.target.open;save()}
  },true);
  stage.onclick=e=>{
    const action=e.target.closest('[data-session]')?.dataset.session;
    if(!action)return;
    const [key,arg]=action.split('-');
    if(key==='set'){
      if(s.set===arg)return;
      s=choose(arg);
      render();
      stage.querySelector('[data-session="'+action+'"]').focus({preventScroll:true});
      return;
    }
    if(key==='plan')s.phase='plan';
    if(key==='resume')s=saved(s.set)||s;
    if(key==='start')start(all(s.rows));
    if(key==='weak')start(weak());
    if(key==='retry')start([Number(arg)]);
    if(key==='next'||key==='grade'){
      s.full=false;
      if(key==='grade'){
        const i=s.queue[s.at],item=s.rows[i];
        s.grades[i]=arg;
        if(!recordMark(item.id,Number(arg),item.unit))failed=true;
      }
      if(++s.at===s.queue.length){
        s.at=0;
        s.phase=s.phase==='oral'?'check':'done';
      }
    }
    render(true);
  };
  document.addEventListener('readinglanguagechange',()=>{
    const expanded=[...stage.querySelectorAll('.session-group')].map(el=>el.open);
    render();
    stage.querySelectorAll('.session-group').forEach((el,i)=>el.open=expanded[i]);
  });
  render();
}
