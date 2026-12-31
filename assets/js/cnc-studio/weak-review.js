import {questions,diagram} from './question-catalog.js?v=3';
import {referenceSketch} from './application.js';
import {progressPage,marksChanged,readMarks,recordMark,rating,overview} from './weak-questions.js?v=2';

const size=5;
export function mount(site){
  const t=(zh,en)=>document.documentElement.lang==='en'?en:zh;
  const local=o=>t(o.zh,o.en);
  const text=o=>site.pair(o.en,o.zh);
  const catalog=questions(site);
  const scopes={all:['全部','All'],course:['单课','Single course'],case:['跨课','Cross-course']};
  const root=document.createElement('section');
  root.id='cnc-studio';
  root.className='page-wrap weak-review';
  // Keep this anchor stable when the shared return trail updates it.
  root.innerHTML=`<div class="weak-nav">
    <a class="course-return" href="course.html?review=1">${site.ui('← Course review','← 课程复习')}</a>
    <a class="progress-link" href="${progressPage}">${site.ui('Progress','学习进度')} →</a>
    </div><div class="stage" tabindex="-1"></div>`;
  site.main.replaceChildren(root);
  const stage=root.querySelector('.stage');
  const params=new URLSearchParams(location.search);
  const scope=()=>Object.hasOwn(scopes,params.get('scope'))?params.get('scope'):'all';
  const name=item=>t(item.course.nameZh,item.course.nameEn);
  const prompt=item=>item.q?local(item.q):overview(t);
  const button=(key,label,cls='',attrs='')=>`<button type="button" class="${cls}" data-weak="${key}" ${attrs}>${label}</button>`;
  const markLabel=grade=>rating(t,grade);
  const title=()=>t('面审薄弱题','Interview review');
  let failed=false;
  function save(){
    const url=new URL(location.href);
    url.search=params.toString();
    history.replaceState(history.state,'',url);
  }
  function batch(){
    const keys=(params.get('drill')||'').split(',');
    return keys.length<=size&&new Set(keys).size===keys.length&&keys.every(k=>catalog.has(k))?keys:[];
  }
  function clear(){
    for(const key of ['drill','at','answer','full'])params.delete(key);
  }
  function start(ids){
    clear();
    params.set('drill',ids.join(','));
    render(true);
  }
  function selection(rows,key=scope()){
    return rows.filter(r=>key==='all'||catalog.get(r.id).scope===key);
  }
  function list(rows){
    const filtered=selection(rows);
    const filters=Object.entries(scopes).map(([key,labels])=>button('scope-'+key,
      t(...labels)+' <span>'+selection(rows,key).length+'</span>','','aria-pressed="'+(scope()===key)+'"')).join('');
    return `<section class="weak-list">
      <div class="weak-head"><h1>${title()}</h1>
        ${filtered.length?button('begin',t('练习 '+Math.min(size,filtered.length)+' 题','Practise '+Math.min(size,filtered.length))+' →','primary'):''}
      </div>
      <div class="weak-filters" role="group" aria-label="${t('题目来源','Question source')}">${filters}</div>
      ${filtered.length?`<p class="weak-note">${t('先练没答出的题，同一组里先练较早标记的题。','Unanswered questions come first, oldest ratings first within each group.')}</p>
        <div class="weak-items">${filtered.map(r=>{
          const item=catalog.get(r.id);
          return button('pick-'+r.id,`<span><small>${name(item)} · ${local(item.topic)}</small>${site.esc(prompt(item))}</span>
            <span class="weak-score">${markLabel(r.grade)} <span aria-hidden="true">→</span></span>`,'result score-'+r.grade);
        }).join('')}</div>`:
        `<div class="weak-empty"><h2>${t('暂无待练题','No questions to revisit')}</h2>
        <p>${t('在模拟面审或跨课面审中选择「没答出」或「有遗漏」，题目就会收录在这里。','Rate a mock interview answer “Not yet” or “Missed details” to add it here.')}</p>
        <a class="primary" href="index.html#courses">${t('选择课程','Choose a course')} →</a></div>`}
      <p class="weak-note">${t('自评保存在当前浏览器。选择「独立说清」后，该题移出清单。','Ratings stay in this browser. “Explained it” removes a question from this list.')}</p>
    </section>`;
  }
  function exercise(item,at,total){
    const answer=params.has('answer');
    return `<section class="mock ${answer?'checking':'asking'}">
      <div class="mock-meta">${button('list','← '+title(),'link')}<span>${at+1} / ${total}</span></div>
      <div class="mock-body">
        <div class="mock-context">${name(item)}</div>
        <div class="mock-phase">${local(item.topic)}</div>
        ${item.parent?'<p class="mock-parent">'+site.esc(local(item.parent))+'</p>':''}
        <h1>${site.esc(prompt(item))}</h1>
        ${item.sketch?referenceSketch(false,t):''}
        ${answer?`<div class="mock-reference">
          <div class="mock-caption">${t('参考回答','Sample answer')}${diagram(site,t,item)}</div>
          ${text(item.a)}
          ${item.full?`<details class="explanation"${params.has('full')?' open':''}>
            <summary>${t('完整讲解','Full explanation')} ⌄</summary>${text(item.full)}</details>`:''}
          </div>
          <div class="mock-ratings" role="group" aria-label="${t('自评','Self-assessment')}">
          ${[0,1,2].map(n=>button('rate-'+n,markLabel(n))).join('')}</div>`:
          '<div class="mock-actions">'+button('show',t('答完，看参考回答','Check my answer')+' →','primary')+'</div>'}
      </div></section>`;
  }
  function recap(ids,rows){
    const left=ids.filter(id=>rows.some(r=>r.id===id)).length;
    return `<section class="weak-empty">
      <div class="kicker">${t('本轮结束','Round complete')}</div>
      <h1>${left?t('本轮还有 '+left+' 题待练',left===1?'One question to revisit':left+' questions to revisit'):t('本轮题目已全部移出清单','All questions in this round cleared')}</h1>
      <div class="mock-actions">
        ${left?button('retry',t('重练这几题','Retry remaining questions')+' →','primary'):''}
        ${button('list',t('返回清单','Back to list')+' · '+rows.length,left?'link':'primary')}
      </div>
    </section>`;
  }
  function render(move=false){
    document.title=title()+' · MechAtlas';
    const saved=readMarks();
    const rows=(saved||[]).filter(r=>catalog.has(r.id));
    const ids=batch();
    let at=Number(params.get('at'));
    if(!Number.isInteger(at)||at<0||at>ids.length)at=0;
    // A second tab may have cleared the question while this one was open.
    while(at<ids.length&&!rows.some(r=>r.id===ids[at])){
      at++;
      params.delete('answer');params.delete('full');
    }
    if(ids.length)params.set('at',at);
    const mark=rows.find(r=>r.id===ids[at]);
    if(!saved||failed){
      stage.innerHTML=`<div class="weak-empty" role="alert"><h1>${title()}</h1><p>${t('当前浏览器无法保存薄弱题，仍可在面审结束后重练本轮。','Browser storage is unavailable. You can still retry a round at the end of an interview.')}</p></div>`;
    }else if(!ids.length)stage.innerHTML=list(rows);
    else if(!mark)stage.innerHTML=recap(ids,rows);
    else stage.innerHTML=exercise(catalog.get(mark.id),at,ids.length);
    save();
    const full=stage.querySelector('details');
    if(full)full.ontoggle=()=>{
      if(!full.isConnected)return;
      if(full.open)params.set('full','1');else params.delete('full');
      save();
    };
    stage.onclick=e=>{
      const action=e.target.closest('[data-weak]')?.dataset.weak;
      if(!action)return;
      if(action.startsWith('pick-'))return start([action.slice(5)]);
      if(action==='begin')return start(selection(rows).slice(0,size).map(r=>r.id));
      if(action==='retry')return start(ids.filter(id=>rows.some(r=>r.id===id)));
      if(action==='list')clear();
      if(action.startsWith('scope-'))params.set('scope',action.slice(6));
      if(action==='show')params.set('answer','1');
      if(action.startsWith('rate-')&&mark&&params.has('answer')){
        failed=!recordMark(mark.id,Number(action.slice(5)),mark.unit);
        params.set('at',at+1);params.delete('answer');params.delete('full');
      }
      render(true);
    };
    if(move){stage.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}
  }
  document.addEventListener('readinglanguagechange',()=>render());
  window.addEventListener('storage',e=>{if(marksChanged(e))render()});
  window.addEventListener('pageshow',e=>{if(e.persisted)render()});
  render();
}
