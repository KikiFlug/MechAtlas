import {machiningLabs} from './machining-labs.js';
import {rodLabs} from './rod-labs.js';
import {measures} from './workshop-model.js';

// Each drawing uses the same coordinate grid as the materials course.
// Parameterised examples reuse the piston-rod workshop's units and calculations.
export function rodCourseArt({el,path,arrow,group,box,shaft,ice,warm,steel,end,dark,copper,label,t}){
  const machining=machiningLabs({t,el,path,arrow,shaft,steel,dark,copper,ice,warm,label});
  const labs=rodLabs({el,path,arrow,group,ice,warm,steel,end,dark,copper,label,t});
  const positions=n=>Array.from({length:n},(_,i)=>{
    const row=i<n/2?0:1;
    return [500+(i%(n/2)-(n/2-1)/2)*({4:410,6:316,8:244})[n]+(row?-24:24),row*238+131+(i%2?13:-13)];
  });
  const disk=(x,y,r=3,f=steel,s=ice,w=.9)=>el(x,y,r,r,f,s,w);
  const dot=(x,y,r=2.5)=>disk(x,y,r,warm,dark,.6);
  const rect=(x,y,w,h,f=end,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1,f);
  const dash=(d,c=ice)=>path(d,c,1.1,'none','stroke-dasharray="3 3"');
  const ax=path('M11 6V59H94',ice,1.3);
  const grid=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const shift=(x,y,s,art)=>group('translate('+x+' '+y+') scale('+s+')',art);
  const wheel=(x,y,r)=>disk(x,y,r,steel)+disk(x,y,r*.72,end)+disk(x,y,r*.21,dark);
  const atoms=disk(33,34,24,'none')+disk(67,34,24,'none')+disk(33,34,9)+disk(67,34,9)+dot(50,29)+dot(50,39);
  const ionic=disk(30,34,13,copper,warm)+disk(70,34,20,end)+path('M24 34H36M30 28V40M60 34H80',ice,2.4);
  const energy=low=>ax+path('M12 42H22C36 42 29 '+(low?25:9)+' 48 '+(low?25:9)+'S67 51 80 51H91',warm,2.7);
  const water=path('M8 32Q15 22 28 26T53 23T92 28V36H8Z',ice,1,'#4598bb88');
  const corrosion=i=>rect(8,36,84,22,steel)+water+
    (i===0?rect(8,32,84,5,end):i===1?rect(8,32,36,5,end)+rect(56,32,36,5,end):'')+
    (i?path('M42 36Q51 53 58 36Z',warm,1,copper)+dot(46,27)+dot(55,23)+dot(51,12)+arrow(50,34,50,20,warm,1.4,4):arrow(48,7,48,28,ice,1.7,5));
  const redox=rect(8,35,84,22,steel)+water+arrow(24,45,78,45,dark,2)+arrow(24,35,24,12)+dot(15,18)+dot(35,19)+arrow(77,10,77,32,ice);
  const chains=i=>grid(3,j=>group('translate(0 '+(15+19*j)+')',path('M8 0Q18 -11 28 0T48 0T68 0T88 0',ice,1.6)
    +grid(5,k=>disk(8+20*k,0,3,steel))))+(i?path('M28 15V34M48 34V53M68 15V34',warm,2.4):'');
  const acid=v=>grid(11,i=>rect(6+i*8,26,7,18,i<5?copper:i===5?steel:end))+
    arrow(9.5+8*(v-2),6,9.5+8*(v-2),24,warm,2,5)+path('M49.5 47V56',ice,2);
  const bars=shaft(17,21,66,9)+shaft(17,50,66,9,steel,.37,ice);
  const carbon=i=>rect(11,9,78,52,end)+grid(12,n=>{
    const x=20+19*(n%4),y=18+17*Math.floor(n/4);
    return i?disk(x,y,4,dark,'#b7cfdb'):group('rotate('+(n*73%150)+' '+x+' '+y+')',el(x,y,7.5,1.4,dark,ice,.6));
  });
  const tension=bars+path('M12 9V63',ice,2)+arrow(83,21,91,21)+arrow(83,50,98,50);
  const grains=rect(13,9,74,53,end)+path('M13 28L33 23L44 33L60 20L71 33L87 28M33 23L29 9M44 33L39 47L22 50L13 44M22 50L27 62M39 47L57 53L73 45L87 54M57 53L55 62M73 45L71 33M60 20L59 9',ice,1.2);
  const casting=rect(10,24,80,36,steel)+path('M38 24L43 35H24V51H76V35H57L62 24Z',dark,1,copper)+path('M46 5L47 35H53L54 5Z',warm,1,copper)+arrow(70,7,56,17);
  const forge=box(19,17,58,7,3)+box(19,49,58,7,3)+path('M31 24H69Q72 32 83 34V39Q72 40 69 49H31Q28 41 17 39V34Q28 32 31 24Z',warm,1,copper)+arrow(48,2,48,14)+arrow(48,69,48,58);
  const rolling=path('M4 25H30L49 31H96V39H49L30 45H4Z',warm,1,copper)+wheel(49,17,14)+wheel(49,53,14)+arrow(9,35,28,35,ice,1.5,4)+arrow(75,35,92,35,ice,1.5,4);
  const extrusion=path('M20 20H56L66 30H95V40H66L56 50H20Z',warm,1,copper)+rect(7,21,13,28,steel)+path('M20 16H59L70 27M20 54H59L70 43',ice,4)+arrow(26,35,54,35);
  const powders=path('M17 22V57H83V22',ice,4)+box(22,12,54,8,4)+grid(30,n=>disk(24+5.6*(n%10),34+8*Math.floor(n/10),2.7,n%3?steel:copper))+arrow(49,0,49,9,warm,2,4);
  const stamping=path('M14 28H32V56H68V28H86',ice,7)+path('M9 22H37V50H63V22H91',warm,3)+box(42,10,16,32,3)+arrow(50,1,50,7,warm,1.4,3);
  const weld=rect(5,27,90,24,steel)+path('M28 27H72L58 51H42Z',warm,1,'#d4804899')+path('M37 27Q50 17 63 27L54 51H46Z',ice,1,end)+arrow(83,7,65,31);
  const rough=i=>shaft(10,36,77,[21,17.85,17.5,17.5][i])+dash('M10 18.5H87M10 53.5H87',warm)+(i===3?path('M37 34L45 43L63 25',dark,3):'');
  const route=shift(0,15,.42,rough(0))+shift(58,15,.42,rough(2))+arrow(42,30,56,30,warm,1.6,4);
  const chip=path('M6 33H42L54 47H94V60H6Z',ice,1,steel)+path('M43 32L68 7H94V40L54 47Z',ice,1,end)+
    path('M6 29H32Q38 29 46 21C64 4 36 0 36 12',warm,5)+dash('M32 33L54 47',dark)+arrow(12,45,31,45,dark);
  const blade=(x,y)=>path('M'+x+' '+y+'l-4 -12h16Z',warm,1,copper);
  const turning=shaft(12,37,74,16)+blade(63,21)+arrow(54,10,20,10)+path('M77 16C97 1 98 66 78 58',ice,1.6)+arrow(85,59,76,57,ice,1.6,4);
  const milling=box(10,45,75,12,5)+rect(40,7,22,36,steel)+grid(3,j=>path('M40 '+(9+9*j)+'l22 9',dark,1.6))+arrow(24,48,70,48,warm,1.6,5);
  const drilling=path('M12 36H41V51L50 57L59 51V36H88V62H12Z',ice,1,steel)+path('M43 6H57V43L50 48L43 43Z',ice,1,end)+grid(4,i=>path('M43 '+(8+8*i)+'l14 7',ice,1.2))+arrow(69,13,69,32);
  const grinding=box(13,51,72,10,3)+wheel(49,29,21)+grid(20,i=>dot(49+21*Math.cos(i*Math.PI/10),29+21*Math.sin(i*Math.PI/10),1.7))+path('M57 49l19 -11M61 49l28 -3',warm,1.2);
  const finish=i=>path('M6 46'+grid(10,n=>'l4 -'+(i?4:12)+'l4 '+(i?4:12))+'V60H6Z',ice,1,steel)+dash('M6 30H90')+arrow(47,5,47,i?38:28);
  const planning=shaft(15,39,36,18)+shaft(51,39,34,10)+path('M15 6V61M51 6V20',ice,1.3)+arrow(33,11,15,11,warm,1.4,4)+arrow(33,11,51,11,warm,1.4,4);
  const fixture=i=>path('M9 30L49 64L89 30',ice,5)+disk(49,37,19,steel)+path('M49 37V54',dark,1.3)+(i?box(32,12,34,6,2)+arrow(49,1,49,10,warm,2,4):'');
  const wear=i=>ax+path('M14 51L30 49L45 44L60 42L75 34L90 26',ice,1.5)+[[14,51],[30,49],[45,44],[60,42],[75,34],[90,26]].slice(0,i+1).map(([x,y])=>dot(x,y)).join('');
  const icons={bonding:atoms,kinetics:energy(false),acidity:acid(5),redox,corrosion:corrosion(1),polymers:chains(1),
    families:bars,ferrous:carbon(0),selection:tension,heat:grains,casting,rolling,powder:powders,welding:weld,
    route,chip,turning,motions:milling,holes:drilling,grinding,finish:finish(0),planning,
    sequence:shift(0,12,.6,paper())+shift(50,20,.5,turning),fixture:fixture(1),wear:wear(5),quality:rough(3)};
  function paper(){return rect(9,5,69,57,dark)+shift(3,1,.82,planning)+path('M53 52H77',warm,2)}
  function parameter(id,stage=0){
    if(Object.hasOwn(machining.initial,id))return machining.parameter(id,stage);
    if(Object.hasOwn(labs.initial,id))return labs.parameter(id);
    const options={
      bonding:[t('共价键','Covalent'),t('离子键','Ionic')],
      kinetics:[t('无催化剂','Uncatalysed'),t('有催化剂','Catalysed')],
      corrosion:[t('完整涂层','Intact'),t('涂层划伤','Scratched'),t('裸露钢面','Bare steel')],
      polymers:[t('独立链','Separate chains'),t('交联','Cross-linked')],
      ferrous:[t('片状石墨','Flakes'),t('球状石墨','Nodules')],
      casting:[t('铸造','Casting'),t('锻造','Forging')],
      rolling:[t('轧制','Rolling'),t('挤压','Extrusion')],
      powder:[t('板料冲压','Stamping'),t('粉末压制','Compaction')],
      motions:[t('车削','Turning'),t('铣削','Milling')],
      fixture:[t('定位','Locate'),t('夹紧','Clamp')],
    }[id];
    if(options)return {name:t('比较图示','Compare diagrams'),options};
    const spec={
      acidity:['pH',2,1,''],selection:[t('轴向拉力','Axial pull'),5,2,' kN'],
    }[id];
    if(spec)return {name:spec[0],min:spec[1],step:spec[2],unit:spec[3]};
  }
  function drawing(id,position,stage=0,term,quiz=false){
    if(Object.hasOwn(machining.initial,id)){
      if(term==='stock')return machining.draw('quality',0);
      if(id==='turning'&&term){
        const step=term==='feed'?1:2;
        return machining.draw(id,step===1?5:7,step);
      }
      return machining.draw(id,position-10,stage,quiz);
    }
    const i=position-10,p=parameter(id),v=p&&!p.options?p.min+i*p.step:0;
    if(Object.hasOwn(labs.initial,id)&&term!=='grain'&&term!=='stop')return labs.draw(id,p.options?i:v,term);
    const caption={
      bonding:i?['异号离子相互吸引','Opposite charges attract']:['共享一对电子','A shared electron pair'],
      kinetics:['纵轴为能量 · 横轴为反应进程','Energy vs reaction progress'],
      corrosion:[['隔离水膜','Water film separated'],['划痕处金属暴露','Exposed steel at the scratch'],['局部腐蚀示意','Local attack on bare steel']][i],
      polymers:i?['橙色为链间连接','Orange links between chains']:['重复单元组成长链','Repeating units form chains'],
      families:['同体积 · 上钢下铝','Equal volume · steel above aluminium'],
      ferrous:i?['球墨铸铁 · 组织示意','Ductile iron · schematic']:['灰铸铁 · 组织示意','Grey iron · schematic'],
      casting:i?['上下模具压缩固体','Dies compress solid metal']:['液态金属填充型腔','Liquid metal fills a cavity'],
      rolling:i?['材料通过模孔','Metal passes through a die']:['轧辊转动 · 板厚减小','Rolling reduces thickness'],
      powder:i?['粉末压制 · 烧结前','Powder compaction before sintering']:['模具使板料弯曲','A die bends sheet metal'],
      welding:['箭头指向热影响区','Arrow · heat-affected zone'],
      chip:['切屑沿前刀面流出','Chip flows along the rake face'],
      motions:i?['铣刀旋转 · 工件进给','Rotating cutter · table feed']:['工件旋转 · 刀具进给','Rotating work · tool feed'],
      holes:['钻头沿孔轴进给','Drill feeds along the hole axis'],
      fixture:i?['压紧件保持接触','Clamp maintains contact']:['两侧槽面支承圆杆','Two faces support the rod']
    }[id];
    let body=shift(65,14,3.8,icons[id]),text=caption?t(...caption):'';
    const show=art=>{body=shift(65,14,3.8,art)};
    switch(id){
      case 'bonding':show(i?ionic:atoms);break;
      case 'kinetics':show(energy(i)+(i?dash('M12 42H22C36 42 29 9 48 9S67 51 80 51H91'):'')+arrow(48,41,48,i?26:10,ice,1.3,4));break;
      case 'acidity':
        show(acid(v)+label(9.5,57,'2',ice,5)+label(49.5,63,'7',ice,5)+label(89.5,57,'12',ice,5));
        text=t('25 °C 水溶液 · ','Water at 25 °C · ')+(v<7?t('酸性','acidic'):v===7?t('中性','neutral'):t('碱性','basic'));break;
      case 'redox':body+=label(150,48,t('氧化','Oxidation'),warm,18)+label(374,48,t('还原','Reduction'),ice,18);break;
      case 'corrosion':show(corrosion(i));break;
      case 'polymers':show(chains(i));break;
      case 'ferrous':show(carbon(i));break;
      case 'selection':{
        const m=measures('material',{pull:v});
        body=['steel','al'].map((key,j)=>{
          const dy=j*126,ext=m[key]*880;
          return label(18,46+dy,j?t('铝','Aluminium'):t('钢','Steel'),ice,19,'start')+
            shaft(30,86+dy,245,21)+shaft(275,86+dy,ext,21,copper)+arrow(290+ext,86+dy,332+ext,86+dy)+
            label(486,46+dy,quiz?(j?'70 GPa':'210 GPa'):(m[key].toFixed(3)+' mm'),warm,21,'end');
        }).join('')+dash('M275 50V249');
        text=v+' kN · Ø30 × 300 mm · '+t('伸长放大','extension enlarged');break;
      }
      case 'casting':show(i?forge:casting);break;
      case 'rolling':show(i?extrusion:rolling);break;
      case 'powder':show(i?powders:stamping);break;
      case 'motions':show(i?milling:turning);break;
      case 'fixture':show(fixture(i));break;
    }
    if(term==='ion'){show(ionic);text=t('正离子与负离子','Positive and negative ions')}
    if(term==='grain'){show(grains);text=t('晶粒与晶界','Grains and boundaries')}
    if(term==='stop'){show(shaft(22,35,64,15)+rect(14,11,8,48,steel)+arrow(92,35,64,35,warm));text=t('端面贴靠左侧挡块','End rests against the left stop')}
    if(term==='rake'){show(chip+arrow(74,27,55,20));text=t('箭头指向前刀面','Arrow · rake face')}
    return body+label(255,313,text,ice,19);
  }
  // Same starting view in the course, cross-course preview and exercise.
  const initial={...labs.initial,...machining.initial,corrosion:11,selection:15};
  return {positions,icons,drawing,parameter,initial};
}

