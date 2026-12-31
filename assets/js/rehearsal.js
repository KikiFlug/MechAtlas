import {speakingPaths} from './speaking.js';

// Follow the selected oral exercise back to its own parent and child questions.
// Reuse the reading links already resolved by coursePositions, including figure anchors.
function route(site, id) {
  const step = speakingPaths(site.links).flatMap(p=>p.steps).find(s=>s.course===id);
  if (!step?.variation) return;
  const {exercise, variation} = step;
  const groups = site.catalog.courses[id].questions;
  const i = groups.findIndex(keys=>keys.slice(1).includes(exercise.question));
  if (i<0) return;
  const course = site.content[id];
  const parent = course.questions[i];
  const child = parent.followUps[groups[i].indexOf(exercise.question)-1];
  const source = key => document.getElementById(key);
  const topic = source(groups[i][0]).querySelector('.question-body');
  const follow = source(exercise.question).querySelector('.followup-answer');
  const reading = el => Array.from(el.querySelectorAll(':scope > .knowledge-link'),a=>a.getAttribute('href'));
  const review = section => site.articleUrl(exercise.article)+'#'+section;
  return [
    {key:'overview', en:'Course overview', zh:'课程概述', at:source('overview'),
      q:{en:'What is this course about? Name one idea you can explain.',zh:'这门课主要讲什么？说出一个你能解释的概念。'},
      a:course.overview},
    {key:'topic', en:'Level 1', zh:'直接追问', at:topic, q:parent.q, a:parent.a, links:reading(topic)},
    {key:'follow', en:'Level 2', zh:'深入追问', at:follow, q:child.q, a:child.a, links:reading(follow)},
    {key:'apply', en:'Application', zh:'情境题', at:source('oral-trial'), q:exercise.prompt,
      a:exercise.answer, check:exercise.check, links:[review(exercise.section)]},
    {key:'vary', en:'What if…?', zh:'变式追问', at:source('oral-variation'), q:variation.prompt,
      a:variation.answer, links:[review(variation.section || exercise.section)]}
  ];
}

export function connectRehearsal(site,id) {
  const {main,esc,pair} = site;
  const steps = route(site,id);
  if (!steps || typeof HTMLDialogElement==='undefined' || !HTMLDialogElement.prototype.showModal) return;
  const course = site.courses.find(c=>c.id===id);
  const dialog = document.createElement('dialog');
  dialog.className='rehearsal';
  dialog.setAttribute('aria-labelledby','rehearse-title');
  main.append(dialog);
  const prefix='#rehearse-';
  let current, origin;
  const starts = steps.map((step,index)=>{
    const button = document.createElement('button');
    button.type='button';
    button.className='rehearse-start';
    button.dataset.start=step.key;
    button.setAttribute('aria-haspopup','dialog');
    button.innerHTML=index ? site.ui('Rehearse from here','从这里脱稿练习') : site.ui('Rehearse →','开始脱稿练习 →');
    if (!index) {
      step.at.insertAdjacentHTML('beforebegin',`
        <div class="rehearse-entry">
          <div><strong>${site.ui('Five questions', '五步口述')}</strong>
          <p>${site.ui('Speak first, then check.', '从概述到变式，每次只看一道题。')}</p></div>
        </div>`);
      step.at.previousElementSibling.append(button);
    } else if (index===1) {
      step.at.querySelector('.followups').before(button);
    } else if (index===3) {
      step.at.querySelector('#oral-check').before(button);
    } else {
      step.at.append(button);
    }
    button.addEventListener('click',()=>{
      origin={index,hash:location.hash};
      show(index);
    });
    return button;
  });

  function show(index) {
    current=index;
    const step=steps[index];
    const last=index===steps.length-1;
    const refs=(step.links || []).map(href=>{
      const aid=new URL(href,location.href).searchParams.get('id');
      const article=site.knowledge.articles[aid];
      return `<a href="${esc(href)}">${site.ui('Review','看图解')} · ${site.ui(article.titleEn,article.titleZh)} ↗</a>`;
    }).join('');
    dialog.innerHTML=`
      <header>
        <div><strong lang="zh-CN">${esc(course.nameZh)}</strong><span lang="en">${esc(course.nameEn)}</span></div>
        ${site.reader?.button || ""}
        <button type="button" data-action="close">${site.ui('Close ×','退出 ×','Close / 退出 ×')}</button>
      </header>
      <nav aria-label="Practice steps / 自编口述练习步骤">${steps.map((s,i)=>`
        <button type="button" data-step="${i}" ${i===index?'aria-current="step"':''}>
          ${i+1} · ${site.ui(s.en,s.zh)}
        </button>`).join('')}
      </nav>
      <div class="rehearse-body">
        <p class="eyebrow">${site.ui('PRACTICE','自编练习')} · ${index+1} / ${steps.length}</p>
        <h2 id="rehearse-title" tabindex="-1"><span lang="en">${esc(step.q.en)}</span>
          <span lang="zh-CN">${esc(step.q.zh)}</span></h2>
        <details>
          <summary>${site.ui('Check your answer', '核对参考回答')}</summary>
          ${pair(step.a.en,step.a.zh)}
          ${step.check?pair(step.check.en,step.check.zh,'trial-check'):''}
        </details>
        ${refs}
      </div>
      <footer>
        <button type="button" data-action="previous" ${index?'':'disabled'}>${site.ui('← Back', '上一题')}</button>
        <button type="button" data-action="again">${site.ui('Try again', '再说一次')}</button>
        <button type="button" data-action="next">${last?site.ui('Finish','结束练习'):site.ui('Next →','下一题 →')}</button>
      </footer>`;
    site.reader?.prepare(dialog);
    // One history slot per course. A reload or diagram return opens only the prompt.
    const anchor=prefix+step.key+(origin?.index ? '~'+steps[origin.index].key : '');
    if (location.hash!==anchor) history.replaceState(history.state,'',anchor);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    dialog.querySelector('h2').focus({preventScroll:true});
  }

  function exit() {
    const button=starts[origin?.index || 0];
    const hash=origin?.hash || '';
    const state={...history.state};
    delete state.readingPosition;
    history.replaceState(state,'',location.pathname+location.search+hash);
    dialog.close();
    for (let el=button.parentElement; el; el=el.parentElement) {
      if (el.tagName==='DETAILS') el.open=true;
    }
    button.focus();
    button.scrollIntoView({block:'nearest',behavior:'instant'});
    origin=null;
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();exit();});
  dialog.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-step')) return show(Number(button.dataset.step));
    switch (button.dataset.action) {
      case 'previous': return show(current-1);
      case 'again': return show(current);
      case 'next': return current===steps.length-1 ? exit() : show(current+1);
      case 'close': return exit();
    }
  });
  function sync() {
    const [key,from,...extra]=location.hash.split('~');
    const index=steps.findIndex(s=>prefix+s.key===key);
    const launch=from===undefined ? 0 : steps.findIndex(s=>s.key===from);
    if (index<0 || launch<0 || extra.length) {
      if (dialog.open) dialog.close();
      origin=null;
      return;
    }
    // Only rebuild an origin from one of this course's five real entry points.
    if (origin?.index!==launch) {
      const owner=steps[launch].at.closest('details[id]');
      origin={index:launch,hash:owner ? '#'+owner.id : ''};
    }
    show(index);
  }
  window.addEventListener('hashchange',sync);
  window.addEventListener('pageshow',e=>{if(e.persisted) sync();});
  sync();
}
