// Angles are counterclockwise from the right. SVG coordinates point downwards.
import {sliderState} from './transmission-labs.js?v=mechanisms-1';
const rad=Math.PI/180;
export function linkage(degrees){
  const a=(degrees%360)*rad,x=124+58*Math.cos(a),y=209-58*Math.sin(a);
  // Intersect the coupler and rocker circles, keeping the upper assembly branch.
  const dx=364-x,dy=209-y,d=Math.hypot(dx,dy);
  const u=(203**2-137**2+d*d)/(2*d),h=Math.sqrt(203**2-u*u);
  const cx=x+(dx*u+dy*h)/d,cy=y+(dy*u-dx*h)/d;
  return {x,y,cx,cy,angle:Math.atan2(209-cy,cx-364)/rad};
}

// Cycloidal rise and return with two constant-radius dwells. The roller centre
// follows the pitch curve. Offset it along the normal to get the actual profile.
export function camState(degrees){
  const a=degrees%360,segment=Math.floor(a/180),u=Math.min(1,(a%180)/108);
  const lift=35*(u-Math.sin(2*Math.PI*u)/(2*Math.PI));
  const r=78+(segment?35-lift:lift);
  const slope=(segment?-1:1)*35*(1-Math.cos(2*Math.PI*u))/(108*rad);
  const norm=Math.hypot(r,slope),x=11*slope/norm,y=-r+11*r/norm;
  return {r,x,y,slope,stage:segment*2+Number(u===1)};
}

function camOutline(){
  const points=[];
  for(let a=0;a<360;a++){
    const {x,y}=camState(a),c=Math.cos(a*rad),s=Math.sin(a*rad);
    points.push((x*c-y*s).toFixed(2)+' '+(x*s+y*c).toFixed(2));
  }
  return 'M'+points.join('L')+'Z';
}

// Spur gear section with sampled involute flanks. Root joins are simplified.
export function toothOutline(n,r){
  const alpha=25*rad,base=r*Math.cos(alpha),tip=r*(1+2/n),root=r*(1-2.5/n);
  const half=Math.PI/(2*n),step=2*Math.PI/n;
  const flank=Array.from({length:9},(_,i)=>{
    const rho=Math.max(root,base)+(tip-Math.max(root,base))*i/8;
    const a=Math.acos(base/rho);
    return [rho,half+Math.tan(alpha)-alpha-(Math.tan(a)-a)];
  });
  const point=(a,r)=>(r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2);
  const points=[];
  for(let i=0;i<n;i++){
    const theta=i*step+half;
    points.push(point(theta-flank[0][1],root));
    for(const [r,w] of flank)points.push(point(theta-w,r));
    points.push(point(theta,tip));
    for(const [r,w] of [...flank].reverse())points.push(point(theta+w,r));
    points.push(point(theta+flank[0][1],root),point(theta+step/2,root));
  }
  return 'M'+points.join('L')+'Z';
}

