import {timedFigures} from './timed-figure.js?v=drawing-1';
import {measures} from './workshop-model.js';

// Unit width, no spread. A 6 mm strip leaves a 4 mm roll gap (six drawing units/mm).
const R=51,halfGap=12,draft=6,contact=Math.sqrt(2*R*draft-draft*draft);
export function rollHalf(x){
  if(x<=-contact)return halfGap+draft;
  if(x>=0)return halfGap;
  return R+halfGap-Math.sqrt(R*R-x*x);
}
// Swept area from the exit section. Equal increments of area carry equal volumes.
export function stripArea(x){
  if(x>0)return 2*halfGap*x;
  if(x< -contact)return stripArea(-contact)+2*(halfGap+draft)*(x+contact);
  return 2*(R+halfGap)*x-x*Math.sqrt(R*R-x*x)-R*R*Math.asin(x/R);
}
export function materialX(area){
  if(area>=0)return area/(2*halfGap);
  const start=stripArea(-contact);
  if(area<=start)return -contact+(area-start)/(2*(halfGap+draft));
  let lo=-contact,hi=0;
  for(let i=0;i<20;i++){
    const mid=(lo+hi)/2;
    if(stripArea(mid)<area)lo=mid;else hi=mid;
  }
  return (lo+hi)/2;
}
export function upset(f){
  const height=128-64*f;
  return {height,width:132*128/height};
}
export function extrusion(f){
  const travel=56*f;
  return {travel,length:30+2*travel};
}
export function formingLabs({t,label,el,arrow,shaft,path,group,ice,warm,steel,copper,end,dark},parameter){
  const txt=(x,y,s,c=ice,n=18)=>label(x,y,s,c,n);
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const ball=(x,y,r=5,c=warm,edge=dark)=>el(x,y,r,r,c,edge,1.5);
  const box=(x,y,w,h,fill=steel,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.5,fill);
  const dash=(d,c=ice)=>path(d,c,1.4,'none','stroke-dasharray="5 5"');
  const move=(x,y,body)=>group('translate('+x+' '+y+')',body);
  const rotate=(angle,x,y,body)=>group('rotate('+angle+' '+x+' '+y+')',body);
  const scan=(x,y,height)=>path('M'+x+' '+y+'v'+height,warm,2)+ball(x,y);
  const grid=(nx,ny,fn)=>many(nx*ny,i=>fn(i%nx,Math.floor(i/nx)));
  function families(f,stage){
    if(stage===1){
      const names=[t('金属','Metal'),t('陶瓷','Ceramic'),t('高分子','Polymer'),t('复合材料','Composite')];
      const tile=[
        shaft(30,0,116,32),
        box(18,-34,140,68,end)+path('M18 -8L53 4L83 -10L119 8L158 -3M53 4L39 34M83 -10L74 -34M119 8L130 34',ice,2),
        many(3,j=>path('M18 '+(j*21-20)+'q17 -24 35 0t35 0t35 0t35 0',j===1?warm:ice,3)),
        box(18,-34,140,68,end)+many(5,j=>shaft(28,j*13-26,117,4,copper,.7))
      ];
      return grid(2,2,(i,j)=>move(46+244*i,63+151*j,
        tile[i+j*2]+scan(17+142*f,-42,84)+txt(88,72,names[i+j*2])));
    }
    if(stage===2){
      const x=78+354*f;
      return txt(255,35,t('同类材料 · 不同处理状态','Same family · different treatments'))+
        shaft(78,107,354,36)+shaft(78,212,354,36,copper)+shaft(78,212,354,27)+
        scan(x,60,201)+txt(255,300,t('对照表层与心部','Compare surface and core'),warm);
    }
    const row=(y,name,density)=>{
      const volume=Math.round(10+90*f);
      return txt(115,y-35,name)+shaft(47,y,150,21)+dash('M47 '+(y+30)+'h150')+
        box(230,y-11,240,22,dark)+
        (volume?box(230,y-11,240*volume*density/780,22,copper,warm):'')+
        txt(350,y-35,+(volume*density).toFixed(1)+' g',warm,21)+
        path('M'+(47+150*(.1+.9*f))+' '+(y-25)+'v50',warm,3);
    };
    return txt(255,29,t('各取相同体积','Equal sample volumes')+' · '+Math.round(10+90*f)+' cm³')+
      row(115,t('钢','Steel'),7.8)+row(230,t('铝','Aluminium'),2.7)+
      txt(255,302,t('钢 7.8 · 铝 2.7','Steel 7.8 · Aluminium 2.7')+' g/cm³');
  }
  function ferrous(f,stage,nodules){
    const iron=nodules?t('球墨铸铁','Ductile iron'):t('灰铸铁','Grey iron');
    const graphite=(x,y,k)=>nodules?ball(x,y,k*9,dark,ice):
      el(x,y,22*k,3*k,dark,ice,1.2);
    const micro=box(0,0,186,146,end)+grid(3,3,(i,j)=>{
      const x=31+i*62,y=26+j*48;
      return rotate((i*72+j*47)%140-60,x,y,graphite(x,y,1));
    });
    if(stage===2){
      return txt(255,31,t('同样可以浇铸','Both can be cast'))+
        many(2,i=>move(44+236*i,92,shaft(24,-32,132,15)+
          (i?micro:box(0,0,186,146,end)+path('M0 42L46 54L74 29L134 53L186 35M46 54L30 97L71 113L114 88L134 53M74 29V0M30 97H0M71 113L67 146M114 88L158 115L186 88M158 115V146',ice))+
          scan(180*f+3,6,134)+txt(93,176,i?iron:t('铸钢','Cast steel'),warm)))+
        txt(255,312,t('判断材质要看成分与组织','Check composition and structure'));
    }
    const span=nodules?30:73;
    return txt(255,30,iron,warm,21)+move(24,92,micro)+
      dash('M210 115L263 99M210 215L263 231')+
      ball(364,165,99,end,ice)+graphite(364,165,3.3)+
      (stage===0?scan(35+164*f,100,130)+el(364,165,82+10*f,82+10*f,'none',warm,2):
        arrow(364,113,364,99-49*f)+arrow(364,217,364,231+49*f)+
        [-1,1].map(s=>el(364+s*span,165,7+f*(nodules?4:14),12+f*(nodules?5:21),'none',warm,2.5)).join(''))+
      txt(255,307,stage?t('局部应力集中示意','Local stress concentration'):
        nodules?t('球状石墨','Graphite nodules'):t('片状石墨','Graphite flakes'));
  }
  function selection(f,stage,pull){
    const final=measures('material',{pull}),current=measures('material',{pull:pull*f});
    const row=(key,y,name,modulus)=>{
      const extension=current[key]*830,tip=267+extension;
      return txt(123,y-43,name+' · '+modulus+' GPa')+
        txt(380,y-43,t('目标','Target')+' · '+final[key].toFixed(3)+' mm',ice,18)+
        box(31,y-34,12,68,end)+shaft(43,y,224+extension,21)+
        dash('M267 '+(y-31)+'v62',warm)+
        (f?arrow(tip+13,y,tip+13+58*f*pull/25,y,warm,2.5,Math.min(7,58*f*pull/25)):'')+
        txt(380,y+44,t('当前','Now')+' · '+current[key].toFixed(3)+' mm',warm,19);
    };
    return txt(255,27,t('目标拉力','Target load')+' · '+pull+' kN  ·  Ø30 × 300 mm')+
      row('steel',110,t('钢','Steel'),210)+row('al',228,t('铝','Aluminium'),70)+
      txt(255,310,stage===2?t('还需检查稳定性与表面性能','Also check stability and surface properties'):
        stage?t('两杆应力相同','Equal stress')+' · '+current.stress.toFixed(2)+' MPa':
        t('当前拉力','Current load')+' · '+(pull*f).toFixed(1)+' kN',ice,17);
  }
  function heat(f,stage,step){
    const phases=[t('原始组织','Initial structure'),t('奥氏体','Austenite'),t('马氏体','Martensite'),t('回火马氏体','Tempered martensite')];
    const colors=[steel,copper,ice,warm];
    const points=[[277,218],[308,218],[355,92],[374,218],[411,155],[438,155],[467,218]];
    const start=[0,1,2,3][step],count=step===3?3:1;
    const u=Math.min(count-1,Math.floor(f*count)),a=points[start+u],b=points[start+u+1];
    const dot=a.map((v,i)=>v+(b[i]-v)*(f*count-u));
    const ring=ball(130,161,91,colors[step],ice)+ball(130,161,73,steel,step?dark:'none');
    const process=[
      scan(64+132*f,122,80),
      many(3,j=>el(130,161,98+j*6,98+j*6,'none',warm,1.6))+
        rotate(360*f,130,161,ball(130,57,5)),
      many(8,j=>rotate(45*j,130,161,arrow(130,44,130,65,ice,2,6)+ball(130,45+17*f,3,ice))),
      el(130,161,99+7*f,99+7*f,'none',warm,2)
    ];
    return txt(255,28,t('阶段结束时的表层','Surface at stage end')+' · '+phases[step],warm,19)+
      ring+process[step]+txt(130,167,t('心部','Core'),dark,18)+
      arrow(268,232,268,66,ice,1.5)+arrow(268,232,482,232,ice,1.5)+
      txt(387,61,t('表层温度趋势','Surface temperature'),ice,16)+txt(381,260,t('时间','Time'),ice,16)+
      dash('M'+points.join('L'))+path('M'+points.slice(start,start+count+1).join('L'),warm,3.4)+ball(...dot,6)+
      txt(255,308,[t('初始钢杆','Initial steel'),t('感应加热','Induction heating'),t('快速淬火','Rapid quench'),t('低于奥氏体化温度再加热','Reheat below austenitising temperature')][step]);
  }
  function casting(f,stage,forge){
    if(forge){
      const {height:h,width:w}=upset(f),x=255-w/2,y=164-h/2;
      return txt(255,30,t('固态金属 · 受压变形','Solid metal under compression'))+
        box(78,y-25,354,25)+box(78,y+h,354,25)+
        box(x,y,w,h,copper,warm)+
        many(6,i=>path('M'+(x+6)+' '+(y+h*(i+1)/7)+'h'+(w-12),dark,1.6))+
        many(5,i=>path('M'+(x+w*(i+1)/6)+' '+(y+4)+'v'+(h-8),dark,1))+
        arrow(255,42,255,y-29)+arrow(255,286,255,y+h+29)+
        txt(255,314,t('锻造 · 等宽近似','Forging · constant width'),warm);
    }
    const top=241-138*Math.min(1,f/.76);
    const solid=(f-.76)/.24;
    const channel='M142 103V241H414V103';
    return txt(255,27,t('液态金属 → 铸件','Liquid metal → casting'))+
      box(94,103,48,164,end)+box(142,241,272,26,end)+box(414,103,35,164,end)+
      path(channel,ice,2)+
      (f?box(142,top,272,241-top,copper,warm):'')+
      (f<=.76?box(169,55,19,top-55,copper,warm)+arrow(155,49,155,92):
        box(142,103,272*solid,138,steel))+
      box(224,140,127,59,dark)+
      many(5,i=>path('M'+(227+22*i)+' 195l18 -50',ice,1.3))+
      box(257,141,61,56,dark,dark)+txt(287,175,t('型芯','Core'),ice,17)+
      txt(255,302,f<=.76?t('充型','Filling'):t('凝固阶段','Solidification'),warm);
  }
  function rolling(f,stage,extrude){
    if(extrude){
      const {travel,length}=extrusion(f),at=75+travel;
      return txt(255,31,t('挤压 · 固定模孔','Extrusion · fixed die'))+
        box(48,85,248,23,end)+box(48,212,248,23,end)+
        box(272,108,34,26,end)+box(272,186,34,26,end)+
        box(at-28,108,28,104)+
        path('M'+at+' 108H272V134H'+(306+length)+'V186H272V212H'+at+'Z',warm,1.5,copper)+
        many(4,i=>path('M'+at+' '+(121+26*i)+'H222Q250 '+(121+26*i)+' 272 '+(140.5+i*13)+'H'+(306+length),dark,1.3))+
        arrow(19,160,at-31,160)+arrow(322,122,322+length*.8,122,ice)+
        txt(255,295,t('截面减半 · 等宽示例','Half the area · fixed width'));
    }
    const wheel=(sign)=>{
      const y=160+sign*(R+halfGap);
      return ball(245,y,R,end,ice)+rotate(sign*54*f,245,y,
        many(6,i=>rotate(i*60,245,y,path('M245 '+(y-18)+'v-23',ice,3))))+
        ball(245,y,12,steel,ice);
    };
    const lines=many(16,i=>{
      const x=materialX(-8550+i*1116+1368*f);
      if(x< -212||x>212)return '';
      const h=rollHalf(x);
      return path('M'+(245+x)+' '+(161-h)+'v'+(2*h-2),dark,2);
    });
    const left=245-contact;
    const strip='M28 142H'+left+'A51 51 0 0 0 245 148H462V172H245A51 51 0 0 0 '+left+' 178H28Z';
    return txt(255,27,t('轧制 · 等宽近似','Rolling · constant width'))+
      path(strip,warm,1.5,copper)+lines+wheel(-1)+wheel(1)+
      txt(99,106,'6 mm')+txt(397,106,'4 mm')+
      arrow(70,122,128,122)+arrow(351,122,438,122)+
      txt(255,309,stage===1?t('等体积材料段 · 长度变为 1.5 倍','Equal volumes · length × 1.5'):
        t('黑线跟随材料移动','Dark marks move with the metal'),ice,17);
  }
  function powder(f,stage,pressed){
    if(!pressed){
      // V-bending. Keep the developed length of each half of the blank constant.
      const depth=80*f,slope=depth/100,dx=169/Math.hypot(1,slope),y=147+depth;
      return txt(255,30,t('板料冲压 · 折弯','Sheet stamping · bending'))+
        path('M82 154H155L255 238L355 154H428V268H82Z',ice,2,end)+
        path('M'+(255-dx)+' '+(y-dx*slope)+'L255 '+y+'L'+(255+dx)+' '+(y-dx*slope),warm,8)+
        path('M212 '+(y-96)+'h86v42l-43 49 -43 -49Z',ice,2,steel)+
        arrow(255,y-88,255,y-47,dark,3)+txt(255,308,t('板厚近似不变','Nearly constant thickness'));
    }
    if(stage===0){
      const pitch=33-13*f,top=251-20-4*pitch;
      return txt(255,28,t('金属粉末 → 压坯','Metal powder → compact'))+
        box(100,78,33,190,end)+box(377,78,33,190,end)+box(133,252,244,16,end)+
        grid(12,5,(i,j)=>ball(145+20*i,241-j*pitch,10,(i+j)%4?steel:copper))+
        box(133,top-24,244,24)+arrow(255,40,255,top-30)+
        txt(255,308,t('颗粒间隙变小','Less space between particles'));
    }
    if(stage===1){
      const neck=3+30*f;
      return txt(255,33,t('烧结 · 接触处结合','Sintering · bonding at contacts'))+
        many(3,i=>ball(125+130*i,162,65,end,ice))+
        many(2,i=>box(174+130*i,162-neck,32,2*neck,copper,warm))+
        txt(255,296,t('橙色为颗粒之间的连接','Orange shows the bonds'),warm);
    }
    const oil='M228 87H291V146H363V208H441';
    return txt(255,31,t('连通孔隙储油','Oil in connected pores'))+
      ball(106,163,77,steel,ice)+ball(106,163,42,dark,ice)+dash('M148 103L228 66M148 223L228 262')+
      box(228,64,245,198,end)+path(oil,dark,22)+path('M291 146V225H260M363 146H435V110',dark,19)+
      path(oil,warm,10,'none','stroke-dasharray="334 340" stroke-dashoffset="'+(334*(1-f))+'"')+
      txt(106,301,t('含油轴承','Oil-filled bearing'),ice,16)+txt(351,301,t('孔隙放大','Enlarged pores'),ice,16);
  }
  function welding(f,stage){
    if(stage===2){
      const y=99-28*f;
      return txt(255,26,t('拆卸与检验','Access for removal'))+
        many(2,i=>box(86+i*181,120,157,40)+box(86+i*181,162,157,40))+
        box(243,y,24,133,steel)+box(226,y-19,58,19,end)+
        many(6,i=>path('M243 '+(y+94+6*i)+'l24 -5',dark,1.5))+
        box(224,203+58*f,62,24,end)+arrow(338,104,338,57)+arrow(338,211,338,259)+
        txt(255,312,t('螺栓连接 · 分离螺母','Bolted joint · nut removal'));
    }
    const tilt=stage?f*9:0;
    const half=sign=>group('translate(255 190) scale('+sign+' 1) rotate('+(-tilt)+')',
      path('M12 26L48 -50H197V26Z',ice,1.5,steel)+
      path('M12 26L48 -50H94L45 26Z',warm,1.6,copper));
    // Follow the moving fusion line on each side of the joint.
    const angle=tilt*Math.PI/180;
    const edge=(x,y,sign)=>[255+sign*(x*Math.cos(angle)+y*Math.sin(angle)),190+y*Math.cos(angle)-x*Math.sin(angle)];
    const weld=path('M'+edge(12,26,-1)+'L'+edge(48,-50,-1)+'Q255 114 '+edge(48,-50,1)+'L'+edge(12,26,1)+'Z',ice,1.6,end);
    return txt(255,30,stage?t('冷却 · 不均匀收缩','Cooling · uneven shrinkage'):
      t('熔焊接头剖面','Fusion weld section'))+
      dash('M39 218H471')+half(-1)+half(1)+weld+
      (stage?arrow(138,81,192,81)+arrow(372,81,318,81)+
        txt(255,284,t('角变形放大','Angular distortion enlarged'),warm):
        path('M195 156L155 88H85M315 156L355 88H425',warm,2)+
        txt(255,78,t('热影响区 · 未熔化','Heat-affected zones · unmelted'),warm)+
        scan(64+382*f,119,109)+txt(255,281,t('中央为焊缝金属','Weld metal at the centre')));
  }
  const topics={
    families:{draw:families,notes:[['相同体积 · 比较质量','Compare masses at equal volume'],['观察四类材料的示意结构','Compare four material families'],['成分和处理状态也会影响性能','Composition and treatment matter']]},
    ferrous:{draw:ferrous,parameter,notes:[['观察石墨形状','Compare graphite shapes'],['比较尖端和圆滑边界','Compare tips and rounded edges'],['铸造是成形方法','Casting is a process']]},
    selection:{draw:selection,parameter,notes:[['等长等截面 · 线弹性范围','Equal length and area · linear elasticity'],['读数为所选拉力下的伸长量','Extension at the selected load'],['拉伸图只反映轴向刚度','This test only compares axial stiffness']]},
    heat:{draw:heat,parameter,notes:[['升温与冷却过程示意','Heating and cooling cycle'],['外圈厚度放大 · 心部保持原组织','Layer enlarged · core unchanged'],['适当回火可减小脆性','Tempering can reduce brittleness']]},
    casting:{draw:casting,parameter,notes:[['比较液态充型与固态压缩','Compare filling with solid compression'],['型芯占据空腔位置','A core reserves the cavity'],['成形后仍需检查缺陷','Check the part for defects']]},
    rolling:{draw:rolling,parameter,notes:[['观察材料通过变形区','Watch the deformation zone'],['宽度不变 · 体积近似不变','Fixed width · volume conserved'],['比较辊缝和模孔','Compare a roll gap with a die opening']]},
    powder:{draw:powder,parameter,notes:[['对比板料与颗粒','Compare sheet and powder'],['选择粉末压制查看烧结','Select Compaction to see sintering'],['选择粉末压制查看孔隙','Select Compaction to see pores']]},
    welding:{draw:welding,notes:[['检查焊缝两侧','Inspect both sides of the weld'],['虚线为初始位置','Dashed line · original position'],['考虑拆卸空间','Allow space for removal']]}
  };
  for(const spec of Object.values(topics))spec.caption=level=>t(...spec.notes[level]);
  return timedFigures(topics,t,el(255,159,244,157,'url(#ma-aura)'));
}
