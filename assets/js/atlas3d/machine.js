import { label } from './labels.js';
import * as T from './vendor/three.module.min.js';
import {group,box,cyl,ring,ball,bolt,beam,pipe,flowArrow,wheel,cagePlate,PI,TAU,sin,cos} from './parts.js';

const L=-2.1, R=4.16, H=1.64, radius=.47;
const drive=L-1.59;
const signs=[-1,1];
const flowSeconds=3; // One pass along a power lead or hydraulic hose.

// Repeated pieces share a draw call, while raycasting still tests each solid.
function instances(part,count){
  const batch=new T.InstancedMesh(part.geometry,part.material,count);
  batch.userData.module=part.userData.module;
  batch.castShadow=batch.receiveShadow=true;
  part.parent.add(batch);
  part.removeFromParent();
  return batch;
}

function chassis(root) {
  const plinth=label(group(root,0,-.186,0,[0,-.62,0]),'Machine bed');
  for(const x of [-5.54,-1.87,1.5,4.76])for(const z of [-1.28,1.15]){
    label(cyl(plinth,'rubber',x,.105,z,.235,.18,'y'),'Isolation foot');
    label(cyl(plinth,'alloy',x,.215,z,.19,.12,'y'),'Isolation foot');
  }
  box(plinth,'dark',-.32,.335,-.07,11.74,.23,3.52,.11);
  box(plinth,'alloy',-.32,.47,-.07,11.68,.065,3.43,.03);
  box(plinth,'navy',-.32,.56,-.07,11.59,.145,3.38,.055);
  for(const x of [-5.94,-3.04,-.12,2.76,5.28])for(const z of [-1.56,1.42])bolt(plinth,x,.638,z,.066,'y');
  for(const x of [-5.31,drive])box(plinth,'dark',x,.714,-.04,1.33,.19,1.701);
  for(const x of [-1.18,2.064,4.099])box(plinth,'dark',x,.718,-1.33,.808,.196,.67);
  box(plinth,'navy',1.11,.72,1.296,3.49,.188,.46);
  for(const k of signs){
    for(const x of [L,-.65,1.22,2.84,R])box(plinth,'alloy',x,.719,.86*k,.46,.19,.34);
    const side=label(group(root,0,0,k*.86,[0,0,k*.63]),'Side rail');
    box(side,'steel',1.04,1.04,0,7.22,.19,.14);
    box(side,'dark',1.04,1.04,k*.074,7.1,.067,.012,0);
    for(const x of [L,-.65,1.22,2.84,R]){
      box(side,'navy',x,.824,0,.29,.38,.29);
      box(side,'steel',x,.676,0,.5,.085,.4);
      bolt(side,x,1.04,.1,.061);
    }
    for(const x of [L,R]) {
      box(side,'alloy',x,1.355,0,.55,.54,.15);
      label(cyl(side,'steel',x,H,0,.29,.17),'Drum support');
      label(cyl(side,'dark',x,H,0,.21,.18),'Drum support');
    }
  }
  // Load and reactions are a force overlay. The bed does not bounce.
  const loads=label(group(root),'Force arrows');
  for(const x of [L,1.02,R]){
    const down=x===1.02,dir=down?-1:1, y=down?2.99:-.42;
    beam(loads,'hot',[x,y,.32],[x,y+dir*.28,.32],.02);
    for(const s of signs)beam(loads,'hot',[x,y+dir*.28,.32],[x+s*.065,y+dir*.19,.32],.018);
  }
  return (t,solo)=>{loads.visible=solo; loads.position.y=.04*sin(4*t);};
}