export function mechanismLabs({el,path,group,arrow,ice,warm,steel,end,dark,copper,label,t}){
  const white='#e4f6ff',dash='stroke-dasharray="5 5"';
  const text=(x,y,s,color=ice,n=19)=>label(x,y,s,color,n);
  const pin=(x,y)=>el(x,y,9,9,end,white,1.6)+el(x,y,3,3,ice,dark);
  const base=(x,y)=>path('M'+x+' '+y+'l-19 26h38Z',ice,1.5,end)+
    path('M'+(x-24)+' '+(y+27)+'h48m-37 0l-8 8m22 -8l-8 8m22 -8l-8 8',ice,2);
  const bar=(x,y,X,Y,c=steel)=>group('translate('+x+' '+y+') rotate('+Math.atan2(Y-y,X-x)/rad+')',
    path('M0 -9H'+Math.hypot(X-x,Y-y)+'a9 9 0 0 1 0 18H0A9 9 0 0 1 0 -9Z',white,1,c));
  const orbit=(x,y,r)=>el(x,y,r,r,'none','#78aac5',1.6);
  const motion=(art)=>'<g data-kinematic="">'+art+'</g>';
  const ticks=(x,y)=>path('M'+x+' '+y+'v16',ice,1.5);
  const outline=camOutline();
  const graph='M'+Array.from({length:181},(_,j)=>(278+j*1.16)+' '+(215-(camState(j*2).r-78)*3.4)).join('L');

  function rocker(a){
    const {x,y,cx,cy,angle}=linkage(a);
    return bar(x,y,cx,cy)+bar(124,209,x,y,copper)+bar(364,209,cx,cy)+
      pin(124,209)+pin(364,209)+pin(x,y)+pin(cx,cy)+
      text(255,316,t('摇杆与水平线夹角','Rocker angle from horizontal')+'  '+angle.toFixed(1)+'°',white);
  }
  function fourBar(a){
    return text(123,28,t('曲柄 · 整转','Crank · full turn'),warm)+
      text(367,28,t('摇杆 · 往复','Rocker · swings'))+
      orbit(124,209,58)+path('M68 193A58 58 0 0 1 111 152',warm,2.3)+
      arrow(78,173,70,186,warm,2.6,9)+
      path('M124 209H364','#7ca9c6',2,'none',dash)+base(124,209)+base(364,209)+
      text(244,277,t('固定机架','Fixed frame'))+motion(rocker(a));
  }
  function follower(a){
    const {r,x,y,stage}=camState(a),z=187-r;
    const state=[t('推程','Rise'),t('高位停歇','High dwell'),t('回程','Return'),t('低位停歇','Low dwell')][stage];
    const px=278+a*.58,py=215-(r-78)*3.4;
    return group('translate(137 187) rotate('+-a+')',
      '<use href="#ma-cam-body"/>'+el(0,0,45,45,end,dark)+path('M0 0V-53',warm,3)+el(0,-51,5,5,warm,dark))+
      pin(137,187)+path('M130 '+(z-67)+'h14V'+z+'h-14Z',white,1,steel)+
      el(137,z,11,11,copper,white,1.4)+el(137,z,4,4,dark,ice)+el(137+x,187+y,3,3,warm,dark)+
      path('M'+px+' 215V'+py,white,1.5,'none',dash)+el(px,py,6,6,warm,dark,1.5)+
      text(380,57,state,warm,21)+text(255,317,t('从动件升程','Follower displacement')+'  '+(r-78).toFixed(1)+' mm',white);
  }
  function cam(a){
    return '<defs><path id="ma-cam-body" d="'+outline+'" fill="'+steel+'" stroke="'+ice+'" stroke-width="2"/></defs>'+
      path('M117 29v31h10V29Z M147 29v31h10V29Z',ice,1.3,end)+
      path('M278 81V215H495',ice,1.6)+
      path(graph,ice,3)+path('M340.64 96H382.4M445.04 215H486.8',warm,4)+
      text(278,243,'0°')+text(382,243,'180°')+text(481,243,'360°')+
      text(382,274,t('凸轮转角','Cam angle'))+text(379,26,t('位移曲线','Displacement'))+motion(follower(a));
  }
  function slide(a,force){
    const {x,offset,arm,direction}=sliderState(a),s=125+4.8*x;
    const bx=125+67.2*Math.cos((a%360)*rad),by=166-offset*4.8;
    const block=path('M'+(s-31)+' 144h62v44h-62Z',white,1.4,steel);
    let art=block+bar(bx,by,s,166)+bar(125,166,bx,by,copper)+pin(125,166)+pin(bx,by)+pin(s,166);
    if(force){
      const nx=offset/42,ny=-Math.sqrt(1-nx*nx),fx=125+arm*4.8*nx,fy=166+arm*4.8*ny;
      const d='M'+(fx+70*ny)+' '+(fy-70*nx)+'L'+s+' 166';
      art+=arrow(486,166,s+35,166,warm,3,10)+path(d,dark,4)+path(d,ice,2,'none',dash)+
        path('M125 166L'+fx+' '+fy,warm,4)+el(fx,fy,4,4,warm,dark)+
        text(255,29,t('向左推滑块','Push slider left')+'  ·  '+t('力臂 ','Arm ')+arm.toFixed(1)+' mm',warm,21);
    }else{
      if(direction)art+=arrow(s-27*direction,108,s+27*direction,108,warm,3.5,10);
      art+=text(255,29,(direction?t('滑块','Slider')+(direction>0?' →':' ←'):t('瞬时静止','At rest'))+
        '  ·  '+t('距左端 ','From left ')+(x-28).toFixed(1)+' mm',warm,21);
    }
    return art;
  }
  function crank(a,force){
    return orbit(125,166,67.2)+base(125,166)+
      path('M215 139H439M215 193H439',ice,3)+path('M45 166H460','#729fb5',1.5,'none',dash)+
      path('M259.4 202V259M393.8 202V259',ice,1.5,'none',dash)+
      ticks(259.4,251)+ticks(393.8,251)+arrow(325,259,261,259,ice)+arrow(325,259,392,259,ice)+
      text(327,300,t('行程 ','Stroke ')+'28 mm')+motion(slide(a,force));
  }

  function pair(n,z,input,output,summary){
    const R=96,r=n*R/z,x=255-R,X=255+r;
    const wheel=(cx,radius,count,ratio,color)=>group('translate('+cx+' 139)',
      '<g data-spin="'+ratio+'">'+path(toothOutline(count,radius),white,.8,steel)+
      el(0,0,radius*.72,radius*.72,end,dark,1)+path('M0 0V'+(-radius*.79),color,3)+
      el(0,-radius*.79,4,4,color,dark,1.2)+'</g>'+
      el(0,0,radius,radius,'none',dark,1.4).replace('/>',' stroke-dasharray="4 3"/>')+
      el(0,0,radius*.49,radius*.49,dark,ice)+text(0,7,count,color,18));
    const rpm=v=>Number(Math.abs(v).toFixed(1))+' '+t('转/分','rpm');
    return text(255,22,t('外啮合 · 虚线为节圆','External mesh · Dashed pitch circles'))+
      wheel(x,r,n,-1,ice)+wheel(X,R,z,output/Math.abs(input),warm)+
      arrow(x-r-24,119,x-r-24,160,ice,3,9)+arrow(X+R+24,119,X+R+24,160,warm,3,9)+
      el(x+r,139,3,3,warm,dark)+
      text(124,270,t('主动','Input')+'  ↺ '+rpm(input))+text(385,270,t('从动','Output')+'  ↻ '+rpm(output),warm)+
      text(255,310,summary,warm,21);
  }
  const lab=(name,caption,draw,paint,step=36)=>({name,caption,draw,paint,min:0,step,unit:'°',initial:10});
  return {pair,topics:{
    'four-bar':lab(t('曲柄角','Crank angle'),t('铜色曲柄主动 · 机架两端固定','Copper crank drives the linkage · Two fixed pivots'),fourBar,rocker),
    cam:lab(t('凸轮转角','Cam angle'),t('橙色水平段为停歇 · 滚子保持接触','Orange plateaus show dwell · Roller kept in contact'),cam,follower),
    'slider-crank':lab(t('曲柄角','Crank angle'),t('曲柄逆时针转动 · 箭头表示滑块速度方向','Crank turns counterclockwise · Arrow shows slider motion'),a=>crank(a,false),a=>slide(a,false)),
    'dead-center':lab(t('偏离死点','From dead centre'),t('外力辅助偏转 · 虚线为作用线，橙线为力臂','Assisted turn · Dashed force line, orange moment arm'),a=>crank(a,true),a=>slide(a,true),3)
  }};
}
