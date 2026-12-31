import {materialTools} from '../material-tools.js';
import {lessons} from './material-lessons.js';

// Each plate has two callouts on each side. Points are in the drawing's coordinates.
const plates=[
  {name:['拉伸与材料','Axial loading'],units:['axial-loads','stress-state','stress-strain','properties'],
    points:[[76,196],[349,202],[189,298],[430,347]]},
  {name:['梁与截面','Beams'],units:['internal-loads','section-shape','bending','deflection'],
    points:[[118,188],[481,161],[161,254],[300,271]]},
  {name:['连接与传动','Shafts'],units:['shear-bearing','torsion','cyclic','combined'],
    points:[[102,193],[533,171],[204,247],[378,213]]},
  {name:['约束与失效','Limits & failure'],units:['redundancy','buckling','energy','failure'],
    points:[[93,134],[440,160],[186,335],[487,332]]}
];
function plate(n,t){
  const {path,shaft,arrow,box,el,group,steel,ice,warm,end,dark,copper}=materialTools(t);
  const dot=(x,y)=>el(x,y,6,6,dark,ice,1.6);
  const line=(d)=>path(d,'#98daef',1.5,'none','stroke-dasharray="7 6"');
  const load=(x,y,X,Y)=>arrow(x,y,X,Y,warm,6,16);
  const chart=(x,y,body)=>group('translate('+x+' '+y+')',path('M0 0v90h145',ice,2)+body);
  if(n===0)return shaft(110,196,380,38)+shaft(86,196,72,65,steel,.28)+shaft(442,196,72,65,steel,.28)+
    [99,113,127,455,469,483].map(x=>path('M'+x+' 131a18 65 0 0 1 0 130','#376181',2)).join('')+
    load(66,196,4,196)+load(538,196,598,196)+line('M158 111V309M442 111V255M160 196H433')+
    group('translate(345 196) skewX(-27)',el(0,0,16,39,'#fba55080',warm,3))+
    arrow(347,196,393,107,ice,3,11)+arrow(347,196,427,237,warm,3,11)+
    path('M158 283v30m0 -15h157m0 -15v30',ice,2)+
    chart(356,307,path('M0 90L62 18H140',warm,4)+line('M110 18L48 90'));
  if(n===1){
    const support=x=>group('translate('+x+' 245)',path('M0 0L-30 49H30Z',ice,2,end)+dot(0,6)+box(-41,56,82,9));
    return line('M48 188H551M300 188V315')+support(84)+support(516)+
      path('M48 158H551L568 144H65Z',ice,1,'#b7d5e9')+box(48,158,503,15,0)+
      path('M59 173H548V224H59Z',ice,1,end)+box(48,224,503,14,10)+
      path('M84 245Q300 297 516 245',warm,3)+line('M118 116V261')+load(300,44,300,146)+
      arrow(84,383,84,318,ice,4,14)+arrow(516,383,516,318,ice,4,14)+
      path('M270 245h60M270 271h60',ice,2)+arrow(300,245,300,271,warm,3,9);
  }
  if(n===2){
    const gear=group('translate(371 213) scale(.65 1)',
      Array.from({length:22},(_,i)=>group('rotate('+i*360/22+')',box(-11,-129,22,24,4))).join('')+
      el(0,0,114,114,steel,ice,2)+el(0,0,96,96,end,ice,2)+
      Array.from({length:8},(_,i)=>group('rotate('+i*45+')',el(0,72,15,15,dark,ice,1.5))).join(''));
    return shaft(35,213,501,31)+shaft(61,213,90,55)+shaft(153,213,48,46,copper)+
      group('translate(102 138) rotate(90)',shaft(0,0,145,12,copper))+
      shaft(202,213,117,36)+shaft(315,213,56,105,end)+gear+shaft(371,213,49,51,copper)+shaft(420,213,113,31)+
      line('M0 213H584')+load(465,46,465,185)+path('M511 148C575 102 595 292 515 277',warm,5)+path('M503 273l20 -5 -5 18Z',warm,2,warm)+
      chart(129,304,path('M0 45Q16 -20 32 45T64 45T96 45T128 45',ice,3)+line('M0 45H140'));
  }
  return box(45,75,30,145,9)+box(289,75,30,145,9)+box(75,124,214,20,7)+
    path('M75 144C142 144 144 175 182 175S225 144 289 144',warm,3)+load(182,39,182,114)+
    line('M440 87V249')+path('M440 87Q508 168 440 249','#d6edff',18)+
    path('M440 87Q508 168 440 249','#5885a4',13)+dot(440,87)+dot(440,249)+load(440,22,440,74)+load(440,296,440,262)+
    chart(103,283,path('M0 90L135 7V90Z',ice,2,'#6ccfee40')+path('M0 90L135 7',warm,4))+
    shaft(354,357,110,39)+shaft(464,357,79,24)+path('M487 333l-8 12 11 8 -15 16',dark,5);
}
export function overview(id,{topics,btn,t,tr,label}){
  const index=plates.findIndex(p=>p.units.includes(id)),current=plates[index];
  const tabs=plates.map(p=>btn('group-'+p.units[0],tr(p.name),'',`aria-pressed="${p===current}"`)).join('');
  const leads=current.units.map((key,i)=>{
    const [x,y]=current.points[i],left=i%2===0,h=i<2?113:347;
    return `<g class="lead" data-point="${key}"><path d="M${left?-34:634} ${h}H${left?28:572}L${x} ${y}"/><circle cx="${x}" cy="${y}" r="12"/><circle cx="${x}" cy="${y}" r="5"/></g>`;
  }).join('');
  const buttons=current.units.map((key,i)=>btn('topic-'+key,
    '<strong>'+label(topics.find(x=>x.id===key))+'</strong><span>'+tr(lessons[key].caption)+'</span>',
    'hot slot-'+i,`data-label="${key}"`)).join('');
  return `<div class="material-sections" role="group" aria-label="${t('主题分组','Topic groups')}">${tabs}</div>
    <div class="drawing-space"><div class="blueprint">
      <svg class="machine" viewBox="-240 0 1080 460" role="img" aria-label="${tr(current.name)}">${plate(index,t)}${leads}</svg>${buttons}
    </div></div>`;
}
