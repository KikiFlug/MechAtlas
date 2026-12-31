export function groupedMap(plates,plate,course,lessons,id,{topics,btn,t,tr,label}){
  const list=plates[course],index=list.findIndex(row=>row[1].includes(id));
  const [name,units,points]=list[index];
  const tabs=list.length===1?'':list.map(([name,keys],i)=>btn('group-'+keys[0],tr(name),'','aria-pressed="'+(index===i)+'"')).join('');
  const leads=units.map((unit,i)=>{
    const [x,y]=points[i],left=i%2===0,h=units.length===6?72+158*Math.floor(i/2):i<2?113:347;
    return '<g class="lead" data-point="'+unit+'"><path d="M'+(left?-34:634)+' '+h+'H'+(left?28:572)+'L'+x+' '+y+'"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="12"/><circle cx="'+x+'" cy="'+y+'" r="5"/></g>';
  }).join('');
  const buttons=units.map((key,i)=>btn('topic-'+key,'<strong>'+label(topics.find(x=>x.id===key))+
    '</strong><span>'+tr(lessons[key].caption)+'</span>','hot slot-'+i,'data-label="'+key+'"')).join('');
  const chooser=tabs?'<div class="material-sections" role="group" aria-label="'+t('主题分组','Topic groups')+'">'+tabs+
    '</div>':'';
  const layout=units.length===6?' six-points':'';
  return chooser+'<div class="drawing-space"><div class="blueprint'+layout+'"><svg class="machine" viewBox="-240 0 1080 460" role="img" aria-label="'+
    tr(name)+'">'+plate(course+index,t)+leads+'</svg>'+buttons+'</div></div>';
}
