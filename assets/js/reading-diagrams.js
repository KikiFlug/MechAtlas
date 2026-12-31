// The source SVGs are also used by bilingual pages and by the film. Render
// language variants in isolated images without touching the original geometry.
const han = /[\u3400-\u9fff]/;
const words = /[A-Za-z]{3,}/;
const cache = new Map();
const equivalent = text => text?.replace(/\s/g,'').replaceAll('：',':');

function inlineLabel(value, zh) {
  // A slash is also a division sign. Split only a Latin / Chinese label,
  // leaving formulas (including G(s) and stress/strain equations) intact.
  if (value.startsWith('C range / ')) {
    const range = value.split(': ')[1];
    return zh ? '间隙差范围：' + range.replace(' to ', ' 至 ') : 'C range: ' + range;
  }
  if (value.includes('Not to scale / ')) return value.split(' / ')[Number(zh)];
  return value.split(' · ').map(part => {
    const index = part.indexOf(' / ');
    if (index < 0) return part;
    const left = part.slice(0,index), right = part.slice(index+3);
    if (han.test(left) || !han.test(right)) return part;
    return zh ? right : left;
  }).join(' · ');
}

function variant(source, zh, fallback) {
  const svg = source.cloneNode(true);
  // Some browsers announce an SVG's accessible name before the image alt.
  // Keep formulas intact — only the separator before the translation counts.
  svg.setAttribute('lang',zh?'zh-CN':'en');
  function label(text) {
    const split=text.lastIndexOf(' / ',text.search(han));
    return split>0 ? (zh ? text.slice(split+3) : text.slice(0,split)) : text;
  }
  for (const el of svg.querySelectorAll('title,desc')) {
    const value=el.textContent;
    el.textContent=el.localName==='title' && /^[a-z0-9-]+$/.test(value) && fallback
      ? fallback : label(value);
  }
  for (const el of [svg,...svg.querySelectorAll('[aria-label]')]) {
    if(el.hasAttribute('aria-label'))el.setAttribute('aria-label',label(el.getAttribute('aria-label')));
  }
  const nodes = [...svg.querySelectorAll('text')];
  const labels = nodes.map(el => el.textContent.trim());
  nodes.forEach((el,i) => {
    const value = labels[i];
    const en = inlineLabel(value, false);
    if (en !== value) {
      el.textContent = zh ? inlineLabel(value, true) : en;
      return;
    }
    if (han.test(value)) {
      // Some early figures repeat a single label in the reverse order.
      if (!zh || value.split(' / ').reverse().join(' / ') === labels[i-1]) el.remove();
      return;
    }
    // Equations with only typographic differences are shared by both languages.
    if (equivalent(value) === equivalent(labels[i-1]) && el.getAttribute('x') === nodes[i-1].getAttribute('x')) {
      el.remove();
      return;
    }
    if (!zh) return;
    const paired = nodes[i+1] && han.test(labels[i+1]) &&
      el.getAttribute('x') === nodes[i+1].getAttribute('x');
    // Standalone dimensions, reference letters, coordinates and equations
    // carry information in both languages, even above a Chinese caption.
    const separateRow = /^(Current in coil|Magnetic torque|Rotor turns|Commutator|reverses current|yield or fracture|excess deflection)$/.test(value);
    if (el.classList.contains('en') || separateRow ||
        (paired && words.test(value))) el.remove();
  });
  const xml = new XMLSerializer().serializeToString(svg);
  return URL.createObjectURL(new Blob([xml], {type:'image/svg+xml'}));
}

async function variants(path,alt) {
  let svg;
  if (path.startsWith('assets/svg/module-previews/') && window.MechMachineConcepts) {
    svg = await window.MechMachineConcepts.load(path);
  } else {
    const response = await fetch(path,{signal:AbortSignal.timeout?.(12000)});
    if (!response.ok) throw new Error(path);
    const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    if (doc.documentElement.localName !== 'svg' || doc.querySelector('parsererror')) throw new Error(path);
    svg = doc.documentElement;
  }
  return {en:variant(svg,false,alt?.en), 'zh-CN':variant(svg,true,alt?.zh)};
}

function imagesFor(path,alt) {
  if (!cache.has(path)) cache.set(path,variants(path,alt).catch(error=>{
    cache.delete(path);
    throw error;
  }));
  return cache.get(path);
}

export function mountDiagrams() {
  const images = [...document.querySelectorAll('.diagram-scroll img,.mx-stage-art img')];
  // Set srcset before the original src. The browser loads one localized blob,
  // and the original file still works if conversion is unavailable.
  const active = new Map();
  const update = () => {
    for (const [img, urls] of active) img.srcset = urls[document.documentElement.lang];
  };
  document.addEventListener('readinglanguagechange',update);
  return Promise.all(images.map(async img => {
    const path = img.dataset.source || img.getAttribute('src');
    if (!/^assets\/svg\/(module-previews\/)?[a-z0-9-]+\.svg$/.test(path)) return;
    const figure = img.closest('figure');
    async function load() {
      const urls = await imagesFor(path,{en:img.dataset.enAlt,zh:img.dataset.zhAlt});
      active.set(img,urls);
      img.srcset = urls[document.documentElement.lang];
      img.src = path;
    }
    img.addEventListener('error',()=>{
      if (!figure || figure.querySelector('[data-failure]') || img.closest('.is-live')) return;
      window.MechNav.showFailure(figure,'diagram',async()=>{
        await load();
        await img.decode();
      });
    });
    try { await load(); }
    catch {
      // The embedded film and offline copies can still have the standalone image.
      img.src=path;
    }
  }));
}

// A review card changes without a new document. Reuse the reader's localized art.
export async function diagramSource(path,lang,alt){
  return (await imagesFor(path,alt))[lang];
}
