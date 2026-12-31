import {timedFigures} from './timed-figure.js?v=drawing-1';
import {cycle} from './drive-labs.js';

// Liquid head in kPa. Flow input is L/min, pipe areas are in cm².
export const head=(rho,h)=>rho*9.81*h/1000;
export const speed=(q,area=1)=>q/(6*area);
export const gasBalance=(f,work)=>({heat:100*f,work:work*f,stored:(100-work)*f});

// Area varies linearly over each taper. Map equal transported volumes to
// positions by inverting the integral of area along the pipe, in drawing units.
export function areaAt(x){
  return .5+Math.max(0,Math.min(.5,(Math.abs(x)-48)/144));
}
export function pipeX(volume){
  const v=Math.abs(volume);
  if(v<=24)return 2*volume;
  const x=v>=78?120+v-78:48+72*(Math.sqrt(1+(v-24)/18)-1);
  return Math.sign(volume)*x;
}

export function thermalLabs({t,label,el,path,arrow,group,ice,warm,steel,copper,end,dark},parameter){
  const blue='#8ddeff',water='#194968',muted='#86aec5';
  const title=s=>label(255,29,s,ice,20);
  const note=s=>label(255,309,s,warm,19);
  const text=(x,y,s,c=ice)=>label(x,y,s,c,18);
  const rect=(x,y,w,h,fill,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.6,fill);
  const dot=(x,y,c=warm,r=5)=>el(x,y,r,r,c,dark,1.4);
  const dash=(d,c=muted)=>path(d,c,1.6,'none','stroke-dasharray="6 5"');
  const stream=(d,f,c=blue,w=3)=>path(d,c,w,'none','stroke-dasharray="8 16" stroke-dashoffset="'+(-f)+'"');
  const many=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
  const ms=v=>v.toFixed(2)+' m/s';
  const value=n=>String(+n.toFixed(1));

  function pressure(f,stage){
    if(stage===2){
      // Simple shear between parallel plates, no pressure gradient.
      return title(t('黏度 · 相邻液层相对滑动','Viscosity · layers slide past each other'))+
        rect(47,93,416,141,water,blue)+rect(32,234,446,19,steel)+rect(32+107*f,74,339,19,steel)+
        arrow(170,54,344,54,warm,3,9)+
        many(5,j=>{
          const a=(5-j)/6,y=234-141*a;
          return arrow(85,y,85+138*a,y,ice,2,7)+dot(258+107*a*f,y);
        })+dash('M258 234l'+107*f+' -141')+
        text(255,278,t('下板固定','Fixed lower plate'))+note(t('只看流速不能判断密度','Speed alone does not give density'));
    }
    const h=.5+1.5*f,y=75+72*h;
    function tank(x,rho,name){
      const colour=rho===1000?blue:warm;
      return text(x+70,60,name,colour)+rect(x,75,140,159,rho===1000?water:'#593f36',colour)+
        path('M'+x+' 66V235h140V66',ice,3)+
        many(4,j=>arrow(x+140,111+j*36,x+140+(j+1)*14*rho/1000,111+j*36,colour,2.8,7))+
        dash('M'+x+' '+y+'h140',ice)+dot(x+70,y,colour)+
        text(x+70,265,head(rho,h).toFixed(2)+' kPa',colour);
    }
    return title(t('相对液面的压力增量','Pressure rise below the surface'))+
      tank(stage?39:75,1000,t('水','Water'))+
      (stage?tank(275,800,t('油','Oil')):
        arrow(328,75,328,y,blue,2,7)+path('M316 75h24M316 '+y+'h24',blue,2)+
        text(406,135,t('深度','Depth'))+text(406,164,h.toFixed(2)+' m',warm))+
      note(stage?t('相同深度 ','Same depth ')+h.toFixed(2)+' m':t('越深，侧壁所受压力越大','Pressure on the wall rises with depth'));
  }

  function flow(f,stage,q){
    const v=speed(q),volume=q*1000/60;
    function tube(y,rate,turbulent=false){
      const travel=173*speed(rate)*f;
      return rect(40,y-33,430,66,water,blue)+
        many(3,j=>many(8,k=>{
          const x=50+(k*52+travel+(turbulent?5*rate/6*Math.sin(j+5*k+f*3):0)+416)%416;
          const wave=turbulent?6*Math.sin(.061*x+j+f*12)+3*Math.cos(.15*x+f*19+j*2):0;
          return dot(x,y+(j-1)*18+wave,j===1?warm:blue,3.7);
        }))+
        path('M33 '+(y-35)+'h444M33 '+(y+35)+'h444',ice,3);
    }
    if(stage===0)return title(t('截面积 1 cm² · 观察 1 秒','Area 1 cm² · watch one second'))+
      arrow(101,64,101+150*v,64,warm,3.5,9)+tube(129,q)+
      path('M255 82V175',warm,3)+
      text(255,207,t('已通过截面 ','Volume through section ')+value(volume*f)+' cm³')+
      rect(54,229,402,18,dark,muted)+rect(54,229,402*q*f/11,18,copper,warm)+
      note(value(volume)+' cm³/s · '+ms(v));
    return title(stage===1?t('相同截面 · 比较平均流速','Same area · compare mean speeds'):
      t('流态对照 · 示意','Flow patterns · schematic'))+
      text(255,64,stage===1?'5 L/min · '+ms(speed(5)):t('层流 · 有序分层','Laminar · orderly layers'),blue)+
      tube(115,stage===1?5:q)+
      text(255,192,stage===1?q+' L/min · '+ms(v):t('湍流 · 不规则波动','Turbulent · irregular motion'),warm)+
      tube(244,q,stage===2)+note(stage===1?t('流速比 ','Speed ratio ')+value(q/5)+' ×':
        t('平均流速 ','Mean speed ')+ms(v));
  }

  const half=x=>49*Math.sqrt(areaAt(x));
  const wall=s=>Array.from({length:111},(_,j)=>[35+4*j,130+s*half(-220+j*4)]);
  function throat(f,stage,q){
    const v=speed(q),fast=speed(q,.5);
    const row=(x,area,u)=>text(x,60,area+' cm²')+text(x,211,ms(u),warm);
    // Indicative static pressures only. The outlet area equals the inlet area.
    const bars=stage===1?[100,53,100]:[100,47,78];
    const states=stage===0?[t('相同流量','Same flow'),t('面积减半','Half area'),t('速度恢复','Speed restored')]:
      stage===1?[t('入口静压','Inlet pressure'),t('降低','Lower'),t('恢复','Restored')]:
        [t('入口静压','Inlet pressure'),t('降低','Lower'),t('部分恢复','Partial recovery')];
    return title([t('稳态 · 不可压缩 · 无泄漏','Steady · incompressible · no leaks'),
      t('等高 · 理想流动 · 无外功','Level · ideal flow · no shaft work'),
      t('等高 · 存在摩擦损失','Level · flow with friction')][stage])+
      path('M'+wall(-1).concat(wall(1).reverse()).join('L')+'Z',blue,2,water)+
      many(11,j=>{
        const x=pipeX((j*32+f*177*v)%352-176),h=half(x);
        return path('M'+(255+x)+' '+(130-h*.74)+'v'+1.48*h,muted,1.4)+
          dot(255+x,130,j%2?warm:blue,4);
      })+arrow(191,130,314,130,ice,2.6,8)+row(92,1,v)+row(255,.5,fast)+row(418,1,v)+
      states.map((s,j)=>text(92+163*j,stage?241:254,s)+(stage?rect(42+163*j,253,100,9,dark,muted)+rect(42+163*j,253,bars[j],9,blue,blue):'')).join('')+
      note([t('等体积标记在缩口处拉开','Equal-volume marks spread in the throat'),
        t('忽略摩擦时静压可恢复','Pressure recovers without friction'),
        t('摩擦使部分机械能转为内能','Friction raises internal energy')][stage]);
  }

  function energy(f,stage,v){
    const fixed=stage===2,w=fixed?0:v,m=gasBalance(f,w),y=154-.73*m.work;
    const bar=(row,name,n,fill)=>text(360,row,name+' · '+value(n)+' J')+
      rect(265,row+12,190,13,dark,muted)+(n>0?rect(265,row+12,1.9*n,13,fill,fill):'');
    return title(fixed?t('固定活塞 · 无其他功','Locked piston · no other work'):t('封闭气体 · 吸热 100 J','Closed gas · 100 J of heat in'))+
      rect(48,y,154,240-y,'#773f2d',warm)+many(4,j=>many(4,k=>
        dot(68+j*38+5*Math.sin(9*f+k),y+(240-y)*(.15+k*.23)+4*Math.cos(9*f+j),warm,3)))+
      path('M45 67V242H205V67',ice,5)+rect(49,y-17,152,17,steel)+rect(115,45,20,y-62,end)+
      (fixed?rect(30,y-21,38,12,copper,warm)+rect(182,y-21,38,12,copper,warm):
        w>0?arrow(179,y-22,179,41,blue,3,8):'')+
      many(3,j=>arrow(84+j*41,279,84+j*41,249,warm,3,8))+
      bar(76,t('吸热','Heat in'),m.heat,warm)+bar(150,t('对外做功','Work out'),m.work,blue)+
      bar(224,t('内能增量','Energy rise'),m.stored,'#edbd75')+
      note(t('最终做功 ','Final work ')+w+' J · '+t('内能变化 ','Change in energy ')+(100-w)+' J');
  }

  function transfer(f,stage,i){
    const hot=rect(56,74,55,168,copper,warm)+text(83,54,t('热壁','Hot wall'),warm);
    if(!i)return title(t('传导 · 穿过金属壁','Conduction through metal'))+
      rect(60,93,390,130,steel)+
      many(13,j=>rect(60+30*j,93,30,130,'rgba('+(240-13*j)+','+(121+6*j)+','+(58+15*j)+',.72)','none'))+
      many(3,j=>stream('M79 '+(125+33*j)+'H411',130*f,dark,4)+arrow(409,125+33*j,432,125+33*j,dark,3,8))+
      text(87,70,t('热端','Hot'),warm)+text(423,70,t('冷端','Cold'),blue)+
      text(255,258,t('金属壁','Metal wall'))+note(t('热量从高温处传向低温处','Heat moves from hot to cold'));
    if(i===2)return title(t('热辐射 · 真空','Thermal radiation · vacuum'))+hot+
      many(3,j=>{
        const y=103+j*55;
        const wave=Array.from({length:89},(_,k)=>[120+3.45*k,y+10*Math.sin(k*.36-11*f)]).join('L');
        return path('M'+wave,warm,2.7)+arrow(435,y,459,y,warm,2.6,7);
      })+text(278,269,t('电磁波','Electromagnetic waves'))+
      note(t('不需要空气作为介质','No air is needed'));
    const fan=stage===1;
    const rotor=group('rotate('+640*f+' 403 159)',many(4,j=>group('rotate('+90*j+' 403 159)',
      path('M403 159Q360 116 403 103Q427 120 403 159Z',ice,1.6,steel))))+dot(403,159,warm,8);
    return title(fan?t('强制对流 · 风扇送风','Forced convection · fan on'):t('自然对流 · 热空气上升','Natural convection · warm air rises'))+hot+
      (fan?el(403,159,65,65,dark,blue,2)+rotor+
        many(3,j=>stream('M326 '+(136+j*22)+'H178Q133 '+(136+j*22)+' 133 '+(96+j*65),337*f,blue,4))+
        arrow(308,103,216,103,blue,3,8)+arrow(133,93,133,69,warm,3,8)+arrow(133,223,133,247,warm,3,8):
        many(3,j=>stream('M427 '+(188+j*21)+'Q'+(263-j*56)+' 239 '+(210-j*35)+' 178V96',148*f,blue,4)+
          arrow(210-j*35,100,210-j*35,73,warm,2.6,7)))+
      note(fan?t('温差相同时，气流加快通常有助于散热','Faster air usually improves cooling'):
        t('较冷的空气补入','Cooler air moves in'));
  }

  function engine(f,stage,w){
    const {efficiency,rejected}=cycle(w),split=110+w;
    // Both edges of each band use the same horizontal control points.
    function band(y,h,to,c,fill){
      const trace=a=>'M32 '+(y+a)+'H166C245 '+(y+a)+' 252 '+(to+a)+' 331 '+(to+a)+'H465';
      return path(trace(0)+'v'+h+'H331C252 '+(to+h)+' 245 '+(y+h)+' 166 '+(y+h)+'H32Z',c,1.4,fill)+
        stream(trace(h/2),219*f,c,3)+arrow(448,to+h/2,477,to+h/2,c,2.5,7);
    }
    return title(t('循环热机 · 每循环吸热 100 J','Heat engine · 100 J in per cycle'))+
      band(110,w,75,warm,'#844b2c')+band(split,rejected,251-rejected,blue,water)+
      text(396,61,t('净功 ','Net work ')+w+' J',warm)+
      text(396,279,t('排热 ','Heat out ')+rejected+' J',blue)+
      text(98,88,t('吸热','Heat in'))+
      path('M32 103V217M23 110H41M23 210H41',ice,2)+
      text(109,248,t('热效率 ','Efficiency ')+Math.round(efficiency*100)+'%',warm)+
      note([t('吸热量等于净功与排热量之和','Heat in = net work + heat out'),
        t('橙带占比表示热效率','The orange fraction gives efficiency'),
        t('循环热机仍需向外排热','A cyclic heat engine must reject heat')][stage]);
  }

  const topics={
    pressure:{draw:pressure,notes:[
      ['移动测点，比较压力增量','Move the probe to compare pressure'],
      ['示例密度 · 水 1000，油 800 kg/m³','Water 1000 · oil 800 kg/m³'],
      ['上板向右移动，观察各层速度','The top plate moves to the right']]},
    flow:{draw:flow,parameter,notes:[
      ['橙线为计量截面','Orange line · measuring section'],
      ['上管固定为每分钟 5 升','Upper pipe fixed at 5 L/min'],
      ['仅比较流态，不由流量单独判定','Flow rate alone cannot identify the regime']]},
    throat:{draw:throat,parameter,notes:[
      ['三处体积流量相同','Volume flow is the same throughout'],
      ['沿同一流线，蓝条示意静压','One streamline · blue bars show pressure'],
      ['蓝条示意静压，比较两端','Compare the blue pressure bars']]},
    energy:{draw:energy,parameter,notes:[
      ['观察活塞位移与做功','Compare piston travel with work'],
      ['忽略整体动能和势能变化','Neglect bulk motion and height changes'],
      ['固定活塞，观察内能增量','Locked piston · follow the energy rise']]},
    transfer:{draw:transfer,parameter,notes:[
      ['比较传导和自然对流','Compare conduction and natural convection'],
      ['选择对流，观察风扇送风','Select convection to see forced airflow'],
      ['选择辐射，观察真空传热','Select radiation to see transfer in vacuum']]},
    engine:{draw:engine,parameter,notes:[
      ['调整净功，对照排热量','Vary net work and compare heat out'],
      ['色带宽度与能量成正比','Band widths represent energy'],
      ['仅演示能量分配','Energy balance only']]}
  };
  for(const spec of Object.values(topics))spec.caption=level=>t(...spec.notes[level]);
  return timedFigures(topics,t,el(255,159,244,157,'url(#ma-aura)'));
}
