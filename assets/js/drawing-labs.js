import {timedFigures} from './timed-figure.js?v=drawing-1';
import {projectedLength} from './sleeve-labs.js';

// One scale for all three directions. Dimensions are in mm, radii throughout.
const L=40,F=8,R=22,B=16,H=10;
export const isoAngle=Math.asin(1/Math.sqrt(3))*180/Math.PI;
export function foreshorten(angle){
  return {length:projectedLength(angle),ratio:Math.sin(angle*Math.PI/180)};
}
export function construction(f){
  return {gap:25*Math.max(0,1-3*f),depth:L*Math.max(0,(3*f-1)/2)};
}
export function layout(third){
  const x=third?150:360,y=third?237:85;
  return {front:[x,y],top:[x,322-y],right:[510-x,y]};
}
export function drawingLabs({el,path,group,arrow,ice,warm,steel,end,dark,label,t},parameter){
  const at=(x,y,body,s=1)=>group('translate('+x+' '+y+') scale('+s+')',body);
  const txt=(x,y,s,c=ice,n=18)=>label(x,y,s,c,n);
  const dash=(d,c=ice,w=1.2,pattern='5 5')=>path(d,c,w,'none','stroke-dasharray="'+pattern+'"');
  const dot=(x,y,c=warm)=>el(x,y,4.5,4.5,c,dark,1.4);
  const axis=d=>dash(d,ice,.45,'6 1 1 1');
  const ring=(r,c=ice)=>el(0,0,r,r,dark,c,.75);
  const face=c=>ring(R)+ring(B)+ring(H,c)+axis('M-25 0H25M0 -25V25');
  const profile=(width,c)=>path('M0 -22H'+width+'V-16H40V16H'+width+'V22H0Z',ice,.75,dark)+
    path('M'+width+' -16V16',ice,.7)+dash('M0 -10H40M0 10H40',c,.75,'3 2')+axis('M-4 0H44');
  // A projected cylinder has two straight generators and elliptical end caps.
  // Draw the far flange first. In the end view the axial separation vanishes.
  function solid(angle,gap=0,open=true){
    const {length,ratio}=foreshorten(angle),k=length/L;
    function cylinder(l,r){
      const a=r*ratio;
      if(!a)return path('M0 '+(-r)+'h'+l+'v'+2*r+'h-'+l+'Z',ice,.45,steel);
      const arc='A'+a+' '+r+' 0 0 1 ';
      return path('M0 '+(-r)+'H'+l+arc+l+' '+r+'H0'+arc+'0 '+(-r)+'Z',ice,.42,steel)+
        el(l,0,a,r,end,ice,.48);
    }
    const start=(F+gap)*k;
    return at(-(length+gap*k)/2,0,cylinder(F*k,R)+at(start,0,cylinder((L-F)*k,B))+
      (open&&ratio?el(length+gap*k,0,H*ratio,H,dark,warm,.67):''));
  }
  function projection(f,stage,angle){
    const {length}=foreshorten(angle),x=55,y=193,u=x+length*3.55,v=y-142*Math.sin(angle*Math.PI/180);
    const ray=(a,b)=>dash('M'+a+' '+b+'V247')+dot(a,b+f*(247-b),ice);
    return txt(134,28,t('轴线段','Axis segment')+' · 40 mm')+
      txt(383,28,t('轴套投影','Sleeve projection'))+
      path('M19 247H238',ice,1.7)+dash('M55 193H215')+
      path('M55 193L'+u+' '+v,ice,4)+ray(x,y)+ray(u,v)+dot(x,y)+dot(u,v)+
      path('M55 247H'+u,warm,4)+dot(x,247)+dot(u,247)+
      txt(134,286,length.toFixed(1)+' mm',warm,22)+
      at(383,149,solid(angle),3.3)+dot(383-length*1.65,149)+dot(383+length*1.65,149)+
      txt(383,286,angle===90?t('端视 · 孔径 20 mm','End view · Ø20 mm'):angle+'°',warm,20);
  }
  function orthographic(f,stage,selected,third=false){
    const {front:[x,y],top:[,ty],right:[rx]}=layout(third);
    const scale=2.36,dx=L*scale/2,h=H*scale;
    const names=[t('主视','Front'),t('俯视','Top'),t('右视','Right')];
    const name=(a,b,i)=>txt(a,b+78,names[i],selected===i?warm:ice);
    const bore=selected===0?warm:ice;
    const px=rx+Math.sign(x-rx)*scale*Math.sqrt(R*R-H*H),edge=x+Math.sign(rx-x)*dx;
    const gy=y+Math.sign(ty-y)*scale*R,finish=ty-Math.sign(ty-y)*scale*R;
    const guide=(a,b,u,v)=>dash('M'+a+' '+b+'L'+u+' '+v,'#72acbe')+dot(a+f*(u-a),b+f*(v-b));
    const mark=(a,b,i,body)=>at(a,b,body,scale)+name(a,b,i);
    const cross=stage===2||selected===1||selected===null;
    return guide(px,y-h,edge,y-h)+guide(px,y+h,edge,y+h)+
      (cross?guide(x-dx,gy,x-dx,finish)+guide(x+dx,gy,x+dx,finish):'')+
      mark(x,y,0,at(-20,0,profile(F,bore)))+mark(x,ty,1,at(-20,0,profile(F,selected===1?warm:ice)))+
      mark(rx,y,2,face(selected===2?warm:ice))+
      txt(rx,ty-7,selected===null?(third?t('第三角法','Third angle'):t('第一角法','First angle')):t('孔径','Bore'),ice,18)+
      txt(rx,ty+24,selected===null?(third?t('右视在右','Right view on right'):t('右视在左','Right view on left')):'Ø20 mm',warm,19);
  }
  function angles(f,stage,mode){
    const third=mode===1;
    if(stage!==1)return orthographic(f,stage,null,third);
    const object=third?394:230,plane=third?211:394;
    return txt(255,37,third?t('第三角法','Third angle'):t('第一角法','First angle'),warm,21)+
      path('M30 157Q62 117 94 157Q62 197 30 157Z',ice,2,dark)+el(62,157,12,12,ice)+
      at(object,157,solid(26),2.7)+path('M'+plane+' 62V252',warm,3)+
      [118,196].map(y=>dash('M102 '+y+'H475')+arrow(105+339*f,y,124+339*f,y,warm,2.5,8)).join('')+
      txt(62,292,t('观察者','Viewer'))+txt(object,292,t('物体','Object'))+txt(plane,292,t('投影面','Plane'),warm);
  }
  function solids(f,stage){
    const {gap,depth}=construction(f);
    const cut=40-depth;
    // The lower drawing is a longitudinal cut. No division line after union.
    const section=depth===L?'M0 -22H8V-16H40V-10H0Z M0 22H8V16H40V10H0Z':
      gap>0?'M0 -22H8V22H0Z M'+(8+gap)+' -16H'+(40+gap)+'V16H'+(8+gap)+'Z':
      'M0 -22H8V-16H40V-10H'+cut+'V10H40V16H8V22H0Z';
    const name=gap>0?t('同轴对齐','Align the axes'):depth<L?t('去除中心材料','Remove the core'):t('通孔','Through hole');
    return txt(255,25,name,warm,20)+at(255,107,solid(30,gap,depth>0),3.05)+
      at(255-1.3*(40+gap),249,path(section,ice,.72,'url(#sl-hatch)')+
        (depth?path('M40 -10H'+cut+(cut?'V10':'M0 10')+'H40',warm,.95):'')+
        axis('M-5 0H'+(45+gap)),2.6)+
      txt(81,253,t('纵剖','Section'))+txt(430,253,depth.toFixed(1)+' mm',warm)+
      txt(430,230,t('孔深','Depth'),ice,16);
  }
  function axon(f,stage){
    const angle=90-(90-isoAngle)*f,{ratio}=foreshorten(angle);
    return txt(255,26,f===0?t('端视图','End view'):f===1?t('正等轴测图','Isometric view'):t('转动视角','Changing view'),ice,20)+
      group('translate(255 161) rotate('+30*f+') scale(4.15)',solid(angle))+
      txt(255,312,stage===2?t('实际孔径','Bore diameter')+' · Ø20 mm':
        t('短轴 / 长轴','Minor / major axis')+'   '+ratio.toFixed(3),warm,19);
  }
  function dimensions(f,stage,width){
    const scale=5,left=48,right=left+L*scale,step=left+scale*width;
    const cx=381,offset=H*scale/Math.SQRT2;
    function measure(x,u,y){
      const m=(x+u)/2;
      return arrow(m,y,x,y,warm,1.6,6)+arrow(m,y,u,y,warm,1.6,6)+dot(x+f*(u-x),y);
    }
    return at(left,160,profile(width,ice),scale)+at(cx,160,face(warm),scale)+
      path('M48 44V24M248 74V24M48 278V298M248 247V298M'+step+' 278V298',ice,1.2)+
      measure(left,right,36)+txt(148,23,'40 mm',warm)+
      measure(left,step,288)+measure(step,right,288)+
      (stage===1?path('M'+step+' 50V270',warm,2.6):'')+
      txt(42,317,width+' mm',warm)+txt((right+step)/2,317,'('+(L-width)+' mm)',stage===2?warm:ice)+
      arrow(cx,160,cx+offset,160-offset,warm,2,7)+arrow(cx,160,cx-offset,160+offset,warm,2,7)+
      txt(cx,300,'Ø20 mm',warm,20);
  }
  const captions={
    projection:[['垂直投向同一平面','Project both ends onto one plane'],['投影长 = 实长 × cos θ','Projected length = true length × cos θ'],['调到 90°，比较轴线和孔口','At 90°, compare the axis and the hole']],
    views:[['从右端看孔口','Look into the bore from the right'],['虚线表示孔壁轮廓','Dashed lines show the hidden bore'],['对照高度和长度','Match the heights and lengths']],
    angles:[['比较俯视图的位置','Compare the position of the top view'],['沿视线观察先后顺序','Follow the line of sight'],['保持右视方向，比较位置','Same right view, different position']],
    solids:[['先合并，再去除材料','Join the solids, then cut the bore'],['短圆柱形成法兰','The short cylinder forms the flange'],['检查孔是否贯通','Check both ends in section']],
    axon:[['观察圆如何变成椭圆','Watch the circle become an ellipse'],['找出台阶和孔口','Find the step and the opening'],['读直径标注','Read the diameter label']],
    dimensions:[['区分孔径与总长','Compare bore diameter and length'],['从左端面定位台阶','Locate the step from the left end'],['括号内为参考尺寸','Parentheses mark a reference dimension']]
  };
  const topics={projection:{draw:projection,parameter},views:{draw:orthographic,parameter},angles:{draw:angles,parameter},
    solids:{draw:solids},axon:{draw:axon,initial:300},dimensions:{draw:dimensions,parameter,initialTick:14}};
  for(const [id,spec] of Object.entries(topics))spec.caption=stage=>t(...captions[id][stage]);
  return timedFigures(topics,t,el(255,160,242,157,'url(#ma-aura)'));
}
