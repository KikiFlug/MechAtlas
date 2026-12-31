// All drawings use the same canvas so a selected link can grow into the page.
const chapterArt = `
  <g class="portal-book" stroke-linejoin="round">
    <path d="M9 32Q39 24 75 43Q110 24 141 32V92Q110 84 75 103Q39 84 9 92Z" fill="var(--rail)" stroke="currentColor" stroke-width="2"/>
    <path d="M13 27Q44 21 75 40Q106 21 137 27V87Q106 81 75 100Q44 81 13 87Z" fill="var(--surface-hover)" stroke="currentColor"/>
    ${[1,-1].map(direction=>`
      <g transform="${direction===1?'':'translate(150) scale(-1 1)'}">
        <path d="M17 21Q45 18 75 38V96Q45 76 17 79Z" fill="var(--surface-raised)" stroke="currentColor"/>
        <g class="portal-leaf">
          <path d="M22 14Q49 14 75 36V94Q49 72 22 72Z" fill="var(--surface-hover)" stroke="currentColor" stroke-width="1.4"/>
          <path d="M22 14Q49 14 75 36V94Q49 72 22 72Z" fill="currentColor" opacity=".12"/>
          <path d="M31 28Q40 29 52 35" stroke="currentColor" stroke-width="3"/>
          <path d="M31 39Q48 41 65 54M31 47Q48 49 65 62M31 55Q48 57 56 64" fill="none" stroke="var(--ink)" stroke-width="1.6" opacity=".82"/>
        </g>
      </g>`).join('')}
    <path d="M75 37V96" stroke="currentColor" stroke-width="2"/>
    <path class="portal-ribbon" d="M106 18L117 15V47L111 43L106 51Z" fill="currentColor"/>
  </g>`;

const points = [[27,35],[75,13],[123,35],[123,80],[75,102],[27,80]];
const caseArt = `
  <g stroke="currentColor" stroke-width="1.3" fill="none">
    <path d="M27 35L75 13L123 35V80L75 102L27 80Z" stroke-dasharray="3 4" opacity=".55"/>
    ${points.map(([x,y],i)=>`
      <g style="--delay:${i*65}ms">
        <path d="M75 57L${x} ${y}" opacity=".52"/>
        <path class="portal-pulse" d="M75 57L${x} ${y}" pathLength="1" stroke-width="2.5"/>
        <g transform="translate(${x} ${y})">
          <g class="portal-node">
            <circle r="9" fill="var(--rail)"/>
            <circle r="4" fill="currentColor" stroke="none"/>
          </g>
        </g>
      </g>`).join('')}
    <g class="portal-core" stroke-linejoin="round">
      <path d="M51 46L75 34L99 46V70L75 82L51 70Z" fill="var(--surface-raised)"/>
      <path d="M75 58L99 46V70L75 82Z" fill="var(--surface-hover)"/>
      <path d="M51 46L75 34L99 46L75 58Z" fill="currentColor" fill-opacity=".5"/>
      <path d="M75 58V82"/>
      <path d="M51 58L75 70L99 58" stroke="var(--accent)" stroke-width="2.2"/>
    </g>
  </g>`;

function link(kind, url, title, art) {
  return `<a class="mx-portal" data-portal="${kind}" href="${url}">
    <span class="portal-title">${title}</span>
    <svg class="portal-art" aria-hidden="true" viewBox="0 0 150 116">${art}</svg>
  </a>`;
}

export function mount({main, ui, storyUrl}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const reveal = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (!reduced.matches) entry.target.classList.add('is-arriving');
    }
  });
  for (const panel of main.querySelectorAll('[data-module-panel]')) {
    const next = panel.querySelector('.mx-next-module');
    next.insertAdjacentHTML('beforebegin',`
      <div class="mx-portals">
        ${link('chapter',storyUrl(panel.dataset.modulePanel),ui('Read the full chapter','阅读本章串讲'),chapterArt)}
        ${link('cases','atlas.html?reading=cases',ui('Case studies','跨课程案例'),caseArt)}
      </div>`);
    if (reveal) reveal.observe(next.previousElementSibling);
  }
}

// Keep the same visual weight and 150 × 116 canvas as the two original portals.
const articleArt = `
  <g stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round">
    <path d="M18 17H132V99H18Z" fill="var(--surface)"/>
    <path d="M25 24H125V92H25Z" opacity=".45"/>
    <circle cx="62" cy="58" r="24" fill="var(--surface-hover)"/>
    <circle cx="62" cy="58" r="12"/>
    <path d="M31 58H93M62 29V87" stroke-dasharray="6 4" stroke-width="1"/>
    <path d="M77 43L93 31H117M79 75L93 83H117"/>
    <path d="M98 48H117M98 56H111M98 64H117" stroke="var(--ink)"/>
  </g>`;
const courseArt = `
  <g stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    <path d="M23 93H127V36H23Z" fill="var(--surface)"/>
    <path d="M28 85H122V28H28Z" fill="var(--surface-hover)"/>
    <path d="M33 77H117V20H33Z" fill="var(--surface-raised)"/>
    <path d="M46 36H52M46 48H52M46 60H52" stroke-width="4"/>
    <path d="M61 36H104M61 48H97M61 60H101" stroke="var(--ink)"/>
  </g>`;
const moduleArt = `
  <g stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    ${[46,24,2].map(y=>`<g transform="translate(0 ${y})">
      <path d="M27 34L75 11L123 34V41L75 64L27 41Z" fill="var(--surface)"/>
      <path d="M27 34L75 11L123 34L75 57Z" fill="var(--surface-hover)"/>
      <path d="M75 57V64"/>
    </g>`).join('')}
    <path d="M57 36L75 27L93 36L75 45Z" fill="currentColor"/>
  </g>`;
const searchArt = `
  <g stroke="currentColor" fill="none" stroke-width="3" stroke-linecap="round">
    <circle cx="66" cy="48" r="31" fill="var(--surface-hover)"/>
    <path d="M89 71L115 97" stroke-width="7"/>
    <path d="M49 48H83M66 31V65" stroke-width="1.5" stroke-dasharray="5 4"/>
  </g>`;
const homeArt = `
  <g stroke="currentColor" stroke-width="3" fill="var(--surface-hover)" stroke-linejoin="round">
    <path d="M27 56L75 14L123 56H112V98H86V67H64V98H38V56Z"/>
  </g>`;
const mapArt = `
  <g stroke="currentColor" fill="var(--surface)" stroke-width="1.6">
    <path d="M75 13 48 93 119 43 31 43 102 93Z" fill="none" opacity=".7"/>
    ${Array.from({length:10},(_,i)=>`<circle transform="rotate(${36*i} 75 57)" cx="75" cy="13" r="6"/>`).join('')}
  </g>`;
export const drawings = {map:mapArt, home:homeArt, search:searchArt, chapter:chapterArt, cases:caseArt, article:articleArt, course:courseArt, module:moduleArt};
