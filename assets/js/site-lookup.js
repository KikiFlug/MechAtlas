import {mountLookup} from './lookup.js?v=motion-1';
import {lookupRoute} from './learning.js?v=motion-1';
import {buildIndex,panelSearch} from './search.js?v=motion-1';
import {workshopUrl} from './workshop-route.js';
import {pathUrl} from './conveyor-route.js';

const categories={
  all:['All','全部'], courses:['Courses','课程'], terms:['Terms','术语'],
  diagrams:['Diagrams','图解'], articles:['Articles','文章'], practice:['Practice','练习']
};
const groupTypes={
  courses:'courses',core:'courses',concepts:'terms',figures:'diagrams',modules:'diagrams',
  topics:'diagrams',articles:'articles',story:'articles',questions:'practice',
  speaking:'practice',variations:'practice'
};
// The shared bubble index covers lesson topics, linked terms and practice routes.
function categoryFor({group,href}){
  if(group!=='bubbles')return groupTypes[group];
  if(href.includes('&term='))return 'terms';
  if(href.includes('&topic='))return 'courses';
  return 'practice';
}

const courseUrl=id=>'course.html?id='+encodeURIComponent(id);
const read=window.MechNav.readJSON;

// Only punctuation, mixed-script tokens and missing compact lists require
// the full sources. Use the same inputs as the static index builder.
async function fullIndex(courses){
  const [content,catalog,links,knowledge,machine,story,topics,scenes,parts]=await Promise.all(
    ['course-content','concepts','knowledge-links','knowledge','machine-explorer',
     'story','search-topics','workshop','conveyor'].map(name=>read('data/'+name+'.json'))
  );
  const entries=buildIndex({
    courses,content,catalog,links,knowledge,machine,story,...topics,courseUrl,
    workshop:{scenes,workshopUrl},conveyor:{...parts,pathUrl},
    articleUrl:id=>'article.html?id='+encodeURIComponent(id),
    storyUrl:id=>'story.html?chapter='+encodeURIComponent(id)
  });
  return {entries,termGuides:links.termGuides};
}

export function createSiteLookup(trigger,courses){
  const find=panelSearch(read,()=>fullIndex(courses));
  return mountLookup(trigger,document.body,[...courses].sort((a,b)=>b.credits-a.credits),
    courseUrl,null,{find,lookupRoute,categories,categoryFor});
}