function power(root){
  // External mechanical input into a generator, then an electrical feed to
  // a motor. Both rotor axes are parallel to the input pinion axis.
  const rotors=[],induction=[];
  for(const [index,x] of [-5.31,drive].entries()){
    const generator=index===0, r=generator ? .696:.74;
    const unit=label(group(root,x,H,0,[generator?-.79:-.29,1.32,-.29]),generator?"Generator":"Electric motor");
    box(unit,'alloy',0,-.85,-.04,1.12,.305,1.59);
    box(unit,'steel',0,-.95,-.04,1.39,.103,1.75);
    const casing=label(group(unit,0,0,-.49,[0,0,-1.18]),generator?"Generator housing":"Motor housing");
    cyl(casing,'navy',0,0,0,r,.94);
    for(let i=0;i<28;i++){
      const a=i*TAU/28;
      box(casing,'alloy',r*cos(a),r*sin(a),0,.105,.051,.83,.01).rotation.z=a;
    }
    for(const j of signs)ring(casing,'steel',0,0,j*.47,r+.028,.09,r-.14);
    cyl(casing,'dark',0,0,-.59,r*.94,.15);
    ring(casing,'alloy',0,0,-.681,r*.87,.048,r*.78);
    const windings=label(group(unit,0,0,.34,[0,.06,0]),generator?"Generator windings":"Motor windings");
    const turns=instances(box(windings,'copper',0,0,0,.255,.206,.069,.027),14*9);
    const transform=new T.Matrix4();
    for(let i=0;i<14;i++){
      const a=TAU*i/14;
      const coil=group(windings,.76*r*cos(a),.76*r*sin(a),0);
      coil.rotation.z=a;
      box(coil,'dark',0,0,0,.197,.15,.74);
      transform.makeRotationZ(a);
      for(let j=0;j<9;j++){
        transform.setPosition(coil.position.x,coil.position.y,(j-4)*.076);
        turns.setMatrixAt(i*9+j,transform);
      }
      induction.push({index,a,strip:box(coil,'current',.13,0,0,.015,.101,.595,.006)});
    }
    const rotor=label(group(unit,0,0,0,[0,0,.94]),generator?"Generator rotor":"Motor rotor");rotors.push(rotor);
    label(cyl(rotor,'chrome',0,0,generator?-.12:.22,.151,generator?2.65:2.62),generator?"Input shaft":"Output shaft");
    cyl(rotor,'steel',0,0,.3,.343,.92);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      box(rotor,j%2?'orange':'blue',.34*cos(a),.34*sin(a),.31,.044,.18,.87).rotation.z=a;
    }
    const cover=label(group(unit,0,0,.778,[0,0,1.76]),'End cover');
    ring(cover,'steel',0,0,0,r+.024,.14,r*.68);
    ring(cover,'copper',0,0,.077,r*.942,.024,r*.89);
    for(let j=0;j<6;j++)bolt(cover,.79*r*cos(j*PI/3),.79*r*sin(j*PI/3),.077,.053);
    ring(rotor,'alloy',0,0,.875,.325,.162,.154);
    box(rotor,'orange',0,.244,.96,.058,.107,.017);
    if(generator){
      cyl(rotor,'dark',0,0,1.214,.121,.023,'z',6);
      box(rotor,'copper',0,.073,1.23,.038,.056,.011,.005);
    }
    ring(rotor,'chrome',0,0,generator?1.08:1.04,.239,.097,.15);
    label(box(casing,'navy',0,.8,-.05,.63,.33,.6,.06),'Terminal box');
    label(box(casing,'steel',0,.97,-.05,.67,.06,.64),'Terminal box');
    for(const j of signs)label(cyl(casing,'copper',0,1.028,-.05+j*.132,.083,.09,'y'),'Terminal box');
  }
  const leads=label(group(root,0,0,0,[-.54,2.1,-1.4]),'Power leads');
  const signals=signs.map((s,i)=>{
    const z=-.54+s*.132;
    const path=pipe(leads,i?'orange':'rubber',[[-5.31,2.67,z],[-5.22,3.04,z],[-4.5,3.15,z],[drive-.09,3.04,z],[drive,2.67,z]],.058);
    return flowArrow(leads,path,'amber',flowSeconds,i===0);
  });
  return (t,solo)=>{
    rotors[0].rotation.z=2.45*t;
    rotors[1].rotation.z=1.68*t;
    // Winding glints follow the rotor. Supply and return travel in opposite directions.
    for(const {index,a,strip} of induction){
      strip.visible=solo;
      strip.scale.z=.02+.98*cos(a-rotors[index].rotation.z)**6;
    }
    signals.forEach(move=>move(t));
  };
}

