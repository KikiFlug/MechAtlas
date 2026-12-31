// One key per question, so grading in another tab never replaces a whole deck.
// The overview is shared by all threads and each case by its four entry courses.
const prefix='mechatlas.weak.v1.';
export const progressPage='course.html?review=1&amp;reviewMode=progress';
export const weakPage='course.html?review=1&amp;reviewMode=interview';
export const questionKey=(course,thread,q,set)=>set?'case.'+set+'.'+q:
  course+'.'+(q?thread+'.'+q:'overview');
export const marksChanged=e=>e.key===null||e.key.startsWith(prefix);
export const rating=(t,n)=>[t('没答出','Not yet'),t('有遗漏','Missed details'),t('独立说清','Explained it')][n];
export const overview=t=>t('这门课主要研究什么？','What is this course about?');

export function recordMark(id,grade,unit){
  try{
    // Keep the latest explicit rating, including a successful retry.
    // Earlier versions removed grade 2. Missing keys must stay unrated.
    localStorage.setItem(prefix+id,JSON.stringify({grade,unit,time:Date.now()}));
    return true;
  }catch{return false}
}
export function readRatings(){
  const entries=[];
  try{
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(!key?.startsWith(prefix))continue;
      const raw=localStorage.getItem(key);
      let v;
      try{v=JSON.parse(raw)}catch{continue}
      if(![0,1,2].includes(v?.grade)||!Number.isFinite(v.time))continue;
      entries.push({id:key.slice(prefix.length),grade:v.grade,time:v.time,unit:v.unit});
    }
  }catch{return null}
  return entries;
}
export function readMarks(){
  const entries=readRatings();
  if(!entries)return null;
  return entries.filter(r=>r.grade!==2).sort((a,b)=>a.grade-b.grade||a.time-b.time||a.id.localeCompare(b.id));
}
