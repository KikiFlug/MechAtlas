import {groupedMap} from './grouped-map.js';
import {materialTools} from '../material-tools.js';
import {toothOutline} from '../mechanism-labs.js';

const plates={
  mechanisms:[
    [['构件与约束','Links & joints'],['four-bar','joints','links','mobility'],[[199,94],[343,108],[80,269],[449,325]]],
    [['运动转换','Motion conversion'],['dead-center','slider-crank','cam'],[[141,140],[431,140],[230,335]]],
    [['齿轮与分析','Gear systems'],['gear-mesh','gear-trains','analysis'],[[219,168],[451,161],[232,337]]]
  ],
  design:[
    [['轴系设计','Shaft design'],['design-checks','joints','fatigue','shaft-layout'],[[133,134],[371,174],[212,237],[320,263]]],
    [['支承与润滑','Bearings'],['bearing-types','bearing-loads','lubrication','springs'],[[137,107],[446,132],[168,326],[426,354]]],
    [['动力传递','Transmission'],['spur-gears','worm-drive','belt-chain','couplings'],[[168,117],[427,92],[165,324],[416,330]]]
  ],
  control:[
    [['反馈与建模','Feedback & model'],['model','feedback','loops','transfer'],[[151,146],[453,146],[84,274],[370,326]]],
    [['响应与调节','Response & tuning'],['response','stability','pid','frequency-response'],[[164,131],[449,132],[129,337],[443,326]]]
  ]
};

function plate(key,t){
  const {el,path,group,shaft,box,arrow,label,ice,warm,copper,steel,end,dark}=materialTools(t);
  const ring=(x,y,r,fill=end)=>el(x,y,r,r,fill,ice,1.5);
  const pin=(x,y)=>ring(x,y,18,steel)+ring(x,y,11,dark)+ring(x,y,5,copper);
  const bar=(d,color=steel)=>path(d,dark,40)+path(d,color,34)+path(d,'#d6efff',1.4);
  const gear=(x,y,n,r,fill=steel)=>group('translate('+x+' '+y+')',path(toothOutline(n,r),ice,1.2,fill)+ring(0,0,r*.73)+ring(0,0,r*.45,dark)+pin(0,0));
  const dash=d=>path(d,ice,2,'none','stroke-dasharray="5 8"');
  const fixed=(x,y)=>group('translate('+x+' '+y+')',path('M-44 32L-20 -9Q0 -35 20 -9L44 32Z',ice,2,end)+box(-46,32,92,12));
  const chart=(x,y,fn)=>group('translate('+x+' '+y+')',path('M0 0V132H200',ice,2)+fn);
  const wave=(fn,c=warm)=>path(Array.from({length:121},(_,i)=>(i?'L':'M')+(200*i/120)+' '+fn(i/120)).join(' '),c,4);
  switch(key){
    case 'mechanisms0':
      return box(53,268,457,21,12)+fixed(119,223)+fixed(463,223)+dash('M119 223H463')+
        bar('M119 223L199 94',copper)+bar('M199 94L343 108')+bar('M343 108L463 223')+
        pin(119,223)+pin(199,94)+pin(343,108)+pin(463,223)+
        box(84,361,410,14)+box(378,326,95,35,12)+arrow(280,337,358,337,warm,5,13);
    case 'mechanisms1':
      return ring(141,140,83)+ring(141,140,64,dark)+box(316,171,210,17)+box(385,109,92,62)+
        bar('M141 140H211',copper)+bar('M211 140H431')+pin(141,140)+pin(211,140)+pin(431,140)+
        arrow(500,71,380,71,warm,4,11)+el(239,334,78,55,copper,ice,2)+pin(202,334)+
        ring(333,334,18,steel)+box(351,329,130,14)+box(396,311,37,50);
    case 'mechanisms2':
      return gear(145,168,20,74,copper)+gear(256,168,10,37)+
        dash('M451 160m-88 0a88 88 0 1 0 176 0a88 88 0 1 0-176 0')+
        gear(451,161,20,59)+gear(451,73,10,29,copper)+bar('M451 161V73')+pin(451,161)+pin(451,73)+
        dash('M94 357C177 229 444 269 503 355')+bar('M232 337L321 293',copper)+pin(232,337)+pin(321,293);
    case 'design0':
      return box(54,318,484,23,10)+box(86,214,90,104)+box(439,214,74,104)+
        shaft(46,219,507,38)+shaft(106,219,58,86)+shaft(164,219,156,67)+shaft(320,219,88,38)+
        box(337,169,70,19,9)+shaft(436,219,62,86)+
        path('M213 152l-5 22 15 23 -17 19 6 21',dark,5)+arrow(270,44,270,132,warm,6,16)+
        arrow(133,392,133,350,ice,5,14)+arrow(468,392,468,350,ice,5,14);
    case 'design1':
      return ring(157,156,99,steel)+ring(157,156,81,dark)+ring(157,156,45,steel)+ring(157,156,31,dark)+
        Array.from({length:10},(_,i)=>ring(157+63*Math.cos(i*Math.PI/5),156+63*Math.sin(i*Math.PI/5),17,steel)).join('')+
        shaft(335,156,183,28)+shaft(368,156,58,65)+arrow(415,57,520,209,warm,6,14)+dash('M415 57H520V209')+
        box(65,299,198,23)+path('M65 335H263','#6bd8ff',19)+box(65,350,198,23)+
        path('M332 342H350l12 -40 22 80 22 -80 22 80 22 -80 22 80 14 -40H516',ice,6)+box(325,293,10,98)+box(513,293,10,98);
    case 'design2':
      return gear(110,124,18,58,copper)+gear(245,124,24,77)+gear(435,169,26,60)+shaft(332,87,196,22)+
        Array.from({length:7},(_,i)=>path('M'+(358+i*21)+' 64l15 46',warm,9)).join('')+
        ring(98,323,42,steel)+ring(238,323,62,steel)+path('M92 281L229 261A62 62 0 1 1 229 385L92 365A42 42 0 0 1 92 281Z',warm,8)+
        pin(98,323)+pin(238,323)+shaft(329,328,213,21)+shaft(376,328,53,51)+shaft(439,328,49,51,copper);
    case 'control0':
      return path('M151 75H449a72 72 0 0 1 0 144H151a72 72 0 0 1 0-144Z',ice,12,end)+
        ring(151,147,62,steel)+ring(449,147,62,steel)+ring(151,147,40)+ring(449,147,40)+pin(151,147)+pin(449,147)+
        arrow(234,44,364,44,warm,5,14)+box(427,124,47,43)+path('M450 147H542V326H385M210 326H84V147H120',ice,3)+
        arrow(483,326,400,326,ice,3,12)+arrow(84,268,84,211,warm,3,12)+
        path('M210 286H389V366H210Z',ice,2,dark)+label(300,337,'G(s)',ice,31);
    case 'control1':
      return chart(58,55,dash('M0 26H200')+wave(u=>26+106*Math.exp(-5*u)))+
        chart(342,55,dash('M0 66H200')+wave(u=>66-63*Math.cos(u*23)*Math.exp(-2*u)))+
        chart(58,259,wave(u=>65+44*Math.cos(2*Math.PI*u),ice)+wave(u=>124-100*(u-Math.sin(2*Math.PI*u)/(2*Math.PI))))+
        chart(342,259,wave(u=>66-53*Math.sin(12.57*u),ice)+wave(u=>66-30*Math.sin(12.57*u-1)));
  }
}

export function overview(course,lessons,id,api){
  return groupedMap(plates,plate,course,lessons,id,api);
}
