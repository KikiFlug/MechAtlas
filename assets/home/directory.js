// The two face-on silhouettes share their centres, radii and orientation with model.js.
// Every intermediate position is a function of scroll progress, including the reverse trip.
function createDirectory(scene, onReady, saved) {
  const $ = s => scene.querySelector(s);
  const container = $('.directory'), trace = $('.traces'), ctx = trace.getContext('2d');
  const panel=$('.home-courses'), launch=$('.course-launch');
  const nodes=$('.nodes'), fanRoot=$('.course-fan');
  let zoom=0, fullList=0, fullMap=0, listAlpha=1, mapAlpha=1, courseDeck;
  const refs=new Map(), edges=new Map(), linked=new Map();
  const selection={subject:saved?.subject,credit:saved?.credit,id:typeof saved?.id==='string'?saved.id:'',
    query:typeof saved?.query==='string'?saved.query:''};
  let topics=[], lang=0, selected=null, picked=null, card, fan;
  let cardX,cardY,cardWidth,cardHeight,previewWidth,previewHeight;
  let width,height,unit,left,right,centre,radius,progress=0,ready=false;
  let room,nodeRadius,mapY,mapRadius,previewRadius,previewY,handY,stacked,flanked,inset=0;
  const {cos,sin,PI}=Math;
  const palette=getComputedStyle(scene);
  const blue=palette.getPropertyValue('--link'), copper=palette.getPropertyValue('--accent');
  async function read(url) {
    try { return await window.MechNav.readJSON(url); }
    catch(error){
      if (error.name==='TimeoutError') throw error;
      // Retry only the failed request. Never mount a second set of listeners.
      return window.MechNav.readJSON(url);
    }
  }
  async function load() {
    const module=import('../js/course-directory.js?v=motion-1');
    const [source,{machine,knowledge,content,catalog},directory,deck]=await Promise.all([
      read('data/courses.json'),window.MechNav.readPreview(read),
      module,import('./course-fan.js?v=entry-11')
    ]);
    if (!source.courses?.length || !machine.topics?.length || !Object.keys(knowledge.articles || {}).length) throw Error('Incomplete directory');
    const courses=source.courses.filter(c=>!c.isPractice).sort((a,b)=>b.credits-a.credits);
    // A course return takes priority over an unrelated card saved in this tab.
    const entry=new URL(location.href);
    const requested=entry.hash==='#courses' && entry.searchParams.get('course');
    const returning=courses.some(c=>c.id===requested);
    if(returning)selection.id=requested;
    const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
    const ui=(en,zh)=>`<span lang="en">${esc(en)}</span><span lang="zh-CN">${esc(zh)}</span>`;
    const courseUrl=id=>'course.html?'+new URLSearchParams({id,via:JSON.stringify(['index.html#courses'])});
    const site={main:panel,reader:window.MechReader,content,catalog,courses,esc,ui,courseUrl};
    courseDeck=directory.mount(site,courses,selection);
    card=$('.course-glass');
    topics=machine.topics;
    const articles=Object.entries(knowledge.articles);
    const available=new Set(courses.map(c=>c.id));
    topics.forEach((topic,i)=>{
      const ids=topic.groups.flatMap(g=>g.articleIds);
      ids.forEach(id=>refs.set(id,i));
      // Use the featured article's primary course. The hydraulics poster
      // covers only part of the broader fluid and thermal engineering topic.
      const featured=knowledge.articles[topic.posterArticleId]?.courseIds||[];
      const related=ids.flatMap(id=>knowledge.articles[id]?.courseIds||[]);
      const fluid='fluid-mechanics-and-fundamentals-of-thermal-engineering';
      const preferred=topic.id==='other-drives' && related.includes(fluid)?[fluid]:[];
      topic.course=[...preferred,...featured,...related].find(id=>available.has(id));
      linked.set(i,new Set());
    });
    // Collapse actual article-to-article links into undirected module connections.
    for(const [id,article] of articles) {
      const i=refs.get(id);
      if(i===undefined)continue;
      for(const course of article.courseIds||[]){
        if(!linked.has(course))linked.set(course,new Set());
        linked.get(course).add(i);
        linked.get(i).add(course);
      }
      for(const other of article.relatedArticleIds||[]) {
        const j=refs.get(other);
        if(j===undefined||i===j)continue;
        const key=Math.min(i,j)+'-'+Math.max(i,j);
        if(!edges.has(key))edges.set(key,{i,j});
        linked.get(i).add(j);
        linked.get(j).add(i);
      }
    }
    reference(launch,selection.id);
    fan=deck.createFan(fanRoot,site,directory,id=>{
      courseDeck.showCourse(id);
      launch._ref=launch.dataset.ref=id;
      if(picked!==null && topics[picked].course!==id)picked=null;
      if(launch.matches(':hover,:focus'))selected=id;
      refresh();
    });
    fan.sync(selection.id);
    populate();
    measureCard();
    if(Number.isFinite(saved?.scrollTop))panel.scrollTop=saved.scrollTop;
    ready=true;
    if(returning){
      // Consume the target once, leaving subsequent slides to the existing pagehide snapshot.
      entry.searchParams.delete('course');
      history.replaceState(history.state,'',entry);
    }
    onReady();
  }
  function refresh() {
    const id=selected??(zoom===0?picked:null);
    for(const link of container.querySelectorAll('[data-ref]')) {
      const key=link._ref;
      link.classList.toggle('lit',key===id||!!linked.get(id)?.has(key));
      link.classList.toggle('chosen',key===id);
      link.classList.toggle('pinned',key===picked && zoom===0);
    }
    paint(progress);
  }
  // Releasing capture over the graph fires pointerenter without a new hover.
  // Keep the swiped course until the pointer leaves and enters the node again.
  let dropNode=null;
  fanRoot.addEventListener('pointerup',event=>{
    if(event.target===fanRoot){
      dropNode=document.elementFromPoint(event.clientX,event.clientY)?.closest('.nodes a');
    }
  });
  function reference(anchor,key) {
    anchor._ref=key;
    anchor.dataset.ref=key;
    const enter=event=>{
      if(event.type==='pointerenter' && anchor===dropNode){
        dropNode=null;
        return;
      }
      selected=anchor._ref;
      // Only the split view pairs topics with the course hand. Focus and
      // pointer entry share the preview, leaving the link free to navigate.
      if(zoom===0 && anchor!==launch && picked!==key && topics[key].course){
        picked=key;
        fan.choose(topics[key].course);
      }
      refresh();
    };
    const leave=()=>{
      selected=container.contains(document.activeElement)?document.activeElement._ref??null:null;
      refresh();
    };
    anchor.addEventListener('pointerenter',enter);
    anchor.addEventListener('pointerleave',leave);
    anchor.addEventListener('focus',enter);
    anchor.addEventListener('blur',()=>{selected=null;refresh();});
    return anchor;
  }
  function populate(){
    document.documentElement.dataset.readingLang=lang?'zh-CN':'en';
    window.MechReader.prepare(panel);
    fan.language();
    nodes.replaceChildren(...topics.map((topic,i)=>{
      const a=reference(document.createElement('a'),i);
      const params=new URLSearchParams({reading:'1',via:JSON.stringify(['index.html#knowledge-map'])});
      a.href='atlas.html?'+params+'#module-'+topic.id;
      a.style.setProperty('--slot',(100*i/(topics.length-1))+'%');
      const icon=document.createElement('i'), label=document.createElement('span');
      label.textContent=lang?topic.zh:topic.en;
      const size=topic.groups.reduce((sum,g)=>sum+g.articleIds.length,0);
      label.dataset.count=size+(lang?' 篇文章':' articles');
      a.append(icon,label);
      return a;
    }));
    refresh();
  }

  // Measure the untransformed card once. During the flight only its transform
  // and opacity change, so the map and its hit targets travel together.
  function measureCard(){
    // resize() can run before the course data arrives. The hit area and
    // landscape layout already need the preview bounds at that point.
    previewWidth=stacked?Math.min(.39*width,.177*room):Math.min(.22*width,.32*(height-inset));
    // Below the two-row header the arc starts at 113% of card height
    // and its compact hit area occupies another 26% of the card width.
    if(!stacked && width<=544 && height<480)
      previewWidth=Math.min(previewWidth,Math.max(52,(room-inset-18)/(1.13/.64+.26)));
    previewHeight=previewWidth/.64;
    if(!card)return;
    fanRoot.style.width=previewWidth+'px';
    fanRoot.style.height=previewHeight+'px';
    const stage=$('.course-stage');
    const empty=stage.hidden;
    if(empty)stage.hidden=false;
    cardWidth=card.offsetWidth;cardHeight=card.offsetHeight;
    cardX=stage.offsetLeft+card.offsetLeft+cardWidth/2;
    cardY=panel.offsetTop+stage.offsetTop+card.offsetTop+cardHeight/2;
    if(empty)stage.hidden=true;
  }
  function leaveCourses(){
    // Freeze the printed front before the preview takes over. Otherwise a
    // pending turn can commit another course after we copy the selection.
    courseDeck.finish();
    launch._ref=launch.dataset.ref=selection.id;
    fan.sync(selection.id);
    measureCard();
  }
  function resize(headingBottom){
    width=scene.clientWidth;height=scene.clientHeight;
    unit=Math.min(window.devicePixelRatio,2);
    const pixelsWide=Math.round(width*unit),pixelsHigh=Math.round(height*unit);
    if(trace.width!==pixelsWide || trace.height!==pixelsHigh){
      if(trace.width!==pixelsWide)trace.width=pixelsWide;
      if(trace.height!==pixelsHigh)trace.height=pixelsHigh;
      ctx.setTransform(unit,0,0,unit,0,0);
    }
    // The top two nodes sit 18 degrees off the vertical. Reserve space for
    // their outer rings and for both lines of text under the bottom pair.
    room=height-headingBottom;
    // The original two silhouettes still start on the axle. Give their
    // interactive endpoints separate rows when two hands cannot fit.
    stacked=width<556 && room>310;
    flanked=height<600 && width>=470;
    scene.classList.toggle('stacked',stacked);
    container.classList.toggle('flanked',flanked);
    nodeRadius=width<600||height<490?12:Math.max(14,Math.min(width*.018,height*.0285,32));
    container.style.setProperty('--node-radius',nodeRadius+'px');
    const labelSize=Math.max(12,Math.min(width*.0105,height*.018,19))*1.28;
    const top=headingBottom+(flanked?12:Math.max(22,Math.min(58,height*.048)))+nodeRadius*1.34;
    inset=parseFloat(palette.getPropertyValue('--safe-bottom'))||0;
    const bottom=height-nodeRadius*1.34-(flanked?Math.max(14,inset+13):Math.max(24,height*.055,inset)+labelSize*2.9+4);
    mapY=(top+bottom)/2;
    // Fit a single circumradius in each view. The top pair lies 18°
    // either side of vertical, so the half-height is R cos(18°).
    const halfSpan=Math.max(0,(bottom-top)/2);
    mapRadius=Math.min(360,flanked?width/2-124:width*.38,halfSpan/cos(PI/10));
    scene.style.setProperty('--map-heading-shift',halfSpan-mapRadius*cos(PI/10)+'px');
    centre=height*.519;
    radius=Math.min(.131*width,.206*height);
    measureCard();
    const divider=room*.453;
    handY=stacked?headingBottom+room*.157:centre;
    previewY=centre+height*.024;
    previewRadius=Math.min(width*.175,height*.257,360);
    if(stacked){
      const start=headingBottom+divider+nodeRadius+7;
      const end=height-inset-nodeRadius-25;
      previewY=(start+end)/2;
      previewRadius=Math.min(width*.345,(end-start)/(2*cos(PI/10)));
    }else if(height<480){
      previewY=(headingBottom+height-inset-22)/2;
      previewRadius=Math.min(width*.175,(room-inset-2*nodeRadius-42)/(2*cos(PI/10)));
      handY=Math.max(centre-inset/2,headingBottom+previewHeight/2+8);
    }
    container.classList.toggle('compact-preview',previewRadius<96);
    scene.style.setProperty('--divider',divider+'px');
    fanRoot.style.setProperty('--swipe-gap',Math.max(0,handY-previewHeight/2-headingBottom)+'px');
  }
  function circle(x,y,r,alpha,color,fill=false,line=1) {
    if(alpha<=.001||r<=0)return;
    ctx.globalAlpha=alpha;
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);
    if(fill) {ctx.fillStyle=color;ctx.fill();}
    else {ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke();}
  }
  function stroke(alpha,color,line=1) {
    ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke();
  }
  function gear(t,ink) {
    const r=radius*(1+.44*fullList)/1.57;
    const etch=ink*(1-smooth(.28,.68,t));
    for(const ring of [.323,.59,1.116,1.176,1.265])
      circle(left,centre,r*ring,etch*.8,ring===1.176?copper:blue);
    // The gear teeth flatten into the outer orbit as the course map appears.
    const unfold=smooth(.33,.88,t);
    const alpha=ink*(1-smooth(.54,.92,t));
    if(!alpha)return;
    ctx.beginPath();
    for(let tooth=0;tooth<32;tooth++){
      for(const [f,rad] of [[0,1.374],[.155,1.374],[.39,1.57],[.61,1.57],[.845,1.374],[1,1.374]]){
        const angle=(tooth+f)*TAU/32;
        const x=left+mix(r*rad,width*(.16+.045*fullList),unfold)*cos(angle);
        const y=centre+mix(r*rad,height*.148,unfold)*sin(angle);
        if(!tooth && !f)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
    }
    stroke(alpha*.8,blue,1.15);
    for(let i=0;i<8;i++){
      const a=i*PI/4-PI/2;
      const x=left+mix(.849*r,width*.135,unfold)*cos(a);
      const y=centre+mix(.849*r,height*.12,unfold)*sin(a);
      circle(x,y,mix(.186*r,5,unfold),alpha,blue);
    }
    circle(left,centre,r*.28,alpha*unfold,copper,true);
  }
  function paintCard(t,ink){
    // Like the map, unfold from the part while the camera is still moving.
    // fullList is already eased by the camera. Both hands follow one rectangle.
    const reveal=smooth(.29,.79,t)*listAlpha;
    const exchange=smooth(.04,.40,fullList);
    const spread=smooth(.42,1,t);
    const full=fullList===1 && t===1;
    panel.toggleAttribute('inert',!full);
    fanRoot.toggleAttribute('inert',!(t>.94 && zoom===0));
    fanRoot.toggleAttribute('hidden',!reveal || exchange===1);
    panel.style.visibility=reveal*exchange>0?'visible':'hidden';
    if(!listAlpha)return;

    const alignHand=smooth(.28,.79,t);
    const x=mix(width*(.262+(stacked ? .238 : 0)*alignHand),cardX,fullList);
    const y=mix(mix(centre,handY,alignHand),cardY,fullList);
    const scale=.78+.22*smooth(.29,.96,t);
    const w=mix(previewWidth,cardWidth,fullList)*scale;
    const h=mix(previewHeight,cardHeight,fullList)*scale;
    // Match the mesh first, then carry the axle into the orange centre of the printed map.
    if(ink && t<.8){
      const align=smooth(.23,.47,t);
      ctx.save();
      ctx.translate((x-left)*align,(y+h*.03-centre)*align);
      gear(t,ink*listAlpha*(1-smooth(.4,.8,t)));
      ctx.restore();
    }
    if(!reveal)return;
    if(!fanRoot.hidden){
      fanRoot.style.opacity=reveal*(1-exchange);
      fanRoot.style.setProperty('--spread',spread);
      fanRoot.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${w/previewWidth},${h/previewHeight})`;
    }
    if(!exchange)return;
    panel.style.setProperty('--card-alpha',reveal*exchange);
    panel.style.setProperty('--unfold',spread);
    panel.style.setProperty('--controls',smooth(.36,.96,fullList)*smooth(.5,.96,t));
    card.style.transform=full?'none':`translate3d(${x-cardX}px,${y-cardY}px,0) scale(${w/cardWidth},${h/cardHeight})`;
  }
  function graph(t,ink) {
    const r=radius*(1+.44*fullMap)/.852;
    const nodeSize=nodeRadius*(1+.34*fullMap);
    const unfold=smooth(.37,.93,t);
    const labelIn=smooth(.72,.97,t);
    const etch=ink*(1-smooth(.40,.82,t));
    // Eight balls plus two points on the races become the ten topic anchors.
    for(const ring of [.323,.465,.703,.852])
      circle(right,centre,r*ring*(1+.4*unfold),etch*.8,ring===.465?copper:blue);
    const orbit=mix(previewRadius,mapRadius,fullMap);
    // Finish distributing the bearing balls before drawing the graph.
    const arrange=smooth(.37,.66,t);
    const shift=mix(previewY,mapY,fullMap)-centre;
    const origin=stacked?mix(right,width/2,unfold):right;
    const points=topics.map((topic,i)=>{
      const a=-PI/2+(i+.5)*TAU/topics.length;
      const b=-PI/2+[0,1,2,3,4,4,5,6,7,8][i]*TAU/8;
      const extra=i===4||i===9;
      const distance=mix(r*(extra?mix(.82,.584,arrange):.584),orbit,unfold);
      const angle=mix(b,a,arrange);
      return {
        x:origin+cos(angle)*distance,
        y:centre+sin(angle)*distance+shift*unfold,
        radius:mix(extra?0:.145*r,nodeSize,unfold)
      };
    });
    const lineIn=smooth(.66,.93,t);
    const active=selected??(zoom===0?picked:null);
    for(const {i,j} of edges.values()) {
      const a=points[i], b=points[j];
      const hot=active===i||active===j;
      const related=linked.get(active);
      const both=related?.has(i)&&related.has(j);
      const accent=hot||both;
      ctx.beginPath();ctx.moveTo(a.x,a.y);
      const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
      const end=1-(1-lineIn)*.5;
      ctx.quadraticCurveTo(mix(x,origin,.24),mix(y,stacked?centre+shift*unfold:centre,.24),mix(a.x,b.x,end),mix(a.y,b.y,end));
      stroke(mapAlpha*lineIn*(accent? .93:active===null? .46:.17),accent?copper:blue,accent?1.8:1.12);
    }
    points.forEach(({x,y,radius:rad},i)=>{
      const link=nodes.children[i],lit=link.classList.contains('lit');
      const color=lit?copper:blue;
      circle(x,y,rad+4,mapAlpha*unfold*(lit? .22:.06),color,true);
      circle(x,y,rad,ink*.98,lit?'#49382f':'#0d2336',true);
      circle(x,y,rad,ink*(lit?1:.83),color,false,lit?2:1.3);
      circle(x,y,rad*.47,ink*(1-unfold),copper,true);
      link.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
      // Reserve the measured gaps between adjacent rows of the decagon.
      // Only text moves. The circle, line endpoint and hit area share x/y.
      const row=Math.min(i,9-i);
      const space=row===3 ? nodeSize+46+12*fullMap : row===4 ? 34 : row===0 ? 35 : 0;
      const gap=Math.max(0,space-orbit*(row===3 ? .5 : .309));
      if(gap!==link._gap){
        link._gap=gap;
        link.style.setProperty('--nudge',(i<5?gap:-gap)+'px');
      }
      link.style.opacity=labelIn;
    });
  }
  // The signed zoom follows the same mesh centres as assembly.pose. Grow the
  // geometry in CSS pixels so labels stay sharp and links keep their hit areas.
  function paint(t,focus=zoom) {
    zoom=focus;
    fullList=Math.max(0,-zoom);
    fullMap=Math.max(0,zoom);
    listAlpha=1-smooth(0,.42,fullMap);
    mapAlpha=1-smooth(0,.42,fullList);
    left=width*(.262+.238*fullList);
    right=width*(.738-.238*fullMap);
    const before=progress;
    progress=t;
    if(!ready)return;
    container.toggleAttribute('hidden',t<=.001);
    const ink=smooth(.175,.37,t);
    if(t>0||before>0)ctx.clearRect(0,0,width,height);
    paintCard(t,ink);
    if(t>0) {
      if(mapAlpha>0)graph(t,ink*mapAlpha);
      ctx.globalAlpha=1;
    }
    const full=Math.abs(zoom)===1;
    const enable=t>.94 && (zoom===0 || full);
    $('.graph').toggleAttribute('inert',fullList>0);
    const style=container.style;
    scene.style.setProperty('--map',fullMap);
    style.setProperty('--map-alpha',mapAlpha);
    style.setProperty('--extras',smooth(.56,1,Math.abs(zoom))*smooth(.74,1,t));
    container.toggleAttribute('inert',!enable);
    container.classList.toggle('expanded-map',fullMap===1);
    if(!enable && selected!==null){selected=null;refresh();}

  }
  load().catch(error=>{
    scene.classList.add('offline');
    window.MechNav.setBusy(scene,false);
    window.MechNav.showFailure(scene,'home');
    console.warn('Course and map data unavailable',error);
  });
  return {resize,paint,leaveCourses,
    get stacked(){return stacked;},
    snapshot(){
      return {id:selection.id,subject:selection.subject,credit:selection.credit,query:$('#course-search').value,scrollTop:panel.scrollTop};
    },
    finishPreview(){
      fan.finish();
      picked=null;
      selected=null;
      refresh();
      measureCard();
    },
    language(value){lang=value;if(ready){populate();measureCard();paint(progress);}},
    get ready(){return ready;}
  };
}
