// The preview and directory share one continuous wheel and card trajectory.
// The directory adds links to the printed nodes and swaps subject groups in place.
export function createFan(root,site,helpers,commit,enhance=null) {
  const {content,ui}=site;
  let courses=site.courses, front=null;
  const hand=root.querySelector('.hand'),wheel=root.querySelector('.fan-wheel');
  const launch=root.querySelector('.course-launch');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const wrap=(i,n=courses.length)=>(i%n+n)%n;
  const cache=new Map();
  // Travel is measured in wheel widths, velocity in cards per millisecond.
  const motion={travel:.68,coastMs:105,maxCoast:.42,turnMs:920,extraMs:230};
  const swipeMotion={pull:18,flick:10,rate:.016};
  const cardStep=width=>Math.max(78,Math.min(122,width*.37));
  // Fractions of one card step. A small pullback must not flicker between titles.
  const revealAt=.43,returnAt=.32;
  let focusSlot=0;
  let position=0,shine=0,frame=0,drag=null,pan=null,shortcut=null,settlingTo=null;
  wheel.innerHTML=`<svg aria-hidden="true" viewBox="0 0 900 60" preserveAspectRatio="none">
    <path class="fan-track" d="M0 42 Q450 -30 900 42"/>
    <g class="fan-halo"><path class="fan-light" d="M0 42 Q450 -30 900 42"/></g>
  </svg>`;
  wheel.setAttribute('aria-valuemax',courses.length);

  const zone=document.createElement('div');
  zone.className='fan-swipe';
  zone.setAttribute('aria-hidden','true');
  root.append(zone);

  // Clip by actual path length and age, independent of mouse sampling rate.
  const trail=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const stroke=document.createElementNS(trail.namespaceURI,'polyline');
  trail.classList.add('fan-stroke');
  trail.setAttribute('aria-hidden','true');
  trail.append(stroke);
  root.append(trail);
  const tailLength=68,tailLife=170;
  let trailFrame=0;
  function clearTrace(){
    cancelAnimationFrame(trailFrame);
    trailFrame=0;
    trail.classList.remove('drawing');
    stroke.removeAttribute('points');
  }
  function paintTrace(){
    const now=performance.now(),points=drag.points;
    const last=points.at(-1);
    if(now-last.time>=tailLife){
      points.length=0;
      clearTrace();
      return;
    }
    let remaining=tailLength;
    for(let i=points.length-1;i>0;i--){
      const a=points[i],b=points[i-1];
      const length=Math.hypot(b.x-a.x,b.y-a.y);
      if(length>=remaining || now-b.time>=tailLife){
        // Interpolate the endpoint even when a single fast move spans the tail.
        const f=Math.min(1,remaining/length,(tailLife-(now-a.time))/(a.time-b.time));
        points.splice(0,i,{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,time:a.time+(b.time-a.time)*f});
        break;
      }
      remaining-=length;
    }
    stroke.setAttribute('points',points.map(p=>p.x+','+p.y).join(' '));
    stroke.style.opacity=Math.min(1,(tailLife-(now-last.time))/75);
    trail.classList.add('drawing');
    trailFrame=requestAnimationFrame(paintTrace);
  }
  function trace(e){
    const time=performance.now();
    // Resume without drawing a bridge across a pause in the gesture.
    if(drag.points.length && time-drag.points.at(-1).time>=tailLife)drag.points.length=0;
    drag.points.push({x:e.clientX-drag.box.left,y:e.clientY-drag.box.top,time});
    if(!trailFrame)paintTrace();
  }

  function build(c){
    const topics=helpers.courseTopics(content,c);
    const card=document.createElement('div');
    card.className='fan-card';
    card.classList.toggle('long-en',c.nameEn.length>31);
    card.classList.toggle('long-zh',c.nameZh.length>9);
    card.dataset.course=c.id;
    const lines=[],points=[];
    topics.forEach((_,i)=>{
      const a=(i+.5)*Math.PI*2/topics.length-Math.PI/2;
      const x=50+Math.cos(a)*32,y=50+Math.sin(a)*34;
      lines.push(`<path d="M50 50 Q${(50+x)/2+(50-y)*.18} ${(50+y)/2+(x-50)*.18} ${x} ${y}"/>`);
      points.push(`<span class="star" style="left:${x}%;top:${y}%"></span>`);
    });
    card.innerHTML=`<div class="fan-print"><div class="fan-title">${ui(c.nameEn,c.nameZh)}</div>
      <div class="fan-sky">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <ellipse cx="50" cy="50" rx="43" ry="45"/><ellipse cx="50" cy="50" rx="32" ry="34"/>
          ${lines.join('')}
        </svg>${points.join('')}<span class="star sun"></span>
      </div>
      <div class="fan-topics">${topics.slice(0,2).map(({topic})=>ui(topic.en,topic.zh)).join('')}</div></div>`;
    if(enhance)enhance(card,c,topics);
    return card;
  }
  // For far-away topics, deal the destination and its neighbours in from the
  // back of the hand instead of flashing through a dozen unrelated courses.
  function indexAt(slot){
    if(shortcut && (slot-shortcut.from)*shortcut.sign>=2)return wrap(slot+shortcut.skip);
    return wrap(slot);
  }
  function dragFocus(value){
    const delta=value-drag.origin;
    const steps=Math.floor(Math.abs(delta)+1-revealAt);
    const next=drag.origin+Math.sign(delta)*steps;
    if(steps<Math.abs(focusSlot-drag.origin) && Math.abs(value-focusSlot)<1-returnAt){
      return focusSlot;
    }
    return next;
  }
  function render(value,light=0,nearest=Math.round(value)){
    position=value;
    focusSlot=nearest;
    shine=light;
    wheel.style.setProperty('--shine',(50+light)+'%');
    const visible=new Set();
    const radius=courses.length===1?0:2;
    for(let slot=nearest-radius;slot<=nearest+radius;slot++){
      const index=indexAt(slot);
      const delta=slot-value,d=Math.abs(delta);
      const course=courses[index];
      // A short group may show the same course on both sides of the hand.
      const key=courses.length<5 ? wrap(slot,courses.length*5) : index;
      if(!cache.has(key))cache.set(key,build(course));
      const card=cache.get(key);
      visible.add(card);
      if(!card.isConnected){
        if(enhance)site.reader.prepare(card);
        hand.append(card);
      }
      const offset=slot-nearest;
      if(card.dataset.offset!==String(offset)){
        card.dataset.offset=offset;
        // Only the printed links are inert. The exposed edge still turns the hand.
        if(enhance)card.firstElementChild.inert=offset!==0;
      }
      if(enhance){
        const active=offset===0;
        if(active && card!==front){
          const focused=front?.contains(document.activeElement);
          front?.querySelector('.fan-title a').classList.remove('open-course');
          front=card;
          const title=card.querySelector('.fan-title a');
          title.classList.add('open-course');
          if(focused)title.focus({preventScroll:true});
          commit(course.id);
        }
      }
      const depth=Math.min(1,d/2);
      // The readable print, stacking order and release target share one slot.
      const blur=offset===0?0:.36+Math.min(1,d*d)*.16+Math.max(0,depth-.5)*.96;
      card.style.transform=`translate3d(calc(${delta*26}% * var(--spread)),calc(${d*d*4.2}% * var(--spread)),0) rotate(calc(${delta*11}deg * var(--spread))) scale(${1-.082*d})`;
      card.style.zIndex=String(offset===0?100:99-Math.round(32*d));
      card.style.opacity=Math.min(1,(2.5-d)*2)*(1-.2*depth);
      card.firstElementChild.style.filter=blur===0?'none':`blur(${4*blur}px) brightness(${1-.29*blur})`;
      card.style.filter=d<.002?'none':`blur(${.95*blur}px) brightness(${1-.18*blur})`;
    }
    for(const card of [...hand.children])if(!visible.has(card))card.remove();
    const index=indexAt(nearest);
    const zh=document.documentElement.lang==='zh-CN';
    const name=zh?courses[index].nameZh:courses[index].nameEn;
    if(wheel.getAttribute('aria-valuenow')!==String(index+1))wheel.setAttribute('aria-valuenow',index+1);
    if(wheel.getAttribute('aria-valuetext')!==name)wheel.setAttribute('aria-valuetext',name);
    if(launch){
      const label=(zh?'打开课程面审，':'Open courses, ')+name;
      if(launch.getAttribute('aria-label')!==label)launch.setAttribute('aria-label',label);
    }
  }
  // Tilt the whole hand around its centre, independent of each card's
  // position in the fan. Keep the hit regions and the stroke stationary.
  let leanX=0,leanY=0;
  function lean(x,y){
    leanX=x;leanY=y;
    hand.style.transform=x || y
      ? `perspective(950px) translate3d(${x*6}%,${y*9}%,0) rotateX(${-y*13}deg) rotateY(${x*11}deg) rotateZ(${x*4}deg)`
      : '';
  }
  function stop(keepPan=false){
    cancelAnimationFrame(frame);
    frame=0;
    drag=null;
    if(!keepPan)pan=null;
    settlingTo=null;
    lean(0,0);
    clearTrace();
    wheel.classList.remove('dragging');
    root.classList.remove('turning');
    if(shortcut){
      position+=indexAt(focusSlot)-focusSlot;
      focusSlot=indexAt(focusSlot);
      shortcut=null;
    }
  }
  function finish(slot=focusSlot){
    const index=indexAt(slot);
    stop(true);
    // Keep the continuous slot when a stroke crosses the end of either deck.
    render(wrap(slot)===index?slot:index);
    if(!enhance)commit(courses[index].id);
  }
  function animate(target,mode='turn'){
    const start=position,distance=target-start;
    const initialLight=shine,travel=Math.abs(distance);
    if(reduced.matches || (travel<.001 && Math.abs(shine)<.01))return finish(target);
    root.classList.add('turning');
    // Match the two-card click's speed per card, keeping the same easing.
    const duration=mode==='adjacent' ? (motion.turnMs+motion.extraMs)/2
      : motion.turnMs+Math.max(0,Math.min(3,travel-1))*motion.extraMs;
    const begin=performance.now();
    function step(now){
      const t=Math.max(0,Math.min(1,(now-begin)/duration));
      if(reduced.matches || t===1)return finish(target);
      const eased=t*t*(3-2*t);
      const sweep=-Math.sign(distance)*14*Math.sin(Math.PI*eased);
      render(start+distance*eased,initialLight*(1-eased)+sweep);
      frame=requestAnimationFrame(step);
    }
    frame=requestAnimationFrame(step);
  }
  function choose(id,mode){
    const index=courses.findIndex(c=>c.id===id);
    if(index<0)return;
    stop();
    const from=focusSlot;
    const distance=wrap(index-from+courses.length/2)-courses.length/2;
    const sign=Math.sign(distance);
    if(Math.abs(distance)>4){
      shortcut={from,sign,skip:distance-sign*4};
      animate(from+sign*4);
    }else animate(from+distance,mode);
  }
  // Critically damped spring in card units. Start at the release velocity
  // and evaluate by elapsed time so settling is independent of refresh rate.
  function settle(target,velocity){
    const gap=position-target,light=shine,x=leanX,y=leanY;
    const begin=performance.now(),rate=drag?.swipe?swipeMotion.rate:.014;
    // Only carry motion toward the selected card. For a critically damped
    // spring, rate * distance is the fastest start that cannot overshoot.
    const direction=Math.sign(-gap);
    const speed=direction*Math.max(0,Math.min(direction*velocity,rate*Math.abs(gap)));
    const locked=focusSlot===target;
    stop(true);
    if(reduced.matches || (!gap && !light && !x && !y))return finish(target);
    settlingTo=target;
    root.classList.add('turning');
    function step(now){
      const t=Math.max(0,now-begin);
      const decay=Math.exp(-rate*t);
      const rest=(1+rate*t)*decay;
      if(reduced.matches || rest<.001)return finish(target);
      lean(x*rest,y*rest);
      const value=target+gap*rest+speed*t*decay;
      render(value,light*rest,locked?target:Math.round(value));
      frame=requestAnimationFrame(step);
    }
    step(begin);
  }

  // A card press stays a native click until it moves beyond click slop.
  // Use the original press coordinates so short flicks still count in full.
  let press=null,suppressClick=false;
  root.addEventListener('dragstart',e=>e.preventDefault());
  root.addEventListener('pointerdown',e=>{
    press=null;
    suppressClick=false;
    if(e.button!==0 || drag || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)return;
    const swipe=e.target===zone;
    const dial=wheel.contains(e.target);
    const start={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp};
    if(!swipe && !dial){
      const face=e.target.closest('a,.course-launch,.fan-card');
      if(!face)return;
      face.setPointerCapture(e.pointerId);
      press=start;
      return;
    }
    if(courses.length<2)return;
    e.preventDefault();
    beginDrag(start,swipe);
  });
  function beginDrag({id,x,y,time},swipe){
    // Successive strokes count from the previous destination, even during settling.
    const pending=pan?null:settlingTo;
    stop();
    wheel.focus({preventScroll:true});
    root.setPointerCapture(id);
    wheel.classList.add('dragging');
    root.classList.add('turning');
    const box=root.getBoundingClientRect();
    const origin=swipe ? pending??focusSlot : Math.round(position);
    drag={id,start:position,x,y,light:shine,lastX:x,lastY:y,
      step:swipe?cardStep(box.width):wheel.clientWidth*motion.travel,
      time,v:0,swipe,box,origin,base:pending ?? focusSlot,
      points:[{x:x-box.left,y:y-box.top,time:performance.now()}]};
  }
  root.addEventListener('click',e=>{
    if(e.detail && suppressClick){
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    // Let the native links (including every star) take precedence over the face.
    const face=e.target.closest('.fan-card[data-offset="0"]');
    if(enhance && face && !e.target.closest('a') && !e.button && !e.shiftKey && !e.altKey){
      const title=face.querySelector('.open-course');
      if(e.metaKey||e.ctrlKey)window.open(title.href,'_blank','noopener');
      else title.click();
      return;
    }
    const side=e.target.closest('.fan-card:not([data-offset="0"])');
    if(!side || e.button || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)return;
    const offset=Number(side.dataset.offset);
    const mode=Math.abs(offset)===1?'adjacent':'turn';
    wheel.focus({preventScroll:true});
    stop();
    // Two-course groups repeat the front card at the outer edges.
    const steps=courses.length===2?Math.sign(offset):offset;
    animate(focusSlot+steps,mode);
  },true);
  // Count diagonal travel in either vertical direction. Taper it near the
  // vertical axis so sideways jitter cannot turn a long up/down stroke into a swipe.
  function gestureTravel(dx,dy){
    const lateral=Math.max(0,Math.abs(dx)-.15*Math.abs(dy));
    // Once a title is exposed, extending the vertical leg must not erase
    // the turn. Keep that travel until the pointer actually moves back.
    const held=drag.revealed;
    const retained=held && dx*held.x>0 ? held.distance*Math.min(1,dx/held.x) : 0;
    return Math.sign(dx)*Math.min(Math.hypot(dx,dy),Math.max(4*lateral,retained));
  }
  root.addEventListener('pointermove',e=>{
    if(press?.id===e.pointerId && (e.buttons&1) && Math.hypot(e.clientX-press.x,e.clientY-press.y)>5){
      suppressClick=true;
      if(courses.length>1)beginDrag(press,true);
      press=null;
    }
    if(e.pointerId!==drag?.id)return;
    moveDrag(e);
  });
  function moveDrag(e){
    drag.lastX=e.clientX;
    drag.lastY=e.clientY;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(drag.swipe)trace(e);
    const travel=gestureTravel(dx,dy);
    const delta=-travel/drag.step;
    // Count full steps from the press, including a reversal. When a second
    // swipe catches the spring, blend out its residual offset by the first turn.
    const logical=(drag.swipe?drag.origin:drag.start)+delta;
    const residual=drag.swipe?(drag.start-drag.origin)*Math.max(0,1-Math.abs(delta)/revealAt):0;
    const value=logical+residual;
    const next=dragFocus(logical);
    if(drag.swipe && next!==drag.origin)drag.crossed=true;
    if(next===drag.origin)drag.revealed=null;
    else if(!drag.revealed || dx*drag.revealed.x<0 || Math.abs(travel)>drag.revealed.distance){
      drag.revealed={x:dx,distance:Math.abs(travel)};
    }
    const elapsed=Math.max(1,e.timeStamp-drag.time);
    const velocity=(value-position)/elapsed;
    drag.v=elapsed>75 || velocity*drag.v<=0 ? velocity : .6*drag.v+.4*velocity;
    drag.time=e.timeStamp;
    if(!reduced.matches)lean(Math.tanh(dx/drag.step),Math.tanh(dy/(drag.box.height*.3)));
    const shift=(drag.start-value)*motion.travel;
    render(value,Math.max(-32,Math.min(32,drag.light+32*Math.tanh(shift*3))),next);
  }
  function interrupt(){
    // A cancelled or lost pointer has no reliable final coordinates.
    press=null;
    if(drag)settle(focusSlot,0);
  }
  function release(e){
    if(press?.id===e.pointerId)press=null;
    if(e.pointerId!==drag?.id)return;
    // The old face loses capture when the stationary fan takes over the drag.
    if(e.type==='lostpointercapture' && e.target!==root)return;
    if(e.type!=='pointerup')return interrupt();
    if(e.clientX!==drag.lastX||e.clientY!==drag.lastY)moveDrag(e);
    const start=drag.base;
    const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
    const speed=e.timeStamp-drag.time<80 ? drag.v : 0;
    const coast=Math.max(-motion.maxCoast,Math.min(motion.maxCoast,speed*motion.coastMs));
    // Once a new title is clear, velocity affects the glide, never the destination.
    if(drag.crossed || focusSlot!==drag.origin){
      return settle(focusSlot,coast/motion.coastMs);
    }
    // A diagonal stroke on the arc can also turn one card. Keep shallow
    // wheel pulls continuous for precise horizontal adjustment.
    if(drag.swipe || Math.abs(dy)>=Math.abs(dx)*.5){
      // Measure flicks in CSS pixels/ms, independent of card size and animation settings.
      const direction=Math.sign(dx),distance=Math.abs(gestureTravel(dx,dy));
      const flick=speed*drag.step*direction>.22;
      const turn=distance>=(flick?swipeMotion.flick:swipeMotion.pull);
      const target=turn?start+direction:start;
      return settle(target,turn?coast/motion.coastMs:0);
    }
    const drift=!reduced.matches && Math.abs(dx)>12 && speed*dx>0?coast:0;
    settle(Math.round(position+drift),drift/motion.coastMs);
  }
  for(const event of ['pointerup','lostpointercapture','pointercancel'])root.addEventListener(event,release);
  window.addEventListener('blur',interrupt);
  root.addEventListener('wheel',e=>{
    if(drag||e.ctrlKey||e.metaKey||courses.length<2)return;
    const dx=e.deltaX||(e.shiftKey?e.deltaY:0);
    if(!dx||(!e.shiftKey&&Math.abs(dx)<=Math.abs(e.deltaY)))return;
    e.preventDefault();
    // Integrate a trackpad stroke, not its event count. Retarget only on
    // a new step so momentum tails cannot keep restarting the spring.
    if(!pan||e.timeStamp-pan.time>140){
      const origin=pan?.target ?? (shortcut?indexAt(focusSlot):focusSlot);
      pan={origin,target:origin,pixels:0,step:Math.max(100,cardStep(root.clientWidth))};
    }
    const stroke=pan;
    stroke.time=e.timeStamp;
    stroke.pixels+=dx*(e.deltaMode===1?16:e.deltaMode===2?root.clientWidth:1);
    const distance=Math.abs(stroke.pixels);
    const count=distance<22?0:Math.max(1,Math.round(distance/stroke.step));
    const target=stroke.origin+Math.sign(stroke.pixels)*count;
    if(target===stroke.target)return;
    stroke.target=target;
    // A graph preview may have skipped distant slots. Resume in course order.
    if(shortcut)stop(true);
    settle(target,0);
  },{passive:false});
  function handleKey(e){
    if(courses.length<2||drag||e.ctrlKey||e.metaKey||e.altKey)return;
    const i=indexAt(focusSlot);
    const target={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:courses.length-1}[e.key];
    if(!Number.isInteger(target))return;
    e.preventDefault();
    if(e.repeat && frame)return;
    if(e.key.startsWith('Arrow')){
      stop();
      animate(focusSlot+(e.key==='ArrowRight'?1:-1));
    }else choose(courses[wrap(target)].id);
  }
  root.addEventListener('keydown',handleKey);
  return {
    choose,handleKey,
    reset(group,index){
      stop();
      courses=group;
      front=null;
      cache.clear();
      hand.replaceChildren();
      wheel.hidden=group.length===1;
      wheel.setAttribute('aria-valuemax',group.length);
      render(index);
    },
    finish(){if(frame||drag)finish();},
    sync(id){stop();render(Math.max(0,courses.findIndex(c=>c.id===id)));},
    language(){render(position,shine,focusSlot);}
  };
}
