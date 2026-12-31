import {materialTools} from '../material-tools.js';
import {mechanismLabs,linkage} from '../mechanism-labs.js';
import {conveyorLabs} from '../conveyor-labs.js';
import {transmissionArt} from '../transmission-labs.js';
import {componentLabs} from '../component-labs.js';
import {shaftLabs} from '../shaft-labs.js';
import {controlLabs} from '../control-labs.js';

// Presets are physical values. The URL stores the selected index, independently of time.
const presets={
  mechanisms:{'gear-mesh':[28,20,36],'gear-trains':[0,20,40]},
  design:{joints:[['平键','Key'],['螺栓','Bolt'],['定位','Stop']],
    lubrication:[['厚油膜','Thick film'],['薄油膜','Thin film']],
    'bearing-types':[['滚动','Rolling'],['滑动','Plain']],
    'spur-gears':[20,40],'belt-chain':[0,10,20],couplings:[['联轴器','Coupling'],['离合器','Clutch']],springs:[10,15,20]},
  control:{feedback:[88,100,112],loops:[10,25,40],model:[1,2],transfer:[1,2],response:[1,4,8],
    stability:[['衰减','Decay'],['偏差','Offset'],['发散','Growth']],pid:[1,4,8],'frequency-response':[.5,1,2]}
};
const choices={
  'gear-mesh':[0,0,0,0],'gear-trains':[1,2,0,1],'spur-gears':[0,1,1,1],springs:[0,2,2,1],
  'belt-chain':[0,1,0,2],feedback:[0,2,1,1],loops:[1,1,1,1],response:[1,1,2,1],pid:[1,1,1,1],
  model:[0,0,1,0],transfer:[0,0,1,1],stability:[0,1,2,1],couplings:[0,1,1,1]
};
const fmt=(id,v,t)=>Array.isArray(v)?t(...v):({
  'gear-mesh':v+t(' 齿',' teeth'),'spur-gears':v+t(' 齿',' teeth'),'gear-trains':v+' rpm',
  'belt-chain':v+'%',springs:v+' mm',feedback:(v/100).toFixed(2)+' m/s',loops:'−'+(v/100).toFixed(2)+' m/s',
  model:'J = '+v+' kg·m²',transfer:'× '+v,response:'τ = '+v+' s',pid:'Kp = '+v,'frequency-response':v+' Hz'
})[id];