function transmission(root){
  const wheels=[];
  // Module 2r/N is identical; an even driven wheel starts half a tooth out.
  for(const [i,x] of [drive,L].entries()){
    const r=i?1.06:.53;
    const spindle=group(root,x,H,1.38,[i ? .47:-.43,0,i ? .89:1.27]);
    const disk=label(group(spindle),i?"Driven gear":"Drive pinion");wheels.push(disk);
    wheel(disk,r,i?28:14,.294,i?'steel':'copper');
    for(const s of signs){
      ring(disk,'alloy',0,0,s*.165,.845*r,.045,.791*r);
      ring(disk,'chrome',0,0,s*.19,.778*r,.03,.758*r);
      ring(disk,'dark',0,0,s*.174,.352,.061,.153);
    }
    const hub=label(group(disk,0,0,.25,[0,0,.49]),'Gear hub');
    ring(hub,'chrome',0,0,0,.299,.115,.152);
    ring(hub,'copper',0,0,.068,.26,.034,.21);
    cyl(hub,'alloy',0,0,.05,.151,.126);
    bolt(hub,0,0,.13,.09);
    box(hub,'dark',0,.123,.119,.05,.046,.015);
  }
  return t=>{wheels[0].rotation.z=t*1.68; wheels[1].rotation.z=PI/28-t*.84;};
}

function conveyor(root){
  const span=R-L, arc=PI*radius, length=2*(span+arc);
  const drums=[L,R].map((x,i)=>{
    const hub=label(group(root,x,H,0,[i ? .62:-.38,0,-.3]),i?"Return drum":"Drive drum");
    cyl(hub,'alloy',0,0,0,radius-.043,1.52);
    label(cyl(hub,'steel',0,0,i ? .022 : .117,.156,2.69),'Drum shaft');
    for(const s of signs){
      ring(hub,'chrome',0,0,.784*s,.438,.045,.151);
      for(let j=0;j<6;j++)cyl(hub,'dark',.3*cos(j*PI/3),.3*sin(j*PI/3),.81*s,.057,.021,'z',16);
    }
    return hub;
  });
  const track=label(group(root,0,0,0,[0,.12,3.03]),'Conveyor belt');
  const count=76, nOrange=Math.ceil(count/8);
  const pads=instances(box(track,'rubber',0,0,0,length/count-.01,.083,1.528,.011),count);
  const clips=instances(box(track,'alloy',0,0,0,.15,.065,.029,.01),count-nOrange);
  const marks=instances(box(track,'orange',0,0,0,.15,.065,.029,.01),nOrange);
  const batches=[pads,clips,marks];
  for(const batch of batches){
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batch.boundingSphere=new T.Sphere(new T.Vector3((L+R)/2,H,0),span/2+radius+1);
  }
  const transform=new T.Matrix4();
  const cargo=Array.from({length:3},()=>{
    const part=label(group(track),'Workpiece');
    ring(part,'steel',0,0,0,.418,.176,.174,'y');
    ring(part,'chrome',0,.102,0,.32,.047,.174,'y');
    return part;
  });
  return t=>{
    const d=radius*t*.84;
    drums.forEach(drum=>drum.rotation.z=-.84*t);
    let normal=0, marker=0;
    for(let i=0;i<count;i++){
      const u=(length*i/count+d)%length;
      let x,y,a;
      if(u<span){x=L+u;y=H+radius;a=0;}
      else if(u<span+arc){a=(u-span)/radius;x=R+radius*sin(a);y=H+radius*cos(a);}
      else if(u<2*span+arc){x=R-(u-span-arc);y=H-radius;a=PI;}
      else {a=PI+(u-2*span-arc)/radius;x=L+radius*sin(a);y=H+radius*cos(a);}
      transform.makeRotationZ(-a).setPosition(x,y,0);
      pads.setMatrixAt(i,transform);
      transform.setPosition(x,y,.77);
      if(i%8)clips.setMatrixAt(normal++,transform);
      else marks.setMatrixAt(marker++,transform);
    }
    for(const batch of batches)batch.instanceMatrix.needsUpdate=true;
    cargo.forEach((part,i)=>{
      const u=(d+i*span/3+.35)%span;
      part.position.set(L+u,H+radius+.13,0);
      part.scale.setScalar(Math.min(1,u/.45,(span-u)/.45));
    });
  };
}

