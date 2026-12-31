// One manual playback pass, sampled at 50 positions per second. Angles here
// are measured clockwise in the screen plane. Rates are illustrative.
import {timedFigures} from './timed-figure.js?v=electrical-1';
const rad=Math.PI/180;
export function rolling(angle){
  // Fixed outer race. At both contacts the relative tangential speed is zero.
  return {orbit:angle*64/164,spin:-angle*64/36};
}
export function wormState(f){
  return {worm:360*f,wheel:9*f,pitch:2*Math.PI*91/40};
}
export function clutchState(f){
  // Constant input. Output accelerates uniformly during slip, then coasts
  // under a resisting load after release. Integrate speed for continuous phase.
  const u=Math.max(0,Math.min(.35,f-.2)),v=Math.max(0,f-.8);
  const speed=f===1?0:u/.35-v/.2;
  const turns=u*u/.7+Math.max(0,f-.55)-v*v/.4;
  return {input:f*720,output:turns*720,speed:Math.max(0,speed),
    gap:Math.max(0,1-f/.2,(f-.8)/.2)*42,stage:f<.2?0:f<.55?1:f<=.8?2:3};
}
export function springState(target,f){
  const x=target*f;
  return {x,force:2*x,energy:x*x/1000};
}

export function componentLabs({t,label,el,shaft,path,arrow,group,box,steel,copper,dark,ice,warm,end}){
  const white='#e6f5ff',dash='stroke-dasharray="5 5"';
  const text=(x,y,s,c=ice,n=19)=>label(x,y,s,c,n);
  const circle=(x,y,r,fill=end,c=white,w=1)=>el(x,y,r,r,fill,c,w);
  const spin=(x,y,a,body)=>group('translate('+x+' '+y+') rotate('+a+')',body);
  const leader=d=>path(d,dark,4)+path(d,ice,1.6);
  const glow=el(250,160,242,157,'url(#ma-aura)');
  const number=x=>Number(x.toFixed(1));
  const mark=(r,c=warm)=>path('M0 0V-'+r,dark,6)+path('M0 0V-'+r,c,3)+circle(0,-r,5,c,dark);
  const pivot=circle(0,0,7,dark,ice,1.5);
  const bolts=(n,r)=>Array.from({length:n},(_,i)=>spin(0,0,360*i/n,circle(0,-r,8,dark,'#cadaec')+circle(0,-r,5,end))).join('');
  function key(f){
    const angle=f*180;
    const hub=circle(0,0,117,steel)+circle(0,0,103,end)+bolts(8,86)+
      circle(0,0,63,steel,dark,3)+path('M-17 -78H17V-49H-17Z',dark,2,copper)+
      path('M-17 -61V-49M17 -77V-64',warm,4)+mark(37,ice)+pivot;
    return spin(155,158,angle,hub)+
      text(384,48,t('平键侧面传力','Key side contact'),warm,20)+
      path('M307 93H457V151H397V124H367V151H307Z',white,1,end)+
      path('M307 156H367V181H397V156H457V208H307Z',white,1,steel)+
      path('M367 129H397V181H367Z',dark,2,copper)+
      arrow(325,167,362,167,dark,4,10)+arrow(402,141,439,141,warm,4,10)+
      text(382,84,t('轮毂','Hub'))+text(382,232,t('轴','Shaft'))+
      text(255,311,t('轴与轮毂同步转动','Shaft and hub turn together')+'  ·  '+number(angle)+'°',white,20);
  }
  function preload(f){
    const y=218-16*f,top=82+12*f,mid=(y+top)/2,h=(y-top)/2;
    const plate=(x,w)=>box(x,top,w,h-1,1)+box(x,mid+1,w,h-1,1);
    return path('M77 82H312M77 218H312',ice,1.5,'none',dash)+
      plate(80,93)+plate(217,93)+path('M80 '+mid+'H173M217 '+mid+'H310',warm,1+5*f)+
      path('M177 '+top+'H213V'+(264+20*f)+'H177Z',white,1,copper)+
      box(146,top-32,98,32,5)+
      Array.from({length:15},(_,i)=>264+20*f-2-i*5).filter(row=>row>y+5)
        .map(row=>path('M178 '+row+'l34 -5',dark,1.6)).join('')+
      box(145,y,100,32,4)+
      path('M195 '+(top+8)+'V'+(top+32+24*f)+'M195 '+(top+8)+'h11M195 '+(top+32+24*f)+'h11',dark,2.5)+
      (f?arrow(113,30,113,35+44*f,warm,4,10)+arrow(113,273,113,268-44*f,warm,4,10):'')+
      leader('M213 '+(top+23)+'H326L341 88H476')+text(408,78,f?t('螺栓受拉','Bolt tension'):t('尚未拧紧','Not tightened'),warm)+
      leader('M290 '+mid+'H472')+text(407,mid-10,t('接合面','Joint face'))+
      text(405,223,t('零件受压','Clamping'))+
      path('M332 239H478',dark,12)+path('M332 239h'+146*f,warm,8)+
      text(255,312,t('拧紧螺母 · 变形放大','Tightening the nut · Deformation enlarged'),white,18);
  }
  function locate(f){
    const x=199-71*f;
    return shaft(39,167,89,66)+shaft(128,167,333,40)+
      path('M'+x+' 66h224v61h-224Z',ice,1.4,end)+
      path('M'+x+' 107h224v20h-224Z',dark,1,dark)+
      path('M138 110H348V137H138Z',dark,1.6,copper)+
      path('M'+x+' 207h224v61h-224Z',ice,1.4,end)+
      path('M24 167H485',dark,2,'none',dash)+
      path('M128 100V127M128 207V233',warm,4)+
      text(84,45,t('轴肩','Shoulder'),warm)+leader('M82 54L128 99')+
      (f<1?arrow(x+162,43,x+75,43,warm,3,10):'')+
      text(255,306,t('轴肩限制向左移动','Shoulder limits travel to the left'),white,20);
  }
  function bearing(f,stage){
    const angle=360*f;
    if(stage===1){
      return circle(154,157,122,steel)+circle(154,157,107,copper)+circle(154,157,91,'#48bfd8',dark)+
        spin(146,169,angle,circle(0,0,71,end,dark,2)+mark(54)+pivot)+
        leader('M187 157H309L337 82H461')+text(399,72,t('轴颈','Journal'),warm)+
        leader('M239 182H461')+text(400,171,t('油膜','Oil film'))+
        leader('M211 239L310 261H460')+text(399,250,t('轴瓦','Bushing'))+
        text(255,313,t('油膜厚度放大','Film thickness exaggerated'),white);
    }
    const {orbit,spin:turn}=rolling(angle);
    const balls=Array.from({length:12},(_,i)=>{
      const a=(orbit+30*i)*rad;
      return spin(154+82*Math.sin(a),157-82*Math.cos(a),turn,
        circle(0,0,18,i?steel:copper,dark)+path('M0 0V-14',dark,3)+circle(0,-12,3,dark,dark));
    }).join('');
    return circle(154,157,119,steel)+circle(154,157,100,dark,ice)+
      path('M144 41H164V53H144Z',dark,1,copper)+
      spin(154,157,angle,circle(0,0,64,steel)+circle(0,0,42,end)+mark(55)+pivot)+balls+
      (stage===2?arrow(154,14,154,33,warm,4,10)+
        text(385,73,t('径向载荷','Radial load'),warm,21)+text(385,140,t('转速与寿命','Speed and life'))+
        text(385,206,t('润滑条件','Lubrication'))+text(255,311,t('轴径只是选型条件之一','Shaft size is one selection factor'),white):
        text(388,58,t('外圈固定','Fixed outer ring'))+text(388,112,t('内圈转角','Inner ring'))+
        text(388,143,number(angle)+'°',warm,24)+text(388,204,t('滚珠公转角','Ball orbit'))+
        text(388,236,number(orbit)+'°',warm,24)+
        text(255,311,t('观察铜色滚珠的自转和公转','Watch the copper ball spin and orbit'),white));
  }

  // One start, forty teeth. A projected helical ridge moves by one circular
  // pitch per revolution. Use the same pitch for the tooth spacing.
  const teeth=Array.from({length:40},(_,i)=>spin(0,0,i*9+4.5,
    path('M-5 -85L-3 -97H3L5 -85',white,1,steel))).join('');
  function worm(f,stage){
    const w=wormState(f);
    let thread='';
    for(let j=-8;j<=8;j++){
      const x=150+(j+f)*w.pitch;
      const d='M'+(x-5)+' 55q-3 25 5 54';
      thread+=path(d,dark,8)+path(d,warm,5)+path(d,white,1);
    }
    return spin(150,200,w.wheel,teeth+circle(0,0,86,steel)+circle(0,0,72,end)+
      bolts(6,55)+circle(0,0,31,steel)+mark(80)+pivot)+
      shaft(14,82,269,24,steel,.24)+
      '<defs><clipPath id="ma-worm-window"><rect x="42" y="53" width="216" height="56"/></clipPath></defs>'+
      '<g clip-path="url(#ma-worm-window)">'+thread+'</g>'+
      path('M39 82H260',dark,1,'none',dash)+arrow(106,31,194,31,warm,3,10)+
      (stage===2?el(150,106,28,13,'#ff8a394d',warm,2):'')+
      spin(381,85,w.worm,circle(0,0,46,steel)+circle(0,0,36,end)+mark(32)+pivot)+
      text(382,161,t('蜗杆','Worm')+'  '+number(w.worm)+'°',ice,20)+
      text(381,209,t('蜗轮','Wheel')+'  '+number(w.wheel)+'°',warm,22)+
      text(381,251,t('前进','Advance')+'  '+Number(f.toFixed(2))+' '+t('齿距','pitch'),white,18)+
      text(255,320,[t('单头蜗杆 · 蜗轮 40 齿','One start · 40 wheel teeth'),
        t('一整转推动一个齿距','One turn advances one tooth pitch'),
        t('齿面相对滑动 · 摩擦生热','Sliding tooth surfaces generate frictional heat')][stage],stage===2?warm:ice,18);
  }

  function couplings(f,stage){
    const clutch=stage!==0;
    const {input,output,speed,gap,stage:mode}=clutchState(f);
    const delta=clutch?gap:0,b=clutch?output:input;
    const left=255-delta/2,right=255+delta/2;
    const state=[t('分离','Open'),t('滑摩','Slipping'),t('同步','Locked'),f===1?t('输出停止','Output stopped'):t('分离减速','Coasting')];
    // Through bolts share the flange angle. Only their projected ends extend
    // beyond the flange, with the shaft hiding the rear pair near the axis.
    const hardware=Array.from({length:4},(_,i)=>{
      const a=(input+i*90)*rad,y=106-46*Math.cos(a);
      if(Math.sin(a)<0&&Math.abs(y-106)<26)return '';
      return box(211,y-5,10,10,1)+box(289,y-5,10,10,1);
    }).join('');
    const disc=(x,a,color)=>spin(x,222,a,circle(0,0,44,steel)+circle(0,0,35,end)+mark(30,color)+pivot);
    const face=(x,a,c)=>path('M'+x+' '+(106-52*Math.cos(a*rad))+'h29',dark,7)+
      path('M'+x+' '+(106-52*Math.cos(a*rad))+'h29',c,3);
    return text(255,26,clutch?state[mode]:t('联轴器 · 持续连接','Coupling · Always connected'),warm,21)+
      shaft(39,106,left-66,23)+shaft(right+29,106,442-right,23)+
      path('M'+(left-33)+' 47h33v118h-33Z M'+right+' 47h33v118h-33Z',white,1,steel)+
      (clutch?path('M'+(left-3)+' 48v116M'+(right+3)+' 48v116',mode===1?'#ff8248':dark,5):
        hardware)+
      face(left-31,input,ice)+face(right+2,b,warm)+
      path('M21 106H491',dark,1.5,'none',dash)+
      disc(106,input,ice)+disc(404,b,warm)+
      text(106,297,t('输入','Input')+'  100%')+
      text(404,297,t('输出','Output')+'  '+Math.round((clutch?speed:1)*100)+'%',warm)+
      (stage===2?text(255,193,mode===1?t('滑摩生热','Slip heating'):t('无滑摩生热','No slip heating'),mode===1?warm:ice,17):'')+
      text(255,226,clutch?t('转速差','Speed gap'):t('同速转动','Same speed'),white)+
      (clutch?text(255,255,Math.round((1-speed)*100)+'%',mode===1?warm:ice,22):'');
  }

  function spring(target,f){
    const {x,force,energy}=springState(target,f),right=413-6*x,step=(right-103)/8;
    const wire=(d,back)=>path(d,dark,12)+path(d,back?'#527898':'#9cc9e6',9)+path(d,back?'#6a9fc2':white,2);
    let back='',front='';
    for(let i=0;i<8;i++){
      const a=103+i*step,b=a+step/2;
      back+=wire('M'+a+' 101C'+(a-9)+' 115 '+(b-10)+' 187 '+b+' 197',true);
      front+=wire('M'+b+' 197C'+(b+11)+' 191 '+(a+step+12)+' 107 '+(a+step)+' 101',false);
    }
    return path('M413 54V224',ice,1.4,'none',dash)+
      path('M'+right+' 68H413M'+right+' 58V78M413 58V78',ice,2)+
      text(255,33,t('压缩量','Compression')+'  '+number(x)+' mm',white,22)+
      back+front+box(85,82,15,134,3)+box(right,82,15,134,3)+
      (x?arrow(76,149,64-force,149,warm,4,10)+arrow(right+23,149,right+35+force,149,warm,4,10):'')+
      text(255,263,t('恢复力','Restoring force')+'  '+number(force)+' N',warm,23)+
      text(255,302,t('储能','Stored energy')+'  '+energy.toFixed(3)+' J',ice,21);
  }

  const topics={
    joints:{draw:(f,s)=>[key,preload,locate][s](f),
      caption:s=>[t('转矩通过键的侧面传递','Torque passes through the sides of the key'),
        t('螺栓伸长 · 接合面压紧','Bolt stretches · Joint faces clamp together'),
        t('纵剖面 · 键不承担轴向定位','Section · The key does not locate the hub axially')][s]},
    'bearing-types':{draw:bearing,caption:s=>s===1?t('轴颈相对轴瓦滑动','Journal slides relative to the bushing'):
      t('外圈静止 · 理想纯滚动','Stationary outer ring · Ideal rolling')},
    'worm-drive':{draw:worm,caption:()=>t('箭头表示螺旋齿沿轴向的表观移动','Arrow shows the apparent advance of the thread')},
    couplings:{draw:couplings,caption:s=>s===0?t('两端从同一方向观察','Both ends viewed in the same direction'):
      t('以输入转速为基准 · 分离后输出端带载减速','Relative to input speed · Output slows under load after release')},
    springs:{initial:300,control:{min:10,max:20,offset:0,unit:' mm',title:()=>t('目标压缩量','Target compression')},
      draw:(f,s,target)=>spring(target,f),caption:()=>t('刚度 2 N/mm · 箭头为弹簧对端板的力','Rate 2 N/mm · Arrows show forces on the plates')}
  };

  return timedFigures(topics,t,glow);
}
