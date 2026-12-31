import {studioCourses,courseIds} from './courses.js?v=9';
import {oralAnswers} from './oral-answers.js';
import {scenarios} from './scenario-questions.js';
import {series} from './cross-practice.js?v=3';
import {questionUnits} from './question-units.js';
import {questionKey} from './weak-questions.js?v=2';

// Always resolve labels and answers from the live bilingual content. Never
// render text or destinations supplied by the browser's stored records.
export function questions(site){
  const items=new Map();
  const add=(course,thread,n,data,set)=>{
    const id=questionKey(course,thread,n,set);
    items.set(id,{...data,id,thread,n,set,course:site.courses.find(c=>c.id===course),scope:set?'case':'course'});
  };
  for(const course of studioCourses){
    const content=site.content[course];
    add(course,0,0,{a:content.overview,topic:{zh:'课程概述',en:'Overview'}});
    content.questions.forEach((parent,i)=>{
      const units=questionUnits[course][i];
      add(course,i,1,{unit:units[0],q:parent.q,topic:parent.topic,a:oralAnswers[course][i],full:parent.a});
      parent.followUps.forEach((row,j)=>add(course,i,j+2,{
        unit:units[j+1],q:row.q,a:row.a,topic:parent.topic,parent:parent.q,
        sketch:course===courseIds.cnc&&i===1&&j===0
      }));
    });
  }
  for(const [set,group] of Object.entries(series)){
    group.steps.forEach((step,n)=>add(step.course,0,n,{
      ...scenarios[set][step.unit],topic:{zh:group.title[0],en:group.title[1]},step
    },set));
  }
  return items;
}

export function diagram(site,t,item){
  const step=item.step;
  const unit=step?.unit||item.unit;
  const target=site.courseUrl(item.course.id);
  if(!unit)return `<a href="${target}">${t('课程全景','Course overview')} →</a>`;
  const preset=step?'&amp;frame='+step.frame+'&amp;value='+step.value:'';
  return `<a href="${target}&amp;studio=explore&amp;unit=${encodeURIComponent(unit)}${preset}">${t('查看图解','Explore diagram')} →</a>`;
}
