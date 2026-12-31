// Each path reuses the three original pilot questions where applicable.
export function speakingPaths(links) {
  return (links.speakingPaths || []).map(path => ({
    ...path,
    steps:path.steps.map(step => ({...step, exercise:step.exercise || links.oralTrials[step.course]}))
  }));
}

const trialUrl = (site, step) => site.courseUrl(step.course)+'#oral-trial';
const lines = (site, value) =>
  `<span lang="en">${site.esc(value.en)}</span><span lang="zh-CN">${site.esc(value.zh)}</span>`;

function variationCard(site, step) {
  const {variation, exercise} = step;
  if (!variation) return '';
  const url = site.articleUrl(exercise.article) + '#' + (variation.section || exercise.section);
  return `<details id="oral-variation">
    <summary>${site.ui('What if…?', '换个条件再说一次')}</summary>
    <p class="trial-note">${site.ui('Practice question · Explain what changes and why.', '自编追问 · 先说结论，再解释原因。')}</p>
    <div class="variation-prompt">${lines(site,variation.prompt)}</div>
    <details class="variation-check">
      <summary>${site.ui('Compare your answer', '核对变式回答')}</summary>
      <div>${lines(site,variation.answer)}</div>
    </details>
    <a href="${site.esc(url)}">${site.ui('Review the principle ↗','回看原理 ↗','Review the principle / 回看原理 ↗')}</a>
  </details>`;
}

export function speakingDirectory(site) {
  const paths = speakingPaths(site.links);
  if (!paths.length) return;
  const courses = new Map(site.courses.map(course => [course.id,course]));
  const total = paths.reduce((n,path)=>n+path.steps.length,0);
  const routes = paths.map(path => {
    const entries = path.steps.map((step,i) => {
      const course = courses.get(step.course);
      return `<li><a class="speaking-entry" id="speak-${step.course}" href="${trialUrl(site,step)}">
        <span class="speaking-number">${i+1}</span>
        <span>${lines(site,step.exercise.topic)}</span>
        <span class="speaking-source">${lines(site,{en:course.nameEn,zh:course.nameZh})}</span>
        <span aria-hidden="true">↗</span></a></li>`;
    }).join('');
    return `<details class="speaking-path" id="path-${path.id}">
      <summary><span>${lines(site,path.title)}</span><span>${site.ui(`${path.steps.length} questions`, `${path.steps.length} 题`)}</span></summary>
      <ol>${entries}</ol></details>`;
  }).join('');
  site.main.querySelector('.page-intro').insertAdjacentHTML('afterend',`
    <details class="speaking-directory" id="speaking">
      <summary>${site.ui('Speaking practice','口述自测')} <small>${site.ui(`${paths.length} paths · ${total} practice questions`, `${paths.length} 条路线 · ${total} 道自编题`)}</small></summary>
      <p>${site.ui('Pick a path or jump to one question.', '展开路线，从第一题开始或任选一题。')}</p>
      ${routes}
    </details>`);
}

export function speakingCard(site, intro, id, repeatJump) {
  const path = speakingPaths(site.links).find(p => p.steps.some(step=>step.course===id));
  if (!path) return;
  const index = path.steps.findIndex(step=>step.course===id);
  const step = path.steps[index], next = path.steps[index+1];
  const term = site.catalog.concepts.find(t=>t.id===step.term);
  const {exercise:trial} = step;
  const {pair,esc,articleUrl}=site;
  const card=document.createElement('details');
  card.id='oral-trial';
  card.className='oral-trial';
  const direction = next ? `<div class="speaking-bridge">
      ${lines(site,step.bridge)}
      <a class="speaking-next" href="${trialUrl(site,next)}">${site.ui('Next','下一题')} · ${lines(site,next.exercise.topic)} →</a>
    </div>` : '';
  card.innerHTML=`
    <summary>${site.ui('Try it in English','口述自测')} · ${lines(site,trial.topic)}</summary>
    <div class="speaking-progress">
      <a href="courses.html#path-${path.id}">${lines(site,path.title)}</a>
      <span>${index+1} / ${path.steps.length}</span>
    </div>
    <p class="trial-note">${site.ui('Practice question · Speak before checking', '自编练习 · 先口述，再核对')}</p>
    ${pair(trial.prompt.en,trial.prompt.zh)}
    <div class="speaking-hints">
      <details><summary>${site.ui('Sentence starter', '开口提示')}</summary>${lines(site,step.starter)}</details>
      <details><summary>${lines(site,term)} · ${site.ui('Definition','术语解释')}</summary>${lines(site,step.meaning)}</details>
    </div>
    <details id="oral-check">
      <summary>${site.ui('Check your explanation', '核对回答')}</summary>
      ${pair(trial.answer.en,trial.answer.zh)}
      ${pair(trial.check.en,trial.check.zh,'trial-check')}
      <div class="trial-links">
        <a href="${articleUrl(trial.article)}#${esc(trial.section)}">${site.ui('Review the principle ↗','回看原理 ↗','Review the principle / 回看原理 ↗')}</a>
        <a href="#${esc(trial.question)}">${site.ui('Try the follow-up ↓','继续追问 ↓','Try the follow-up / 继续追问 ↓')}</a>
        <button type="button" class="speaking-retry">${site.ui('Try again', '再说一次')}</button>
      </div>
      ${direction}
      <a class="speaking-all" href="courses.html#speaking">${site.ui('All paths ↗','全部口述路线 ↗','All paths / 全部口述路线 ↗')}</a>
    </details>
    ${variationCard(site,step)}`;
  card.addEventListener('click',repeatJump);
  card.querySelector('.speaking-retry').addEventListener('click',()=>{
    for (const panel of card.querySelectorAll('details')) panel.open=false;
    // A reload after retry must not reveal the answer from an old return link.
    const state={...history.state};
    delete state.readingPosition;
    if (state.expanded) state.expanded=state.expanded.filter(key=>key!=='oral-check' && key!=='oral-variation');
    history.replaceState(state,'','#oral-trial');
    card.querySelector('summary').focus({preventScroll:true});
    card.scrollIntoView({block:'start',behavior:'instant'});
  });
  intro.after(card);
}
