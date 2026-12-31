import {questions} from './question-catalog.js?v=3';
import {curriculum} from '../review-model.js';
import {readRatings} from './weak-questions.js?v=2';

export const reviewStore='mechatlas.review.v1';
const overview={zh:'课程概述',en:'Overview'};

// The two banks may cover the same concept but have different rating scales.
// Look up stored IDs only against the current bank. A missing rating is unknown.
export function banks(site){
  const oral=new Map();
  for(const item of questions(site).values()){
    const {course,thread,set,n}=item;
    if(!oral.has(course.id))oral.set(course.id,{course,items:[]});
    const target='course.html?id='+course.id+'&studio=speak&kind='+
      (set?'scenario&set='+set:'interview&thread='+thread);
    oral.get(course.id).items.push({
      id:item.id,topic:item.topic,group:set?'case-'+set:n?'topic-'+thread:'overview',target
    });
  }
  const review=curriculum(site).map(course=>{
    let group;
    const items=course.items.map(row=>{
      if(row.kind!=='deep')group=row.slot;
      return {id:row.key,group,topic:row.topic||overview,
        target:'course.html?review=1&reviewMode=all&id='+course.id+'&item='+encodeURIComponent(row.slot)};
    });
    return {course,items};
  });
  return {oral:[...oral.values()],review};
}
function reviewRatings(){
  try{
    const marks=JSON.parse(localStorage.getItem(reviewStore))?.marks;
    return Object.entries(marks||{}).filter(([,v])=>v==='known'||v==='retry')
      .map(([id,v])=>({id,grade:v==='known'?2:0}));
  }catch{return null}
}
function stats(items){
  const counts=[0,0,0,0];
  for(const item of items)counts[item.grade]++;
  return {counts,total:items.length,rated:items.length-counts[3],weak:counts[0]+counts[1]};
}
function priority(a,b){
  return a.grade-b.grade||a.time-b.time;
}
export function report(bank,review){
  const records=review?reviewRatings():readRatings();
  if(!records)return null;
  const ratings=new Map(records.map(r=>[r.id,r]));
  const courses=bank.map(({course,items})=>{
    const groups=new Map();
    const rows=items.map(item=>{
      const mark=ratings.get(item.id);
      return {...item,grade:mark?.grade??3,time:mark?.time??0};
    });
    for(const row of rows){
      if(!groups.has(row.group))groups.set(row.group,[]);
      groups.get(row.group).push(row);
    }
    const topics=[...groups.values()].map(items=>{
      const summary=stats(items);
      const weak=items.filter(row=>row.grade<2).sort(priority);
      const next=weak[0]||items.find(row=>row.grade===3)||items[0];
      const target=weak.length&&!review?'course.html?review=1&reviewMode=interview&drill='+
        encodeURIComponent(weak.map(row=>row.id).join(',')):next.target;
      return {...summary,topic:next.topic,target,next,course};
    });
    return {course,rows,topics,...stats(rows)};
  });
  const topics=courses.flatMap(c=>c.topics);
  // Retry missed answers first. Otherwise finish a started course before
  // recommending the first unrated topic from a new course.
  const retry=topics.filter(t=>t.weak).sort((a,b)=>priority(a.next,b.next))[0];
  const partial=courses.find(c=>c.rated&&c.rated<c.total);
  const pending=t=>t.rated<t.total;
  const next=retry||partial?.topics.find(pending)||topics.find(pending);
  return {courses,next,started:courses.filter(c=>c.rated).length,...stats(courses.flatMap(c=>c.rows))};
}