// Reuse the same spin ratios and surface travel as the original course animations.
function rotate(svg,f){
  const angle=360*f;
  return svg.replace(/data-spin="([^"]+)"/g,(_,k)=>'transform="rotate('+angle*k+')"')
    .replace(/data-travel="([^"]+)"/g,(_,r)=>'stroke-dashoffset="'+(-2*Math.PI*f*r)+'"');
}
export function diagrams(course){
  const variants=presets[course];
  const initial=(id,q)=>({
    frame:({'dead-center':0,springs:100,'four-bar':20,'slider-crank':20,cam:20,loops:100,
      stability:75,feedback:100,'bearing-loads':50,couplings:84}[id]??55),
    value:choices[id]?.[q]??0
  });
  // Keep comparisons available while practising. Some prompts specify a
  // measurement or change the kind of drawing and must retain that example.
  const options=(id,value,t,btn,view,q)=>{
    if(view==='speak'&&(['gear-mesh','joints','couplings','bearing-types','feedback','stability'].includes(id)||
      (id==='belt-chain'&&q===2)||(id==='pid'&&q===2)))return '';
    return (variants[id]||[]).map((v,i)=>
    btn('variant-'+i,fmt(id,v,t),'','aria-pressed="'+(i===value)+'"')).join('');
  };
  function draw(id,frame,value,t,view='explore',q=0){
    const tools={...materialTools(t),t},f=frame/100,training=view==='speak',s=training?Math.min(q,2):0;
    const {path,group,el,arrow,label,shaft,box,steel,end,dark,copper,ice,warm}=tools;
    const v=variants[id]?.[value],dash='stroke-dasharray="6 6"';
    const text=(x,y,str,c=ice,n=21)=>label(x,y,str,c,n);
    const pin=(x,y)=>el(x,y,15,15,end,ice,2)+el(x,y,7,7,steel);
    const trace=fn=>Array.from({length:161},(_,i)=>(i?'L':'M')+fn(i/160).join(' ')).join('');
    const title=str=>text(255,35,str);
    const footer=str=>text(255,305,str,warm);
    if(course==='mechanisms'){
      const mech=mechanismLabs(tools),moving=mech.topics[id];
      if(moving)return moving.draw(Math.round(moving.step*10*f));
      if(id==='gear-mesh'&&training&&q===3)return rotate(mech.pair(14,28,-480,240,t('滚筒周长','Circumference')+' · 125 mm'),f);
      if(id==='gear-mesh')return rotate(conveyorLabs({...tools,pair:mech.pair})[id].draw(v),f);
      if(id==='gear-trains')return rotate(transmissionArt(tools).planets(v),f);
      if(id==='analysis'){
        const point=u=>{const {x,y,cx,cy}=linkage(u*360);return [(x+cx)/2,(y+cy)/2]};
        const {x,y,cx,cy}=linkage(f*360);
        return title(t('连杆中点轨迹','Path of the coupler midpoint'))+
          box(88,243,310,18)+path('M97 243L124 209L151 243ZM337 243L364 209L391 243Z',ice,2,end)+
          path('M124 209L'+x+' '+y,warm,18)+path('M'+x+' '+y+'L'+cx+' '+cy+'L364 209',ice,14)+
          pin(124,209)+pin(x,y)+pin(cx,cy)+pin(364,209)+path(trace(point),dark,5)+path(trace(point),warm,3,'none',dash)+
          el(...point(f),8,8,warm,dark,2)+footer(t('曲柄转角 ','Crank angle ')+Math.round(f*360)+'°');
      }
      if(id==='mobility'){
        const x=68+268*f;
        return title(t('水平导轨','Horizontal guide'))+box(44,210,410,30)+box(44,94,410,19)+
          box(x,122,100,88,8)+pin(x+50,165)+path('M118 239V264M386 239V264',ice,2)+
          arrow(118,254,x+50,254,warm,3)+footer('x = '+frame+' mm');
      }
      const pivot=id==='joints',x=pivot?241:255,y=223,a=(f-.5)*134;
      return title(pivot?t('销轴连接','Pin joint'):t('固定支点','Fixed pivot'))+
        (pivot?group('translate(241 164) rotate(165)',box(0,-13,159,33)):
          box(84,244,336,22)+path('M202 244L235 190H275L308 244Z',ice,2,end))+
        path(trace(u=>[x+148*Math.sin((u-.5)*2.339),y-148*Math.cos((u-.5)*2.339)]),ice,2,'none',dash)+
        group('translate('+x+' '+y+') rotate('+a+')',
          path('M-15 0V-148H15V0Z',warm,2,copper)+pin(0,-148))+pin(x,y)+
        footer(t('相对竖直方向 ','From vertical ')+Math.round(a)+'°');
    }
    if(course==='design'){
      const lab=componentLabs(tools).topics[id];
      if(lab)return lab.draw(f,training?s:value,v);
      if(id==='bearing-loads')return shaftLabs(tools)[id].draw(Math.round(90*f));
      const drive=transmissionArt(tools);
      if(id==='spur-gears')return rotate(drive.spur(v),f);
      if(id==='belt-chain'){
        if(training&&q===2){
          const chain='M125 85H385a75 75 0 0 1 0 150H125a75 75 0 0 1 0-150Z';
          const sprocket=x=>group('translate('+x+' 160) rotate('+(360*f)+')',
            el(0,0,75,75,steel,ice,2)+el(0,0,61,61,end)+pin(0,0)+path('M0 -16V-64',warm,5));
          return title(t('等齿数链轮示意','Equal sprockets'))+sprocket(125)+sprocket(385)+
            path(chain,warm,11,'none','stroke-dasharray="16 5" stroke-dashoffset="'+(-f*150*Math.PI)+'"')+arrow(202,61,305,61);
        }
        return rotate(drive.belt(v),f);
      }
      if(id==='design-checks'){
        // Simply supported span, central point load. Cubic deflection on each half.
        const height=77*f;
        const bend=trace(u=>{const a=Math.min(u,1-u);return [70+370*u,128+height*a*(3-4*a*a)]});
        return title(t('简支梁 · 变形放大','Simply supported beam · Exaggerated'))+
          path('M70 130L43 170H97ZM440 130L413 170H467Z',ice,2,end)+el(440,182,11,11,steel)+
          path('M30 170H110M400 194H480',ice,3)+path('M70 128H440',ice,2,'none',dash)+
          path(bend,ice,12)+
          (f?arrow(255,85-49*f,255,117+height,warm,4):'')+footer(t('相对载荷 ','Relative load ')+frame+'%');
      }
      if(id==='lubrication'){
        const y=value?146:116;
        return title(t('滑动表面 · 剖面示意','Sliding surfaces · Section'))+
          path('M60 '+y+'H450V195H60Z',ice,1,'#38b8e588')+
          group('translate('+(f*40-20)+' '+y+')',box(56,-51,398,51)+
            Array.from({length:12},(_,i)=>path('M'+(56+33*i)+' 0l17 23 16 -23',ice,1,end)).join(''))+
          box(60,195,390,56)+Array.from({length:12},(_,i)=>path('M'+(60+32*i)+' 195l16 -25 16 25',ice,1,end)).join('')+
          arrow(175,53,323,53,warm,3)+footer(t('润滑油膜','Oil film'));
      }
      const crack=id==='fatigue';
      return title(crack?t('轴肩 · 裂纹扩展示意','Shoulder · Crack growth'):t('轮毂沿轴移动','Hub moves along the shaft'))+
        shaft(47,166,136,78)+shaft(183,166,268,43)+
        (crack?path('M187 123l8 '+(8*f)+' -13 '+(18*f)+' 8 '+(9*f)+' -10 '+(27*f),dark,5)+
          arrow(265,61,195,116,warm,3)+footer(t('反复受载','Repeated loads')):
          shaft(183+152*(1-f),166,99,89,copper)+shaft(282+152*(1-f),166,17+152*f,43)+
          arrow(353,57,190,57,warm,3)+footer(t('轴肩定位','Shoulder stop')));
    }
    const lab=controlLabs(tools).topics[id];
    if(lab){
      const stage=id==='stability'?value:training&&q<3?s:id==='pid'?1:0;
      const biased=id==='feedback'&&stage===2;
      const caption=biased?text(255,230,t('读数偏高 0.10 m/s','Bias +0.10 m/s'),warm,16):'';
      return lab.draw(f,stage,biased?104:v)+caption;
    }
    if(id==='model'){
      const angle=2*f*f/v;
      return title(t('驱动力矩 3 N·m · 阻力矩 2 N·m','Drive 3 N·m · Resistance 2 N·m'))+
        el(255,164,94,94,steel,ice,2)+el(255,164,74,74,end)+
        group('translate(255 164) rotate('+angle*180/Math.PI+')',path('M0 0V-73',warm,5))+pin(255,164)+
        path('M134 165A121 121 0 0 1 213 51',warm,4)+arrow(204,55,216,50,warm,4)+
        path('M376 165A121 121 0 0 0 297 51',ice,3)+arrow(306,55,294,50,ice,3)+
        footer('α = '+1/v+' rad/s²     ω = '+(2*f/v).toFixed(2)+' rad/s');
    }
    if(id==='transfer'){
      const X=60+390*f,Y=256-55*v*(1-Math.exp(-5*f));
      return title(t('单位阶跃输入','Unit step input'))+arrow(45,90,111,90)+
        path('M113 61H249V118H113ZM309 61H388V118H309Z',ice,2,dark)+
        text(181,97,'1 / (s + 1)')+arrow(249,90,307,90)+text(349,97,'× '+v)+arrow(388,90,459,90)+
        path('M60 133V256H453',ice,2)+path(trace(u=>[60+390*f*u,256-55*v*(1-Math.exp(-5*f*u))]),warm,3)+
        el(X,Y,6,6,warm)+footer('t = '+(5*f).toFixed(2)+' s     y = '+((256-Y)/55).toFixed(2));
    }
    const w=2*Math.PI*v,lag=Math.atan(w*.25),gain=Math.cos(lag);
    const line=(a,phase,c)=>{const at=u=>[42+426*u,161-88*a*Math.sin(w*2*u-phase)];
      return path(trace(at),c,3)+el(...at(f),6,6,c)};
    return text(130,36,t('输入','Input'))+text(380,36,t('输出','Output'),warm)+
      path('M42 161H468',ice,1,'none',dash)+line(1,0,ice)+line(gain,lag,warm)+
      footer(t('幅值比 ','Gain ')+gain.toFixed(2)+t('    滞后 ','    Lag ')+Math.round(lag*180/Math.PI)+'°');
  }
  return {draw,initial,options,progress:(_id,f)=>f+'%',reading:(id,v,fallback,integer)=>integer(v,0,(variants[id]?.length||1)-1,fallback)};
}
