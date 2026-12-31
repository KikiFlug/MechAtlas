import {measures} from './workshop-model.js';

// Use the same rough and finished diameters as the workshop, in micrometres.
// The grinding and eccentricity exercises vary one quantity at a time.
const rough=Math.round(measures('process',{stage:1}).diameter*1000);
const target=Math.round(measures('process',{stage:2}).diameter*1000);
const stock=(rough-target)/2,layer=1200;
export const afterGrinding=removed=>({diameter:rough-2*removed,depth:layer-removed});
export const radialStock=offset=>({min:stock-offset,max:stock+offset});

export function rodLabs({el,path,arrow,group,ice,warm,steel,end,dark,copper,label,t}){
  const mm=n=>(n/1000).toFixed(2)+' mm';
  const line=(d,c=ice,w=1.5)=>path(d,c,w);
  const dash=(d,c=ice)=>path(d,c,1.6,'none','stroke-dasharray="5 5"');
  const rect=(x,y,w,h,f,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.2,f);
  const dot=(x,y,r,c)=>el(x,y,r,r,c,dark,1);
  const text=(x,y,s,c=ice)=>label(x,y,s,c,19);
  const note=s=>text(255,311,s,warm);
  const glow=el(255,157,250,149,'url(#ma-aura)');
  function redox(i){
    const left=i===0?warm:ice,right=i===2?warm:ice;
    const eq=['2Fe → 2Fe²⁺ + 4e⁻',t('电子沿钢杆流动','Electrons travel through steel'),'O₂ + 2H₂O + 4e⁻ → 4OH⁻'];
    return text(255,29,t('含氧的中性水膜','Neutral water with oxygen'))+
      path('M32 163V67Q94 46 154 65T279 63T395 64T478 63V163Z',ice,1.4,'#4084a653')+
      rect(32,163,446,100,end)+line('M51 163H175',left,6)+line('M335 163H459',right,6)+
      text(112,95,'Fe²⁺',left)+arrow(111,155,111,109,left,2.5,7)+
      text(345,95,'O₂',right)+arrow(345,105,345,152,right,2.5,7)+
      text(427,95,'OH⁻',right)+arrow(427,154,427,108,right,2.5,7)+
      path('M111 166V207H397',warm,i===1?4:2)+arrow(397,207,397,166,warm,2.5,8)+
      [178,228,278,328].map(x=>dot(x,207,5,warm)).join('')+
      text(253,191,'e⁻',warm)+text(111,247,t('阳极','Anode'),left)+
      text(397,247,t('阴极','Cathode'),right)+note(eq[i]);
  }
  function heat(i){
    const titles=[t('初始钢杆','Initial steel'),t('感应加热','Induction heating'),t('表面淬火','Surface hardening'),t('淬火后回火','Tempering')];
    const states=[t('原始组织','Initial structure'),t('表层奥氏体','Austenite'),t('表层马氏体','Martensite'),t('回火马氏体','Tempered martensite')];
    const captions=[t('横截面 · 表层放大','Cross section · surface enlarged'),t('加热外层，心部保持原组织','Heat the surface, keep the core'),t('快速冷却，表层硬化','Rapid cooling hardens the surface'),t('再次加热，降低脆性','Reheat to reduce brittleness')];
    const colour=[steel,copper,ice,warm][i];
    return text(255,27,titles[i])+el(155,163,104,104,colour,ice,2)+
      el(155,163,83,83,steel,i?dark:'none',1.2)+
      (i===1?[0,1,2].map(j=>el(155,163,112+j*6,112+j*6,'none',warm,1.5)).join(''):
       i===2?[0,45,90,135,180,225,270,315].map(a=>group('rotate('+a+' 155 163)',arrow(155,32,155,54,ice,2,7))).join(''):'')+
      line('M214 90L288 70H470')+dot(214,90,5,dark)+
      text(378,60,states[i],warm)+line('M158 165L287 185H461',dark,3)+
      line('M158 165L287 185H461')+dot(158,165,5,dark)+text(374,211,t('心部','Core'))+note(captions[i]);
  }
  function grinding(removed){
    const {diameter,depth}=afterGrinding(removed),y=109+removed*.1;
    const wheel=el(155,y-51,50,50,end,ice,2)+el(155,y-51,17,17,dark,ice,2)+
      Array.from({length:24},(_,j)=>group('rotate('+j*15+' 155 '+(y-51)+')',dot(155,y-4,3,warm))).join('');
    return rect(36,229,251,43,steel)+rect(36,y,251,229-y,copper,warm)+
      dash('M36 109H288')+wheel+line('M288 '+y+'H323M288 229H323')+
      arrow(310,(229+y)/2,310,y,ice,2,6)+arrow(310,(229+y)/2,310,229,ice,2,6)+
      text(407,60,t('当前外径','Diameter'))+text(407,88,mm(diameter),warm)+
      text(407,170,t('剩余硬化层','Hard layer'))+text(407,198,mm(depth),warm)+
      note(t('表层放大 · 目标外径 ','Enlarged · target Ø')+mm(target));
  }
  function sequence(offset){
    // Magnify offset and radial allowance equally so tangency is preserved.
    const {min,max}=radialStock(offset);
    const r=100,cx=145,cy=155,scale=.08,centre=cx+scale*offset;
    const bar=(y,v)=>line('M332 '+(y-8)+'v33')+
      (v?rect(332+Math.min(v,0)*.17,y,Math.abs(v)*.17,16,v<0?copper:end,v<0?warm:ice):dot(332,y+8,4,warm))+
      text(382,y-14,(v>0?'+':'')+mm(v),v<0?warm:ice);
    return text(145,30,t('偏心与余量放大','Offset magnified'))+el(cx,cy,r,r,end,ice,2)+
      el(centre,cy,r-stock*scale,r-stock*scale,'none',warm,2)+
      dash('M28 155H264')+text(145,278,t('橙圈为目标外圆','Orange ring = target'),warm)+dot(cx,cy,4,ice)+line('M'+centre+' 137v36',warm,2)+
      text(382,47,t('最大余量','Most stock'))+bar(96,max)+
      text(382,172,t('最小余量','Least stock'))+bar(221,min)+
      note(min>0?t('各处都有余量','Stock all around'):min===0?t('一侧刚好相切','One side just touches'):t('一侧缺料 · 重新找正','Short of stock · realign'));
  }
  function parameter(id){
    switch(id){
      case 'redox':return {name:t('电子转移','Electron transfer'),options:[t('氧化','Oxidation'),t('传导','Flow'),t('还原','Reduction')]};
      case 'heat':return {name:t('热处理阶段','Heat treatment'),options:[t('初始','Start'),t('加热','Heat'),t('淬火','Quench'),t('回火','Temper')]};
      case 'grinding':return {name:t('单边累计磨除量','Radial removal'),min:0,step:50,format:mm};
      case 'sequence':return {name:t('两轴线间距','Axis offset'),min:0,step:50,format:mm};
    }
  }
  const diagrams={redox,heat,grinding,sequence};
  return {initial:{redox:11,heat:12,grinding:16,sequence:14},parameter,
    draw:(id,n,term)=>{
      const focus={anode:0,cathode:2,austenite:1,martensite:2};
      return glow+diagrams[id](focus[term]??n);
    }};
}
