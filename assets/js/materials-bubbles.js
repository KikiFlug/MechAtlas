import {studioCourses} from './cnc-studio/courses.js?v=9';

// Course-specific presentation. The regular course reader remains available at every deep link.
export async function mount(site,c,sets) {
  const hasStudio=studioCourses.includes(c.id);
  const family=sets?.[c.id];
  const guided=family?.station;
  const pathKey=family?.path || (family?.workshop?'rod':'sleeve');
  const conveyor=family?.part;
  const extra=c.id!=='mechanics-of-materials';
  const hasDetails=['engineering-chemistry','engineering-materials-and-forming-technology',
    'mechanics-of-materials','mechanical-electrical-and-hydraulic-transmission-and-control'].includes(c.id);
  async function artwork(){
    if(!extra)return null;
    if(pathKey==='arm')return (await import('./arm-course-art.js?v=positioning-1')).armCourseArt;
    if(pathKey==='drive')return (await import('./drive-course-art.js?v=thermal-1')).driveCourseArt;
    if(family?.workshop)return (await import('./rod-course-art.js?v=machining-1')).rodCourseArt;
    if(guided)return (await import('./sleeve-course-art.js?v=sections-1')).sleeveCourseArt;
    if(conveyor)return (await import('./conveyor-course-art.js?v=stability-1')).conveyorCourseArt;
    return (await import('./shaft-course-art.js?v=components-1')).shaftCourseArt;
  }
  // Fetch drawing tools alongside the diagram data. Static imports here would
  // block every request below until the practice module also finished loading.
  const [data,shaftSet,art,shaftModule,sectionsModule,deformation,details,mechanism,steps,
    {materialDefs,materialTools},practiceModule]=await Promise.all([
    family || site.json('data/materials-bubbles.json?v=knowledge-closure-1'),
    !family && extra && site.json('data/shaft-courses.json?v=knowledge-closure-1'),
    artwork(),
    !family && import('./shaft-labs.js'),
    !extra && import('./section-labs.js'),
    !extra && import('./deformation-labs.js?v=components-1').catch(site.optional),
    hasDetails && import('./term-figures.js?v=term-figures-1').catch(site.optional),
    c.id==='theory-of-machines-and-mechanisms' && import('./mechanism-labs.js?v=mechanisms-1').catch(site.optional),
    !family && site.json('data/shaft-practice.json?v=1').catch(site.optional),
    import('./material-tools.js'),
    !family && import('./shaft-practice.js?v=stability-1')
  ]);
  const createLabs=shaftModule?.shaftLabs,createSections=sectionsModule?.sectionLabs;
  const mechanismLabs=mechanism?.mechanismLabs,termFigure=details?.termFigure;
  // Keep the original shaft practice vocabulary and its numeric links stable.
  const terms=family?[]:data.terms.filter(v=>!extra||!v.localOnly);
  const sharedCount=terms.length;
  let topics=data.topics;
  if(extra){
    const set=family || shaftSet[c.id];
    terms.push(...set.terms);
    topics=set.topics.map(v=>({...v,terms:v.terms.map(id=>{
      const index=terms.findIndex(t=>t.id===id);
      if(index<0)throw Error('Unknown term '+id);
      return index;
    })}));
  }
  const localized=pair=>site.esc(en?pair.en:pair.zh);
  const root=document.createElement('section');
  root.id='ma-bubbles';
  root.className='page-wrap';
  root.innerHTML=`${materialDefs}
  <div class="bubble-nav"><a class="course-return" href="index.html#courses">${site.ui('← Courses','← 课程面审')}</a><nav class="sections"></nav><a class="reader-link" href="${site.courseUrl(c.id)}&amp;view=notes">${site.ui('Full notes','完整讲义')}</a></div>
  <div class="scene"></div>`;
  const $=selector=>root.querySelector(selector),host=$('.scene');
  if(hasStudio && new URLSearchParams(location.search).get('view')==='bubbles'){
    root.classList.add('cnc-layer');
    const back=$('.course-return');
    back.href=site.courseUrl(c.id);
    back.innerHTML=site.ui('← Overview','← 课程全景');
  }
  const {ice,warm,steel,copper,end,dark,path,group,el,arrow,label,shaft,box,twistModel}=materialTools((zh,en)=>t(zh,en));
  const icon=(d,n=18)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
  const chevron=icon('m9 5 7 7-7 7');
  const bent=()=>path('M9 33Q50 57 91 33L96 28Q50 50 14 28Z','#d3eafa',.9,'#bfd7ea')+path('M9 33Q50 57 91 33V46Q50 70 9 46Z','#9ec0dd',.8,steel)+path('M91 33l5 -5v13l-5 5Z','#aecfe4',.7,end)+path('M9 33Q50 57 91 33',warm,2);
  const supports=()=>path('M15 49 6 61H24ZM86 49 77 61H95Z M4 64H26M75 64H97',ice,1.5,'#244d69');
  const twist=()=>shaft(18,36,62,15)+path('M19 21Q36 23 48 33T80 51M19 35Q45 39 57 47', '#416383',1.5)+path('M69 12C89 -4 96 47 77 56',warm,3)+path('M71 57l6 -8 4 9Z',warm,1,warm);
  const force=()=>box(12,35,73,11)+supports()+arrow(51,5,51,29);
  const cube=()=>box(30,23,34,36,12)+arrow(45,17,45,1)+arrow(64,42,94,42,ice)+arrow(30,42,4,42,ice);
  const curve=()=>path('M13 9V60H93','#8db7d1',1.4)+path('M14 59L36 22C40 18 44 28 53 21Q74 5 88 27',ice,2.6)+el(36,22,3.5,3.5,warm)+el(73,15,3,3,warm);
  const pics=[
   force(),
   shaft(25,36,48,13)+arrow(21,36,2,36)+arrow(79,36,98,36),
   shaft(12,35,76,12)+el(51,35,6,14,'#e69650b0',warm,1.4)+path('M17 52v9M85 52v9M17 57h68',ice,1.2)+arrow(41,57,18,57,ice,1,5)+arrow(65,57,84,57,ice,1,5),
   curve(),
   cube(),
   box(12,20,52,14)+box(35,35,50,14)+group('translate(50 10) rotate(90)',shaft(0,0,45,5,copper))+arrow(36,10,8,10)+arrow(62,59,92,59),
   group('rotate(-17 50 36)',twist()),
   path('M22 10h51l9 -6H31Z M73 10l9 -6v8l-9 6Z M52 18l8 -6v30l-8 7Z M73 50l9 -7v8l-9 7Z','#c3e3ff',1,end)+path('M22 10h51v8H52v32h21v8H22v-8h21V18H22Z','#d0eeff',1,steel)+path('M9 34H91',warm,1.6,'none','stroke-dasharray="4 3"'),
   bent()+supports()+arrow(51,9,51,39),
   path('M11 26H90',ice,1.2,'none','stroke-dasharray="4 4"')+path('M14 26Q52 65 88 26',ice,6)+arrow(50,24,50,43)+path('M11 27l-6 9h13ZM88 27l-7 9h14Z',ice,1),
   group('rotate(-16 50 35)',cube())+path('M11 54 34 32 53 44 75 21',warm,2,'none','stroke-dasharray="3 3"'),
   group('rotate(9 50 35)',twist())+arrow(36,3,36,19),
   shaft(12,35,75,16)+path('M53 19l-7 9 8 4 -10 11 4 9','#15263a',4)+path('M53 19l-7 9 8 4 -10 11 4 9',warm,1.9),
   path('M13 60V9M13 60H90','#a2c6d9',1.4)+path('M14 59L82 12V59Z',ice,1.5,'#78cbe545')+path('M24 54l15 -10M39 54l25 -18M55 54l21 -15M68 54l9 -6',warm,1.6),
   box(12,29,74,10,5)+path('M11 16V54M89 16V54M11 24l-6 6M11 35l-6 6M11 46l-6 6M95 21l-6 6M95 32l-6 6M95 43l-6 6',ice,2)+arrow(49,4,49,23),
   path('M42 11V60',ice,1,'none','stroke-dasharray="3 4"')+path('M42 12C72 20 72 52 42 58','#baddf8',7)+path('M42 12C72 20 72 52 42 58','#6d90af',2.6)+arrow(42,-2,42,10)+arrow(42,71,42,60)
  ];
  // Pages: overview, question or definition, shared shaft. The current question survives a glossary visit.
  let page=0,active=6,level=0,en=0,radius=10,link=3,answer=false,term=-1,depth=0,show=false,fromBridge=false;
  const t=(a,b)=>en?b:a, course=()=>t(c.nameZh,c.nameEn);
  const mapName=()=>hasStudio?t('知识星图','Star Map'):t('课程全景','Overview');

  let labs={},sections={},loading={},loadPct=100;
  function refreshLabs(){
    if(!createLabs)return;
    const tools={el,path,arrow,group,box,shaft,ice,warm,steel,end,dark,copper,label,t};
    sections=createSections?.(tools)??{};
    labs={...createLabs(tools),...sections};
    if(deformation){
      loading=deformation.deformationLabs(tools,{...labs},torsion);
      for(const [id,lab] of Object.entries(loading)){
        labs[id]={...lab,draw:(value,stage)=>lab.draw(value,stage,term<0?loadPct:100)};
      }
    }
  }
  refreshLabs();
  // Optional detailed models. Keep the existing static drawings as a fallback.
  const drawings=extra?art({mechanismLabs,el,path,arrow,group,box,shaft,supports,ice,warm,steel,end,dark,copper,label,t}):null;
  if(drawings?.hatch)root.querySelector("svg").insertAdjacentHTML("beforeend",drawings.hatch);
  const mode=new URLSearchParams(location.search).get(pathKey);
  // The course owns navigation, history and language. Connection views only
  // own their scene. Older standalone practice links still open the exercise.
  let mountPath,mountConveyor;
  const pathOptions={pathKey,root,site,c,sets,drawings,localize:localized,t,
    syncLanguage:()=>{en=Number(document.documentElement.lang==='en')}};
  try {
    if(guided)({mountPath}=await import('./sleeve-path.js?v=stability-1'));
    if(conveyor && site.conveyor)({mount:mountConveyor}=await import('./conveyor.js?v=stability-1'));
  } catch(error) {
    site.optional(error);
  }
  if(mountPath && mode==='practice'){
    mountPath({...pathOptions,mode});
    return;
  }
  const hasConnections=!family || !!(mountPath || mountConveyor);
  const size=()=>root.clientWidth<=490?0:root.clientWidth<=695?1:2;
  let layout,resizeFrame;
  const btn=(cmd,txt,cls='',attr='')=>'<button type="button" class="'+cls+'" data-do="'+cmd+'" '+attr+'>'+txt+'</button>';
  const pressed=b=>'aria-pressed="'+b+'"';
  const orb=(cmd,pic,title,style,hot)=>btn(cmd,'<svg viewBox="0 0 100 70" aria-hidden="true">'+pic+'</svg><span class="name">'+title+'</span><i class="orbit"></i>','orb'+(hot?' hot':''),'style="'+style+'"');
  const head=(title,aside='')=>'<div class="head"><div class="subtitle">'+title+'</div>'+aside+'</div>';
  // Pairs of topic indices. Longer cross-links use dashed lines.
  const links=family?family.connections:extra?[[0,1],[1,2],[2,3],[0,4],[1,5],[2,6],[3,7],[4,5],[5,6],[6,7],[4,8],[5,9],[6,10],[7,11],[8,9],[9,10],[10,11],[2,5],[5,10],[7,10],[1,4],[6,9]]:[[0,1],[1,2],[2,3],[3,4],[0,5],[1,6],[1,15],[2,7],[3,10],[4,10],[5,6],[6,7],[7,8],[8,9],[9,14],[6,11],[11,12],[12,13],[13,14],[14,15],[10,15],[8,11],[7,13],[8,14],[2,4],[6,12],[4,8]];
  function overview(){
   const xy=family?drawings.positions(topics.length):extra?[[133,88],[382,104],[619,84],[869,98],[96,253],[353,242],[649,261],[902,245],[143,401],[385,417],[623,398],[866,410]]:[[107,83],[302,100],[492,75],[676,103],[876,76],[67,248],[231,268],[405,234],[580,272],[760,233],[928,254],[136,407],[316,425],[502,395],[693,423],[878,403]];
   if(layout<2)xy.forEach((p,i)=>{let n=layout?4:3;p[0]=(i%n+.5)*1000/n+(i===15&&!layout?333:0);p[1]=((i/n|0)+.5+(i%2?.05:-.05))*500/Math.ceil(topics.length/n)});
   const wires=links.map(([a,b],j)=>{
   const [x,y]=xy[a],[u,v]=xy[b],h=(x+u)/2+(v-y)*.12,k=(y+v)/2+(u-x)*.13;
   const col='#94d9f9';
   return '<g data-pair="'+a+' '+b+'" opacity="'+(j===6||j>=21?.27:.65)+'">'+path('M'+x+' '+y+'Q'+h+' '+k+' '+u+' '+v,col,1.15,'none','vector-effect="non-scaling-stroke" '+(j===6||j>=21?'stroke-dasharray="3 6"':''))+(layout===2&&j<21?el((x+2*h+u)/4,(y+2*k+v)/4,2.3,2.3,col):'')+'</g>';
   }).join('');
   return '<h1 class="map-title">'+course()+(hasStudio?' · '+mapName():'')+'</h1>'+
   '<div class="map"><svg class="wires" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true" opacity=".9">'+wires+'</svg>'+xy.map(([x,y],i)=>orb('topic'+i,extra?drawings.icons[topics[i].id]:pics[i],localized(topics[i].name),'left:'+x/10+'%;top:'+y/5+'%;--size:'+(family&&topics.length<=8?[29,21.8,17]:extra?[29,21.8,13.4]:[29.7,21.8,12.1])[layout]+'%')).join('')+'</div>';
  }
  const dash='stroke-dasharray="5 6"';
  const svg=(view,body,cls='shaft-view')=>'<svg class="'+cls+'" viewBox="'+view+'" aria-hidden="true">'+body+'</svg>';
  function torsion(ratio=radius,percent=100){return twistModel(ratio,percent)}
  function crossSection(){
   let art=el(227,170,224,164,'url(#ma-aura)')+el(222,175,127,127,steel,'#d9efff')+el(229,169,127,127,end,'#ddf0fd',1.7)+el(229,169,123,123,'#122c43','#7598af');
   for(let r=1;r<=6;r++)art+=el(229,169,r*20,r*20,'none',r===6?warm:'#41657b',1.2);
   art+=path('M109 169H349M229 49V289','#789ab0',1,'none',dash);
   if(term===1){
   for(let j=0;j<4;j++)for(let i=1;i<=4;i++)art+=group('rotate('+j*90+' 229 169)',arrow(229,169-30*i,229+17*i,169-30*i,i===4?warm:ice,2.7,7));
   art+=path('M232 166l105 -85h54',ice,1.2)+label(396,87,'0',ice,20,'start')+label(310,42,t('最大','Max'),warm,17,'start');
   }else art+=arrow(229,169,349,169)+label(288,156,t('半径','Radius'),warm,18);
   return art+el(229,169,4,4,'#e1f4ff');
  }
  function tensileView(step){
   const backdrop=el(255,165,250,162,'url(#ma-aura)');
   if(step===0){
    // Same axial load on both bars. Compare the cross-sections, not their length.
    const bar=(y,r)=>shaft(108,y,294,r)+el(255,y,r*.37,r,'#ffb27466',warm,2.6)+
      arrow(104-r*.37,y,29,y,ice,3,12)+arrow(406+r*.37,y,481,y,ice,3,12)+
      label(54,y-14,'F',ice,21)+label(456,y-14,'F',ice,21);
    return backdrop+bar(96,25)+bar(231,46)+
      label(255,48,t('小截面','Smaller area'),warm,20)+
      label(255,315,t('大截面','Larger area'),warm,20);
   }
   if(step===1){
    return backdrop+shaft(77,81,258,30)+shaft(77,218,338,30)+
      path('M77 116V270M335 116V270M415 252V270',ice,1.4,'none',dash)+
      path('M77 150H335M77 142V158M335 142V158',ice,2)+
      label(206,139,t('原长','Original length'),ice,20)+
      path('M335 270H415M335 262V278M415 262V278',warm,2.5)+
      label(375,304,t('伸长量','Extension'),warm,20)+
      arrow(60,218,8,218,warm,3,10)+arrow(432,218,500,218,warm,3,10);
   }
   return backdrop+arrow(91,271,91,29,ice,2,10)+arrow(91,271,480,271,ice,2,10)+
     label(79,39,t('应力','Stress'),ice,19,'end')+label(475,302,t('应变','Strain'),ice,19,'end')+
     path('M91 271L421 51',warm,3.5)+
     [1,2].map(k=>{
       const x=91+135*k,y=271-90*k;
       return path('M91 '+y+'H'+x+'V271',ice,1.5,'none',dash)+el(x,y,6,6,warm)+
         label(x,302,k===1?'ε':'2ε',ice,20)+label(76,y+6,k===1?'σ':'2σ',ice,20,'end');
     }).join('')+label(217,54,t('线弹性范围','Linear elastic range'),warm,19);
  }
  function illustration(index,step) {
   if(terms[term]?.id==='bending-moment'&&step<2&&sections[topics[active].id])index=active;
   if(index===2)return tensileView(term===9?0:term===10?1:terms[term]?.id==='hookes-law'?2:step);
   const section=sections[data.topics[index]?.id];
   if(section){
     const pos=active===index?radius:section.initial;
     return section.draw(section.min+(pos-10)*section.step,step);
   }
   if(index===3||index===5){
     const lab=labs[index===3?'properties':'shear-bearing'];
     const pos=!extra&&active===index?radius:lab.initial;
     return lab.draw(lab.min+(pos-10)*lab.step,term===14?2:1);
   }
   let graphic=el(255,165,246,160,'url(#ma-aura)')+el(255,165,154,154,'none','#4a7087')+el(255,165,141,141,'none','#446883')+group('translate(85 46) scale(3.4)',pics[index]);
   if(index===13){
     graphic+=label(123,62,t('力','Force'),ice,17,'end')
       +label(392,274,t('位移','Displacement'),ice,17);
   }
   if(index===15&&step===2)graphic+=label(255,318,t('抗弯刚度与端部条件不变','Same stiffness and end supports'),ice,16);
   return graphic;
  }
  // Preserve the original ten-step history field while exposing real units to the slider.
  function parameter(stage=level){
   if(family)return drawings.parameter(topics[active].id,stage);
   if(labs[topics[active].id])return labs[topics[active].id];
   if(!extra && active===6)return {name:t('半径','Radius'),min:10,step:1,unit:' mm'};
   switch(topics[active].id){
     case 'moment-arm':return {name:stage===2?t('施力点距支点','Distance from pivot'):t('力臂','Lever arm'),min:10,step:1,unit:' cm'};
     case 'belt-chain':return level===2?null:{name:t('主动轮打滑率','Slip at driver'),min:0,step:2,unit:'%'};
     case 'spur-gears':return {name:t('从动轮齿数','Driven teeth'),min:20,step:2,unit:''};
     case 'balance':return {name:t('载荷距左支座','Distance from left'),min:0,step:10,unit:' cm'};
     case 'springs':return {name:t('压缩量','Compression'),min:10,step:1,unit:' mm'};
   }
  }
  const setting=p=>p.paint?Math.round((radius-10)*p.step):p.min+(radius-10)*p.step;
  // Convert the question's physical value (or option index) to the stored tick.
  function examplePosition(stage){
    const value=topics[active].questions[stage].exampleSetting;
    if(!Number.isFinite(value))return;
    const p=parameter(stage);
    if(!p)return;
    const tick=p.options?value:(value-p.min)/p.step;
    if(Number.isInteger(tick)&&tick>=0&&tick<(p.options?.length??11))return 10+tick;
  }
  function exampleLink(){
    const pos=examplePosition(level);
    if(pos===undefined)return '';
    const p=parameter(),value=topics[active].questions[level].exampleSetting;
    const text=p.options?p.options[value]:p.format?p.format(value):value+p.unit;
    return btn('example',t('回到题设','Restore example')+' · '+text+(loading[topics[active].id]&&topics[active].id==='torsion'?' · 100 N·m':''),'restore-example',radius===pos&&loadPct===100?'hidden':'');
  }
  function syncExample(){
    const link=$('.restore-example');
    if(link)link.hidden=radius===examplePosition(level)&&loadPct===100;
  }
  const readout=p=>p.format?p.format(setting(p)):setting(p)+p.unit;
  // A comparison is local to a term. Never reuse the parent topic's slider tick.
  // The regular course graphic remains available if the optional detail module fails.
  const partTools={t,label,el,shaft,path,arrow,group,box,steel,copper,dark,ice,warm,end};
  const variantButtons=p=>'<div class="sl-options" role="group" aria-label="'+p.name+'">'+
       p.options.map((v,i)=>'<button type="button" data-variant="'+i+'" '+pressed(radius===10+i)+'>'+v+'</button>').join('')+'</div>';
  const timedCourses={
    'design-of-mechatronic-mechanical-systems':async()=>
      (await import('./mechatronics-labs.js?v=stability-1')).mechatronicsLabs(partTools,parameter),
    'robotics-technology':async()=>
      (await import('./robotics-labs.js?v=robotics-1')).roboticsLabs(partTools,parameter),
    'numerical-methods-and-optimization-design':async()=>
      (await import('./numerical-labs.js?v=numerical-1')).numericalLabs(partTools,parameter),
    'numerical-control-technology-and-systems':async()=>
      (await import('./nc-system-labs.js?v=nc-system-1')).ncSystemLabs(partTools,parameter),
    'microcomputer-control-technology-for-electromechanical-systems':async()=>
      (await import('./microcomputer-labs.js?v=microcomputer-1')).microcomputerLabs(partTools,parameter),
    'mechanical-electrical-and-hydraulic-transmission-and-control':async()=>
      (await import('./electrohydraulic-labs.js?v=electrohydraulic-1')).electrohydraulicLabs(partTools,parameter),
    'fluid-mechanics-and-fundamentals-of-thermal-engineering':async()=>
      (await import('./thermal-labs.js?v=thermal-1')).thermalLabs(partTools,parameter),
    'numerical-control-machining-processes':async()=>
      (await import('./cnc-labs.js?v=cnc-1')).cncLabs(partTools,parameter),
    'fundamentals-of-mechanical-manufacturing-technology':async()=>
      (await import('./manufacturing-labs.js?v=manufacturing-1')).manufacturingLabs(partTools,parameter),
    'engineering-materials-and-forming-technology':async()=>
      (await import('./forming-labs.js?v=forming-1')).formingLabs(partTools,parameter),
    'engineering-chemistry':async()=>
      (await import('./chemistry-labs.js?v=chemistry-1')).chemistryLabs(partTools,parameter),
    'cad-cam-technology':async()=>
      (await import('./cad-labs.js?v=cad-1')).cadLabs(partTools,parameter),
    'interchangeability-and-technical-measurement':async()=>
      (await import('./metrology-labs.js?v=metrology-1')).metrologyLabs(partTools,parameter),
    'mechanical-drawing-and-digital-representation-part-ii':async()=>
      (await import('./drawing-sections.js?v=section-1')).drawingSections(partTools,parameter),
    'mechanical-drawing-and-digital-representation-part-i':async()=>
      (await import('./drawing-labs.js?v=drawing-1')).drawingLabs(partTools,parameter),
    'fundamentals-of-control-engineering-in-mechanical-engineering':async()=>
      (await import('./control-labs.js?v=stability-1')).controlLabs(partTools,parameter),
    'sensing-and-intelligent-testing-technology':async()=>
      (await import('./sensing-labs.js?v=stability-1')).sensingLabs(partTools,parameter),
    'mechanical-design':async()=>
      (await import('./component-labs.js?v=electrical-1')).componentLabs(partTools),
    'fundamentals-of-electrical-engineering':async()=>
      (await import('./electrical-labs.js?v=electrical-1')).electricalLabs(partTools)
  };
  const components=await timedCourses[c.id]?.().catch(site.optional);
  let componentView,componentFrame=null;
  let comparison=null;
  function lessonGraphic(){
   if(componentView)return componentView.html();
   const figure=term>=0&&termFigure?.(c.id,terms[term].id,depth,comparison,
     {t,path,el,group,label,arrow,box,shaft,ice,warm,steel,copper,dark,end});
   if(figure){
     const controls=figure.steps.map((name,i)=>btn('compare'+i,name,'',pressed(i===figure.i))).join('');
     return svg('0 0 510 330',figure.art)+
       '<div class="figure-steps" data-figure="'+figure.kind+'" role="group" aria-label="'+
       t('切换图示','Compare states')+'">'+controls+'</div>';
   }
   const localGraphic=term<0?extra||labs[topics[active].id]:family||extra&&term>=sharedCount;
   if(localGraphic){
     const id=topics[term<0?active:terms[term].core-1].id;
     const lab=labs[id];
     const stage=term<0?level:depth;
     // A linked term may use another topic's scale or a discrete drawing.
     // Keep the caller's setting for Back, but don't apply it to an unrelated diagram.
     const position=term>=0&&terms[term].core!==active+1
       ?lab?.initial??drawings?.initial?.[id]??(id==='balance'?15:10)
       :radius;
     const image=svg('0 0 510 330',lab?lab.draw(lab.min+(position-10)*lab.step,stage):drawings.drawing(id,position,stage,terms[term]?.id));
     const p=parameter();
     if(term>=0||!p)return image;
     if(p.options)return image+variantButtons(p);
     return image+'<label class="adjust"><span>'+p.name+'</span><output>'+readout(p)+'</output>'+
       '<input type="range" min="'+p.min+'" max="'+(p.min+10*p.step)+'" step="'+(p.paint&&!Number.isInteger(radius)?1:p.step)+'" value="'+setting(p)+'" aria-label="'+p.name+'"></label>'+
       (p?.caption?'<span class="diagram-name">'+p.caption+'</span>':id==='spur-gears'?'<span class="diagram-name">'+t('外啮合 · 数字表示齿数','External gears · Tooth counts')+'</span>':'');
   }
   if(term>=0){
    const v=terms[term];
    const graphic=v.picture!=null?illustration(v.picture,depth):term===0?torsion():term<=2?crossSection():group('translate(55 22) scale(4)',driveArt[drive.findIndex(entry=>entry.term===term)]);
    const caption=term===1?t('圆轴横截面 · 箭头越长，剪应力越大','Elastic torsion · Longer arrows mean higher shear stress'):'';
    return svg('0 0 510 330',graphic)+(caption?'<span class="diagram-name">'+caption+'</span>':'');
   }
   const tor=active===6;
   const fig=tor?svg('0 0 510 330',torsion())+'<label class="adjust"><span>'+t('半径','Radius')+'</span><output>'+radius+' mm</output><input type="range" min="10" max="20" step="1" value="'+radius+'" aria-label="'+t('半径，毫米','Radius in mm')+'"></label>':svg('0 0 510 330',illustration(active,level));
   return fig+(tor?'<span class="diagram-name">'+t('实心圆轴 · 线弹性 · 变形放大','Solid shaft · Linear elastic · Twist exaggerated')+'</span>':'');
  }

  function connection(advance=false){
   const text=t('跨课探索','Connections')+(advance?chevron:'');
   if(!hasConnections)return advance?btn('page0',mapName(),'advance'):'';
   return btn('page2',text,advance?'advance':family?'cv-connect':'',pressed(page===2));
  }
  function lesson(){
   const glossary=term>=0, item=glossary?terms[term]:topics[active];
   const step=glossary?depth:level, definition=glossary && step===0;
   const pair=definition?{question:item.name,answer:item.definition}:item.questions[step-Number(glossary)];
   const expanded=definition || (glossary?show:answer);
   const stages=[glossary?t('释义','Definition'):t('识图','Observe'),t('追问','Explain'),t('深入','Apply')];
   const key=glossary?'depth':'level', toggle=glossary?'show':'answer';
   const steps=stages.map((label,i)=>btn(key+i,label,i<step?'done':'',pressed(i===step))).join('');
   const concepts=glossary?'':item.terms.map(i=>btn('term'+i,localized(terms[i].name))).join('');
   // Offer a specific next question only after the learner has seen the last answer.
   const follow=!glossary&&expanded&&step===2&&item.follow;
   const next=step<2?btn(key+(step+1),(step?t('深入一层','Go deeper'):t('继续追问','Next question'))+chevron,'advance'):
     glossary?btn('exitTerm',t('返回','Back to ')+(fromBridge?t('传动轴','drive shaft'):localized(topics[active].name)),'advance'):
     follow?'<a class="advance follow-topic" href="'+site.courseUrl(follow.course)+'&amp;topic='+encodeURIComponent(follow.topic)+'">'+
       localized(follow.label)+chevron+'</a>':connection(true);
   const reveal=btn(toggle,t('查看参考答案','Show answer')+icon('M5 9l7 7 7-7'),'advance');
   const collapse=expanded&&!definition?btn(toggle,t('收起答案','Hide answer'),'collapse'):'';
   return '<div class="lesson"><div class="graphic">'+lessonGraphic()+'</div>'+
     '<div class="words"><div class="levels">'+steps+'</div>'+
     '<h2 tabindex="-1">'+localized(pair.question)+'</h2>'+
     (expanded?'<div class="note" role="status"><span class="answer">'+localized(pair.answer)+'</span>'+(glossary?'':exampleLink())+'</div>':'')+
     '<div class="explore">'+(expanded?next:reveal)+(follow?connection():'')+collapse+'</div>'+
     (concepts?'<div class="term-links">'+concepts+'</div>':'')+'</div></div>';
  }
  function gear(){
   let outline='';
   for(let n=0;n<26;n++){
   for(const [s,r] of [[0,103],[.13,103],[.32,119],[.68,119],[.87,103]]){
   const a=(n+s)*Math.PI*2/26;
   outline+=(outline?'L':'M')+(Math.cos(a)*r).toFixed(2)+' '+(Math.sin(a)*r).toFixed(2);
   }}
   outline+='Z';
   let g='';
   for(let i=36;i>0;i-=1)g+=group('translate(-'+i+' 0)',path(outline,'none',0,steel));
   g+=path(outline,'#c8e5ff',1.4,end)+el(0,0,93,93,dark,'#081725',3)+el(0,0,89,89,end,copper,5);
   for(let n=0;n<8;n++){
   let a=(n+.5)*Math.PI/4;
   g+=group('translate('+Math.cos(a)*66+' '+Math.sin(a)*66+')',el(0,0,14,14,dark,'#93b4cd',1.6)+path('M0 -13A13 13 0 0 1 0 13Q11 -1 0 -13','#627e99',1,steel));
   }
   return group('translate(326 150) scale(.68 1)',g);
  }
  const driveArt=[
    box(12,32,75,9)+el(24,36,5,5,dark,ice)+arrow(82,3,82,25)+path('M24 49v11m0 -5h58m0 -6v11',warm,1.8),
   el(49,35,24,24,end,ice)+el(49,35,7,7,dark,ice)+arrow(47,11,93,11)+path('M18 35A31 31 0 0 0 53 66',ice,2),
   pics[6],
   el(48,35,27,27,end,ice)+path('M48 9V61',ice,1)+arrow(48,10,89,10)+arrow(48,22,70,22)+arrow(48,48,26,48)+arrow(48,60,7,60),
   shaft(8,35,49,22)+shaft(57,35,34,13)+arrow(78,2,63,19),
   shaft(12,36,52,23)+arrow(84,36,84,14,ice)+arrow(84,36,84,58,ice)+path('M65 13H92M65 59H92',warm,1),
  ];
  const drive=data.bridge||[];
  // Only change the callout and highlights while pointing. Keep the SVG and
  // buttons mounted so a move from the icon to the label cannot interrupt a click.
  function previewLink(index){
   if(index===link)return;
   link=index;
   const question=drive[link].question[en?'en':'zh'];
   $('.head .thin').textContent=question;
   $('.assembly').setAttribute('aria-label',question);
   for(const selector of ['.bridge .orb','.assembly .callout']){
     root.querySelectorAll(selector).forEach((node,i)=>node.classList.toggle('hot',i===link));
   }
   root.querySelectorAll('.bridge .courses a').forEach((node,i)=>node.classList.toggle('selected',i===(link>>1)));
  }
  function bridge(){
   const related=['theoretical-mechanics','mechanics-of-materials','mechanical-design'].map(id=>site.courses.find(item=>item.id===id));
   const names=related.map(item=>t(item.nameZh,item.nameEn)),idx=link>>1;
   const xx=[85,230,426,574,770,915], yy=i=>i%2?362:338;
   let fig=el(500,140,414,165,'url(#ma-aura)')+shaft(159,150,130,31)+shaft(227,150,65,51)+gear()+shaft(326,150,59,48)+shaft(385,150,11,48,copper)+shaft(396,150,211,37)+shaft(607,150,14,37)+shaft(621,150,151,24)+shaft(772,150,13,24,copper);
   fig+=path('M108 150H875','#bddeef',1,'none',dash);
   const force=arrow(206,25,321,25,ice,3,10);
   const turn=path('M479 93C541 52 556 234 491 209',ice,3)+path('M483 205l14 -3 -5 14Z',ice,1,ice);
   const diameter=path('M791 126H839M791 174H839',ice,1.4)+arrow(826,87,826,126,ice,2)+arrow(826,211,826,174,ice,2);
   fig+=force+path('M322 25V150',ice,1,'none',dash)+el(322,25,4,4,warm)+turn+diameter;
   if(layout===2){
    for(let i=0;i<5;i++)fig+=path('M'+xx[i]+' '+yy(i)+' Q'+(xx[i]+xx[i+1])/2+' '+(i%2?392:310)+' '+xx[i+1]+' '+yy(i+1),'#79bbd7',1.4);
   }
   // Drawing coordinates, independent of CSS scale. The bubbles provide the
   // same six actions as keyboard-accessible buttons below the illustration.
   const marks=[
    [322,25,force+path('M322 25V150',ice,2),'M194 6H345V50H194Z M305 50H340V129H305Z'],
    [322,150,el(326,150,62,91,'none',ice,2.5),'M216 150a95 121 0 1 0 190 0a95 121 0 1 0 -190 0 M142 111H230V189H142Z'],
    [483,205,turn,'M405 102H460V70H550V232H460V198H405Z'],
    [570,182,el(570,150,13.7,37,'#ffae6326',ice,2.5),'M550 103H598V197H550Z'],
    [622,178,el(621,150,13.7,37,'#ffae6326',ice,2.5),'M598 101H650V199H598Z'],
    [826,211,diameter+el(785,150,8.9,24,'none',ice,2),'M650 117H790V78H851V222H790V183H650Z']
   ];
   fig+=marks.map(([x,y,mark],i)=>{
    const wire=layout===2?path('M'+x+' '+y+' Q'+xx[i]+' 250 '+xx[i]+' '+yy(i),warm,1.5,'none',dash):'';
    return '<g class="callout'+(link===i?' hot':'')+'"><g class="highlight">'+mark+'</g>'+wire+
      el(x,y,10,10,'#ffb27430',warm,1)+el(x,y,5,5,warm,dark,1.8)+'</g>';
   }).join('');
   fig+=marks.map((mark,i)=>'<path class="shaft-hit" data-part="'+i+'" d="'+mark[3]+'"/>').join('');
   return head('<h1>'+t('传动轴','Drive shaft')+'</h1>','<span class="thin" aria-live="polite">'+localized(drive[link].question)+'</span>')+
   '<div class="bridge">'+svg('0 0 1000 '+(layout===2?470:285),fig,'assembly')+drive.map((p,i)=>orb('link'+i,driveArt[i],localized(terms[p.term].name),'left:'+xx[i]/10+'%',link===i)).join('')+
   '<div class="courses">'+names.map((v,i)=>'<a href="'+site.courseUrl(related[i].id)+(i===1?'&amp;view=notes':'')+'#core-'+[3,7,5][i]+'" '+(idx===i?'class="selected"':'')+'><strong>'+v+'</strong></a>').join('')+'</div></div>';
  }

  const noPractice={active:false,unavailable:true,write(){},close(){}};
  const practice=!steps?noPractice:await practiceModule.createPractice({
    steps,site,root,host,data,t,render,save,returnToParent,
    art:{path,el,arrow,label,group,shaft,gear,steel,end,dark,warm,ice,svg,
      torsion}}).catch(error=>{
    site.optional(error);
    return noPractice;
  });
  // Keep the same exercise and shaft settings on a return from another course.
  // History tracks changes of view. Sliders, reveals and question steps update
  // the current entry so Back returns to the parent with its exact state.
  const trail=()=>history.state?.maTrail || [];
  function returnToParent(target=trail().at(-1)){
   const path=trail(), index=path.lastIndexOf(target);
   if(index<0)return false;
   history.go(index-path.length);
   return true;
  }
  function save(parent,continuous=false) {
   const url=new URL(location.href);
   // A paused frame may be between two legacy slider ticks. Keep old links readable.
   if(deformation){
     if(page===1&&loading[topics[active].id]&&loadPct!==100)url.searchParams.set('loadPct',loadPct);
     else url.searchParams.delete('loadPct');
   }
   if(components){
     if(page===1&&components.topics[topics[active].id]&&componentFrame!==null)url.searchParams.set('partFrame',componentFrame);
     else url.searchParams.delete('partFrame');
   }
   const dial=mechanismLabs&&page===1&&parameter();
   if(dial?.paint&&!Number.isInteger(radius))url.searchParams.set('angle',setting(dial));
   else url.searchParams.delete('angle');
   url.searchParams.set('bubble',[page,active,level,Math.round(radius),link,term,depth,+answer,+show,+fromBridge].join('.'));
   if(comparison!==null&&page===1&&term>=0)url.searchParams.set('fig',comparison);
   else url.searchParams.delete('fig');
   url.searchParams.delete('term');
   url.searchParams.delete('topic');
   const q=url.searchParams;
   if(guided){
     if(page===2){
       q.delete('bubble');
       q.set(pathKey,'map');
     }else for(const key of [pathKey,'step','pick'])q.delete(key);
   }
   if(conveyor){
     if(page===2)q.set('conveyor',q.get('conveyor')||conveyor);
     else for(const key of ['conveyor','depth','drill','pick','reveal','load','gain','bias'])q.delete(key);
   }
   practice.write(q);
   if(typeof parent==='string')history.pushState({maTrail:[...trail(),parent]},'',url);
   else window.MechNav.replaceView(url,continuous);
  }
  function startingPosition(id){
   return examplePosition(0)??components?.topics[id]?.initialTick??labs[id]?.initial??drawings?.initial?.[id]??(id==='balance'?15:10);
  }
  function restore(){
   const part=new URLSearchParams(location.search).get('partFrame');
   componentFrame=components&&/^\d{1,3}$/.test(part)&&Number(part)<=components.limit?Number(part):null;
   const load=new URLSearchParams(location.search).get('loadPct');
   loadPct=deformation&&/^([0-9]{1,2}|100)$/.test(load)?Number(load):100;
   const state=new URLSearchParams(location.search).get('fig');
   comparison=/^[0-3]$/.test(state)?Number(state):null;
   page=0;active=extra?0:6;level=0;radius=10;term=-1;depth=0;
   link=family?0:extra?(c.id==='theoretical-mechanics'?1:4):3;
   answer=false;show=false;fromBridge=false;
   const value=new URLSearchParams(location.search).get('bubble');
   if(!value){
     const params=new URLSearchParams(location.search);
     if(mountPath && params.get(pathKey)==='map'){page=2;return}
     const topicIndex=topics.findIndex(v=>v.id===params.get('topic'));
     const termIndex=terms.findIndex(v=>v.id===params.get('term'));
     if(topicIndex>=0){active=topicIndex;page=1;radius=startingPosition(topics[active].id)}
     if(termIndex>=0){
       term=termIndex;page=1;
       const parent=family?terms[term].core-1:topics.findIndex(v=>v.terms.includes(term));
       if(parent>=0){
         active=!extra&&topics[6].terms.includes(term)?6:parent;
         radius=startingPosition(topics[active].id);
       }
       else {
         const index=drive.findIndex(v=>v.term===term);
         if(index<0){page=0;term=-1;return}
         link=index;fromBridge=true;
       }
     }
     return;
   }
   const parts=value.split('.').map(Number);
   if(family && (parts[9] || (parts[0]===2 && !mountConveyor)))return;
   const ranges=[[0,2],[0,topics.length-1],[0,2],[10,20],[0,Math.max(0,drive.length-1)],[-1,terms.length-1],[0,2],[0,1],[0,1],[0,1]];
   if(parts.length!==ranges.length||ranges.some(([min,max],i)=>!Number.isInteger(parts[i])||parts[i]<min||parts[i]>max))return;
   [page,active,level,radius,link,term,depth,answer,show,fromBridge]=parts;
   const precise=new URLSearchParams(location.search).get('angle');
   if(mechanismLabs&&page===1&&parameter()?.paint&&/^\d{1,3}$/.test(precise)){
     const tick=10+Number(precise)/parameter().step;
     if(tick<=20&&Math.round(tick)===radius)radius=tick;
   }
   if(guided&&radius-10>=parameter()?.options?.length)radius=10;
  }
  let motion,motionKey,refreshConveyor;
  function render(){
   layout=size();
   const key=topics[active].id;
   const phase=key===motionKey?motion?.phase:0;
   motionKey=key;
   motion?.dispose();
   motion=null;
   const focus=root.contains(document.activeElement)&&document.activeElement.dataset.do;
   en=Number(document.documentElement.lang==='en');
   refreshLabs();
   $('.sections').setAttribute('aria-label',course()+t('视图',' views'));
   const detail=page===1&&!practice.active;
   componentView=detail&&term<0&&components?.topics[key]?components.view(key,level,{
     variantButtons,get:()=>componentFrame??components.initial(key),set:n=>{componentFrame=n},target:()=>radius,setTarget:n=>{radius=n;syncExample()}
   }):null;
   const inBridge=page===2 || (page===1 && fromBridge);
   const nav=$('.bubble-nav'), reader=$('.reader-link');
   nav.classList.toggle('in-lesson',detail || !!practice.active);
   const localTerm=term>=0 && (family||!extra||term>=sharedCount);
   const core=detail && !fromBridge && ((localTerm&&terms[term].core)||topics[active].core);
   reader.hidden=hasStudio && !core;
   reader.classList.toggle('deep-link',!!core);
   reader.href=site.courseUrl(c.id)+'&view=notes'+(core?'#core-'+core:'');
   reader.textContent=core?t('相关讲义','Related notes'):t('完整讲义','Full notes');
   if(practice.active){
     const overview=btn('page0',mapName());
     const origin=page===2?t('跨课探索','Connections'):page===1?
       localized((term>=0?terms[term]:topics[active]).name):mapName();
     const cameViaTerm=page===1&&term>=0;
     const parent=cameViaTerm?(fromBridge?btn('page2',t('跨课探索','Connections')):
       btn('exitTerm',localized(topics[active].name))):'';
     $('.sections').innerHTML='<div class="path">'+(page?overview+chevron:'')+
       (parent?parent+chevron:'')+'<button type="button" data-sp="exit">'+origin+'</button>'+chevron+
       '<h1><strong>'+t('传动轴练习','Drive shaft practice')+'</strong></h1></div>';
   }else if(detail){
     const parent=fromBridge?t('跨课探索','Connections'):localized(topics[active].name);
     const current=term>=0?terms[term]:topics[active];
     $('.sections').innerHTML='<div class="path">'+btn('page0',mapName())+
       (term>=0?chevron+btn('exitTerm',parent):'')+chevron+
       '<h1><strong>'+localized(current.name)+'</strong></h1></div>';
   }else{
     $('.sections').innerHTML=btn('page0',mapName(),'',pressed(!inBridge))+
       connection();
   }
   if(practice.active){practice.paint();return}
   if(page===2 && family){
     if(mountPath)mountPath({...pathOptions,mode:'map'});
     else if(refreshConveyor)refreshConveyor();
     else refreshConveyor=mountConveyor(site,site.conveyor,host);
   }else{
     refreshConveyor=null;
     host.innerHTML=[overview,lesson,bridge][page]();
   }
   if(componentView){
     motion=componentView.mount($('.graphic'),()=>save());
   }else if(page===1&&term<0&&!practice.active&&loading[key]){
     const dial=parameter();
     motion=deformation.mountMotion($('.graphic'),t,0,{
       limit:100,increment:10,read:()=>loadPct,commit:()=>save(),
       disabled:()=>setting(dial)===0,
       status:()=>setting(dial)===0?t('未加载','Unloaded'):t('加载 ','Load ')+loadPct+'%',
       paint(percent){
         loadPct=percent;
         $('.graphic .shaft-view').innerHTML=dial.draw(setting(dial),level);
         describeRange($('.adjust input'));
         syncExample();
       }
     });
   }else if(page===1&&term<0&&drawings?.mountMotion){
     const dial=parameter();
     const model=dial?.paint?{
       step:dial.step,read:()=>setting(dial),commit:()=>save(),
       paint(deg){
         radius=10+deg/dial.step;
         const range=$('.adjust input');
         range.step=1;
         range.value=deg;
         $('.adjust output').textContent=readout(dial);
         $('.graphic [data-kinematic]').innerHTML=dial.paint(deg);
         describeRange(range);
       }
     }:null;
     motion=drawings.mountMotion($('.graphic'),t,phase,model);
   }
   if(guided && page===1 && term<0){
     $('.graphic').insertAdjacentHTML('beforeend','<a class="shaft-launch" href="'+site.courseUrl(c.id)+'&amp;'+pathKey+'=practice">'+
       icon('M9 7l8 5-8 5z M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',21)+(pathKey==='arm'?t('机械臂练习','Arm practice'):pathKey==='drive'?t('驱动练习','Drive practice'):family.workshop?t('活塞杆练习','Rod practice'):t('轴套练习','Sleeve practice'))+'</a>');
   }
   if(conveyor && site.conveyor && page===1 && term<0){
     const drill={gears:'oral',motor:'load',control:'gain',sensor:'bias'}[conveyor];
     const href=site.conveyor.pathUrl(site,conveyor)+'&amp;drill='+drill;
     $('.graphic').insertAdjacentHTML('beforeend','<a class="shaft-launch" href="'+href+'">'+
       icon('M9 7l8 5-8 5z M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',21)+t('输送机练习','Conveyor practice')+'</a>');
   }
   const linkedStep=extra?({'moment-arm':'force',couples:'force','free-body':'force',
     'work-power':'speak','shaft-layout':'shoulder',fatigue:'shoulder','spur-gears':'force'})[topics[active].id]:null;
   if(!practice.unavailable && page===1 && (term>=0?[0,1,2,3,4,5,6,19,20].includes(term):extra?linkedStep:[6,11].includes(active))) {
     const key=term>=0?({1:'draw',3:'force',4:'force',5:'shoulder',6:'shoulder',19:'speak',20:'shoulder'}[term]||'radius'):
       linkedStep||(active===11?'speak':'radius');
     const play=icon('M9 7l8 5-8 5z M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',21);
     $('.graphic').insertAdjacentHTML('beforeend',btn('start-'+key,play+t('从本图练习','Practise this view'),'shaft-launch'));
   }
   const heading=$('.path strong')||$('h1');
   const drawing=$('.graphic svg, .assembly');
   if(drawing && !(family && page===2)) {
     drawing.removeAttribute('aria-hidden');
     drawing.setAttribute('role','img');
     if($('.figure-steps')){
       drawing.setAttribute('aria-label',heading.textContent+' · '+[...drawing.querySelectorAll('text')].map(n=>n.textContent).join(' · '));
     }else drawing.setAttribute('aria-label',page===2?localized(drive[link].question):heading.textContent+' · '+$('.words h2').textContent);
   }
   const range=$('.adjust input');
   if(range&&!componentView)describeRange(range);
   if (heading) {
     heading.tabIndex=-1;
     document.title=heading.textContent+' · MechAtlas';
   }
   if(focus) {
     const next = focus==='exitTerm' && page===2 ? $('.bridge .orb.hot') : $('[data-do="'+focus+'"]') || heading;
     next?.focus({preventScroll:true});
   }
  }
  restore();
  site.main.replaceChildren(root);
  render();
  // A legacy notes fragment can be entered without a new document load.
  window.addEventListener('hashchange',()=>{
   if(!location.hash || location.hash==='#main')return;
   const url=new URL(location.href);
   url.searchParams.set('view','notes');
   location.replace(url.href);
  });
  window.addEventListener('popstate',()=>{
   const switching=document.activeElement?.matches('#ma-bubbles .sections > button');
   const wasLab=!!$('#conveyor #cv-steps');
   const wasTerm=term>=0, wasPractice=practice.active;
   restore();
   practice.restore?.();
   render();
   const target=page===2&&(wasTerm||wasPractice)?$('.bridge .orb.hot'):wasPractice?$('.shaft-launch'):null;
   const tab=switching && $('.sections > [aria-pressed=true]');
   const lab=wasLab && $('[data-cv=lab]');
   (tab || lab || target || $('.path strong') || $('h1'))?.focus({preventScroll:true});
  });
  document.addEventListener('readinglanguagechange',()=>{motion?.stop?.();render()});
  root.addEventListener('click',e=>{if(e.target.closest('a'))motion?.stop?.()},true);
  // Swapping a map changes the observed height. Commit on the next frame,
  // and leave an active lesson's sliders, drawing and playback intact.
  new ResizeObserver(()=>{
   if(size()===layout || resizeFrame)return;
   resizeFrame=requestAnimationFrame(()=>{
     resizeFrame=0;
     if(!root.isConnected || size()===layout)return;
     if(page===0 || (page===2&&!family))render();
   });
  }).observe(root);

  function describeRange(range){
   if(extra||labs[topics[active].id]){
     const p=parameter();
     range.setAttribute('aria-valuetext',readout(p)+' · '+[...root.querySelectorAll('.shaft-view text')].map(node=>node.textContent).join(' · '));
     return;
   }
   const stress=$('.shaft-view text:last-child').textContent;
   range.setAttribute('aria-valuetext',radius+' mm, '+t('最大剪应力','peak shear stress')+' '+stress);
  }
  // A new map may appear under a stationary cursor after Back. Highlight
  // only intentional pointer motion or keyboard focus, never the last topic.
  function trace(e){
   const item=e.target.closest('.map .orb');
   if(!item)return;
   if(e.type==='pointerout' && item.contains(e.relatedTarget))return;
   const pointing=e.type==='pointermove';
   if(pointing && item.classList.contains('pointed'))return;
   if(pointing || e.type==='pointerout')item.classList.toggle('pointed',pointing);
   const id=item.dataset.do.slice(5);
   const lit=item.matches('.pointed,:focus-visible') && e.type!=='focusout';
   root.querySelectorAll('[data-pair]').forEach(w=>w.classList.toggle('near',lit&&w.dataset.pair.split(' ').includes(id)));
  }
  for(const ev of ['pointermove','focusin','pointerout','focusout'])root.addEventListener(ev,trace);
  function bridgeTarget(target){
   const part=target.closest('.shaft-hit');
   if(part)return Number(part.dataset.part);
   const bubble=target.closest('.bridge .orb');
   return bubble?Number(bubble.dataset.do.slice(4)):null;
  }
  for(const event of ['pointermove','focusin']){
   root.addEventListener(event,e=>{
     if(page!==2||practice.active)return;
     const index=bridgeTarget(e.target);
     if(index!==null)previewLink(index);
   });
  }
  root.addEventListener('click',e=>{
   const index=bridgeTarget(e.target);
   const cmd=index===null?e.target.closest('button')?.dataset.do:'inspect';
   if(!cmd)return;
   motion?.stop?.();
   const tab=e.target.closest('.sections > button');
   if(tab && cmd==='page'+page && !practice.active)return;
   if(cmd==='exitTerm'){
     if(returnToParent(fromBridge?'bridge':'topic'))return;
     practice.close();
   }
   if(cmd==='page0' && returnToParent('overview'))return;
   if(cmd==='page0' && trail().length)history.replaceState({...history.state,maTrail:[]},'');
   if(cmd==='page2' && returnToParent('bridge'))return;
   if(index!==null)link=index;
   const entering=cmd.startsWith('topic') || cmd.startsWith('term') || cmd==='inspect' ||
     cmd.startsWith('start-') || (cmd==='page2'&&page!==2&&!practice.active);
   const parent=entering?(page===0?'overview':page===2?'bridge':term>=0?'definition':'topic'):null;
   if(parent==='bridge')save();
   const n=Number(cmd.replace(/[^0-9]/g,''));
   if(cmd.startsWith('compare'))comparison=n;
   else if(cmd.startsWith('depth')||cmd.startsWith('term')||cmd==='exitTerm'||cmd==='inspect')comparison=null;
   if(cmd.startsWith('start-')){
     practice.open(cmd.split('-')[1]||'force');
   }else if(cmd.startsWith('page')){practice.close();page=n;term=-1;fromBridge=false}
   else if(cmd.startsWith('topic')){
     page=1;fromBridge=false;active=n;level=0;answer=false;term=-1;loadPct=100;
     componentFrame=null;
     radius=startingPosition(topics[n].id);
   }
   else if(cmd.startsWith('term')||cmd==='inspect'){fromBridge=cmd==='inspect';term=fromBridge?data.bridge[link].term:n;depth=0;show=false;page=1}
   else if(cmd==='exitTerm'){term=-1;page=fromBridge?2:1;fromBridge=false}
   else if(cmd.startsWith('depth')){depth=n;show=false}
   else if(cmd==='show'){show=!show}
   else if(cmd.startsWith('level')){
     // Only a change of question loads its example. Restore and language changes
     // keep the slider position the learner chose.
     if(level!==n){radius=examplePosition(n)??radius;loadPct=100;componentFrame=null}
     level=n;term=-1;answer=false;
   }
   else if(cmd==='example'){
     radius=examplePosition(level)??radius;loadPct=100;
     if(components?.topics[topics[active].id]?.linked)componentFrame=null;
   }
   else if(cmd==='answer'){answer=!answer;term=-1}
   save(parent);
   render();
   if(cmd.startsWith('compare')||tab)return;
   if(practice.active)window.MechNav.focusStep($('.sp h2'));
   else if(page===1){
     const focus=cmd==='example'?$('.adjust input, .sl-options [aria-pressed=true]'):
       cmd==='answer'||cmd==='show'?$('.advance'):$('h2');
     window.MechNav.focusStep(focus,cmd==='answer'||cmd==='show'?$('.words .note'):null);
   }
   if (cmd.startsWith('start-')||cmd.startsWith('topic')||cmd==='inspect'||cmd==='exitTerm'||cmd.startsWith('page')||cmd.startsWith('term')) {
     root.scrollIntoView({block:'start',behavior:'instant'});
   }
  });
  if(guided)root.addEventListener('click',e=>{
   const choice=e.target.closest('[data-variant]');
   if(!choice)return;
   radius=10+Number(choice.dataset.variant);
   if(!componentView)$('.graphic .shaft-view').innerHTML=drawings.drawing(topics[active].id,radius,level);
   motion?.switchPath?.();
   syncExample();
   root.querySelectorAll('[data-variant]').forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));
   save();
  });
  root.addEventListener('input',e=>{
   if(!e.target.matches('.adjust input:not([data-component])'))return;
   const p=parameter();
   radius=p?10+(e.target.valueAsNumber-p.min)/p.step:e.target.valueAsNumber;
   if(loading[topics[active].id]&&(!loadPct||setting(p)===0))loadPct=100;
   $('.graphic .shaft-view').innerHTML=p?.draw?p.draw(setting(p),level):extra?drawings.drawing(topics[active].id,radius,level):torsion();
   $('.adjust output').textContent=p?readout(p):radius+' mm';
   motion?.reset();
   describeRange(e.target);
   syncExample();
  });
  root.addEventListener('change',e=>{if(e.target.matches('.adjust input'))save(null,e.target)});

}
