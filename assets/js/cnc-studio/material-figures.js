import {materialTools} from '../material-tools.js';
import {shaftLabs} from '../shaft-labs.js';
import {sectionLabs} from '../section-labs.js';
import {deformationLabs} from '../deformation-labs.js?v=components-1';

const variants={
  'axial-loads':[['拉伸','Pull'],['压缩','Push']],
  'stress-strain':[['100 mm²','100 mm²'],['200 mm²','200 mm²']],
  'shear-bearing':[['Ø 10 mm','Ø 10 mm'],['Ø 20 mm','Ø 20 mm']],
  torsion:[['r = 10 mm','r = 10 mm'],['r = 20 mm','r = 20 mm']],
  'section-shape':[['竖放','Upright'],['横放','Turned']],
  combined:[['弯扭组合','Both'],['纯扭转','Torque only']],
  cyclic:[['± 40 MPa','± 40 MPa'],['± 80 MPa','± 80 MPa']],
  energy:[['100 N','100 N'],['200 N','200 N']],
  redundancy:[['两端固支','Fixed'],['简支','Simple']],
  buckling:[['1 m','1 m'],['2 m','2 m']]
};
export function options(id,value,t,btn){
  return (variants[id]||[]).map((pair,i)=>btn('variant-'+i,t(...pair),'',`aria-pressed="${i===value}"`)).join('');
}
// Only loading diagrams use progress as a fraction of the target load.
// Other sliders sweep a geometric or material parameter in physical units.
export function progress(id,frame,t){
  switch(id){
    case 'internal-loads':return t('切口 ','Cut ')+(25+frame/2)+' cm';
    case 'deflection':return t('高度 ','Height ')+(30+Math.round(frame*.3))+' mm';
    case 'stress-state':return t('夹角 ','Angle ')+Math.round(frame*.9)+'°';
    case 'properties':return t('峰值 ','Peak ')+(frame*.002).toFixed(3)+'%';
    default:return frame+'%';
  }
}
export function initial(id,step){
  const start={'internal-loads':30,'stress-state':50,properties:80,deflection:50,cyclic:75};
  const second=id==='axial-loads'&&step===1||id==='torsion'&&step===2||id==='buckling'&&step===2;
  return {frame:start[id]??100,value:Number(second)};
}
const series=(count,fn)=>Array.from({length:count+1},(_,i)=>(i?'L':'M')+fn(i/count).join(' ')).join('');
export function draw(id,frame,value,t){
  const tools={...materialTools(t),t};
  const {path,el,arrow,label,shaft,group,ice,warm,steel,end,dark}=tools;
  const labs={...sectionLabs(tools),...shaftLabs(tools)};
  const load=deformationLabs(tools,labs,tools.twistModel);
  const f=frame/100;
  const text=(x,y,s,color=ice,n=20)=>label(x,y,s,color,n);
  const dash=d=>path(d,ice,1.4,'none','stroke-dasharray="6 6"');
  const heading=s=>text(255,30,s);
  const note=s=>text(255,309,s,warm,21);
  switch(id){
    case 'axial-loads':return load[id].draw(6,value,frame);
    case 'shear-bearing':return load[id].draw(value?20:10,2,frame);
    case 'torsion':return load[id].draw(value?20:10,0,frame);
    case 'bending':return load[id].draw(500,0,frame);
    case 'buckling':return load[id].draw(value?200:100,0,frame);
    case 'properties':return labs[id].draw(frame*20);
    case 'internal-loads':return labs[id].draw(25+frame/2);
    case 'deflection':return labs[id].draw(30+Math.round(frame*.3));
    case 'stress-state':return labs[id].draw(Math.round(frame*.9));
    case 'stress-strain':{
      const area=value?200:100,r=32*Math.sqrt(area/100),F=100*frame;
      return heading(t('轴向拉力','Axial pull')+' · '+F+' N')+
        shaft(108,151,294,r)+el(255,151,r*.37,r,'#ffb27466',warm,2.6)+
        (F?arrow(86,151,78-60*f,151,warm,4,10)+arrow(424,151,432+60*f,151,warm,4,10):'')+
        text(255,242,'A = '+area+' mm²')+note('σ = F / A = '+F/area+' MPa');
    }
    case 'section-shape':{
      const d='M-62 -98H62V-76H12V76H62V98H-62V76H-12V-76H-62Z';
      const y=165-(value?62:98)*f;
      return heading(t('相同的工字截面','Same I-section'))+
        group('translate(255 165) rotate('+(value?90:0)+')',path(d,ice,1.8,steel))+
        dash('M40 165H470')+path('M140 '+y+'H370',warm,3)+el(255,y,5,5,warm)+
        (f>.12?arrow(380,165,380,y,warm,3,9):'')+note(t('虚线为水平中性轴','Dashed line: neutral axis'));
    }
    case 'combined':{
      const torque=frame;
      return heading(t('悬臂圆轴','Cantilever shaft'))+shaft(68,166,23,88,end)+shaft(91,166,301,36)+
        dash('M50 166H480')+
        (!value&&frame?arrow(375,114-f*65,375,125,warm,4,11)+text(287,85,'F = '+frame*5+' N',warm):'')+
        (torque?path('M392 100C468 73 478 255 399 237',ice,4)+path('M390 233l17 -3 -5 15Z',ice,1,ice):'')+
        note('T = '+torque+' N·m');
    }
    case 'failure':{
      const sigma=frame*1.5,tau=frame,eq=Math.hypot(sigma,Math.sqrt(3)*tau);
      return heading(t('延性金属 · 屈服强度 200 MPa','Ductile metal · Yield strength 200 MPa'))+
        [['σ',sigma],['τ',tau],['σᵥ',eq]].map(([key,v],i)=>{
          const y=93+i*60;
          return text(37,y+6,key)+path('M68 '+y+'h300','#375a73',14)+
            (v?path('M68 '+y+'h'+(v*1.2),i===2?warm:ice,14):'')+text(435,y+6,v.toFixed(1)+' MPa',ice,18);
        }).join('')+dash('M308 59V252')+note(eq>=200?t('达到屈服条件','Yield criterion met'):t('未达到屈服条件','Below yield'));
    }
    case 'cyclic':{
      const wave=k=>[54+406*k,157-(value?86:43)*Math.sin(4*Math.PI*k)];
      return heading(t('交变应力','Alternating stress')+' · MPa')+arrow(54,262,54,60,ice)+arrow(54,157,483,157,ice)+
        text(24,78,'80')+text(24,249,'−80')+path(series(120,k=>wave(k*f)),warm,4)+el(...wave(f),6,6,warm)+note(t('时间 →','Time →'));
    }
    case 'energy':{
      const force=(value?2:1)*frame,extension=force/100;
      const x=90+extension*165,y=248-force*.92;
      return heading(t('力与位移','Force and displacement'))+arrow(90,248,90,41,ice)+arrow(90,248,466,248,ice)+
        path('M90 248L'+x+' '+y+'V248Z',ice,2,'#62c2ed48')+path('M90 248L'+x+' '+y,warm,3)+
        text(47,y+5,force+' N',ice,17)+text(x,273,extension.toFixed(2)+' mm',ice,17)+
        note('U = '+(force*extension/2000).toFixed(3)+' J');
    }
    case 'redundancy':{
      const curve=series(64,k=>{
        const u=Math.min(k,1-k),sag=value?2*u*(3-4*u*u):u*u*(3-4*u);
        return [69+372*k,137+72*f*sag];
      });
      return heading(t('相同的梁与跨中载荷','Same beam and centre load'))+dash('M69 137H441')+
        path(curve,ice,14)+path(curve,'#436787',9)+
        [69,441].map(x=>group('translate('+x+' 137)',value?
          (x===69?path('M0 8L-22 43H22Z',ice,2,end):el(0,25,17,17,end,ice,2))+path('M-30 47H30',ice,3):
          path('M0 -51V51',ice,12))).join('')+
        (frame?arrow(255,64,255,126+(value?72:18)*f,warm,4,12):'')+
        note(value?t('端部可转动','Ends can rotate'):t('端部转角为零','No end rotation'));
    }
  }
}
