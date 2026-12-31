/* A schematic conveyor, not a construction drawing or a physical simulation. */
(() => {
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const gear = (radius, teeth) => {
    // Common module: 12 / 24 teeth, pitch radii 30 / 60; centre distance 90.
    const points = [];
    for (let i=0;i<teeth;i++) for (const [offset,r] of [[-.5,radius-5],[-.29,radius-5],[-.19,radius+4],[.19,radius+4],[.29,radius-5]]) {
      const a=(i+offset)*2*Math.PI/teeth; points.push(`${(r*Math.cos(a)).toFixed(3)},${(r*Math.sin(a)).toFixed(3)}`);
    }
    return `<polygon points="${points.join(' ')}"/><circle r="${radius*.53}"/><path d="M-${radius*.4} 0H${radius*.4}M0 -${radius*.4}V${radius*.4}"/><circle r="7"/>`;
  };
  const drawing = data => `<svg class="mx-machine" viewBox="0 0 1000 490" aria-hidden="true" focusable="false">
    <defs><pattern id="mx-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="currentColor" stroke-width=".6"/></pattern><pattern id="mx-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V9" stroke="#e6b687" stroke-width="3"/></pattern><clipPath id="mx-cargo-clip"><rect x="338" y="245" width="445" height="60"/></clipPath><marker id="mx-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto-start-reverse"><path d="M0 0L6 3L0 6" fill="none" stroke="context-stroke"/></marker></defs>
    <rect width="1000" height="490" fill="url(#mx-grid)" class="mx-grid"/>
    <path class="mx-floor" d="M65 435H927"/>
    <g class="mx-part mx-frame"><path d="M320 365H821V391H320Z"/><path d="M352 391V433H377V391M759 391V433H784V391"/><path class="mx-brace" d="M377 398L743 429M743 398L392 429"/><circle cx="365" cy="380" r="5"/><circle cx="771" cy="380" r="5"/></g>
    <g class="mx-part mx-belt"><path class="mx-belt-body" d="M320 304H800a36 36 0 0 1 0 72H320a36 36 0 0 1 0-72Z"/><path data-belt class="mx-belt-track" d="M320 304H800a36 36 0 0 1 0 72H320a36 36 0 0 1 0-72Z"/><g transform="translate(800 340)"><circle r="31"/><g data-idler><path d="M-23 0H23M0 -23V23"/><circle r="7"/></g></g><g clip-path="url(#mx-cargo-clip)"><g data-cargo="0"><path class="mx-box" d="M0 262h48v40H0Z"/><path d="M24 262v14"/></g><g data-cargo="1"><path class="mx-box" d="M0 262h48v40H0Z"/><path d="M24 262v14"/></g></g></g>
    <g class="mx-part mx-motor"><path class="mx-shaft" d="M183 340H230"/><rect x="85" y="307" width="103" height="66" rx="14"/><path d="M104 315v50M117 315v50M130 315v50M143 315v50M156 315v50M169 315v50"/><path d="M101 374v12h68v-12"/><rect x="120" y="291" width="32" height="16" rx="3"/><g transform="translate(82 340)"><g data-motor><circle r="22"/><path d="M-15 0H15M0 -15V15"/></g></g></g>
    <g class="mx-part mx-gears"><g transform="translate(230 340)"><g data-driver>${gear(30,12)}</g></g><g transform="translate(320 340)"><g data-driven>${gear(60,24)}</g></g></g>
    <g class="mx-part mx-assembly"><rect x="308" y="325" width="24" height="30" rx="5"/><circle cx="320" cy="340" r="10"/><circle cx="320" cy="340" r="4"/><path d="M285 405h70"/></g>
    <g class="mx-part mx-control"><path class="mx-wire" data-signal d="M688 235V175H542M458 175H135V290"/><rect x="458" y="130" width="84" height="76" rx="8"/><rect class="mx-display" x="470" y="143" width="60" height="30" rx="3"/><path class="mx-wave" d="M476 160h9v-9h11v13h11v-8h16"/><circle class="mx-led" cx="475" cy="188" r="3"/><circle cx="488" cy="188" r="3"/><path d="M688 201v31M671 231h34v20h-34Z"/><path class="mx-beam" d="M682 257v42M694 257v42"/></g>
    <g class="mx-overlay mx-load-overlay"><path class="mx-force" d="M520 220v36M465 431v-34M683 431v-34" marker-end="url(#mx-arrow)"/></g>
    <g class="mx-overlay mx-material-overlay"><path d="M352 391V433H377V391M759 391V433H784V391" fill="url(#mx-hatch)"/><path d="M810 340a10 10 0 1 1-20 0a10 10 0 1 1 20 0" fill="url(#mx-hatch)"/></g>
    <g class="mx-overlay mx-drawing-overlay"><path d="M320 450v24M800 390v84M320 465H800M851 304h26M851 376h26M866 304v72" marker-start="url(#mx-arrow)" marker-end="url(#mx-arrow)"/><text x="560" y="458" text-anchor="middle">L</text><text x="880" y="346">D</text><path d="M290 340h60M320 310v60M770 340h60M800 310v60" stroke-dasharray="7 4 1 4"/></g>
    <g class="mx-overlay mx-inset mx-manufacture-overlay"><rect class="mx-inset-bg" x="63" y="87" width="286" height="166" rx="8"/><path d="M80 231h250"/><g data-workpiece><path class="mx-stock" d="M106 199h176v30H106Z"/></g><path d="M203 108v48"/><g transform="translate(203 178)"><g data-tool><circle r="24"/><path d="M-24 0H24M0 -24V24M-17 -17L17 17M-17 17L17 -17"/></g></g></g>
    <g class="mx-overlay mx-inset mx-hydraulics-overlay"><rect class="mx-inset-bg" x="63" y="87" width="286" height="166" rx="8"/><path class="mx-fluid" d="M95 134h71v72H95Z"/><path d="M94 134h160v72H94ZM106 206v20M238 206v20"/><g data-piston><path class="mx-piston" d="M157 137h12v66h-12Z"/><path class="mx-shaft" d="M169 170h119"/></g></g>
    <g class="mx-overlay mx-assembly-overlay"><circle cx="320" cy="340" r="18"/><path d="M339 340h50l22 -44"/><path d="M292 321v38M348 321v38"/></g>
    ${[['power-source',58,285,140,109],['power-path',199,274,188,132],['motion',390,259,452,112],['survival',340,389,456,46],['control',450,121,264,137]].map(([id,x,y,w,h])=>{const t=data.topics.find(t=>t.id===id);return `<a class="mx-region" data-topic="${id}" href="article.html?id=${t.articleId}" tabindex="-1" aria-hidden="true"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent" stroke="none"/></a>`}).join('')}
  </svg>`;

  const pair = value => `<div class="mx-pair"><p lang="en">${escape(value.en)}</p><p lang="zh-CN">${escape(value.zh)}</p></div>`;
  function render(data, {landing=false, compact=false, showModuleNav=true, knowledge, story} = {}) {
    const topics=data.topics, titleTag=landing?'h1':'h2', panelTag=landing?'h2':'h3', groupTag=landing?'h3':'h4';
    const stageTag = showModuleNav ? panelTag : 'h1';
    const scene = (topic,index) => {
      const article=knowledge.articles[topic.posterArticleId],visual=topic.preview;
      return `<figure class="mx-module-figure" id="mx-scene-${topic.id}" data-concept-scene="${topic.id}" ${index?'hidden':''}><div class="mx-illustration"><a class="mx-stage-art" href="article.html?id=${topic.posterArticleId}" aria-label="${escape(article.titleEn)} / ${escape(article.titleZh)}"><img ${window.MechReader?'data-source':'src'}="${escape(visual.figure)}" alt="${escape(visual.alt.en)} / ${escape(visual.alt.zh)}" loading="lazy" width="440" height="280"></a><span class="mx-live-concept" aria-hidden="true"></span></div><figcaption data-concept-caption>${pair(visual.caption)}</figcaption></figure>`;
    };
    const moduleIndex = (index,stage=false) => {
      if(!showModuleNav)return '';
      const number=String(index+1).padStart(2,'0');
      return stage ? `<p class="mx-stage-index">${number} <span>/ ${topics.length}</span></p>`
        : `<span class="mx-module-index">${number} / ${topics.length}</span>`;
    };
    const sceneCopy = (topic,index) => `<div class="mx-stage-copy" data-scene-copy="${topic.id}" ${index?'hidden':''}>${moduleIndex(index,true)}<${stageTag} class="mx-stage-title" tabindex="-1"><span lang="en">${escape(topic.en)}</span><span lang="zh-CN">${escape(topic.zh)}</span></${stageTag}></div>`;
    const panel = (topic,index) => {
      const chapter=story.chapters.find(ch=>ch.id===topic.id);
      const next=topics[(index+1)%topics.length];
      const panelLabel=showModuleNav ? `role="tabpanel" aria-labelledby="mx-tab-${topic.id}"` : `aria-labelledby="mx-title-${topic.id}"`;
      return `<section class="mx-module-panel" id="mx-panel-${topic.id}" ${panelLabel} tabindex="0" data-module-panel="${topic.id}" ${index?'hidden':''}>
        <div class="mx-module-lead"><div>${moduleIndex(index)}<${panelTag} class="mx-module-title" id="mx-title-${topic.id}"><span lang="en">${escape(chapter.title.en)}</span><span lang="zh-CN">${escape(chapter.title.zh)}</span></${panelTag}>${pair(topic.intro)}${showModuleNav ? `<a class="mx-chapter-link" href="story.html?chapter=${topic.id}"><span lang="en">Read the full chapter</span><span lang="zh-CN">阅读本章串讲</span> ↗</a>` : ''}</div>
        </div>
        <div class="mx-reading-path">${topic.groups.map((group,i)=>`<section class="mx-reading-step"><span class="mx-step-index" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><${groupTag}><span lang="en">${escape(group.title.en)}</span><span lang="zh-CN">${escape(group.title.zh)}</span></${groupTag}>${pair(group.text)}<div class="mx-lesson-links">${group.articleIds.map(id=>{const a=knowledge.articles[id];return `<a class="mx-lesson-link" href="article.html?id=${id}" data-article-id="${id}" data-theme-id="${a.topicId}"><span><span lang="en">${escape(a.titleEn)}</span><span lang="zh-CN">${escape(a.titleZh)}</span></span><span aria-hidden="true">↗</span></a>`}).join('')}</div></section>`).join('')}</div>
        <button class="mx-next-module" type="button" data-open-module="${next.id}">${pair(topic.next)}<span><span lang="en">Continue with ${escape(next.en)}</span><span lang="zh-CN">继续：${escape(next.zh)}</span> →</span></button>
      </section>`;
    };
    const contexts=knowledge.topics.map(theme=>{
      const owners=topics.filter(t=>t.groups.some(g=>g.articleIds.some(id=>theme.articleIds.includes(id))));
      return `<aside class="mx-theme-context" data-theme-context="${theme.id}" hidden>${pair({en:theme.en+' — follow this theme through the machine.',zh:theme.zh+'——沿机器的这些模块继续阅读。'})}<div>${owners.map(t=>`<a href="#module-${t.id}"><span lang="en">${escape(t.en)}</span><span lang="zh-CN">${escape(t.zh)}</span> ↗</a>`).join('')}</div></aside>`;
    }).join('');
    const moduleNav=showModuleNav ? `<div class="mx-topics" role="tablist" aria-label="Machine knowledge modules / 机器知识模块">${topics.map((t,i)=>`<div class="mx-topic-item${i===0?' is-selected':''}" role="presentation"><button class="mx-tab" type="button" role="tab" id="mx-tab-${t.id}" data-module="${t.id}" aria-controls="mx-panel-${t.id}" aria-selected="${i===0}" tabindex="${i===0?'0':'-1'}"><span class="mx-topic-no">${String(i+1).padStart(2,'0')}</span><span><span lang="en">${escape(t.en)}</span><span lang="zh-CN">${escape(t.zh)}</span></span><span class="mx-preview" data-topic="${t.id}" aria-hidden="true">▶</span></button></div>`).join('')}</div>` : '';
    return `<section class="machine-explorer${compact?' mx-compact':''}" data-machine-explorer data-active="motor" aria-label="Interactive machine / 交互机器">
      ${showModuleNav ? `<header class="mx-heading"><${titleTag}><span lang="en">How Does a Machine Work?</span><span lang="zh-CN">一台机器是如何工作的？</span></${titleTag}></header>` : ''}
      <div class="mx-stage" role="group" aria-label="Animated module demonstration / 模块动态演示"><div class="mx-stage-context">${topics.map(sceneCopy).join('')}<div class="mx-machine-context"><div class="mx-canvas">${drawing(data)}</div></div></div><div class="mx-stage-visual">${topics.map(scene).join('')}</div></div>
      ${moduleNav}
      <div class="mx-learning">${contexts}${topics.map(panel).join('')}</div>
    </section>`;
  }

  function mount(root, data, changeModule) {
    root.querySelectorAll('[data-machine-explorer]').forEach(el => {
      const motion=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover: hover) and (pointer: fine)');
      const svg=el.querySelector('.mx-machine'), get=s=>svg.querySelector(s);
      const tabs=[...el.querySelectorAll('.mx-tab')], panels=el.querySelectorAll('[data-module-panel]');
      // Tighten only the website's context view; drawing geometry and film exports stay intact.
      svg.setAttribute('viewBox','50 70 900 410');
      const stage=el.querySelector('.mx-stage'), scenes=[...el.querySelectorAll('[data-concept-scene]')], copies=el.querySelectorAll('[data-scene-copy]');
      const concepts=new Map(),pending=new Map();
      let active=data.topics[0], raf=0, elapsed=0, conceptTime=0, previous=null, running=false, transition;
      let inView=!('IntersectionObserver' in window);
      function paintConcept() {
        const entry=concepts.get(active.id);if(!entry)return;
        const state=entry.controller.render(motion.matches?2.8:conceptTime);
        if(el.dataset.concept!=='ready')el.dataset.concept='ready';
        if(el.dataset.conceptModule!==active.id)el.dataset.conceptModule=active.id;
        if(state&&state!==entry.state){
          const extending=state==='extend',caption=entry.figure.querySelector('[data-concept-caption]');
          caption.querySelector('[lang=en]').textContent=extending?'Extending: A supplies flow; B returns flow.':'Retracting: B supplies flow; A returns flow.';
          caption.querySelector('[lang=zh-CN]').textContent=extending?'伸出：A口进油，B口回油。':'缩回：B口进油，A口回油。';
          entry.state=state;
        }
      }
      function loadConcept(topic) {
        const api=window.MechMachineConcepts,figure=scenes.find(scene=>scene.dataset.conceptScene===topic.id);
        if(!api||!figure)return;
        el.dataset.concept=concepts.has(topic.id)?'ready':'loading';
        if(concepts.has(topic.id)||pending.has(topic.id))return;
        const request=api.load(topic.preview.figure).then(source=>{
          if(!figure.isConnected)return;
          const controller=api.create(source,topic.id);
          figure.querySelector('.mx-live-concept').replaceChildren(controller.svg);
          figure.querySelector('.mx-stage-art').classList.add('is-live');
          figure.dataset.conceptState='ready';concepts.set(topic.id,{controller,figure,state:''});
          if(active.id===topic.id)paintConcept();
        }).catch(()=>{
          // The ordinary image and article link remain available if live SVG loading fails.
          figure.dataset.conceptState='static';if(active.id===topic.id)el.dataset.concept='static';
        }).finally(()=>pending.delete(topic.id));
        pending.set(topic.id,request);
      }
      function revealStage() {
        if(stage&&stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'start',behavior:motion.matches?'auto':'smooth'});
      }
      // Only the concept drawing changes when a new topic is selected.
      // Keep references to the moving parts in the permanent machine drawing.
      const driver=get('[data-driver]'), driven=get('[data-driven]'), motor=get('[data-motor]');
      const idler=get('[data-idler]'), belt=get('[data-belt]'), cargo=svg.querySelectorAll('[data-cargo]');
      const tool=get('[data-tool]'), workpiece=get('[data-workpiece]'), actuator=get('[data-piston]');
      const fluid=get('.mx-fluid'), signal=get('[data-signal]'), led=get('.mx-led');
      function update(t) {
        const a=t*.65, deg=a*180/Math.PI;
        driver.setAttribute('transform',`rotate(${-2*deg})`);
        // Half a driven-tooth phase puts a driver tooth opposite a driven gap.
        driven.setAttribute('transform',`rotate(${deg+7.5})`);
        motor.setAttribute('transform',`rotate(${-2*deg})`);
        idler.setAttribute('transform',`rotate(${deg})`);
        belt.style.strokeDashoffset=String(-a*36);
        cargo.forEach((box,i)=>box.setAttribute('transform',`translate(${280+(i*300+a*36)%600} 0)`));
        tool.setAttribute('transform',`rotate(${deg*3})`);
        workpiece.setAttribute('transform',`translate(${15*Math.sin(t*.8)} 0)`);
        // Separate, double-acting cylinder inset; piston stays inside its barrel.
        const piston=26*Math.sin(t*1.2);
        actuator.setAttribute('transform',`translate(${piston} 0)`);
        fluid.setAttribute('d',`M95 134h${62+piston}v72H95Z`);
        signal.style.strokeDashoffset=String(-t*22);
        led.style.opacity=String(.4+.6*(1+Math.sin(t*5))/2);
        paintConcept();
      }
      function stop() {
        cancelAnimationFrame(raf); raf=0; previous=null; running=false;
        el.classList.remove('is-playing');
        el.dataset.playback=motion.matches?'reduced':'paused';
      }
      function frame(now) {
        if(!running) return;
        if(previous!==null){const step=Math.min((now-previous)/1000,.05);elapsed+=step;conceptTime+=step;}
        previous=now; update(elapsed); raf=requestAnimationFrame(frame);
      }
      // The machine entrance loops while visible; article teaching animations stay manual.
      function syncPlayback() {
        if(motion.matches || document.hidden || !inView) {stop();return;}
        if(running) return;
        running=true; el.classList.add('is-playing'); el.dataset.playback='playing';
        raf=requestAnimationFrame(frame);
      }
      function preview(id) {
        const topic=data.topics.find(t=>t.id===id);if(topic && el.dataset.active!==topic.part)el.dataset.active=topic.part;
      }
      function select(id,action) {
        const topic=data.topics.find(t=>t.id===id);if(!topic)return;
        const changed=active.id!==id;if(changed)conceptTime=0;
        active=topic;el.dataset.module=id;preview(id);
        tabs.forEach(tab=>{
          const selected=tab.dataset.module===id;
          tab.setAttribute('aria-selected',String(selected));tab.setAttribute('tabindex',selected?'0':'-1');
          tab.parentElement.classList.toggle('is-selected',selected);
        });
        panels.forEach(panel=>{panel.hidden=panel.dataset.modulePanel!==id;});
        scenes.forEach(scene=>{scene.hidden=scene.dataset.conceptScene!==id;});
        copies.forEach(copy=>{copy.hidden=copy.dataset.sceneCopy!==id;});
        if (changed && !tabs.length) window.MechReader?.updateTitle();
        loadConcept(topic);paintConcept();
        if (changed && stage?.animate && !motion.matches && (action==='preview' || !changeModule)) {
          transition?.cancel();
          transition=stage.animate([{opacity:.8,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'ease-out'});
        }
        if(action){
          el.querySelectorAll('[data-theme-context]').forEach(context=>{context.hidden=true;});
          const url = location.search ? new URL(location.href) : null;
          if(url){
            for(const key of ['theme','at','step','portal'])url.searchParams.delete(key);
            url.hash='module-'+id;
          }
          if (window.MechNav) window.MechNav.replaceView(url || '#module-'+id,true);
          else history.replaceState(null,'',url || '#module-'+id);
        }
      }
      tabs.forEach((tab,i)=>{
        tab.addEventListener('click',()=>{select(tab.dataset.module,'preview');revealStage();});
        // Scrolling a new tab under a stationary pointer also fires pointerenter.
        // Preview only deliberate movement, keeping the selected module intact.
        tab.addEventListener('pointermove',()=>{if(fine.matches)preview(tab.dataset.module);});
        tab.addEventListener('pointerleave',()=>preview(active.id));
        tab.addEventListener('keydown',event=>{
          const columns=tabs.findIndex(t=>t.offsetTop>tabs[0].offsetTop);
          const stride=columns>0?columns:5;
          const offsets={ArrowRight:1,ArrowLeft:-1,ArrowDown:stride,ArrowUp:-stride};
          if(!(event.key in offsets)&&event.key!=='Home'&&event.key!=='End')return;
          event.preventDefault();
          const index=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+offsets[event.key]+tabs.length)%tabs.length;
          select(tabs[index].dataset.module,'preview');tabs[index].focus({preventScroll:true});revealStage();
        });
      });
      el.querySelectorAll('.mx-region,.mx-preview').forEach(control=>{
        control.addEventListener('pointermove',()=>{if(fine.matches)preview(control.dataset.topic);});
        control.addEventListener('pointerleave',()=>preview(active.id));
        control.addEventListener('focus',()=>preview(control.dataset.topic));
        if(control.tagName.toUpperCase()==='BUTTON')control.addEventListener('click',()=>{select(control.dataset.topic,'preview');revealStage();});
      });
      el.querySelectorAll('[data-open-module]').forEach(button=>button.addEventListener('click',()=>{
        const activate = () => {
          select(button.dataset.openModule,'navigate');
          const target=tabs.find(tab=>tab.dataset.module===active.id) || stage.querySelector('.mx-stage-copy:not([hidden]) .mx-stage-title');
          target.focus({preventScroll:true});
          stage.scrollIntoView({block:'start',behavior:changeModule || motion.matches?'instant':'smooth'});
        };
        if (changeModule) changeModule(button,activate);
        else activate();
      }));
      function readHash(event) {
        let hash;try{hash=decodeURIComponent(location.hash.slice(1));}catch{return;}
        const id=hash.startsWith('module-')?hash.slice(7):data.themeEntryModules[hash];
        if(!id || !data.topics.some(topic=>topic.id===id))return;
        if (event && changeModule && !tabs.length && id!==active.id) {
          changeModule(stage,()=>readHash());
          return;
        }
        select(id);
        const theme = hash.startsWith('module-') && location.search ? new URLSearchParams(location.search).get('theme') : hash;
        el.querySelectorAll('[data-theme-context]').forEach(context=>{
          context.hidden=context.dataset.themeContext!==theme;
          if(!context.hidden && location.href){
            context.querySelectorAll('a').forEach(link=>{
              const url = new URL(location.href);
              url.searchParams.set('theme',theme);
              url.searchParams.delete('at');
              url.searchParams.delete('step');
              url.hash = link.hash;
              link.href = url.href;
            });
          }
        });
        requestAnimationFrame(()=>stage.scrollIntoView({block:'start',behavior:changeModule?'instant':'auto'}));
      }
      window.addEventListener('hashchange',readHash);
      motion.addEventListener('change',()=>{
        if(motion.matches){transition?.cancel();elapsed=0;conceptTime=0;update(0);}
        syncPlayback();
      });
      document.addEventListener('visibilitychange',syncPlayback);
      if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
        inView=entries[0].isIntersecting; syncPlayback();
      }).observe(stage||el);
      update(0);select(active.id);readHash();syncPlayback();
    });
  }
  window.MechMachineExplorer={render,mount};
})();
