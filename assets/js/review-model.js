// Use the same permanent anchors as the reader. Marks survive changes in course order.
export function curriculum({courses,content,catalog,links}){
  return courses.filter(c=>!c.isPractice).sort((a,b)=>b.credits-a.credits).map(course=>{
    const id=course.id,d=content[id],anchors=catalog.courses[id];
    const list=[{slot:'overview',kind:'overview',answer:d.overview,article:d.questions[0]?.articleId}];
    d.questions.forEach((q,i)=>{
      [q,...q.followUps].forEach((part,j)=>list.push({
        slot:anchors.questions[i][j],kind:j?'deep':'question',prompt:part.q,answer:part.a,
        topic:q.topic,article:q.articleId,parent:j?q.q:null
      }));
    });
    d.coreKnowledge.forEach((core,i)=>list.push({
      slot:anchors.cores[i],kind:'core',topic:{en:core.titleEn,zh:core.titleZh},
      answer:core.answer,article:core.articleId,core:i+1
    }));
    for(const card of list){
      if(card.core)card.anchor=links.coreSections[id][card.slot][0];
      if(card.kind==='deep'){
        const target=links.extra[id+'#'+card.slot]?.[0];
        if(target)[card.article,card.anchor]=target.split('#');
      }
    }
    return {...course,items:list.map((v,index)=>({...v,id,index,key:id+'/'+v.slot}))};
  });
}
