import * as T from './vendor/three.module.min.js';
import { controls } from './guide.js?v=hover-1';
import { build } from './machine.js';

// A local studio environment: broad overhead fill, two softboxes and a rim.
function studio(){
  const width=512, height=256;
  const pixels=new Float32Array(width*height*4);
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const u=i/width,v=j/height;
    let key=.075+.19*v, edge=0;
    if(v>.84)key=1.42;
    if(v>.58 && v<.775 && u>.52 && u<.83)key=7.4;
    if(v>.31 && v<.71 && Math.abs(u-.28)<.029)key=8;
    if(v>.45 && v<.49 && u<.48)edge=3.3;
    if(v>.17 && v<.225 && u>.6)edge=2.5;
    if(v>.4 && v<.78 && u>.91)key=3.1;
    pixels.set([.95*key+.59*edge,key+.81*edge,1.13*key+edge,1],4*(j*width+i));
  }
  const map=new T.DataTexture(pixels,width,height,T.RGBAFormat,T.FloatType);
  map.mapping=T.EquirectangularReflectionMapping;
  map.needsUpdate=true;
  return map;
}

export function mount(canvas,topics,openTopic,focus,partName,recover){
  const context=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'});
  if(!context)throw new Error('WebGL 2 unavailable');
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.92;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene();
  scene.environment=studio();
  scene.environmentIntensity=.45;
  const key=new T.DirectionalLight(0xfff3e4,2.7);
  key.position.set(-4,11,5);
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.2,far:28});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias=.013;key.shadow.bias=-.00014;
  scene.add(key);
  const rim=new T.DirectionalLight(0xa1dfff,1.45);
  rim.position.set(2,5,-6);
  scene.add(rim);
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,60);
  const {machine,modules}=build(topics);
  scene.add(machine);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const stamp=(key,value)=>{
    if(value==null)delete canvas.dataset[key];
    else if(canvas.dataset[key]!==value)canvas.dataset[key]=value;
  };
  for(const mod of modules){
    mod.tint={value:0};
    mod.root.userData.owner=mod;
    for(const m of mod.root.userData.finishes.values()){
      m.userData.baseOpacity=m.opacity;
      m.onBeforeCompile=shader=>{
        shader.uniforms.emphasis=mod.tint;
        shader.fragmentShader=shader.fragmentShader
          .replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>');
        shader.fragmentShader='uniform float emphasis;\n'+shader.fragmentShader.replace(
          '#include <opaque_fragment>',`
          outgoingLight *= .47+.53*getShadowMask();
          if(emphasis < 0.0) {
            float gray=dot(outgoingLight, vec3(.2126,.7152,.0722));
            outgoingLight=mix(outgoingLight,vec3(.18,.238,.3)*gray+vec3(.005,.009,.017),-emphasis);
          } else {
            float edge=pow(1.-abs(normal.z),2.);
            outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.4,.87,.43)+vec3(1.,.31,.054)*(.085+.61*edge),emphasis);
          }
          #include <opaque_fragment>
          // The same program handles opaque, fading and restored surfaces.
          gl_FragColor.a = opacity;`);
      };
    }
    mod.tick(0,false,0);
  }
  const focusPoint=new T.Vector3(-.32,2.15,0);
  const guide=controls(canvas);
  const overview={zoom:1,point:focusPoint.clone()};
  const closeup={zoom:1,point:focusPoint.clone()};
  let yaw,pitch,subject=null,expanded=null,hover=null,keyboard=null,active=null;
  let pointer=null,drag=null,pending=false,paused=false,visible=true,lost=false;
  let frame=0,previous=0,aspect=1,verticalFit=1,returnPose=null,lastHit=0;
  const home=()=>{
    yaw=aspect<1?-.64:-.42;
    pitch=aspect<1 ? .54:.395;
    overview.zoom=closeup.zoom=1;
  };
  // Orbit in camera space with no polar clamp. The up vector follows the
  // meridian across either pole, so the underside is reachable without a flip.
  function orient(){
    const {cos,sin}=Math;
    const centre=focusPoint;
    camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(24).add(centre);
    camera.up.set(-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch));
    camera.lookAt(centre);
    camera.updateMatrixWorld();
  }
  const view=new T.Vector3();
  const ease=t=>t*t*t*(t*(6*t-15)+10);
  // Off-axis orthographic framing keeps the selected assembly centered at
  // every angle. Blend the two view windows, including their wheel offsets.
  function fit(){
    const matrix=camera.matrixWorldInverse;
    let extentX=0,extentY=0;
    for(const mod of modules)for(const p of mod.assembled){
      view.copy(p).applyMatrix4(matrix);
      extentX=Math.max(extentX,Math.abs(view.x));
      extentY=Math.max(extentY,Math.abs(view.y));
    }
    let h=Math.max(extentX/aspect*1.09,extentY*verticalFit)/overview.zoom;
    view.copy(overview.point).applyMatrix4(matrix).multiplyScalar(Math.max(0,1-1/overview.zoom));
    let x=view.x,y=view.y;
    if(subject){
      let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
      for(const p of subject.separated){
        view.copy(p).applyMatrix4(matrix);
        left=Math.min(left,view.x);right=Math.max(right,view.x);
        bottom=Math.min(bottom,view.y);top=Math.max(top,view.y);
      }
      const q=ease(subject.open);
      // The bed already spans almost the full machine in the overview.
      const margin=subject.topic.id==='survival' ? .52:.58;
      const size=Math.max((right-left)/aspect*margin,(top-bottom)*verticalFit/2)/closeup.zoom;
      const weight=Math.max(0,1-1/closeup.zoom);
      view.copy(closeup.point).applyMatrix4(matrix);
      x=T.MathUtils.lerp(x,T.MathUtils.lerp((left+right)/2,view.x,weight),q);
      y=T.MathUtils.lerp(y,T.MathUtils.lerp((bottom+top)/2,view.y,weight),q);
      h=T.MathUtils.lerp(h,size,q);
    }
    camera.left=x-h*aspect;camera.right=x+h*aspect;
    camera.top=y+h;camera.bottom=y-h;
    camera.updateProjectionMatrix();
  }
  // Use the actual part triangles for occlusion, including gaps in the gears.
  const ray=new T.Raycaster(),cursor=new T.Vector2();
  const meshes=[];
  machine.traverse(obj=>{if(obj.isMesh)meshes.push(obj);});
  function pick(x,y){
    cursor.set(2*x/canvas.clientWidth-1,1-2*y/canvas.clientHeight);
    ray.setFromCamera(cursor,camera);
    for(const hit of ray.intersectObjects(subject?subject.meshes:meshes,false)){
      let node=hit.object;
      while(node?.visible)node=node.parent;
      if(!node)return hit;
    }
    return null;
  }
  const owner=hit=>hit?.object.userData.module.userData.owner;
  const inTransit=()=>subject && subject.open!==(expanded?1:0);
  const select=()=>{
    const current=subject||hover||keyboard;
    if(active===current)return;
    active=current;
    stamp('active',active?.topic.id);
    guide.setTopic(active?.topic);
  };
  function clearPointer(){
    pointer=hover=null;pending=false;
    guide.describe(null);
  }
  function toggle(mod){
    if(!subject&&!mod)return;
    if(!subject){
      subject=mod;
      closeup.zoom=1;
    }
    returnPose=null;
    expanded=expanded===mod?null:mod;
    if(!expanded&&!subject.open)subject=null;
    stamp('expanded',expanded?.topic.id);
    guide.setOpen(Boolean(expanded));
    guide.dismiss();
    clearPointer();
    select();wake();
  }
  function reset(){
    keyboard=null;
    clearPointer();
    if(subject){
      toggle(null);
      // Return along the short arc, including when the view crossed a pole.
      if(subject){
        const pose={yaw,pitch,open:subject.open};
        const zoom=closeup.zoom;
        home();
        closeup.zoom=zoom;
        const arc=a=>Math.atan2(Math.sin(a),Math.cos(a));
        returnPose={yaw,pitch,open:pose.open,dx:arc(pose.yaw-yaw),dy:arc(pose.pitch-pitch)};
        yaw=pose.yaw;pitch=pose.pitch;
      }
    }else home();
    orient();fit();select();wake();
  }
  function separate(mod,q){
    for(const g of mod.moving){
      const {base,delta}=g.userData.explode;
      g.position.copy(base).addScaledVector(delta,q);
    }
  }
  function corners(box){
    const bounds=[];
    for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])
      for(const z of [box.min.z,box.max.z])bounds.push(new T.Vector3(x,y,z));
    return bounds;
  }
  // Snapshot each separated solid once. Using live bounds would make the
  // camera breathe with every rotating tooth, moving sample and piston stroke.
  for(const mod of modules){
    mod.meshes=meshes.filter(m=>m.userData.module===mod.root);
    separate(mod,1);
    mod.root.updateMatrixWorld(true);
    mod.separated=mod.meshes.flatMap(m=>corners(new T.Box3().setFromObject(m)));
    separate(mod,0);
    mod.assembled=corners(new T.Box3().setFromObject(mod.root));
  }
  function isolate(dt){
    const end=expanded?1:0;
    const d=motion.matches?1:dt*1.04;
    subject.open+=Math.sign(end-subject.open)*Math.min(d,Math.abs(end-subject.open));
    const q=subject.open;
    if(returnPose){
      const {yaw:x,pitch:y,open,dx,dy}=returnPose;
      const t=ease(q/open);
      yaw=x+dx*t;pitch=y+dy*t;orient();
      if(!q)returnPose=null;
    }
    separate(subject,ease(T.MathUtils.clamp((q-.08)/.89,0,1)));
    const opacity=1-ease(Math.min(1,q/.66));
    for(const mod of modules){
      if(mod===subject)continue;
      mod.root.visible=opacity>0;
      for(const material of mod.root.userData.finishes.values()){
        material.opacity=material.userData.baseOpacity*opacity;
        material.transparent=material.opacity<1;
      }
    }
    if(!expanded&&!q){
      subject=null;
      select();
    }
    fit();
    if(!inTransit()&&pointer)pending=true;
  }
  const tintFor=mod=>!active?0:mod!==active?-1:subject?1-ease(subject.open):1;
  let recovering=false;
  function step(now){
    frame=0;
    // Keep the idle demonstration at 30 fps. Use the display cadence when
    // the user rotates the model, changes focus or separates parts.
    if(previous && now-previous<31 && !drag && !pending && !paused && !motion.matches &&
      !inTransit() && modules.every(m=>m.tint.value===tintFor(m))){
      wake();
      return;
    }
    const dt=previous?Math.min(.065,(now-previous)/1000):0;
    previous=now;
    if(inTransit())isolate(dt);
    // In close-up a rotating part can travel under a stationary cursor.
    // Recheck it without running a ray test on every animation frame.
    if(pointer&&!drag&&!inTransit()&&(pending||(subject&&now-lastHit>100))){
      lastHit=now;
      pending=false;
      const hit=pick(pointer.x,pointer.y);
      hover=owner(hit);
      guide.describe(hit?.object.userData.part,pointer);
      select();
    }
    let settling=Boolean(inTransit());
    const play=!paused&&!motion.matches;
    for(const mod of modules){
      const solo=mod===active;
      const target=tintFor(mod);
      const diff=target-mod.tint.value;
      if(motion.matches||Math.abs(diff)<.003)mod.tint.value=target;
      else{mod.tint.value+=diff*(1-Math.exp(-dt*15));settling=true;}
      if(play&&(!active||solo))mod.clock+=dt;
      // Update the previous module once to clear its explanatory overlays.
      // Frozen modules receive no further simulation ticks.
      if(!active||solo||mod.wasSolo||mod.lastOpen!==mod.open)mod.tick(mod.clock,solo,mod.open);
      mod.wasSolo=solo;
      mod.lastOpen=mod.open;
    }

    renderer.render(scene,camera);
    if(recovering){recovering=false;recover?.(false);}
    positionLabel?.();
    stamp('playback',play?'playing':motion.matches?'reduced':'paused');
    if(play||settling)wake();else previous=0;
  }
  function wake(){
    if(!frame&&!document.hidden&&visible&&!lost)frame=requestAnimationFrame(step);
  }
  function sync(){
    cancelAnimationFrame(frame);frame=previous=0;
    if(document.hidden||!visible||lost)stamp('playback','paused');
    else wake();
  }
  let bufferWidth,bufferHeight,bufferRatio;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const first=yaw===undefined;
    if(!first){clearPointer();select();}
    aspect=w/h;
    // Keep the overview and exploded parts clear of the mast and the mouse guide.
    // Preserve the full canvas coordinate system for raycasting and user zoom.
    const inset=Math.max(document.getElementById('site-header').offsetHeight,86);
    verticalFit=1/(1-Math.min(.62,2*inset/h));
    if(first)home();
    // setPixelRatio calls setSize internally. Update both in one pass so
    // a resize never allocates a temporary buffer at the old dimensions.
    const ratio=Math.min(devicePixelRatio,1.75,Math.sqrt(2400000/(w*h)));
    if(w!==bufferWidth||h!==bufferHeight||ratio!==bufferRatio){
      renderer.setDrawingBufferSize(w,h,ratio);
      bufferWidth=w;bufferHeight=h;bufferRatio=ratio;
    }
    orient();fit();wake();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary && e.pointerType==='touch'){cancel();return;}
    if(drag||e.button>1)return;
    stamp('mouse','true');
    if(e.button===1)e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    guide.dismiss();
    guide.describe(null);
    drag={id:e.pointerId,button:e.button,x:e.clientX,y:e.clientY,yaw,pitch,moved:false,
      touch:e.pointerType==='touch',time:e.timeStamp};
    pending=false;
    if(e.button===1)stamp('dragging','true');
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag){
      if(drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved&&Math.hypot(dx,dy)<(drag.touch?8:4))return;
      if(drag.touch&&!drag.moved)stamp('dragging','true');
      drag.moved=true;
      if(!drag.touch&&drag.button!==1)return;
      returnPose=null;
      yaw=drag.yaw-dx*.007;pitch=drag.pitch+dy*.007;
      orient();fit();
    }else{
      keyboard=null;
      pointer={x:e.clientX,y:e.clientY};pending=true;
    }
    wake();
  });
  const cancel=()=>{drag=null;stamp('dragging',null);};
  canvas.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const click=!drag.moved&&drag.button===0;
    const held=click&&drag.touch&&e.timeStamp-drag.time>=500;
    cancel();
    keyboard=null;
    clearPointer();
    if(click){
      const mod=owner(pick(e.clientX,e.clientY));
      if(held&&mod)return read(mod,e);
      toggle(mod||null);
    }
    else if(e.button===1){
      pointer={x:e.clientX,y:e.clientY};pending=true;
    }
    select();wake();
  });
  canvas.addEventListener('auxclick',e=>e.preventDefault());
  canvas.addEventListener('contextmenu',e=>{
    e.preventDefault();
    if(drag)return;
    const mod=owner(pick(e.clientX,e.clientY));
    if(mod)read(mod,e);
  });
  canvas.addEventListener('blur',()=>stamp('mouse',null));
  for(const name of ['lostpointercapture','pointercancel'])canvas.addEventListener(name,e=>{
    if(drag?.id===e.pointerId)cancel();
  });
  canvas.addEventListener('pointerleave',()=>{
    if(drag)return;
    clearPointer();select();wake();
  });
  const magnify=(value,event)=>{
    if(inTransit())return;
    const view=subject?closeup:overview;
    if(view.zoom<=1){
      const hit=event&&pick(event.clientX,event.clientY);
      if(hit)view.point.copy(hit.point);
      else if(subject)new T.Box3().setFromPoints(subject.separated).getCenter(view.point);
      else view.point.copy(focusPoint);
    }
    view.zoom=T.MathUtils.clamp(view.zoom*value,.55,3.6);
    guide.describe(null);
    fit();wake();
  };
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    magnify(Math.exp(-e.deltaY*(e.deltaMode ? .032 : .00125)),e);
  },{passive:false});
  function read(mod,point){
    if(openTopic)return openTopic(mod.topic.id,point);
    location.href='atlas.html?reading=1#module-'+mod.topic.id;
  }
  window.addEventListener('keydown',e=>{
    if(lost||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('button,a'))return;
    stamp('mouse',null);
    if(/^[0-9]$/.test(e.key)){
      clearPointer();keyboard=modules[(Number(e.key)+9)%10];
      if(subject&&keyboard!==subject)toggle(null);
      select();
    }else if(e.key==='Escape'||e.key==='Home')reset();
    else if(e.key==='Enter'&&active){
      if(e.shiftKey)return read(active);
      if(!e.repeat)toggle(active);
    }else if(e.key===' '){if(!e.repeat)paused=!paused;}
    else if(e.key==='+'||e.key==='=')magnify(1.16);
    else if(e.key==='-')magnify(1/1.16);
    else if(e.key.startsWith('Arrow')){
      guide.describe(null);
      returnPose=null;
      yaw+=({ArrowRight:-.12,ArrowLeft:.12}[e.key]||0);
      pitch+=({ArrowUp:.12,ArrowDown:-.12}[e.key]||0);
      orient();fit();
    }else return;
    e.preventDefault();wake();
  });
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    lost=recovering=true;
    cancel();clearPointer();guide.dismiss();
    sync();recover?.(true);
  });
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;sync();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(canvas);
  // Project the selected part's local anchor, including its exploded transform.
  // A sensor and a control cabinet share a module but have distinct anchors.
  let positionLabel;
  resize();
  const selected=modules.find(mod=>mod.topic.id===focus);
  if(!selected)return;
  toggle(selected);
  let target;
  selected.root.traverse(node=>{
    if(!target&&node.isGroup&&node.userData.part?.name===partName)target=node;
  });
  if(!target)return;
  const pin=document.createElement('span');
  pin.className='cv-pin';pin.hidden=true;
  canvas.after(pin);
  const point=new T.Vector3(),anchor=new T.Vector3();
  const part=target.userData.part;
  window.MechNav.onLanguage(lang=>{pin.textContent=lang==='zh-CN'?part.zhName:part.name});
  // The belt group's origin is on the frame. Place its leader on the top run.
  let pads=target.children.find(o=>o.isInstancedMesh);
  positionLabel=()=>{
    if(selected!==expanded||selected.open<.98){pin.hidden=true;return}
    if(pads){
      pads.computeBoundingBox();
      pads.boundingBox.getCenter(anchor);
      anchor.y=pads.boundingBox.max.y;
      pads=null;
    }
    point.copy(anchor).applyMatrix4(target.matrixWorld).project(camera);
    const x=(1+point.x)*innerWidth/2,y=(1-point.y)*innerHeight/2;
    pin.hidden=x<85||x>innerWidth-85||y<55||y>innerHeight-100;
    pin.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translateX(-50%)';
  };
}
