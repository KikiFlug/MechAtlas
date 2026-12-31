import {questionUnits} from './question-units.js';
import {mount as mountStudio} from './studio.js?v=19';
import {materialDefs} from '../material-tools.js';

// One course family shares a physical case. Each lesson links to a precise
// destination in both other courses, while retaining its own diagram settings.
export function linkedStudio({courses,courseInfo,lessons,paths,questions,cases,diagrams,overview,snapshots,practiceFor}){
  const keyFor=id=>Object.keys(courses).find(k=>courses[k]===id);
  function accepts(id,model,content){
    const k=keyFor(id),branches=questionUnits[id];
    return content?.questions?.length===branches.length&&content.questions.every((q,i)=>q.followUps.length+1===branches[i].length)&&
      model?.topics?.length===Object.keys(lessons[k]).length&&model.topics.every(x=>lessons[k][x.id]&&
        x.questions.length===3&&content.coreKnowledge?.[x.core-1]&&x.terms.every(id=>model.terms.some(term=>term.id===id)));
  }
  function mount(site,course,sets,content){
    const k=keyFor(course.id),info=courseInfo[k],figures=diagrams(k),application=cases[k];
    function related(id,{site,t,tr,arrow}){
      const group=Object.keys(info.paths).find(p=>info.paths[p].includes(id));
      const [prompt,...destinations]=paths[group];
      const links=Object.entries(courses).map(([key,cid],i)=>{
        if(key===k)return '';
        const course=site.courses.find(c=>c.id===cid),unit=destinations[i];
        return '<a class="related-topic" href="'+site.courseUrl(cid)+'&amp;studio=explore&amp;unit='+unit+'"><small>'+
          t(course.nameZh,course.nameEn)+'</small><strong>'+arrow(tr(questions[unit]))+'</strong></a>';
      }).join('');
      const [practice,lab]=practiceFor(k,id,site,t);
      return '<h3 class="family-prompt">'+tr(prompt)+'</h3>'+links+
        '<div class="foot"><a class="related-practice" href="'+practice+'">'+arrow(lab)+'</a></div>';
    }
    const caseDiagram=(q,t)=>{
      const [id,frame,value,other,step]=snapshots[k][q];
      return (other?diagrams(other):figures).draw(id,frame,value,t,'case',step);
    };
    mountStudio(site,course,sets,content,{
      ...info,...figures,className:'materials connected '+k,defs:materialDefs,
      startUnit:sets[course.id].topics[0].id,lessons:lessons[k],application,caseDiagram,related,
      overview:(id,api)=>overview(k,lessons[k],id,api)
    });
  }
  return {accepts,mount};
}
