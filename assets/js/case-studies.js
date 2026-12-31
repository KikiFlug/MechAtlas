// The original shaft route keeps its stage 2 data keys and URLs.
export function studies(links) {
  return (links.caseStudies || []).map(item => item.id === 'shaft'
    ? {...item, steps:links.shaftCase, practice:links.shaftPractice} : item);
}

export function stepUrl(site, step) {
  return site.articleUrl(step.article) + '#' + step.section;
}

const indexUrl = item => 'atlas.html#case-' + item.id;
const number = n => String(n).padStart(2, '0');

function bilingual({esc}, text) {
  return `<span lang="en">${esc(text.en)}</span> <span lang="zh-CN">${esc(text.zh)}</span>`;
}

function oralUrl(site, item) {
  const [cid,key] = item.practice.split('#');
  return site.courseUrl(cid) + '#' + key;
}

function stepList(site, item) {
  return item.steps.map((step,i) => {
    const course = site.courses.find(c => c.id === step.course);
    return `<li><a id="case-${item.id}-step-${i+1}" href="${stepUrl(site,step)}">
      <small>${number(i+1)} · ${site.ui(course.nameEn,course.nameZh)}</small>
      ${bilingual(site,step)}</a></li>`;
  }).join('');
}

function directory(site, items) {
  const cardHeading = site.page === 'cases' ? 'h2' : 'h3';
  const cards = items.map((item,i) => `
    <article class="case-card">
      <a class="case-launch" id="case-${item.id}" href="${stepUrl(site,item.steps[0])}">
        <span class="case-no">${number(i+1)}</span>
        <${cardHeading}>${bilingual(site,item)}</${cardHeading}><span aria-hidden="true">↗</span>
        <p>${bilingual(site,item.problem)}</p>
      </a>
      <details id="outline-${item.id}">
        <summary>${site.ui(`${item.steps.length} steps and speaking practice`,`查看 ${item.steps.length} 步与口述练习`)}</summary>
        <ol>${stepList(site,item)}</ol>
        <a id="case-${item.id}-oral" href="${oralUrl(site,item)}">${site.ui('Speaking practice ↗','自编口述练习 ↗','Speaking practice / 自编口述练习 ↗')}</a>
      </details>
    </article>`).join('');
  const standalone = site.page === 'cases';
  const tag = standalone ? 'h1' : 'h2';
  const contents = `
    <section id="cases" aria-labelledby="case-heading">
      ${standalone ? '' : '<p class="eyebrow">CROSS-COURSE CASE STUDIES</p>'}
      <${tag} id="case-heading">${site.ui('Case studies', '跨课程案例','跨课程案例')}</${tag}>
      <p>${site.ui('Choose a question, follow the diagrams and explain it in English.', '从工程问题出发，读图解，再用英语说明原理。')}</p>
      <div class="case-grid">${cards}</div>
    </section>`;
  if (standalone) site.main.innerHTML = `<div class="wrap page-wrap case-directory">${contents}</div>`;
  else site.main.querySelector('.mx-atlas').insertAdjacentHTML('beforeend',contents);
}

function articleRoute(site, item, index) {
  const {steps} = item;
  const current = steps[index];
  const next = steps[index+1], previous = steps[index-1];
  const section = site.main.querySelector('#' + current.section);
  const link = (step,arrow) => `<a class="case-step" href="${stepUrl(site,step)}">${arrow} ${bilingual(site,step)}</a>`;
  // Keep the original previous/next anchors in reading order for keyboard navigation.
  section.insertAdjacentHTML('beforeend', `
    <nav class="study-case${item.id === 'shaft' ? ' shaft-case' : ''}" aria-label="${site.esc(item.en)} / ${site.esc(item.zh)}">
      <strong>${bilingual(site,item)} · ${index+1} / ${steps.length}</strong>
      <div class="case-question">${bilingual(site,current)}</div>
      <div class="case-bridge">${bilingual(site,current.bridge)}</div>
      ${next ? '' : `<div class="case-recap">
        ${bilingual(site,item.problem)}
        <details id="recap-${item.id}">
          <summary>${site.ui('Try it first', '先试着说，再查看自编示例')}</summary>
          <div>${bilingual(site,item.recap)}</div>
        </details>
      </div>`}
      ${previous ? link(previous,'←') : ''}
      ${next ? link(next,'→') : `<a class="case-practice" href="${oralUrl(site,item)}">${site.ui('Explain it in English ↗','进入自编口述练习 ↗','Explain it in English / 进入自编口述练习 ↗')}</a>`}
      <a class="case-index" href="${indexUrl(item)}">${site.ui('All cases', '案例目录')}</a>
    </nav>`);
}

export function connectCases(site, id) {
  const {page,main} = site;
  const items = studies(site.links);
  if (!items.length) return;
  if (page === 'cases') return directory(site,items);
  const heading = main.querySelector('.mx-heading');
  if (heading) {
    heading.insertAdjacentHTML('beforeend',`<a class="case-entry" href="${page==='atlas'?'':'atlas.html'}#cases">${site.ui('Case studies', '跨课程案例')} · ${items.length} ↗</a>`);
    if (page === 'atlas') directory(site,items);
    return;
  }
  if (page === 'article' && main.querySelector('.article-body')) {
    for (const item of items) {
      const i = item.steps.findIndex(step => step.article === id);
      if (i >= 0) articleRoute(site,item,i);
    }
  }
  if (page !== 'course') return;
  const questions = main.querySelector('.question-section');
  if (!questions) return;
  const entries = items.filter(item => item.steps.some(s => s.course === id) || item.practice.startsWith(id+'#'));
  if (!entries.length) return;
  questions.insertAdjacentHTML('afterend',`
    <nav class="course-cases" aria-label="跨课程案例">
      <strong>${site.ui('Apply this course', '跨课程案例')}</strong>
      ${entries.map(item => `<a id="course-case-${item.id}" href="${stepUrl(site,item.steps[0])}">${bilingual(site,item)} ↗</a>`).join('')}
    </nav>`);
}