// Bench-mounted sample rack. A moving reflection distinguishes the finishes.
function materials(root){
  label(box(root,'dark',1.11,.844,1.296,3.56,.46,.532,.052),'Sample rack');
  const bars=['steel','copper','alloy','chrome','orange'].map((f,i)=>{
    const sample=label(group(root,(i-2)*.648+1.11,.878,1.43,[(i-2)*.195,.26,.92]),["Steel sample","Copper sample","Alloy sample","Polished sample","Coated sample"][i]);
    box(sample,f,0,0,0,.57,.32,.337,.039);
    for(const x of [-.2,.2]) bolt(sample,x,0,.176,.04);
    return sample;
  });
  return (t,solo)=>bars.forEach((bar,i)=>{
    bar.rotation.x=solo ? .19*sin(3*t-i*.55):0;
  });
}
function post(root,x,height){
  const column=label(group(root,x,0,-1.33,[0,0,-.69]),'Support column');
  box(column,'alloy',0,height/2+.31,0,.515,height-.62,.437,.046);
  box(column,'steel',0,.725,0,.85,.205,.71);
  for(const s of signs){
    box(column,'dark',s*.14,height/2+.38,.214,.066,height-.96,.027,.009);
    bolt(column,s*.333,.837,0,.055,'y');
  }
  return column;
}
function cutter(root){
  const x=-1.18;
  const col=post(root,x,4.38);
  box(col,'navy',0,4.09,.66,.906,.613,2.023,.094);
  for(const s of signs)for(let i=0;i<7;i++)
    box(col,'dark',s*.452,4.09,.042+i*.135,.019,.31,.06,.01);
  const spindle=label(group(root,x,3.95,0,[0,.96,.24]),'Spindle housing');
  cyl(spindle,'navy',0,.035,0,.501,1.15,'y');
  for(let i=0;i<16;i++){
    const a=i*PI/8;
    box(spindle,'alloy',.5*cos(a),.09,.5*sin(a),.072,.695,.043).rotation.y=-a;
  }
  for(const y of [.57,-.43]) ring(spindle,'steel',0,y,0,.54,.144,.327,'y');
  ring(spindle,'orange',0,-.275,0,.519,.096,.498,'y');
  cyl(spindle,'alloy',0,.627,0,.321,.06,'y');
  for(let i=0;i<6;i++)bolt(spindle,.414*cos(i*PI/3),.647,.414*sin(i*PI/3),.05,'y');
  const mill=label(group(root,x,3.12,0,[-.51,.08,.85]),'Tool holder');
  cyl(mill,'chrome',0,.124,0,.315,.42,'y');
  cyl(mill,'dark',0,-.115,0,.206,.15,'y',8);
  label(cyl(mill,'steel',0,-.323,0,.079,.31,'y'),'End mill');
  for(let j=0;j<3;j++){
    const points=Array.from({length:10},(_,i)=>{
      const a=j*TAU/3+i*.29;
      return [.077*cos(a),-.169-i*.033,.077*sin(a)];
    });
    pipe(mill,'copper',points,.018,'End mill');
  }
  pipe(col,'rubber',[[0,3.8,-.12],[0,4.74,-.17],[0,4.87,.78],[0,4.58,1.33]],.053,'Spindle cable');
  return t=>{mill.rotation.y=-5*t;mill.position.y=3.12+.102*sin(t*1.65);};
}
function inspection(root){
  // A three-axis measuring gate: physical rails and projected section lines.
  const gate=label(group(root,.43,0,0,[0,1.03,0]),'Measuring frame');
  for(const s of signs){
    box(gate,'navy',0,2.16,s*.958,.235,2.12,.174,.031);
    box(gate,'chrome',0,2.32,s*1.046,.105,1.618,.028);
    box(gate,'alloy',0,1.201,s*.958,.379,.262,.354);
    bolt(gate,0,1.23,s*.958+.18,.063);
  }
  box(gate,'steel',0,3.246,0,.26,.211,2.164);
  box(gate,'dark',0,3.132,0,.154,.052,1.715);
  const slide=label(group(root,.43,3.222,0,[.74,.3,0]),'Scanning head');
  box(slide,'navy',0,0,0,.461,.419,.368,.055);
  cyl(slide,'chrome',0,-.259,0,.113,.123,'y');
  cyl(slide,'cyan',0,-.33,0,.088,.045,'y');
  const lines=label(group(slide),'Scan plane');
  for(const s of signs)beam(lines,'cyan',[0,-.343,0],[.405*s,-1.06,0],.008);
  beam(lines,'cyan',[-.405,-1.06,0],[.405,-1.06,0],.009);
  const sketch=label(group(slide),'Measurement envelope');
  for(const s of signs){
    for(const x of [-.42,.42])beam(sketch,'cyan',[x,-1.06,s*.42],[x,-.805,s*.42],.008);
    for(const y of [-1.06,-.805]){
      beam(sketch,'cyan',[-.42,y,s*.42],[.42,y,s*.42],.008);
      beam(sketch,'cyan',[s*.42,y,-.42],[s*.42,y,.42],.008);
    }
  }
  return (t,solo)=>{slide.position.z=.571*sin(1.8*t);sketch.visible=solo;};
}
function bearing(root){
  const x=R;
  const outer=label(group(root,x,H,1.124,[0,0,.46]),'Outer ring');
  ring(outer,'steel',0,0,0,.536,.338,.407);
  ring(outer,'chrome',0,0,.17,.512,.025,.464);
  const inner=label(group(root,x,H,1.124,[0,0,1.68]),'Inner ring');
  ring(inner,'chrome',0,0,0,.259,.359,.156);
  ring(inner,'copper',0,0,.178,.228,.022,.19);
  const cage=label(group(root,x,H,1.124,[0,0,1.045]),'Bearing cage');
  cagePlate(cage,12,.333);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    label(ball(cage,'chrome',.333*cos(a),.333*sin(a),0,.074),'Bearing ball');
    const px=.333*cos(a+PI/12),py=.333*sin(a+PI/12);
    cyl(cage,'copper',px,py,0,.011,.13,'z',16);
    cyl(cage,'copper',px,py,.063,.018,.011,'z',20);
  }
  const nut=label(group(root,x,H,1.406,[0,0,2.21]),'Retaining nut');
  cyl(nut,'alloy',0,0,0,.164,.081,'z',6);bolt(nut,0,0,.058,.081);
  return t=>{
    inner.rotation.z=nut.rotation.z=-.84*t;
    // Stationary outer race, zero contact angle, rolling without slip.
    cage.rotation.z=inner.rotation.z*.5*(1-.074/.333);
  };
}
function hydraulic(root){
  const x=2.064,col=post(root,x,4.62);
  box(col,'alloy',0,4.49,.48,.748,.246,1.404,.054);
  const shell=label(group(root,x,3.916,0,[0,1.19,.51]),'Cylinder barrel');
  const h=.49;
  ring(shell,'glass',0,0,0,.357,2*h,.322,'y');
  for(const sign of signs){
    label(box(shell,'navy',0,sign*.6,0,.831,.218,.83,.068),'Cylinder end cap');
    ring(shell,'chrome',0,sign*.482,0,.406,.064,.3,'y');
    for(const k of signs){
      label(cyl(shell,'chrome',sign*.33,0,k*.33,.031,1.52,'y',16),'Tie rod');
      bolt(shell,sign*.33,.756,k*.33,.053,'y');
    }
  }
  const stem=group(group(root,x,0,0,[.65,.225,.64]),0,3.916,0);
  label(cyl(stem,'chrome',0,-.614,0,.12,1.22,'y'),'Piston rod');
  label(cyl(stem,'steel',0,0,0,.312,.125,'y'),'Piston');
  label(ring(stem,'rubber',0,0,0,.319,.04,.3,'y'),'Piston seal');
  label(cyl(stem,'alloy',0,-1.21,0,.282,.115,'y'),'Pressing tool');
  label(ring(stem,'orange',0,-1.25,0,.28,.045,.243,'y'),'Pressing tool');
  const fluids=signs.map(s=>{
    const fluid=label(cyl(shell,'blue',0,0,0,.298,1,'y'),'Hydraulic fluid');
    const hose=label(group(root,x,0,0,[.81,0,-.56]),'Hydraulic hose');
    const path=pipe(hose,'rubber',[[.388,3.916+s*.597,0],[.65,3.916+s*.597,0],
      [.79,4.015+s*.72,-.464],[.78,3.958+s*.684,-1.213],[.72,2.64+s*.47,-1.455]],.058);
    label(cyl(shell,'copper',.47,s*.597,0,.102,.19,'x',6),'Hose fitting');
    const dot=ball(hose,s<0?'hot':'cyan',0,0,0,.076);
    return {s,fluid,dot,path};
  });
  label(box(col,'navy',.664,2.6,-.12,.462,1.244,.374),'Valve block');
  return (t,solo,open)=>{
    // One hose traversal per piston stroke. Reverse at the same endpoint
    // instead of wrapping a separately timed marker to the opposite port.
    const stroke=t/flowSeconds+.5;
    const progress=stroke%1, retracting=stroke%2<1;
    const y=(retracting?-.18:.18)*cos(PI*progress);
    const markerScale=T.MathUtils.smoothstep(Math.min(progress,1-progress),0,.11);
    stem.position.y=3.916+y;
    for(const {s,fluid,dot,path} of fluids){
      const supply=(s<0)===retracting;
      fluid.visible=open<.02;
      fluid.scale.y=h-s*y-.064;
      fluid.position.y=(s*(h+.064)+y)*.5;
      const palette=root.userData.finishes;
      fluid.material=palette.get(supply?'orange':'blue');
      dot.material=palette.get(supply?'hot':'cyan');
      path.getPointAt(supply?1-progress:progress,dot.position);
      dot.scale.setScalar(Math.max(.001,markerScale));
    }
  };
}
function control(root){
  post(root,4.099,3.772);
  const unit=label(group(root,4.099,3.425,-.982,[.9,.585,-.19]),'Control cabinet');
  box(unit,'alloy',0,0,0,1.466,1.263,.771,.085);
  box(unit,'dark',0,0,.397,1.344,1.145,.072,.049);
  for(let j=0;j<9;j++)box(unit,'dark',-.571+j*.142,.635,.034,.07,.016,.432,.007);
  const pcb=label(group(unit,0,0,.462,[0,0,.656]),'Signal display');
  box(pcb,'navy',0,.107,0,1.156,.728,.065);
  const bars=Array.from({length:15},(_,i)=>box(pcb,'cyan',-.492+i*.07,.117,.043,.04,.1,.022,.01));
  for(let i=0;i<3;i++)label(cyl(pcb,['hot','cyan','steel'][i],-.427+i*.202,-.388,.037,.053,.046),'Indicator light');
  for(const s of signs)label(cyl(pcb,'chrome',.392+s*.099,-.388,.037,.074,.065),'Control knob');
  const detector=label(group(root,3.6,2.52,.959,[.575,.336,.811]),'Optical sensor');
  box(detector,'alloy',0,-.682,0,.228,1.415,.149);
  box(detector,'navy',0,0,0,.41,.324,.482);
  cyl(detector,'orange',0,0,.234,.121,.106);
  cyl(detector,'cyan',0,0,.29,.083,.023);
  const ray=label(beam(detector,'cyan',[0,0,-.238],[0,0,-1.874],.013),'Sensor beam');
  // Route the feedback cable around the belt end, clear of the workpieces.
  const cable=label(group(root,0,0,0,[1.03,.42,.45]),'Signal cable');
  const signal=pipe(cable,'dark',[[3.8,2.52,.959],[4.55,2.54,.959],[4.96,2.56,.78],
    [5.02,2.59,.1],[4.95,2.61,-.72],[4.58,2.69,-.94],[4.53,2.8,-.94]],.049);
  const moveSignal=flowArrow(cable,signal,'cyan',4);
  return t=>{
    bars.forEach((m,i)=>{m.scale.y=1.37+.87*sin(t*2.8-i*.504)+.445*cos(i*.72+t*4);});
    ray.visible=sin(5*t)>.06;
    moveSignal(t);
  };
}

const builders={
  'power-source':power,'power-path':transmission,motion:conveyor,survival:chassis,
  materials,drawing:inspection,manufacture:cutter,assembly:bearing,
  'other-drives':hydraulic,control
};
export function build(topics){
  const machine=new T.Group();
  const modules=topics.map(topic=>{
    const root=group(machine);
    root.name=topic.id;
    root.userData.module=root;
    root.userData.finishes=new Map();
    const tick=builders[topic.id](root);
    const moving=[];
    root.traverse(m=>{
      if(m.userData.explode)moving.push(m);
      if(m.parent!==machine)m.userData.part ??= m.parent.userData.part;
    });
    return {root,topic,tick,moving,clock:0,open:0};
  });
  return {machine,modules};
}
