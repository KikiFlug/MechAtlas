import { label } from './labels.js';
import * as T from './vendor/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

export const PI = Math.PI, TAU = 2 * PI;
export const { sin, cos } = Math;
const vector = a => new T.Vector3(...a);
const shapes = new Map();
function shape(key, make) {
  if (!shapes.has(key)) shapes.set(key, make());
  return shapes.get(key);
}

// Satin housings, machined edges, copper windings and two signal colours.
const finishes = {
  navy:[0x23445d,.53,.34], dark:[0x102032,.48,.38],
  rubber:[0x111b27,.08,.56], steel:[0x91a9bc,.83,.28],
  chrome:[0xe1e9f2,.92,.19], alloy:[0x59748b,.78,.32],
  orange:[0xeb7832,.51,.27], copper:[0xf59654,.84,.24],
  pale:[0xc1d4df,.57,.27], cyan:[0x73dffc,.3,.22,0x1784ab],
  amber:[0xffcd81,.22,.32,0xd77319],
  current:[0xffebb2,.1,.18,0xffaf37], hot:[0xffb35d,.3,.22,0xd7520d], red:[0xb83f28,.35,.32],
  blue:[0x256ca3,.47,.26], glass:[0x9dd9eb,.15,.24,0, .19]
};
export function group(parent,x=0,y=0,z=0,travel) {
  const g = new T.Group();
  g.position.set(x,y,z);
  parent.add(g);
  g.userData.module=parent.userData.module;
  if (travel) g.userData.explode={base:g.position.clone(),delta:vector(travel)};
  return g;
}
function mesh(parent,geometry,finish,x,y,z) {
  const mod=parent.userData.module;
  const mats=mod.userData.finishes;
  if (!mats.has(finish)) {
    const [color,metalness,roughness,emissive=0,opacity=1]=finishes[finish];
    const material=new T.MeshStandardMaterial({
      color,metalness,roughness,emissive,opacity,transparent:opacity<1,depthWrite:opacity===1
    });
    if(finish==='current')material.emissiveIntensity=3.7;
    mats.set(finish,material);
  }
  const m=new T.Mesh(geometry,mats.get(finish));
  m.position.set(x,y,z);
  m.userData.module=mod;
  m.castShadow=!m.material.transparent;
  m.receiveShadow=true;
  parent.add(m);
  return m;
}
export function box(parent,f,x,y,z,w,h,d,r=.025) {
  const geo=shape(['b',w,h,d,r].join(),()=>r ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d));
  return mesh(parent,geo,f,x,y,z);
}
function axis(object,a) {
  if(a==='x') object.rotation.y=PI/2;
  if(a==='y') object.rotation.x=-PI/2;
  return object;
}
export function cyl(parent,f,x,y,z,r,h,a='z',n=40) {
  const geo=shape(['c',r,h,n].join(),()=>new T.CylinderGeometry(r,r,h,n).rotateX(PI/2));
  return axis(mesh(parent,geo,f,x,y,z),a);
}
export function ring(parent,f,x,y,z,r,h,bore,a='z',n=56) {
  const geo=shape(['r',r,h,bore,n].join(),()=>{
    const b=Math.min(.018,h*.19,(r-bore)*.23),d=h/2;
    const profile=[[bore,-d+b],[bore+b,-d],[r-b,-d],[r,-d+b],[r,d-b],[r-b,d],[bore+b,d],[bore,d-b],[bore,-d+b]];
    return new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n).rotateX(PI/2);
  });
  return axis(mesh(parent,geo,f,x,y,z),a);
}
export function ball(parent,f,x,y,z,r) {
  return mesh(parent,shape('s'+r,()=>new T.SphereGeometry(r,20,12)),f,x,y,z);
}
export function bolt(parent,x,y,z,r=.057,a='z') {
  const head=cyl(parent,'chrome',x,y,z,r,.047,a,6);
  label(cyl(parent,'dark',x+(a==='x' ? .025:0),y+(a==='y' ? .025:0),z+(a==='z' ? .025:0),r*.49,.006,a,6),'Mounting bolt');
  return label(head,'Mounting bolt');
}
export function pipe(parent,f,points,r=.038,name) {
  const path=new T.CatmullRomCurve3(points.map(vector));
  const tube=mesh(parent,new T.TubeGeometry(path,Math.max(24,points.length*7),r,10,false),f,0,0,0);
  if(name)label(tube,name);
  return path;
}
// A tapered arrow wraps the wire so its direction reads from either side.
// Travel is uniform in arc length. Shrink into the wire at each terminal
// before wrapping, instead of jumping visibly from one end to the other.
export function flowArrow(parent, path, finish, seconds, reverse=false) {
  const geometry=shape('flow-arrow',()=>new T.LatheGeometry([
    [0,-.14],[.066,-.14],[.066,-.057],[.114,-.057],[.114,-.048],[.051,.13],[0,.13]
  ].map(p=>new T.Vector2(...p)),28));
  const arrow=mesh(parent,geometry,finish,0,0,0);
  arrow.castShadow=false;
  const up=new T.Vector3(0,1,0), tangent=new T.Vector3();
  return time=>{
    const phase=(time/seconds+.16)%1;
    const distance=reverse?1-phase:phase;
    path.getPointAt(distance,arrow.position);
    path.getTangentAt(distance,tangent);
    if(reverse)tangent.negate();
    arrow.quaternion.setFromUnitVectors(up,tangent);
    arrow.scale.setScalar(Math.max(.001,T.MathUtils.smoothstep(Math.min(phase,1-phase),0,.11)));
  };
}
export function beam(parent,f,from,to,r) {
  const a=vector(from),b=vector(to),mid=a.clone().lerp(b,.5);
  const part=cyl(parent,f,...mid.toArray(),r,a.distanceTo(b),'z',12);
  part.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),b.sub(a).normalize());
  return part;
}
export function wheel(parent,r,teeth,depth,finish) {
  const geo=shape(['w',r,teeth,depth].join(),()=>{
    const path=new T.Shape();
    const m=2*r/teeth;
    for(let i=0;i<teeth;i++){
      for(const [u,v] of [[-.5,-1.15],[-.32,-1.15],[-.25,0],[-.145,.9],[.145,.9],[.25,0],[.32,-1.15]]){
        const a=TAU*(i+u)/teeth,rad=r+m*v;
        const x=rad*cos(a), y=rad*sin(a);
        if(!i&&u===-.5)path.moveTo(x,y);
        else path.lineTo(x,y);
      }
    }
    path.closePath();
    const bore=(x,y,size)=>{const h=new T.Path();h.absarc(x,y,size,0,TAU,true);path.holes.push(h);};
    bore(0,0,.165);
    if(teeth>18) for(let i=0;i<8;i++)bore(.64*r*cos(i*PI/4),.64*r*sin(i*PI/4),.135*r);
    return new T.ExtrudeGeometry(path,{depth,bevelSegments:2,bevelThickness:.012,bevelSize:.008,curveSegments:14}).translate(0,0,-depth/2);
  });
  return mesh(parent,geo,finish,0,0,0);
}

// The retaining plate sits just behind the ball centers. Cut individual
// pockets so its front face does not pass through the rolling surfaces.
export function cagePlate(parent,count,pitch){
  const profile=new T.Shape();
  profile.absarc(0,0,.401,0,TAU,false);
  const bore=(x,y,r)=>{
    const hole=new T.Path();
    hole.absarc(x,y,r,0,TAU,true);
    profile.holes.push(hole);
  };
  bore(0,0,.266);
  for(let i=0;i<count;i++){
    const a=i*TAU/count;
    bore(pitch*cos(a),pitch*sin(a),.056);
  }
  const geometry=new T.ExtrudeGeometry(profile,{
    depth:.017,bevelSegments:2,bevelThickness:.001,bevelSize:.001,curveSegments:40
  });
  return mesh(parent,geometry,'copper',0,0,-.072);
}
