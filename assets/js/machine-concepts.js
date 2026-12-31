/* Live counterparts of the module-film concepts. One owner clock, no audio or video dependency. */
(() => {
  const NS='http://www.w3.org/2000/svg',cache=new Map();let serial=0;
  const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const set=(node,key,value)=>node.setAttribute(key,String(value));
  function load(path) {
    if(!/^assets\/svg\/module-previews\/[a-z-]+\.svg$/.test(path))return Promise.reject(Error('Unknown concept asset'));
    if(!cache.has(path))cache.set(path,fetch(path,{signal:AbortSignal.timeout?.(12000)}).then(r=>{if(!r.ok)throw Error('Concept unavailable');return r.text();}).then(text=>{
      const doc=new DOMParser().parseFromString(text,'image/svg+xml'),svg=doc.documentElement;
      if(svg.localName!=='svg'||doc.querySelector('parsererror,script,foreignObject,image'))throw Error('Invalid concept');
      return svg;
    }).catch(error=>{cache.delete(path);throw error;}));
    return cache.get(path).then(svg=>svg.cloneNode(true));
  }
  function create(source,id) {
    const svg=document.importNode(source,true),prefix='mx-concept-'+(++serial)+'-';
    // External SVG styles must never leak into the learning page or miniature machine.
    const ids=[...svg.querySelectorAll('[id]')].map(n=>n.id);
    for(const old of ids){
      svg.querySelector('[id="'+old+'"]').id=prefix+old;
      for(const node of [svg,...svg.querySelectorAll('*')])for(const attr of [...node.attributes]){
        let value=attr.value.replaceAll('url(#'+old+')','url(#'+prefix+old+')');
        if(value==='#'+old)value='#'+prefix+old;
        if(['aria-labelledby','aria-describedby'].includes(attr.name))value=value.split(' ').map(s=>s===old?prefix+old:s).join(' ');
        if(value!==attr.value)set(node,attr.name,value);
      }
    }
    svg.id=prefix+'drawing';svg.classList.add('mx-live-diagram');
    svg.querySelectorAll('style').forEach(style=>{style.textContent=style.textContent.replace(/([^{}]+)\{([^{}]*)\}/g,(_m,selectors,body)=>selectors.split(',').map(s=>'#'+svg.id+' '+s.trim()).join(',')+'{'+body+'}');});
    const find=s=>svg.querySelector(s),all=s=>[...svg.querySelectorAll(s)];
    const add=(tag,attrs,before)=>{const n=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))set(n,k,v);if(before)svg.insertBefore(n,before);else svg.append(n);return n;};
    let rotor,gears,crank,rod,slider,joints,beam,column,crack,focus,shapes,signals,dashed,tool,mark,rings,piston,fluidA,fluidB,flowA,flowB,blueTip,greyTip,phase='';
    if(id==='power-source'){
      rotor=add('g',{});for(let k=0;k<4;k++){const a=k*Math.PI/2,n=document.createElementNS(NS,'line');for(const[key,v]of Object.entries({x1:220+19*Math.cos(a),y1:139+19*Math.sin(a),x2:220+35*Math.cos(a),y2:139+35*Math.sin(a),stroke:'#e7aa7b','stroke-width':2.5}))set(n,key,v);rotor.append(n);}
    }
    if(id==='power-path')gears=all(':scope > g[transform]');
    if(id==='motion'){crank=find('.link');rod=find('.motion-link');slider=find('rect.solid');joints=all('circle.joint');set(find('path.outline'),'d','M190 133H385 M190 181H385');}
    if(id==='survival'){beam=find('[d^="M168 171Q"]');column=find('[d^="M361 119Q"]');crack=find('[d^="M74 128"]');}
    if(id==='materials')focus=add('rect',{x:28,y:12,width:164,height:110,fill:'none',stroke:'#e7aa7b','stroke-width':1.5,rx:3});
    if(id==='drawing'){shapes=all('.solid');dashed=find('.dashed');}
    if(id==='manufacture'){tool=find('path.moving');mark=add('line',{x1:340,y1:155,x2:340,y2:125,stroke:'#e7aa7b','stroke-width':2});}
    if(id==='assembly')rings=all('circle');
    if(id==='other-drives'){
      piston=find('rect.joint');rod=all('rect.joint')[1];fluidA=find('rect[fill="#28546a"]');
      fluidB=add('rect',{x:256,y:108,width:66,height:74,fill:'#1e3b4d'},piston);
      flowA=find('.signal');flowB=find('.return');
      flowA.style.strokeDasharray=flowB.style.strokeDasharray='6 4';
      blueTip=flowA.getAttribute('marker-end');greyTip=flowB.getAttribute('marker-end');
    }
    if(id==='control'){
      shapes=all('rect.solid');
      signals=all('.signal');
      signals.forEach(n=>{n.style.strokeDasharray='7 5';});
    }
    function render(t) {
      svg.dataset.time=t.toFixed(3);let state='';
      if(rotor)set(rotor,'transform',`rotate(${t*68} 220 139)`);
      if(gears){set(gears[0],'transform',`translate(173 140) rotate(${t*54})`);set(gears[1],'transform',`translate(267 140) rotate(${15-t*54})`);}
      if(crank){
        const a=.9*t-.8,r=64,l=185,bx=95+r*Math.cos(a),by=157-r*Math.sin(a),cx=95+r*Math.cos(a)+Math.sqrt(l*l-(r*Math.sin(a))**2);
        set(crank,'d',`M95 157L${bx} ${by}`);set(rod,'d',`M${bx} ${by}L${cx} 157`);set(slider,'x',cx-17);
        set(joints[1],'cx',bx);set(joints[1],'cy',by);set(joints[2],'cx',cx);
      }
      if(beam){const q=.5-.5*Math.cos(t*1.3);set(beam,'d',`M168 171Q220 ${171+44*q} 272 171`);set(column,'d',`M361 119Q${361-45*q} 163 361 208`);crack.style.opacity=.7+.3*q;}
      if(focus){const k=Math.floor(t/1.6)%4;set(focus,'x',k%2?248:28);set(focus,'y',k<2?12:142);focus.style.opacity=.75+.2*Math.sin(t*2);}
      if(id==='drawing'){shapes.forEach((shape,k)=>{shape.style.stroke=k===Math.floor(t/2.1)%3?'#e7aa7b':'#8ccbdc';});dashed.style.strokeDashoffset=-t*12;}
      if(tool){const u=t%7,p=clamp((u-.5)/5.7);set(tool,'transform',`translate(${40-80*p} 0)`);tool.style.opacity=Math.min(ease(u/.35),ease((7-u)/.35));const a=t*2.5;set(mark,'x2',340+12*Math.cos(a));set(mark,'y2',155+30*Math.sin(a));}
      if(rings)rings.forEach((ring,k)=>{const active=t%7<3.5?k<2:k>=2;ring.style.strokeWidth=active?3.2+.3*(1+Math.sin(t*2)):2;ring.style.opacity=active?1:.7;});
      if(piston){
        const u=t%12,extending=u<6,p=extending?ease(u/6):1-ease((u-6)/6),x=-80+100*p;
        set(piston,'x',244+x);set(rod,'x',256+x);set(fluidA,'width',156+x);set(fluidB,'x',256+x);set(fluidB,'width',66-x);
        flowA.style.strokeDashoffset=flowB.style.strokeDashoffset=-t*14;
        state=extending?'extend':'retract';
        // Oil direction, end markers, colors and text change together only
        // at reversal. Piston position and dash phase continue on every frame.
        if(state!==phase){
          svg.dataset.flowState=state;
          set(fluidA,'fill',extending?'#28546a':'#1e3b4d');set(fluidB,'fill',extending?'#1e3b4d':'#28546a');
          flowA.style.stroke=extending?'#8ccbdc':'#b0c2ce';flowB.style.stroke=extending?'#b0c2ce':'#8ccbdc';
          set(flowA,'d',extending?'M150 229V185':'M150 185V229');set(flowB,'d',extending?'M290 185V229':'M290 229V185');
          set(flowA,'marker-end',extending?blueTip:greyTip);set(flowB,'marker-end',extending?greyTip:blueTip);
          const en=all('text.en'),zh=all('text.zh');
          [en[0].textContent,zh[0].textContent]=extending?['Cylinder extension','液压缸伸出']:['Cylinder retraction','液压缸缩回'];
          [en[1].textContent,zh[1].textContent]=extending?['Supply A','A口进油']:['Return A','A口回油'];
          [en[2].textContent,zh[2].textContent]=extending?['Return B','B口回油']:['Supply B','B口进油'];
          [en[1],zh[1]].forEach(n=>{n.style.fill=extending?'#8ccbdc':'#b0c2ce';});
          [en[2],zh[2]].forEach(n=>{n.style.fill=extending?'#b0c2ce':'#8ccbdc';});
          set(find('path.load'),'d',extending?'M300 80H385':'M385 80H300');
          find('title').textContent=extending?'Cylinder extension / 液压缸伸出':'Cylinder retraction / 液压缸缩回';phase=state;
        }
      }
      if(signals){signals.forEach(n=>{n.style.strokeDashoffset=-t*22;});shapes.forEach((n,k)=>{n.style.stroke=.5+.5*Math.sin(t*3-k)>.65?'#e7aa7b':'#8ccbdc';});}
      return state;
    }
    render(2.8);
    return {svg,render};
  }
  window.MechMachineConcepts={load,create};
})();
