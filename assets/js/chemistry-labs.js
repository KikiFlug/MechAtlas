import {timedFigures} from './timed-figure.js?v=drawing-1';

// Illustrative A ⇌ B, initially all A. Scale both rate constants by the same factor.
export function conversion(time,catalysed){
  const speed=catalysed?3:1;
  const product=.75*(1-Math.exp(-speed*time));
  return {product,forward:.75*speed*(1-product),reverse:.25*speed*product};
}
export function energy(u,catalysed){
  // Two schematic paths with common endpoints, in relative energy units.
  const z=u<=.5?2*u:2*(1-u),s=z*z*(3-2*z);
  const baseline=u<=.5?40:0;
  return baseline+((catalysed?115:180)-baseline)*s;
}
export const activityRatio=(pH,reference=7)=>10**(reference-pH);

export function chemistryLabs({t,label,el,arrow,path,group,ice,warm,steel,copper,end,dark},parameter){
  const txt=(x,y,s,c=ice,size=18)=>label(x,y,s,c,size);
  const many=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const ball=(x,y,r=6,c=warm,edge=dark)=>el(x,y,r,r,c,edge,1.5);
  const box=(x,y,w,h,fill,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.5,fill);
  const dash=(d,c=ice)=>path(d,c,1.4,'none','stroke-dasharray="5 5"');
  const wave=f=>Math.sin(2*Math.PI*f);
  const cycle=f=>f-Math.floor(f);
  const fluid='#398bb95c';
  function bonding(f,stage,ionic){
    if(stage===2){
      const ions=many(3,j=>many(6,i=>{
        const x=80+i*70,y=87+68*j;
        return ball(x,y,20,end,ice)+path('M'+(x-7)+' '+y+'h14m-7 -7v14',ice,2);
      }));
      const drift=many(2,j=>many(5,i=>ball(46+418*cycle((i+j*.5)/5-.38*f),121+68*j+6*wave(f+i*.3),6)));
      return txt(255,28,t('电场方向','Electric field'))+arrow(90,47,420,47,ice)+ions+drift+
        arrow(420,270,90,270)+txt(255,307,t('电子净漂移','Net electron drift'),warm);
    }
    if(ionic){
      const left=109+48*f,right=401-48*f;
      return txt(255,34,t('异号离子相互吸引','Opposite charges attract'))+
        ball(left,154,47,copper,warm)+ball(right,154,67,end,ice)+
        path('M'+(left-14)+' 154h28m-14 -14v28M'+(right-15)+' 154h30',dark,5)+
        arrow(left+56,154,left+83,154)+arrow(right-76,154,right-103,154,ice)+
        txt(left,261,t('阳离子','Cation'),warm)+txt(right,261,t('阴离子','Anion'));
    }
    const offset=stage?60:72-21*f;
    const cloud=x=>el(x,157,92,92,'#60bfe020',ice,1.6)+ball(x,157,19,steel,ice);
    return txt(255,30,stage?t('原子核与核外电子','Nuclei and electrons'):t('一对共享电子','One shared pair'),warm,21)+
      cloud(255-offset)+cloud(255+offset)+
      ball(255,144,7)+ball(255,170,7)+
      (stage?el(255-offset,157,27+60*f,27+60*f,'none',warm,2)+
        txt(255,297,t('亮圈为观察范围','Ring shows the region of interest')):
        txt(255,297,t('共价键','Covalent bond')));
  }

  function kinetics(f,stage,selected){
    const energyView=stage===0,extent=stage===2?6:1.2;
    const x=u=>64+389*u;
    const y=(u,cat)=>energyView?250-energy(u,cat):252-232*conversion(u*extent,cat).product;
    const name=cat=>cat?t('有催化剂','Catalysed'):t('无催化剂','Uncatalysed');
    const color=cat=>cat?warm:ice;
    const curve=cat=>{
      const d=many(81,i=>(i?'L':'M')+x(i/80)+' '+y(i/80,cat).toFixed(2));
      return path(d,color(cat),selected===cat?3.6:2,'none',selected===cat?'':'stroke-dasharray="6 5"');
    };
    const key=cat=>{
      const u=cat?320:119;
      return path('M'+(u-75)+' 25h23',color(cat),3)+txt(u+14,31,name(cat),color(cat),17);
    };
    const current=conversion(extent*f,selected);
    const readout=energyView?t('反应进程','Reaction progress'):
      stage===1?t('产物占比','Product fraction')+' · '+(current.product*100).toFixed(1)+'%':
      t('平衡时产物占比','Product at equilibrium')+' · 75%';
    return key(0)+key(1)+arrow(46,266,46,57,ice,1.7)+arrow(46,266,480,266,ice,1.7)+
      group('translate(23 160) rotate(-90)',txt(0,0,energyView?t('能量','Energy'):t('产物占比','Product fraction'),ice,16))+
      (stage===2?dash('M48 78H459'):'')+curve(1-selected)+curve(selected)+
      dash('M'+x(f)+' 59V264','#9fc5d7')+
      ball(x(f),y(f,1-selected),4,color(1-selected))+ball(x(f),y(f,selected),7,color(selected))+
      txt(255,307,energyView?readout:t('时间','Time')+' →   '+readout,color(selected),18);
  }
  function acidity(f,stage,pH){
    const x=n=>55+(n-2)*40;
    const type=pH<7?t('酸性','acidic'):pH===7?t('中性','neutral'):t('碱性','basic');
    const scale=txt(255,26,'pH '+pH+' · '+type+' · 25 °C',warm,20)+
      many(11,i=>box(37+i*40,64,36,18,i<5?copper:i===5?steel:end)+txt(x(i+2),105,i+2,ice,16))+
      arrow(x(pH),36,x(pH),59,warm,3,7);
    if(stage===2){
      const sample=(cx,rich)=>box(cx-79,148,158,74,fluid)+box(cx-79,222,158,16,steel)+
        many(rich?9:3,i=>ball(cx-62+((i*53)%124),212-53*cycle(f*.8+i*.17),5,'none',ice))+
        txt(cx,269,rich?t('溶解氧较多','More oxygen'):t('溶解氧较少','Less oxygen'))+
        txt(cx,132,'pH '+pH);
      return scale+sample(140,false)+sample(370,true)+txt(255,311,t('仅凭酸碱度无法判断腐蚀速率','pH alone cannot predict the rate'),warm);
    }
    // Keep both members on the scale at the upper stop.
    const reference=stage?Math.min(12,pH+1):7,lower=stage?reference-1:pH;
    const ratio=activityRatio(lower,reference);
    const compare=stage?
      many(10,i=>ball(115+31*i,222,9,warm,ice))+ball(115,161,9,ice)+
        path('M105 242h'+(20+279*f),warm,2.5):
      dash('M55 206H455')+arrow(x(7),165,x(7),195,ice)+
        el(x(pH),206,12,12,'none',warm,2)+ball(x(7+(pH-7)*f),206,5+f*3);
    return scale+compare+(stage?txt(61,166,'pH '+reference,ice,16)+txt(61,227,'pH '+lower,warm,16):
      txt(255,145,t('以 pH 7 为基准','Reference · pH 7')))+
      txt(255,284,t('氢离子活度比','Hydrogen ion activity ratio')+' · '+Number(ratio.toPrecision(6))+' ×',warm,18);
  }

  function redox(f,stage,focus){
    const water=path('M30 157V72Q91 52 155 69T285 65T406 65L480 68V157Z',ice,1.6,fluid);
    const left=focus===0?warm:ice,right=focus===2?warm:ice;
    const equation=['2Fe → 2Fe²⁺ + 4e⁻',t('钢中电子传导 · 水中离子迁移','Electrons in steel · ions in water'),'O₂ + 2H₂O + 4e⁻ → 4OH⁻'][focus];
    const route=u=>{
      const distance=358*cycle(u);
      if(distance<40)return [109,162+distance];
      if(distance<318)return [109+distance-40,202];
      return [387,202-(distance-318)];
    };
    return txt(255,31,t('含氧的中性水膜','Neutral water with oxygen'))+water+box(30,157,450,106,end)+
      path('M51 157H169',left,6)+path('M327 157H453',right,6)+
      txt(101,96,'Fe²⁺',left)+arrow(100,150,100,104,left,2)+
      txt(328,96,'O₂',right)+arrow(328,104,328,150,right,2)+
      txt(426,96,'OH⁻',right)+arrow(426,150,426,104,right,2)+
      many(2,i=>ball(82+36*i,146-39*cycle(.8*f+i/2),5,left))+
      many(4,i=>ball(412+28*(i%2),148-41*cycle(.8*f+i/4),4,right))+
      ball(345,106+41*cycle(.8*f),6,'none',ice)+
      path('M109 162V202H387V162',warm,focus===1?4:2)+arrow(239,202,268,202,warm,2.5,8)+
      many(4,i=>ball(...route(.78*f+i/4),6,warm))+txt(246,186,'e⁻',warm,17)+
      txt(109,246,t('阳极','Anode'),left)+txt(387,246,t('阴极','Cathode'),right)+txt(255,308,equation,warm,20);
  }
  function corrosion(f,stage,mode){
    const bare=mode===2,scratch=mode===1;
    const coating=(x,w)=>box(x,154,w,19,end,ice);
    const water=path('M38 173V80Q87 60 140 77T262 78T382 74T472 74V173Z',ice,1.4,fluid);
    const name=[t('完整涂层','Intact coating'),t('划痕处暴露','Exposed scratch'),t('裸露钢面','Bare steel')][mode];
    const pit=mode?path('M226 173Q255 '+(173+66*f)+' 284 173Z',warm,2,fluid)+
      many(5,i=>ball(237+9*i,165-(27+9*(i%3))*f,3.5+2*f,copper,warm))+
      (f>.5?many(7,i=>ball(222+11*i,171-5*(i%2),(f-.5)*(9+i%3),copper,warm)):''):'';
    const title=mode?t('局部溶出示意','Local dissolution'):t('屏障减少接触','Barrier limits contact');
    return txt(255,30,name,warm,21)+water+box(38,173,434,79,steel)+
      (bare?'':scratch?coating(38,181)+coating(291,181):coating(38,434))+
      many(7,i=>ball(70+i*61+(i===3&&mode?26:0),94+(i===3&&mode?70:50)*cycle(.85*f+i*.23),6,'none',ice))+
      pit+(scratch&&stage===2?el(255,166,61,54,'none',warm,2):'')+
      txt(255,302,title)+(mode?txt(255,105,'Fe²⁺',warm):'');
  }
  function polymers(f,stage,linked){
    if(stage===2){
      const compression=Math.sin(Math.PI*f)**2;
      const height=48-18*compression;
      const radius=61+10*f;
      return txt(128,40,t('吸液溶胀','Swelling'))+txt(377,40,t('受压与恢复','Recovery'))+
        box(34,66,188,196,fluid)+el(128,163,radius,radius,dark,warm,2)+
        el(128,163,radius*.58,radius*.58,fluid,ice,2)+el(128,163,61,61,'none',ice,1.4)+
        many(6,i=>ball(54+30*i,81+161*cycle(.68*f+i*.38),4,ice))+
        box(285,211,184,19,steel)+box(285,192-2*height,184,19,steel)+
        el(377,211-height,48*48/height,height,end,warm,2)+
        txt(128,295,t('初始轮廓为蓝色','Blue · initial size'),ice,16)+
        txt(377,295,t('理想恢复','Ideal recovery'),ice,16);
    }
    const point=(i,j)=>{
      const oscillation=wave(f*.8+j*.31+i*.1);
      return [63+i*48+(linked?2:9)*oscillation,88+j*72+(linked?4:16)*oscillation+(i%2?8:-8)];
    };
    const chains=many(3,j=>path('M'+many(9,i=>(i?'L':'')+point(i,j)),ice,3)+
      many(9,i=>ball(...point(i,j),10,steel,ice)));
    const links=linked?[[1,0],[3,1],[5,0],[7,1]].map(([i,j])=>
      path('M'+point(i,j)+'L'+point(i,j+1),warm,4)).join(''):'';
    return txt(255,33,linked?t('链间交联','Cross-links'):t('独立分子链','Separate chains'),warm,21)+links+chains+
      txt(255,306,linked?t('链段活动受限','Less segment motion'):t('重复单元组成长链','Linked repeating units'));
  }
  const compare=stage=>stage===2?undefined:parameter(stage);
  const specs={
    bonding:{draw:bonding,parameter:compare,notes:[['比较共享电子与离子吸引','Compare sharing with ionic attraction'],['电子分布示意 · 非运动轨道','Schematic electron distribution'],['金属中的电子沿电场反方向漂移','Electron drift opposes the field']]},
    kinetics:{draw:kinetics,parameter,notes:[['实线为所选路径 · 横轴为反应进程','Solid line · selected path vs progress'],['相同时间内比较产物占比','Compare product at the same time'],['同一平衡组成 · 达到平衡的快慢不同','Same equilibrium, different speeds']]},
    acidity:{draw:acidity,parameter,notes:[['从中性参照移到所选酸碱度','Compare the selection with neutral water'],['每点为一份相对活度','Each dot is one unit of relative activity'],['同一酸碱度 · 对比溶解氧','Same pH, different oxygen levels']]},
    redox:{draw:redox,parameter,notes:[['铁失去电子 · 阳极氧化','Iron loses electrons at the anode'],['三种视图展示同时发生的过程','These processes occur together'],['氧在阴极得到电子','Oxygen gains electrons at the cathode']]},
    corrosion:{draw:corrosion,parameter,notes:[['先溶出铁离子，再形成腐蚀产物','Iron ions form before corrosion products'],['比较水膜与钢面的接触','Check where water reaches steel'],['检查暴露区及涂层边缘','Inspect the scratch and coating edges']]},
    polymers:{draw:polymers,parameter:compare,notes:[['球表示重复单元','Beads represent repeat units'],['额外交联是变硬的一种原因','Extra links can increase stiffness'],['左为密封圈 · 右为局部截面','Seal at left · section at right']]}
  };
  for(const spec of Object.values(specs))spec.caption=stage=>t(...spec.notes[stage]);
  return timedFigures(specs,t,el(255,159,244,157,'url(#ma-aura)'));
}

