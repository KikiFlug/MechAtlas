import {mount as mountStudio} from './studio.js?v=19';
import {materialDefs,materialTools} from '../material-tools.js';
import {lessons} from './material-lessons.js';
import {overview} from './material-map.js';
import {draw,initial,options,progress} from './material-figures.js';

const application=[
  {unit:'torsion',title:['力臂','Lever'],
    prompt:['齿轮受到 1 000 N 切向力，作用半径为 100 mm。轴传递多大扭矩？','A gear carries a 1,000 N tangential force at a radius of 100 mm. What torque does the shaft transmit?'],
    hint:['把半径换成米。','Convert the radius to metres.'],
    answer:['切向力垂直于半径。力乘力臂得到 1 000 × 0.1 = 100 N·m。','The force is perpendicular to the radius. Force times lever arm gives 1,000 × 0.1 = 100 N·m.']},
  {unit:'torsion',title:['扭转','Twist'],
    prompt:['只看这个扭矩，实心圆轴的最大剪应力在哪里？','Consider this torque alone. Where is shear stress highest in the solid round shaft?'],
    hint:['比较轴线与外缘。','Compare the axis and the surface.'],
    answer:['在线弹性范围内，剪应力从轴心的零值向外线性增大，在外缘最大。','In linear elastic torsion, shear stress rises linearly from zero at the axis. It is highest at the surface.']},
  {unit:'combined',title:['弯扭','Loads'],
    prompt:['把齿轮装在悬臂轴端，切向力还会引起什么？','Put the gear at the free end of a cantilever shaft. What else does the tangential force cause?'],
    hint:['相对于轴线，力是横向的。','The force acts across the shaft.'],
    answer:['它也会使轴弯曲。要在同一点检查弯曲正应力与扭转剪应力的组合作用。','It also bends the shaft. Check bending stress and torsional shear together at the same point.']},
  {unit:'cyclic',title:['疲劳','Fatigue'],
    prompt:['轴在方向固定的横向力下转动。一次静强度检查够吗？','The shaft rotates under a transverse force of fixed direction. Is one static strength check enough?'],
    hint:['跟踪外缘上的一个材料点。','Follow a point on the shaft surface.'],
    answer:['不够。这个点的弯曲应力反复交替，可能引起疲劳。还要检查轴肩等应力集中处。','No. Bending stress at this point alternates and can cause fatigue. Check stress concentrations such as shoulders too.']}
];
function caseDiagram(q,t){
  const {el,arrow,path,label,steel,end,dark,ice,warm,shaft}=materialTools(t);
  if(q===0)return el(210,166,115,115,steel,ice,2)+el(210,166,92,92,dark,ice,2)+el(210,166,31,31,steel,ice,2)+
    path('M210 166H325',ice,3)+path('M265 166V118H180',ice,1.6)+label(217,111,'100 mm',ice,20)+arrow(325,166,325,38,warm,5,13)+
    label(399,88,'1 000 N',warm,22)+label(210,310,t('齿轮端视图','Gear end view'),ice,19);
  if(q===1)return draw('torsion',100,0,t);
  if(q===2)return shaft(62,166,24,95,end)+shaft(86,166,302,27)+shaft(351,166,39,89)+
    el(390,166,11,27,end,ice,2)+arrow(423,166,423,51,warm,5,13)+label(364,42,'1 000 N',warm,20)+
    label(255,303,t('悬臂轴与齿轮','Cantilever shaft and gear'),ice,20);
  return draw('cyclic',100,0,t);
}
function knowledge(item,{model,content,t,local,url,notes,textPair,icon,site,arrow}){
  const key=item.id,rule=lessons[key].rule;
  const chapters=({properties:[5,6],combined:[7,8],cyclic:[10],failure:[9],energy:[],redundancy:[]})[key]??[item.core];
  const terms=item.terms.map(i=>model.terms[i]);
  const links=chapters.map(n=>`<a href="${notes()}#core-${n}">${icon('book')}${t(content.coreKnowledge[n-1].titleZh,content.coreKnowledge[n-1].titleEn)}</a>`);
  const article=content.coreKnowledge[chapters[0]-1]?.articleId;
  if(article)links.push(`<a href="${site.articleUrl(article)}">${arrow(t('图解文章','Article'))}</a>`);
  return `<div class="kicker">${t('核心知识','Core knowledge')}</div>
    <h2 id="detail-title">${local(item.name)}</h2>
    ${textPair({zh:rule[0],en:rule[1]})}
    ${terms.map(term=>`<a href="${url}&amp;term=${term.id}">${local(term.name)} ${icon('next')}</a>${textPair(term.definition)}`).join('')}
    <div class="foot">${links.join('')}<a href="${url}&amp;topic=${key}">${arrow(t('分步图解','Step-by-step'))}</a></div>`;
}
function bridge(id,url,t,icon){
  const step=({torsion:'radius',combined:'draw',cyclic:'shoulder',failure:'shoulder','section-shape':'radius',
    'stress-state':'draw','stress-strain':'draw',properties:'shoulder',energy:'speak',buckling:'speak'})[id]||'force';
  return `<a class="link" href="${url}&amp;view=bubbles&amp;shaft=${step}">${icon('explore')}${t('传动轴练习','Shaft practice')}</a>`;
}
const subject={
  className:'materials',startUnit:'axial-loads',defs:materialDefs,lessons,overview,application,caseDiagram,knowledge,
  draw,initial,options,progress,bridge,reading:(_id,v,fallback,integer)=>integer(v,0,1,fallback),
  headline:['载荷怎样改变构件的形状和内部受力？','How does a load change a part’s shape and internal forces?'],
  caseTitle:['从齿轮受力到轴的疲劳','From gear force to shaft fatigue']
};
export function mount(site,course,sets,content){
  mountStudio(site,course,sets,content,subject);
}
