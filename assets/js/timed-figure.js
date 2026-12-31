// Shared parameter, progress and playback controls for course figures.
import {mountMotion} from './transmission-labs.js?v=components-1';
const limit=300;
export function timedFigures(topics,t,glow){
  function view(id,stage,frame){
    const spec=topics[id],parameter=spec.parameter?.(stage),control=parameter??spec.control;
    // Course parameters store one of eleven ticks in the existing 10–20 history field.
    const choices=parameter?.options;
    const step=control?.step??1, min=control?.min??0;
    const max=parameter?min+10*step:control?.max??limit;
    function value(){
      if(parameter)return min+(frame.target()-10)*step;
      return control?frame.target()-control.offset:frame.get();
    }
    function readout(){
      if(control)return control.format?.(value())??value()+control.unit;
      return spec.readout?.(frame.get()/limit,stage)??Math.round(value()/3)+'%';
    }
    const title=parameter?.name??control?.title()??spec.title?.(stage)??t('演示进度','Progress');
    const body=()=>glow+spec.draw(frame.get()/limit,stage,value());
    const html=()=>'<svg class="shaft-view" viewBox="0 0 510 330">'+body()+'</svg>'+
      (choices?frame.variantButtons(parameter):'<label class="adjust"><span>'+title+'</span><output>'+readout()+'</output>'+
      '<input type="range" data-component min="'+min+'" step="'+step+'" max="'+max+'" value="'+value()+'" aria-label="'+title+'"></label>')+
      '<span class="diagram-name">'+spec.caption(stage)+'</span>';
    function mount(figure,commit){
      const range=figure.querySelector('input'),svg=figure.querySelector('.shaft-view');
      function describe(){
        const labels=[...svg.querySelectorAll('text')].map(n=>n.textContent).join(' · ');
        if(range)range.setAttribute('aria-valuetext',readout()+' · '+labels);
        else{
          svg.setAttribute('role','img');
          svg.setAttribute('aria-label',choices[value()]+' · '+labels);
        }
      }
      function paint(next){
        frame.set(next);
        if(range){
          range.value=value();
          figure.querySelector('output').textContent=readout();
        }
        svg.innerHTML=body();
        describe();
      }
      const playback=mountMotion(figure,t,0,{limit,increment:30,read:frame.get,paint,commit});
      if(choices)playback.switchPath=()=>{paint(frame.get());playback.reset()};
      else range.oninput=()=>{
        if(control)frame.setTarget(parameter?10+(range.valueAsNumber-min)/step:range.valueAsNumber+control.offset);
        paint(control?(spec.initial??frame.get()):range.valueAsNumber);
        playback.reset();
      };
      describe();
      return playback;
    }
    return {html,mount};
  }
  return {topics,view,initial:id=>topics[id].initial??0,limit};
}
