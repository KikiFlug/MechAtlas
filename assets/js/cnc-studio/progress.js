import {banks,report,reviewStore} from './progress-model.js?v=2';
import {rating,marksChanged,weakPage} from './weak-questions.js?v=2';

export function mount(site){
  const data=banks(site);
  const t=(zh,en)=>document.documentElement.lang==='en'?en:zh;
  const local=o=>site.esc(t(o.zh,o.en));
  const name=c=>site.esc(t(c.nameZh,c.nameEn));
  const params=new URLSearchParams(location.search);
  let review=params.get('track')==='review';
  let filter=['weak','new'].includes(params.get('filter'))?params.get('filter'):'all';
  let opened=params.get('open');
  const root=document.createElement('section');
  root.id='cnc-studio';
  root.className='page-wrap weak-review progress-page';
  root.innerHTML=`<div class="weak-nav">
    <a class="course-return" href="index.html#courses">${site.ui('← Courses','← 课程面审')}</a>
    <span>${site.ui('Latest self-ratings in this browser','当前浏览器 · 每题最近一次自评')}</span>
    </div><div class="progress-body"></div>`;
  site.main.replaceChildren(root);
  const body=root.querySelector('.progress-body');
  function save(){
    const url=new URL(location.href),p=url.searchParams;
    if(review)p.set('track','review');else p.delete('track');
    if(filter!=='all')p.set('filter',filter);else p.delete('filter');
    if(opened)p.set('open',opened);else p.delete('open');
    history.replaceState(history.state,'',url);
  }
  const option=(kind,key,label,on)=>`<button type="button" data-${kind}="${key}" aria-pressed="${on}">${label}</button>`;
  const label=g=>g===3?t('未自评','Unrated'):review?(g===2?t('已掌握','Mastered'):t('再练','Retry')):rating(t,g);
  const order=()=>review?[2,0,3]:[2,1,0,3];
  function meter(d){
    let offset=0;
    const arcs=order().map(g=>{
      const size=d.counts[g]/d.total*100;
      const arc=size?`<circle class="grade-${g}" cx="80" cy="80" r="69" pathLength="100" stroke-dasharray="${size} 100" stroke-dashoffset="${-offset}"/>`:'';
      offset+=size;
      return arc;
    }).join('');
    const legend=order().map(g=>`<li class="grade-${g}">${label(g)}<b>${d.counts[g]}</b></li>`).join('');
    return `<div class="rating-summary"><div class="rating-wheel">
      <svg aria-hidden="true" viewBox="0 0 160 160">${arcs}</svg>
      <span>${t('已自评','Rated')}</span><strong>${d.rated}<small> / ${d.total}</small></strong>
    </div><ul>${legend}</ul></div>`;
  }
  function recommendation(d){
    const topic=d.next;
    if(!topic)return `<div class="suggestion"><div class="kicker">${t('本组已全部自评','All items rated')}</div>
      <h2>${t('目前没有待练项','Nothing to retry')}</h2>
      <a class="primary" href="course.html?review=1&amp;reviewMode=session">${t('整场模拟面审','Full mock interview')} →</a></div>`;
    const heading=topic.weak?t('建议先练','Review first'):d.rated?t('接着练','Up next'):t('从这里开始','Start here');
    const note=topic.weak?label(topic.next.grade):label(3);
    const action=review?t('打开复习','Open review'):topic.weak?t('重练 '+topic.weak+' 题','Retry '+topic.weak+(topic.weak===1?' question':' questions')):t('开始口答','Start speaking');
    return `<div class="suggestion">
      <div class="kicker">${heading} · ${note}</div>
      <h2>${local(topic.topic)}</h2><p>${name(topic.course)}</p>
      <a class="primary" href="${site.esc(topic.target)}">${action} →</a></div>`;
  }
  function breakdown(d){
    return order().filter(g=>d.counts[g]).map(g=>label(g)+' '+d.counts[g]).join(' · ');
  }
  function courseRow(row){
    const id=row.course.id;
    const bars=order().map(g=>`<i class="grade-${g}" style="flex:${row.counts[g]}"></i>`).join('');
    const topics=[...row.topics].sort((a,b)=>Number(!!b.weak)-Number(!!a.weak));
    const links=topics.map(item=>`<a href="${site.esc(item.target)}" class="topic-line">
      <span>${local(item.topic)}</span>
      <small class="${item.weak?'to-practise':''}">${breakdown(item)}</small>
      <span aria-hidden="true">→</span></a>`).join('');
    return `<details data-course="${id}"${opened===id?' open':''}>
      <summary>
        <strong>${name(row.course)}</strong>
        <span class="rating-bar" role="img" aria-label="${breakdown(row)}">${bars}</span>
        <span class="course-count">${row.rated} / ${row.total}</span>
        <span class="${row.weak?'to-practise':''}">${row.weak?t(row.weak+' 道待练',row.weak+' to retry'):row.rated===row.total?label(2):row.rated?t('进行中','In progress'):label(3)}</span>
        <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="m5 9 7 7 7-7"/></svg>
      </summary><div class="topic-list">${links}</div></details>`;
  }
  function courseList(d){
    const groups={
      all:[t('全部','All'),d.courses],
      weak:[t('待练','To retry'),d.courses.filter(c=>c.weak)],
      new:[label(3),d.courses.filter(c=>!c.rated)]
    };
    const controls=Object.entries(groups).map(([key,[text,rows]])=>option('filter',key,text+' '+rows.length,filter===key)).join('');
    const rows=groups[filter][1];
    const empty=filter==='weak'?t('暂时没有标为待练的题目。','No questions marked for review.'):t('每门课都有自评记录了。','Every course has at least one rating.');
    return `<div class="course-heading">
      <h2>${t('已自评课程','Courses rated')} <span>${d.started} / ${d.courses.length}</span></h2>
      <div class="progress-options" role="group" aria-label="${t('按课程状态筛选','Filter by course status')}">${controls}</div>
      </div>
      <div class="course-breakdown">${rows.length?rows.map(courseRow).join(''):`<p class="weak-note" role="status">${empty}</p>`}</div>`;
  }
  function render(){
    const heading=t('学习进度','Learning progress');
    document.title=heading+' · MechAtlas';
    const d=report(review?data.review:data.oral,review);
    const active=body.contains(document.activeElement)?document.activeElement:null;
    const focus=active?.closest('details')?.dataset.course;
    const index=active?.matches('a')?[...body.querySelectorAll('details[open] a')].indexOf(active):-1;
    const toolbar=`<div class="progress-heading"><h1>${heading}</h1>
      <div class="progress-options" role="group" aria-label="${t('练习类型','Practice type')}">
        ${option('track','oral',t('面审训练','Interviews'),!review)}
        ${option('track','review',t('课程复习','Course review'),review)}
      </div>
      ${review?`<a href="course.html?review=1&amp;reviewMode=${d?.weak?'retry':'all'}">${d?.weak?t('复习待练项','Retry items'):t('浏览条目','Browse items')} →</a>`:`<a href="${weakPage}">${t('面审薄弱题','Interview review')} →</a>`}
    </div>`;
    body.innerHTML=toolbar+(d?`<div class="progress-glass">${meter(d)}${recommendation(d)}</div>
      ${courseList(d)}
      <p class="weak-note progress-note">${review?
        t('课程复习按条目统计，与面审训练分别记录。','Course review items are tracked separately from interviews.'):
        t('单课、跨课和整场面审按题去重。跨课题计入对应课程。旧版未保留的自评显示为未自评。','Each interview question counts once, under its source course. Ratings not saved in earlier versions appear as unrated.')}</p>`:
      `<p class="weak-note" role="alert">${t('无法读取本地自评记录，暂时不能显示学习进度。','Progress is unavailable because local ratings could not be read.')}</p>`);
    if(!active)return;
    const next=focus?body.querySelector('[data-course="'+focus+'"]'):null;
    const control=active.dataset.track?'[data-track="'+active.dataset.track+'"]':active.dataset.filter?'[data-filter="'+active.dataset.filter+'"]':null;
    const target=control?body.querySelector(control):next?.querySelectorAll('a')[index]||next?.querySelector('summary')||body.querySelector('[data-filter][aria-pressed=true]');
    target?.focus({preventScroll:true});
  }
  body.onclick=e=>{
    const control=e.target.closest('button');
    if(!control||control.getAttribute('aria-pressed')==='true')return;
    if(control.dataset.track)review=control.dataset.track==='review';
    filter=control.dataset.filter||'all';
    opened=null;
    save();render();
  };
  body.addEventListener('toggle',e=>{
    const row=e.target;
    if(!row.matches('details')||!row.isConnected)return;
    if(row.open){
      opened=row.dataset.course;
      for(const other of body.querySelectorAll('details[open]'))if(row!==other)other.open=false;
    }else if(opened===row.dataset.course)opened=null;
    save();
  },true);
  document.addEventListener('readinglanguagechange',render);
  window.addEventListener('storage',e=>{
    if(e.key===null||(review?e.key===reviewStore:marksChanged(e)))render();
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)render()});
  render();
}
