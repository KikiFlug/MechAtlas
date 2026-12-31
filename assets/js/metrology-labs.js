import {timedFigures} from './timed-figure.js?v=drawing-1';
import {boreReading} from './sleeve-labs.js';

// Deviations from 20.000 mm, in micrometres. Compare integer endpoints before formatting.
const span=20,uncertainty=3;
export function sizeState(v){
  const state=v<0?'below':v===0?'lower':v<span?'inside':v===span?'upper':'above';
  return {state,low:v-uncertainty,high:v+uncertainty};
}
export function fitState(lower,f){
  const min=-lower-span,max=span-lower;
  // Trace the two extreme pairs. This is not a statistical distribution of parts.
  const bore=span*f,shaft=lower+span*(1-f);
  return {min,max,bore,shaft,difference:bore-shaft,kind:min>=0?'clearance':max<=0?'interference':'transition'};
}
export function diameterSample(f){
  // Opposite points on a centred ellipse, semi-axes 10 and 8 mm.
  const angle=f*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
  const radius=1/Math.hypot(c/10,s/8);
  return {c,s,radius};
}
export function metrologyLabs({el,path,arrow,group,label,ice,warm,dark,end,steel,copper,t},parameter){
  const txt=(x,y,s,c=ice,n=18,anchor='middle')=>label(x,y,s,c,n,anchor);
  const dash=(d,c=ice)=>path(d,c,1.35,'none','stroke-dasharray="5 5"');
  const pt=(x,y,c=warm,r=5)=>el(x,y,r,r,c,dark,1.4);
  const rect=(x,y,w,h,fill,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.5,fill);
  const signed=v=>(v>0?'+':'')+v;
  const mm=v=>(v/1000).toFixed(3)+' mm';
  const um=v=>signed(v)+' μm';
  const bracket=(x1,x2,y,c)=>path('M'+x1+' '+(y-7)+'v14m0 -7H'+x2+'v-7m0 14v-7',c,2);
  const scale=v=>255+(v-10)*8;
  function limits(f,stage,v){
    const {state,low,high}=sizeState(v),x=scale(v);
    const stateName={below:t('低于下限','Below lower limit'),lower:t('恰在下限','At lower limit'),
      inside:t('在尺寸极限内','Within limits'),upper:t('恰在上限','At upper limit'),above:t('高于上限','Above upper limit')};
    const ticks=Array.from({length:51},(_,i)=>{
      const n=i-15,major=n%5===0;
      return path('M'+scale(n)+' 162v'+(major?14:6),ice,major?1.6:1)+
        (major?txt(scale(n),198,signed(n),n===v?warm:ice,15):'');
    }).join('');
    const band=rect(175,99,160,63,end)+path('M175 88V176M335 88V176',ice,2)+
      txt(255,137,'20 μm',ice,21)+path('M47 162H463',ice,1.6)+ticks;
    const reading=txt(255,29,mm(20000+v)+' · '+stateName[state],warm,20)+
      path('M255 42V51H'+x+'V64',warm,1.6)+arrow(x,64,x,92,warm,2.5,8);
    if(stage===2){
      const a=scale(low),b=scale(high);
      return band+reading+dash('M'+x+' 204V221',warm)+bracket(a,b,232,warm)+pt(a+(b-a)*f,232)+
        txt(255,274,t('不确定度示例','Example uncertainty')+' · ±3 μm',warm)+
        txt(255,307,mm(20000+low)+' … '+mm(20000+high),ice,18);
    }
    const start=stage===1?-5:0,scan=start+(span-2*start)*f,sx=scale(scan);
    const color=scan<0||scan>span?warm:ice;
    return band+reading+bracket(175,335,231,ice)+pt(sx,231,color,6)+
      txt(255,270,t('对照尺寸','Comparison size')+' · '+mm(20000+scan),color,19)+
      txt(255,306,stage?t('两端均包含在内','Both limits included'):t('允许范围','Allowed range')+' · 20.000 … 20.020 mm',ice,17);
  }

  function fit(f,stage,v){
    const {min,max,bore,shaft,difference,kind}=fitState(v,stage===1?1-f:f);
    const y=n=>177-n*1.52;
    const name={clearance:t('间隙配合','Clearance'),interference:t('过盈配合','Interference'),transition:t('过渡配合','Transition')};
    const zone=(x,lower,fill,at,side)=>{
      const top=y(lower+span),bottom=y(lower);
      return rect(x,top,92,bottom-top,fill)+
        txt(side,top+6,signed(lower+span),ice,16)+txt(side,bottom+6,signed(lower),ice,16)+
        path('M'+x+' '+y(at)+'h92',dark,3);
    };
    const bounds=min===0?t('最小差值为零','Minimum difference = 0'):max===0?t('最大差值为零','Maximum difference = 0'):
      t('孔减轴','Bore − shaft');
    const d=Math.round(difference*10)/10;
    return txt(255,27,name[kind]+' · '+min+' … '+max+' μm',warm,21)+
      dash('M79 177H431')+txt(255,49,t('偏差','Deviation')+' (μm)',ice,15)+
      zone(80,0,steel,bore,48)+zone(338,v,copper,shaft,464)+
      path('M172 '+y(bore)+'L338 '+y(shaft),warm,2.5)+pt(172,y(bore))+pt(338,y(shaft))+
      txt(126,268,t('孔','Bore'))+txt(384,268,t('轴','Shaft'))+
      txt(255,268,t('这对','Pair')+' '+um(d),warm,17)+txt(255,308,bounds,ice,18);
  }

  function texture(f){
    const form=u=>92-30*Math.sin(2*Math.PI*u);
    const fine=u=>9*Math.sin(34*Math.PI*u)+3*Math.cos(70*Math.PI*u);
    const trace=(left,width,y)=>Array.from({length:361},(_,i)=>{
      const u=i/360;
      return (i?'L':'M')+(left+width*u).toFixed(2)+' '+y(u).toFixed(2);
    }).join('');
    const x=49+412*f,centre=49+412*(.07+.86*f),start=(centre-49)/412-.07;
    const sample=u=>246+fine(start+.14*u)*2.5;
    const u=start+.14*f;
    return txt(255,26,t('整体轮廓','Overall profile'))+dash('M42 92H468')+
      path(trace(49,412,u=>form(u)+fine(u)),ice,2)+path(trace(49,412,form),warm,2.6)+
      rect(centre-28.84,44,57.68,96,'none',warm)+dash('M'+(centre-28.84)+' 140L49 208M'+(centre+28.84)+' 140L461 208',warm)+
      pt(49+412*u,form(u)+fine(u))+dash('M49 246H461')+path(trace(49,412,sample),ice,2.6)+pt(x,sample(f))+
      txt(255,314,t('细小纹理 · 局部放大','Fine texture · enlarged'),ice);
  }
  function roundness(f){
    const {c,s,radius}=diameterSample(f);
    const view=(cx,r)=>{
      const dx=9*r*c,dy=9*r*s;
      return el(cx,155,90,r===10?90:72,end,ice,2.2)+
        dash('M'+(cx-103)+' 155h206M'+cx+' 52v206')+
        path('M'+(cx-dx)+' '+(155+dy)+'L'+(cx+dx)+' '+(155-dy),warm,2.6)+
        pt(cx-dx,155+dy)+pt(cx+dx,155-dy)+pt(cx,155,ice,3.5)+txt(cx,293,(r*2).toFixed(2)+' mm',warm,22);
    };
    return txt(133,30,t('圆','Circle'))+txt(377,30,t('椭圆','Ellipse'))+view(133,10)+view(377,radius);
  }
  function square(f){
    // The bore stays fixed. Only the end face varies relative to its normal reference.
    const slope=.18*f,x=y=>386+(y-158)*slope;
    const wall=(a,b)=>path('M87 '+a+'H'+x(a)+'L'+x(b)+' '+b+'H87Z',ice,1.8,'url(#sl-hatch)');
    return txt(255,26,t('端面偏斜放大示意','End face · tilt exaggerated'))+
      wall(63,115)+wall(201,253)+dash('M49 158H466')+
      txt(188,148,t('孔的基准轴线','Datum axis'),ice,17)+
      dash('M386 42V272')+path('M369 158V141H386',ice,2)+
      path('M'+x(63)+' 63L'+x(115)+' 115M'+x(201)+' 201L'+x(253)+' 253',warm,4)+
      pt(x(63),63)+pt(x(253),253)+
      txt(255,306,t('与垂直方向的夹角','Tilt from square')+' · '+(Math.atan(slope)*180/Math.PI).toFixed(1)+'°',warm,20);
  }
  function gauge(f,stage,v){
    const {bore,difference}=boreReading(v);
    if(stage===2){
      const depth=83+144*f;
      const half=rect(50,89,210,34,'url(#sl-hatch)')+rect(50,202,210,34,'url(#sl-hatch)');
      return txt(155,35,t('改变测量深度','Change depth'))+txt(386,35,t('改变方向','Change direction'))+
        half+dash('M27 162.5H276')+path('M'+depth+' 123V202M'+depth+' 162.5H284',warm,3)+pt(depth,123)+pt(depth,202)+
        el(386,162.5,92,92,steel,ice,2)+el(386,162.5,61,61,dark,ice,1.6)+
        group('rotate('+(-90*f)+' 386 162.5)',path('M325 162.5H447',warm,3)+pt(325,162.5)+pt(447,162.5))+
        txt(255,301,t('单点读数','One reading')+' · '+mm(bore),warm,21);
    }
    const angle=n=>4*n;
    const ticks=Array.from({length:51},(_,i)=>{
      const n=i-15;
      return group('rotate('+angle(n)+' 128 154)',path('M128 62v'+(i%5?6:13),ice,i%5?1:2));
    }).join('');
    const graduations=[-10,0,10,20,30].map(n=>{
      const a=angle(n)*Math.PI/180;
      return txt(128+68*Math.sin(a),159-68*Math.cos(a),signed(n),ice,14);
    }).join('');
    const pointer=n=>group('rotate('+angle(n)+' 128 154)',arrow(128,162,128,104,warm,3,8)+pt(128,67,warm,4));
    const face=el(128,154,105,105,end,ice,2)+el(128,154,97,97,dark,ice)+ticks+
      graduations+pointer(v)+pt(128,154)+txt(117,220,um(v),warm,18);
    const row=(y,title,value)=>txt(371,y,title,ice,17)+txt(371,y+33,value,warm,23);
    const first=stage?19990:20000,compare=stage?difference:v;
    const x=n=>255+8*(n-20010);
    return face+row(75,stage?t('轴径','Shaft diameter'):t('标准环规','Master ring'),mm(first))+
      row(160,t('测得孔径','Measured bore'),mm(bore))+
      txt(371,251,(stage?t('孔减轴','Bore − shaft'):t('偏差','Deviation'))+'  '+um(compare),ice,18)+
      path('M55 291H455',ice,1.5)+bracket(x(first),x(bore),291,warm)+
      (compare?path('M'+x(first)+' 291H'+x(first+compare*f),warm,4):el(x(first),291,6+9*f,6+9*f,'none',warm,1.3))+
      pt(x(first+compare*f),291,warm,5)+
      txt(255,321,compare?(stage?t('轴径 → 孔径','Shaft → bore'):t('标准环规 → 孔径','Master ring → bore')):t('两值相同','Equal sizes'),ice,16);
  }
  const captions={
    limits:[['比较公差带的两个端点','Compare both ends of the tolerance zone'],['只比较尺寸值','Compare size values only'],['验收须按约定规则判断','Apply the agreed acceptance rule']],
    fit:[['从最紧的一对到最松的一对','From tightest to loosest'],['从最松的一对到最紧的一对','From loosest to tightest'],['一对读数与全部可能范围','One pair and the full range']],
    geometry:[['橙线表示大尺度变化','Orange shows the broad shape'],['转动测量方向，对比两点尺寸','Rotate the two-point measurement'],['先从孔建立基准轴线','Establish the axis from the bore']],
    gauge:[['标准环规对零 · 正值表示孔更大','Zero on the ring · positive means larger'],['比较同一位置的直径','Compare diameters at one section'],['复测位置示意，不生成新读数','Probe positions · no new readings']]
  };
  const topics={limits:{draw:limits,parameter},fit:{draw:fit,parameter},geometry:{draw:(f,s)=>[texture,roundness,square][s](f)},
    gauge:{draw:gauge,parameter}};
  for(const [id,spec] of Object.entries(topics))spec.caption=stage=>t(...captions[id][stage]);
  return timedFigures(topics,t,el(255,159,244,157,'url(#ma-aura)'));
}
