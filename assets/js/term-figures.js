// Side views are schematic. Dimensions in the exercises refer to the model, not SVG pixels.
const figures=new Map([
  ['engineering-chemistry/swelling','seal'],
  ['mechanical-electrical-and-hydraulic-transmission-and-control/backlash','screw'],
  ['engineering-materials-and-forming-technology/plastic-flow','roll'],
  ['mechanics-of-materials/plastic-strain','strain'],
  ['mechanics-of-materials/shear-plane','pin']
]);

export function termFigure(course,term,depth,choice,{t,path,el,group,label,arrow,box,shaft,ice,warm,steel,copper,dark,end}){
  const kind=figures.get(course+'/'+term);
  if(!kind)return null;
  const dash='stroke-dasharray="5 5"',line='#80a9c5',white='#e9f6ff';
  const text=(x,y,s,c=ice,n=19)=>label(x,y,s,c,n);
  const trace=d=>path(d,line,1.5,'none',dash);
  const body=el(255,167,245,158,'url(#ma-aura)');
  const at=(x,y,inner)=>group('translate('+x+' '+y+')',inner);
  const dot=(x,y,c)=>el(x,y,5,5,c,dark,1.5);
  const dimension=(x,x2,y,c=ice)=>path('M'+x+' '+(y-7)+'v14m0 -7H'+x2+'m0 -7v14',c,1.7)+
    arrow((x+x2)/2,y,x+2,y,c,1,6)+arrow((x+x2)/2,y,x2-2,y,c,1,6);

  function seal(){
    const steps=[t('自由状态','Free ring'),t('浸泡对比','Soak test'),t('装入沟槽','In groove')];
    const i=choice??depth;
    const defs='<defs><linearGradient id="tf-rubber" x1="0" y1="0" x2=".3" y2="1">'+
      '<stop stop-color="#b4edff"/><stop offset=".24" stop-color="#4287ae"/><stop offset=".62" stop-color="#1f5074"/><stop offset="1" stop-color="#102942"/></linearGradient></defs>';
    const ring=(r,w)=>el(0,10,r,r*.78,'none','#071b2b',w+3)+el(0,0,r,r*.78,'none',ice,w+2)+
      el(0,0,r,r*.78,'none','url(#tf-rubber)',w)+el(0,-4,r,r*.78,'none','#bbf5ff70',2);
    const drop=(x,y)=>at(x,y,path('M0 -12Q-13 4 -5 9Q0 13 5 9Q13 4 0 -12Z',ice,1.4,'#369acd')+path('M-4 2q-1 3 2 5',white,1.4));
    const bath=fluid=>path('M-94 -72V74Q-94 84 -84 84H84Q94 84 94 74V-72',ice,2,'#142b3c')+
      path('M-93 -45q23 -7 46 0t47 0t46 0t47 0V74Q93 83 84 83H-84Q-93 83 -93 74Z',fluid,1.3,fluid+'30')+
      drop(0,-69);
    const groove=rx=>path('M-103 -77H103V-44H-103ZM-103 -24H-87V44H87V-24H103V72H-103Z',ice,1.2,steel)+
      path('M-20 -44H20Q'+rx+' -44 '+rx+' 0T20 44H-20Q-'+rx+' 44 -'+rx+' 0T-20 -44Z',ice,2,'url(#tf-rubber)')+
      path('M-19 -43H19M-19 43H19',warm,4);
    let a,b,caption;
    if(i===2){
      a=groove(54);b=groove(82)+arrow(-66,7,-80,7,warm)+arrow(66,7,80,7,warm);
      caption=t('沟槽相同 · 溶胀后剩余空间变小','Same groove · Less room after swelling');
    }else if(i===1){
      a=bath(ice)+at(0,13,ring(46,18));b=bath(warm)+at(0,13,ring(54,22));
      caption=t('同温、同时长 · 两种液体中的示例','Two fluids · Same temperature and time');
    }else{
      a=ring(61,25);
      b=ring(76,31)+el(0,0,74,60,'none',warm,1.7)+drop(0,-7)+arrow(-75,-55,-89,-69)+arrow(75,-55,89,-69);
      caption=t('吸液后体积增大 · 变化已放大','Fluid uptake increases volume · Exaggerated');
    }
    const left=i===1?t('液体甲','Fluid A'):t('浸泡前','Before soaking');
    const right=i===1?t('液体乙','Fluid B'):t('溶胀后','After swelling');
    return {i,steps,caption,art:defs+text(126,39,left)+text(384,39,right,warm)+
      at(126,160,a)+at(384,160,b)+(i===0?arrow(228,160,276,160,warm,2,10):trace('M255 66V251'))};
  }

  function screw(){
    const steps=[t('反转前','Before'),t('刚接触','Gap closed'),t('反向移动','Travel')];
    const i=choice??depth;
    // Unwrapped axial section. Rotation moves the thread profile, not the screw body.
    const gap=20,input=[0,gap,50][i],travel=Math.max(0,input-gap);
    const face='M175 184L187.5 134';
    const nut=path('M58 77H422V184H250L234 120H191L175 184H58Z',ice,1.4,steel);
    const thread=path('M35 198H'+(171.5+input)+'l16 -64h30l16 64H472V234H35Z',warm,1.5,copper);
    // The right flank is 20 units from the nut at y=184, with identical slopes.
    const contact=i===0?face:'M230 184L217.5 134';
    const caption=[t('反转前 · 左侧接触，右侧有间隙','Left flank in contact · Gap on the right'),
      t('右侧刚接触 · 工作台还没动','Opposite flank touches · No table travel yet'),
      t('继续旋转 · 螺母带动工作台','Further rotation moves the nut and table')][i];
    return {i,steps,caption,art:
      text(255,25,t('牙侧放大 · 螺纹轴向剖面','Thread flanks · Enlarged axial section'),white,19)+
      at(travel,0,box(49,51,378,25,6)+nut+label(70,111,t('螺母','Nut'),dark,18,'start'))+
      thread+label(53,223,t('丝杠','Screw'),dark,18,'start')+at(input,0,path(contact,warm,5))+
      (i===2?arrow(332,63,402,63,dark,2.7,9):'')+
      path(i?'M194 163H149L134 148':'M235 163H298L313 148',white,1.8)+dot(i?194:235,163,ice)+
      text(i?109:349,153,t('间隙','Gap'),dark,18)+
      trace('M65 36V79')+dot(65+travel,63,dark)+
      text(255,267,t('转角折算进给量','Equivalent feed')+' '+(input/100).toFixed(2)+' mm   ·   '+
        t('工作台','Table')+' '+(travel/100).toFixed(2)+' mm',ice,18)};
  }

  function roll(){
    const steps=[t('轧制','Roll'),t('回弹','Recover'),t('等宽','Fixed width'),t('展宽','Wider')];
    const i=choice??depth;
    if(!i){
      // Equal rolls with a common tangent at the narrowest gap.
      const roller=sign=>at(240,152+sign*76,
        el(0,0,64,64,steel,ice,1.4)+el(0,0,49,49,end,ice,1.5)+el(0,0,16,16,copper,white,1)+
        path('M-32 '+(-sign*16)+'Q0 '+(-sign*55)+' 32 '+(-sign*16),ice,3)+
        arrow(26,-sign*22,33,-sign*15,ice,2,9));
      const sheet=path('M32 128H203Q219 140 240 140H473V164H240Q219 164 203 176H32Z',warm,1.6,copper);
      return {i,steps,caption:t('卸载后仍比原板薄 · 忽略微小回弹','Thinner after rolling · Small springback omitted'),
        art:sheet+roller(-1)+roller(1)+arrow(45,100,139,100)+arrow(352,100,460,100)+
          text(88,215,t('入口','Entry')+'  4 mm')+text(410,215,t('出口','Exit')+'  2 mm',warm)+trace('M318 128H485M318 176H485')};
    }
    if(i===1){
      // Relative outline only. The original and compressed faces stay visible.
      const sample=(x,h,name)=>at(x,0,
        trace('M-57 87H57V205H-57Z')+box(-57,205-h,114,h,6)+
        text(2,247,name,white,18));
      return {i,steps,caption:t('只恢复弹性部分 · 回弹已放大','Only elastic strain recovers · Exaggerated'),
        art:text(255,33,t('板厚对比 · 虚线为原厚度','Thickness · Dashed line shows original size'))+
          sample(84,118,t('原板','Original'))+
          sample(252,46,t('轧辊下','Under load'))+arrow(252,96,252,151)+
          sample(420,61,t('卸载后','Unloaded'))+
          path('M363 159H478',dark,1.6,'none',dash)+
          path('M363 144H477',warm,3)+arrow(420,134,420,109,warm)};
    }
    // All dimensions in mm. Plate volume is preserved across the two cases.
    const width=i===2?20:25,length=100*20*4/(width*2);
    const strip=(y,l,w,h)=>at(49,y,box(0,0,l*1.85,h*7,w*1.65)+
      path('M0 0H'+(l*1.85),warm,2.5));
    return {i,steps,caption:t('体积不变 · 厚度减半，长度为原来的 ','Fixed volume · Half thickness, length × ')+
      (length/100)+(t(' 倍','')),art:
      text(255,23,t('长 × 宽 × 厚','Length × width × thickness')+'  (mm)',white)+
      strip(80,100,20,4)+text(365,86,'100 × 20 × 4')+trace('M49 136H454')+
      strip(198,length,width,2)+dimension(49,49+length*1.85,234,warm)+
      text(255,267,length+' × '+width+' × 2',warm,21)};
  }

  function strain(){
    const steps=[t('加载','Load'),t('卸载','Unload'),t('残余','Residual')];
    const i=choice??depth;
    // Same ideal elastic–perfectly plastic example as the material properties lab.
    const fraction=[0,.5,1][i],x=432-172*fraction,y=52+113*fraction;
    const length=1002-fraction,tip=366+42*(length-1000);
    const caption=[t('原长 1 m · 拉长 2 mm','Original length 1 m · Extension 2 mm'),
      t('沿直线卸载 · 弹性部分逐渐恢复','Unloading · Elastic strain recovers'),
      t('应力回到零 · 仍比原长多 1 mm','Zero stress · 1 mm longer than before')][i];
    return {i,steps,caption,art:
      text(88,23,t('应力','Stress')+' (MPa)',ice,17)+
      arrow(88,165,88,34,ice,1.8)+arrow(88,165,478,165,ice,1.8)+
      trace('M88 52H432V165M260 52V165')+
      text(57,58,'200')+text(88,190,'0')+text(260,190,'0.001')+text(432,190,'0.002')+
      text(353,23,t('应变（无量纲）','Strain (dimensionless)'),ice,17)+
      path('M88 165L260 52H432',warm,3)+trace('M432 52L260 165')+
      (i?path('M432 52L'+x+' '+y,ice,3)+arrow(403,71,374,90,ice,2,9):'')+dot(x,y,i?ice:warm)+
      text(144,246,length.toFixed(1)+' mm',white,20)+shaft(228,240,tip-228,15)+
      path('M366 225H'+tip+'v30H366Z',warm,1.5,copper)+el(tip,240,5.6,15,end,ice)+
      trace('M366 209V269M450 209V269')+dimension(366,tip,267,warm)+
      text(145,268,t('伸长已放大','Extension magnified'),ice,16)};
  }

  function pin(){
    const steps=[t('单剪','Single'),t('看截面','Section'),t('双剪','Double')];
    const i=choice??depth,double=i===2;
    const force=6000,planes=double?2:1;
    const plate=(y,right)=>{
      const x=right?173:84;
      const pull=right?arrow(430,y+23,493,y+23):arrow(75,y+23,14,y+23);
      return box(x,y,253,46,3)+pull+text(right?362:145,y+29,(right?force:force/planes)/1000+' kN',dark,20);
    };
    const faces=double?[111,160]:[136];
    const joint=(double?plate(64,false)+plate(113,true)+plate(162,false):plate(89,false)+plate(138,true))+
      group('translate(255 '+(double?46:71)+') rotate(90)',shaft(0,0,double?180:130,25,copper,.27))+
      faces.map(y=>trace('M181 '+y+'H330')+el(255,y,25,6,'#153349',ice,2.6)).join('');
    const caption=double?t('理想均分 · 每个剪切面承担 3 kN','Equal sharing · 3 kN per shear plane'):
      t('只有一个剪切面 · 承担全部 6 kN','One plane carries the full 6 kN');
    const section=el(255,135,85,85,'#1c425e',ice,2.5)+dimension(170,340,135)+text(255,116,'10 mm',white,20)+
      arrow(148,135,58,135,warm,3,11)+text(98,116,'6 kN',warm)+text(255,255,t('圆截面','Round section')+'  78.5 mm²');
    return {i,steps,caption,art:text(255,24,i===1?t('沿销轴看剪切面','Shear plane viewed along the pin'):
      t('板上外力 · 销径 10 mm','Forces on plates · Pin diameter 10 mm'),white)+
      (i===1?section:joint+text(255,260,t('剪切面','Shear planes')+' × '+planes))};
  }

  if(choice===3&&kind!=='roll')choice=null;
  const {i,steps,caption,art}=({seal,screw,roll,strain,pin})[kind]();
  return {kind,i,steps,caption,art:body+art+text(255,313,caption,white,18)};
}
