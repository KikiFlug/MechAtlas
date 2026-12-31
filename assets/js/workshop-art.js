import {zones,measures} from './workshop-model.js';

const steel='url(#wk-metal)',face='url(#wk-face)',bronze='url(#wk-brass)',blue='#92e1ff',orange='#ffb16e',ice='#d7eeff',ink='#0a2133';
const path=(d,stroke=blue,w=2,fill='none',extra='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="${fill}" stroke-linejoin="round" ${extra}/>`;
const label=(x,y,msg,c=ice,size=19,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="${anchor}">${msg}</text>`;
const rect=(x,y,w,h,fill,stroke='none',r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
const ellipse=(x,y,a,b,fill,stroke=ice)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const dashed='stroke-dasharray="6 5"';
function arrow(x,y,u,v,c=orange,w=3){
  const a=Math.atan2(v-y,u-x)*180/Math.PI;
  return path(`M${x} ${y}L${u} ${v}`,c,w)+`<path d="M0 0L-11 -5V5Z" fill="${c}" transform="translate(${u} ${v}) rotate(${a})"/>`;
}
function cylinder(x,end,y,r,paint=steel){
  const a=r*.26;
  return path(`M${x} ${y-r} H${end} V${y+r} H${x} C${x-a*1.4} ${y+r} ${x-a*1.4} ${y-r} ${x} ${y-r}Z`,ice,1.5,paint)+ellipse(end,y,a,r,face);
}
function dim(x,y,r,value){
  return path(`M${x-34} ${y-r}h47m-47 ${r*2}h47`,blue,1.4)+
    arrow(x,y-r-28,x,y-r,blue,2)+arrow(x,y+r+28,x,y+r,blue,2)+label(x+7,y+6,value,blue,18,'start');
}
const defs=`<defs>
  <linearGradient id="wk-metal" x2="0" y2="1"><stop stop-color="#6589a8"/><stop offset=".11" stop-color="#e8f6ff"/><stop offset=".31" stop-color="#9bbad5"/><stop offset=".53" stop-color="#385b7c"/><stop offset=".63" stop-color="#476e8d"/><stop offset=".78" stop-color="#c3dcf4"/><stop offset="1" stop-color="#406081"/></linearGradient>
  <linearGradient id="wk-face" x2=".75" y2="1"><stop stop-color="#d6f2ff"/><stop offset=".38" stop-color="#7194b6"/><stop offset=".67" stop-color="#1b3653"/><stop offset="1" stop-color="#6290ad"/></linearGradient>
  <linearGradient id="wk-brass" x2="0" y2="1"><stop stop-color="#ffcb89"/><stop offset=".35" stop-color="#b16431"/><stop offset=".72" stop-color="#ffaf65"/><stop offset="1" stop-color="#87402b"/></linearGradient>
  <pattern id="wk-hatch" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 9L9 0" stroke="#d6efff" opacity=".53"/></pattern>
  <pattern id="wk-lathe" width="5" height="8" patternUnits="userSpaceOnUse"><path d="M1 0v8" stroke="#10293e" opacity=".35"/></pattern>
</defs>`;
function material(s,m,t){
  const specimen=(y,txt,delta)=>{
    const end=404+delta*410;
    return label(48,y-49,txt,ice,20,'start')+label(552,y-49,'+'+delta.toFixed(3)+' mm',orange,19,'end')+
      cylinder(58,end,y,28)+rect(45,y-35,22,70,face,ice,2)+rect(45,y-35,22,70,'url(#wk-hatch)')+
      path(`M404 ${y-37}v74`,ink,2,'none',dashed)+path(`M404 ${y-47}v94`,blue,1.5,'none',dashed)+
      arrow(end+12,y,end+32+s.pull*1.65,y)+label(end+27,y-11,'F',orange,17);
  };
  return specimen(93,t(['钢','Steel'])+' · 210 GPa',m.steel)+specimen(222,t(['铝合金','Aluminium alloy'])+' · 70 GPa',m.al)+
    label(300,300,t(['虚线为原端面 · 伸长量放大','Dashed line = original end · extension enlarged']),blue,17);
}
function chuck(){
  return rect(23,65,56,184,steel,ice,5)+ellipse(78,157,16,91,face)+
    rect(69,80,49,29,face,ice,2)+rect(69,205,49,29,face,ice,2);
}
function process(s,m,t){
  const r=[67,54,48,48][s.stage],x=451;
  let drawing=label(300,34,t([
    ['圆棒毛坯','Round bar stock'],['粗车 · 预留精加工余量','Rough turn · leave finishing stock'],
    ['精加工 · 达到目标外径','Finish to target diameter'],['检验 · 多处测量','Inspect at several sections']
  ][s.stage]),ice,21);
  drawing+=cylinder(97,x,157,r)+path('M53 157H485',ink,1.5,'none','stroke-dasharray="18 5 4 5"');
  if(s.stage<2)drawing+=rect(97,157-r,x-97,2*r,'url(#wk-lathe)')+
    path('M92 109H456M92 205H456',orange,2.5,'none',dashed);
  if(s.stage===1||s.stage===2)drawing+=chuck();
  if(s.stage===3){
    for(const q of [145,277,409]){
      drawing+=path('M'+q+' 109v96',blue,2,'none',dashed)+arrow(q,74,q,107,orange)+arrow(q,240,q,207,orange);
    }
  }
  return drawing+dim(495,157,r,'Ø'+m.diameter.toFixed(1))+
    label(300,291,t(['单边余量','Radial stock'])+'  '+m.allowance.toFixed(2)+' mm',orange);
}
function turning(s,m,t){
  const r=67-s.cut*.76;
  return chuck()+cylinder(103,320,157,67)+cylinder(323,447,157,r)+
    rect(323,157-r,124,2*r,'url(#wk-lathe)')+
    path('M111 157H476',ink,1.5,'none','stroke-dasharray="18 5 4 5"')+
    path('M322 90H452M322 224H452',blue,1.5,'none',dashed)+
    path(`M322 ${157-r}l16 -57 26 -16 19 17 -38 42Z`,ice,1.5,face)+
    path(`M321 ${157-r}l5 -25 21 10Z`,orange,1.5,bronze)+
    path(`M320 ${153-r}q-20 -13 -9 -31t-8 -15q-16 8 -6 15`,orange,4)+
    arrow(466,58,395,58,orange)+label(430,40,t(['进给','Feed']),orange,17)+
    path('M174 80C222 53 240 256 174 236',blue,3)+arrow(184,238,171,235,blue)+
    label(177,52,s.rpm+' r/min',blue)+dim(494,157,r,'Ø'+m.diameter.toFixed(1))+
    label(308,288,'Ø36 − 2 × '+(s.cut/10).toFixed(1)+' = Ø'+m.diameter.toFixed(1)+' mm',orange,20);
}
function fits(s,m,t){
  const px=n=>225+n*6.2;
  const band=(y,key,lo,hi,v,c)=>label(25,y+7,key,ice,18,'start')+rect(px(lo),y-13,px(hi)-px(lo),26,c+'32',c,3)+
    path(`M${px(v)} ${y-19}v38`,c,4)+ellipse(px(v),y,5,5,c);
  const [lo,hi]=zones[s.fit];
  const radius=35-m.gap*.48;
  return label(26,24,t(['相对 Ø30 mm 的偏差','Deviation from Ø30 mm'])+'  (μm)',ice,18,'start')+
    [-10,0,10,20,30,40,50].map(n=>path('M'+px(n)+' 57v102',blue,1,'none',n?'opacity=".33"':dashed)+label(px(n),52,n>0?'+'+n:n,blue,16)).join('')+
    band(84,t(['孔','Bore']),10,30,s.bore,blue)+band(136,t(['轴','Rod']),lo,hi,s.rod,orange)+
    rect(47,183,174,116,face,blue,3)+rect(47,183,174,116,'url(#wk-hatch)')+
    ellipse(132,241,35,35,ink,blue)+ellipse(132,241,radius,radius,steel,orange)+
    (m.gap<0?ellipse(132,241,35,35,'none',ink).replace('<ellipse','<ellipse stroke-dasharray="4 3"'):'')+
    label(258,207,t(['实测直径差','Measured difference']),ice,17,'start')+
    label(258,246,(m.gap>0?'+':'')+m.gap+' μm',orange,30,'start')+
    label(258,282,t(['极限差值','Limits'])+'  '+m.min+' … '+m.max+' μm',blue,18,'start');
}
function hydraulic(s,m,t){
  const rev=s.reverse,cap=rev?blue:orange,rod=rev?orange:blue;
  const port=(x,isIn,name,c)=>path('M'+x+' 186v68',c,3)+arrow(x,isIn?249:190,x,isIn?202:245,c,3)+
    label(x,280,name+' · '+t(isIn?['进油','Inlet']:['回油','Return']),c,18);
  return rect(42,72,370,137,steel,ice,7)+rect(60,88,332,104,ink)+rect(60,88,332,104,rod+'94',ink)+
    `<rect data-cap x="60" y="88" width="0" height="104" fill="${ink}"/>
    <rect data-oil x="60" y="88" width="0" height="104" fill="${cap}" opacity=".58"/>
    <g data-piston>${rect(0,109,268,62,steel,ice,2)}${rect(-17,88,34,104,face,ice,4)}${rect(-9,88,8,104,ink)}${rect(7,88,5,104,ink)}
      ${ellipse(268,140,7,31,face)}${arrow(rev?45:-45,48,rev?-45:45,48,orange,4)}</g>`+
    rect(392,82,22,116,face,ice,2)+rect(398,106,16,68,bronze,ice)+
    path('M20 140H585',ice,1,'none','stroke-dasharray="15 6 4 6"')+
    port(80,!rev,'A',cap)+port(369,rev,'B',rod)+
    label(226,240,rev?'P → B  ·  A → T':'P → A  ·  B → T',ice,18)+
    label(477,42,'Ø50 / Ø30 mm',ice,17)+label(495,209,t(rev?['缩回','Retract']:['伸出','Extend']),orange,20)+
    label(498,241,m.time.toFixed(2)+' s',blue,18);
}
export function piston(svg,position){
  const x=157+1.55*position;
  svg.querySelector('[data-piston]').setAttribute('transform','translate('+x+' 0)');
  for(const r of svg.querySelectorAll('[data-cap],[data-oil]'))r.setAttribute('width',x-60);
}
export function draw(id,s,t,aria){
  const render={material,process,turning,fit:fits,hydraulic}[id];
  return `<svg viewBox="0 0 600 318" role="img" aria-label="${aria}">${defs}${render(s,measures(id,s),t)}</svg>`;
}
