(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const local = (en,zh) => {
    const lang = document.documentElement.dataset.readingLang;
    return lang ? (lang === 'en' ? en : zh) : en + ' / ' + zh;
  };
  const svg = (body, title) => `<svg xmlns="${NS}" viewBox="0 0 760 410" role="img" aria-label="${title}" preserveAspectRatio="xMidYMid meet"><defs><marker id="arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 Z" fill="#c85e45"/></marker></defs><rect width="760" height="410" fill="#f6f9fa"/>${body}</svg>`;
  const label = (x,y,en,zh,anchor='middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="svg-label">${en}</text><text x="${x}" y="${y+19}" text-anchor="${anchor}" class="svg-zh">${zh}</text>`;
  const line = (x1,y1,x2,y2,arrow=false) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c85e45" stroke-width="4" ${arrow?'marker-end="url(#arrow)"':''}/>`;
  const defs = {
    'fluid-continuity': {
      duration: 8000,
      html: () => svg(`${label(380,32,'Fixed volumetric flow; two separate uniform pipe sections','固定体积流量；两个独立的均匀管段')}<circle cx="130" cy="160" r="30" fill="#e4eef1" stroke="#17324a" stroke-width="3"/><circle cx="130" cy="270" r="15" fill="#e4eef1" stroke="#17324a" stroke-width="3"/><path d="M240 130H650 M240 190H650 M240 255H650 M240 285H650" stroke="#17324a" stroke-width="3" fill="none"/><g id="fc-wide"></g><g id="fc-narrow"></g>${label(130,85,'D₁ = 40 mm','管径40毫米')}${label(545,85,'Mean v₁ = 1 m/s','平均速度1米/秒')}${label(130,220,'D₂ = 20 mm','管径20毫米')}${label(545,220,'Mean v₂ = 4 m/s','平均速度4米/秒')}${label(380,330,'A₂ = A₁/4; both Q = 1.25664 L/s','A₂=A₁/4；两处Q均为1.25664升/秒')}${label(380,380,'Mean-speed markers, not wall profiles or contraction particles','平均流速标记；不模拟近壁分布或缩口粒子')}`, 'Steady incompressible continuity comparison / 稳定不可压缩连续性对比'),
      update: (s,t) => {
        for(const [id,cy,speed] of [['fc-wide',160,1],['fc-narrow',270,4]]){
          const travel=80*speed*t,points=[];
          for(let i=0;i<5;i++)points.push(`<circle cx="${245+(i*80+travel)%400}" cy="${cy}" r="6" fill="#267b9a"/>`);
          const group=s.querySelector('#'+id);group.innerHTML=points.join('');group.dataset.travel=travel;group.dataset.velocity=speed;
        }
        s.dataset.area1=Math.PI*.04**2/4;s.dataset.area2=Math.PI*.02**2/4;s.dataset.q1=Math.PI*.04**2/4;s.dataset.q2=Math.PI*.02**2/4*4;
      }
    },
    'piston-first-law': {
      duration: 8000,
      html: () => svg(`${label(380,32,'Closed ideal monatomic gas; slow constant-pressure path','闭口理想单原子气体；缓慢等压路径')}<path d="M425 150H90V250H425" stroke="#17324a" stroke-width="4" fill="none"/><rect id="pf-gas" x="92" y="152" height="96" fill="#dce9ed"/><rect id="pf-piston" y="145" width="12" height="110" fill="#738591"/><line id="pf-rod" y1="200" y2="200" x2="445" stroke="#738591" stroke-width="12"/><line id="pf-gas-force" stroke="#267b9a" stroke-width="3" marker-end="url(#arrow)"/><line id="pf-load-force" stroke="#c56b42" stroke-width="3" marker-end="url(#arrow)"/>${label(270,100,'p ≈ p_external = 100 kPa','气压≈外压=100千帕')}<line x1="35" y1="200" x2="80" y2="200" stroke="#c56b42" stroke-width="4" marker-end="url(#arrow)"/>${label(45,140,'Q in','吸热')}<line x1="450" y1="200" x2="500" y2="200" stroke="#267b9a" stroke-width="4" marker-end="url(#arrow)"/>${label(470,280,'W out','对外功')}<text id="pf-q" x="610" y="150" text-anchor="middle" class="svg-label"></text><text id="pf-w" x="610" y="195" text-anchor="middle" class="svg-label"></text><text id="pf-u" x="610" y="240" text-anchor="middle" class="svg-label"></text><text id="pf-state" x="270" y="310" text-anchor="middle" class="svg-label"></text>${label(380,346,'Q = ΔU + W; heating and expansion raise temperature here','Q=ΔU+W；本例加热膨胀时温度升高')}${label(380,386,'Nearly balanced pressure forces; schematic slow process, not real time','压力作用力近似平衡；缓慢过程示意，非实际时长')}`, 'Explicit constant-pressure piston energy model / 明确的等压活塞能量模型'),
      update: (s,t) => {
        const volumeL=1+t,tempK=300*(1+t),position=212+120*t,q=250*t,w=100*t,du=150*t;
        s.querySelector('#pf-gas').setAttribute('width',position-92);s.querySelector('#pf-piston').setAttribute('x',position);s.querySelector('#pf-rod').setAttribute('x1',position+12);
        for(const [id,x1,y1,x2,y2] of [['pf-gas-force',position-55,175,position+5,175],['pf-load-force',position+65,225,position+5,225]])for(const [key,value] of Object.entries({x1,y1,x2,y2}))s.querySelector('#'+id).setAttribute(key,value);
        s.querySelector('#pf-q').textContent=`${local('Q','吸热')} = ${q.toFixed(1)} J`;
        s.querySelector('#pf-w').textContent=`${local('W','对外功')} = ${w.toFixed(1)} J`;
        s.querySelector('#pf-u').textContent=`${local('ΔU','内能增量')} = ${du.toFixed(1)} J`;
        s.querySelector('#pf-state').textContent=`${local('V','体积')} = ${volumeL.toFixed(2)} L; ${local('T','温度')} = ${tempK.toFixed(0)} K`;
        Object.assign(s.dataset,{volumeL,tempK,q,w,du,pressurePa:100000});
      }
    },
    'cnc-reference-paths': {
      duration: 8000,
      html: () => {
        const linePoints=Array.from({length:11},(_,i)=>`<circle cx="${90+18*i}" cy="${280-9*i}" r="3" fill="#95a8b3"/>`).join('');
        const arcPoints=Array.from({length:11},(_,i)=>{const a=i*Math.PI/20;return `<circle cx="${520+90*Math.cos(a)}" cy="${280-90*Math.sin(a)}" r="3" fill="#95a8b3"/>`;}).join('');
        return svg(`${label(190,35,'Linear reference','直线参考位置')}${label(565,35,'Circular reference: G03','圆弧参考位置：G03')}<path d="M90 280H310 M90 280V125 M430 280H650 M430 280V125" stroke="#738591" fill="none"/><path d="M90 280L270 190 M610 280A90 90 0 0 0 520 190" stroke="#95a8b3" fill="none" stroke-width="3" stroke-dasharray="6 5"/>${linePoints}${arcPoints}<path id="ci-line-proj" stroke="#267b9a" fill="none" stroke-dasharray="4 4"/><path id="ci-arc-proj" stroke="#267b9a" fill="none" stroke-dasharray="4 4"/><circle id="ci-line" r="8" fill="#c56b42"/><circle id="ci-arc" r="8" fill="#c56b42"/>${label(310,280,'+X','X正向')}${label(90,105,'+Y','Y正向')}${label(665,280,'+X','X正向')}${label(430,105,'+Y','Y正向')}<text id="ci-values" x="380" y="330" text-anchor="middle" class="svg-label"></text><text id="ci-progress" x="380" y="354" text-anchor="middle" class="svg-label"></text>${label(380,382,'XY from +Z; references only, not measured tool motion','从+Z看XY；仅表示参考位置，不是实测刀具运动')}`, 'Ideal linear and circular CNC reference paths / 理想直线与圆弧数控参考路径');
      },
      update: (s,t) => {
        const x=60*t,y=30*t,theta=t*Math.PI/2,ax=30+30*Math.cos(theta),ay=30*Math.sin(theta);
        for(const [id,ox,px,py] of [['ci-line',90,x,y],['ci-arc',430,ax,ay]]){
          const c=s.querySelector('#'+id);c.setAttribute('cx',ox+3*px);c.setAttribute('cy',280-3*py);c.dataset.x=px;c.dataset.y=py;
        }
        s.querySelector('#ci-line-proj').setAttribute('d',`M${90+3*x} 280V${280-3*y}H90`);
        s.querySelector('#ci-arc-proj').setAttribute('d',`M${430+3*ax} 280V${280-3*ay}H430`);
        const progress=(100*t).toFixed(0),angle=(90*t).toFixed(1);
        s.querySelector('#ci-values').textContent=`${local('Line','直线')} (${x.toFixed(2)}, ${y.toFixed(2)}) mm · ${local('Arc','圆弧')} (${ax.toFixed(2)}, ${ay.toFixed(2)}) mm`;
        s.querySelector('#ci-progress').textContent=`${local('Progress','进度')} ${progress}% · ${local('Arc angle','圆弧角')} ${angle}°`;
      }
    },
    'bisection-iteration': {
      duration: 8000,
      html: () => svg(`${label(380,35,'Bisection: f(x) = x² − 2, initial bracket [1, 2]','二分法：f(x)=x²−2，初始包围区间[1,2]')}<line x1="100" y1="160" x2="620" y2="160" stroke="#95a8b3" stroke-width="3"/><line id="bi-bracket" y1="160" y2="160" stroke="#267b9a" stroke-width="9"/><circle id="bi-a" cy="160" r="6" fill="#17324a"/><circle id="bi-b" cy="160" r="6" fill="#17324a"/><circle id="bi-mid" cy="160" r="9" fill="#c56b42"/>${label(100,205,'1','初始左端1')}${label(620,205,'2','初始右端2')}<text id="bi-step" x="380" y="270" text-anchor="middle" class="svg-label"></text><text id="bi-values" x="380" y="302" text-anchor="middle" class="svg-label"></text><text id="bi-bound" x="380" y="338" text-anchor="middle" class="svg-label"></text>${label(380,380,'Discrete algorithm steps; x is dimensionless','离散算法步骤；x为无量纲边长比')}`, 'Eight exact bisection steps / 八次明确的二分步骤'),
      update: (s,t) => {
        const n=1+Math.min(7,Math.floor(8*t));let a=1,b=2;
        for(let i=1;i<n;i++){const m=(a+b)/2;if(m*m-2>0)b=m;else a=m;}
        const m=(a+b)/2,f=m*m-2,bound=(b-a)/2,screen=v=>100+520*(v-1);
        for(const [id,v] of [['bi-a',a],['bi-b',b],['bi-mid',m]])s.querySelector('#'+id).setAttribute('cx',screen(v));
        const bracket=s.querySelector('#bi-bracket');bracket.setAttribute('x1',screen(a));bracket.setAttribute('x2',screen(b));
        s.dataset.step=n;s.dataset.a=a;s.dataset.b=b;s.dataset.mid=m;s.dataset.residual=f;s.dataset.bound=bound;
        s.querySelector('#bi-step').textContent=`${local('Step','步骤')} ${n}: [${a.toFixed(8)}, ${b.toFixed(8)}]`;
        s.querySelector('#bi-values').textContent=`${local('Midpoint','中点')} ${m.toFixed(8)}; f(m) = ${f.toFixed(8)}`;
        s.querySelector('#bi-bound').textContent=`${local('Error bound','误差界')} ≤ ${bound.toFixed(8)}`;
      }
    },
    'robot-two-link': {
      duration: 7000,
      html: () => svg(`${label(380,32,'Two revolute joints; fixed link lengths','两个转动关节；杆长固定')}<line x1="150" y1="280" x2="465" y2="280" stroke="#95a8b3" stroke-dasharray="5 5"/><line x1="205" y1="310" x2="205" y2="75" stroke="#95a8b3" stroke-dasharray="5 5"/><line id="ra-link1" stroke="#267b9a" stroke-width="10"/><line id="ra-link2" stroke="#c56b42" stroke-width="10"/><circle cx="205" cy="280" r="9" fill="white" stroke="#17324a" stroke-width="3"/><circle id="ra-elbow" r="8" fill="white" stroke="#17324a" stroke-width="3"/><circle id="ra-tip" r="8" fill="#17324a"/>${label(145,325,'Base O','基座O')}${label(550,100,'L1 = 145; L2 = 110','固定杆长 L1 = 145，L2 = 110')}<text id="ra-angles" x="550" y="175" text-anchor="middle" class="svg-label"></text><text id="ra-angles-zh" x="550" y="197" text-anchor="middle" class="svg-zh"></text><text id="ra-position" x="550" y="250" text-anchor="middle" class="svg-label"></text><text id="ra-position-zh" x="550" y="272" text-anchor="middle" class="svg-zh"></text>${label(380,377,'q2 is relative to link 1; y is positive upward','q2相对第一杆；物理坐标y向上为正')}`, 'Constrained two-link forward kinematics / 满足约束的双连杆正运动学'),
      update: (s,t) => {
        const u=(1-Math.cos(Math.PI*t))/2,q1=30+30*u,q2=65-110*u,a=q1*Math.PI/180,b=(q1+q2)*Math.PI/180;
        const ex=205+145*Math.cos(a),ey=280-145*Math.sin(a),x=ex+110*Math.cos(b),y=ey-110*Math.sin(b);
        for(const [id,x1,y1,x2,y2] of [['ra-link1',205,280,ex,ey],['ra-link2',ex,ey,x,y]])for(const [key,val] of Object.entries({x1,y1,x2,y2}))s.querySelector('#'+id).setAttribute(key,val);
        for(const [id,cx,cy] of [['ra-elbow',ex,ey],['ra-tip',x,y]]){s.querySelector('#'+id).setAttribute('cx',cx);s.querySelector('#'+id).setAttribute('cy',cy);}
        s.querySelector('#ra-angles').textContent=`q1 = ${q1.toFixed(1)}°; q2 = ${q2.toFixed(1)}°`;
        s.querySelector('#ra-angles-zh').textContent=`关节角：${q1.toFixed(1)}°与${q2.toFixed(1)}°`;
        s.querySelector('#ra-position').textContent=`Tip x = ${(x-205).toFixed(1)}, y = ${(280-y).toFixed(1)}`;
        s.querySelector('#ra-position-zh').textContent=`末端 x = ${(x-205).toFixed(1)}，y = ${(280-y).toFixed(1)}`;
      }
    },
    'sample-quantize': {
      duration: 8000,
      html: () => {
        const curve=Array.from({length:161},(_,i)=>`${100+520*i/160},${285-44*(2+1.5*Math.sin(i/160*2*Math.PI))}`).join(' ');
        return svg(`${label(380,30,'Sample times and finite amplitude codes','采样时刻与有限幅值编码')}<line x1="100" y1="285" x2="650" y2="285" stroke="#17324a"/>${Array.from({length:8},(_,i)=>`<line x1="100" y1="${285-22*i}" x2="620" y2="${285-22*i}" stroke="#d7e0e5"/>`).join('')}<polyline points="${curve}" fill="none" stroke="#267b9a" stroke-width="3"/><g id="sq-samples"></g><line id="sq-cursor" y1="100" y2="290" stroke="#738591" stroke-dasharray="5 5"/>${label(685,185,'V / volts','电压／伏特')}${label(380,317,'Blue = sample; orange = lower bin level','蓝点为采样；橙点为量化区间下沿')}<text id="sq-value" x="380" y="365" text-anchor="middle" class="svg-label"></text><text id="sq-scale" x="380" y="389" text-anchor="middle" class="svg-label"></text>`, 'Sampling and specified floor-bin ADC / 采样与明确的向下区间ADC模型');
      },
      update: (s,t) => {
        const count=Math.min(8,Math.floor(t*8)),points=[];
        for(let i=0;i<=count;i++){
          const v=2+1.5*Math.sin(i*Math.PI/4),code=Math.max(0,Math.min(7,Math.floor((v+1e-12)/.5))),x=100+65*i,sy=285-44*v,qy=285-22*code;
          points.push(`<g data-index="${i}" data-voltage="${v}" data-code="${code}"><line x1="${x}" y1="${sy}" x2="${x}" y2="${qy}" stroke="#c56b42"/><circle cx="${x}" cy="${sy}" r="5" fill="#267b9a"/><rect x="${x-4}" y="${qy-4}" width="8" height="8" fill="#c56b42"/></g>`);
        }
        s.querySelector('#sq-samples').innerHTML=points.join('');const x=100+520*t;s.querySelector('#sq-cursor').setAttribute('x1',x);s.querySelector('#sq-cursor').setAttribute('x2',x);
        const v=2+1.5*Math.sin(count*Math.PI/4),code=Math.min(7,Math.floor((v+1e-12)/.5));
        s.querySelector('#sq-value').textContent=`${local('Latest sample','最新采样')} · t = ${count} s, V = ${v.toFixed(3)} V → ${local('Code','编码')} ${code} (${code.toString(2).padStart(3,'0')})`;
        s.querySelector('#sq-scale').textContent=local('3 bits · 0–4 V · 0.5 V bins · round down and limit to 0–7','3位 · 0–4伏 · 区间宽0.5伏 · 向下分区，限0–7');
      }
    },
    'pwm-wave': {
      duration: 6000,
      html: () => {
        const wave=(y,d)=>{let p=`M160 ${y}`;for(let i=0;i<4;i++)p+=` V${y-36} H${160+120*i+120*d} V${y} H${160+120*(i+1)}`;return `<path data-duty="${d}" d="${p}" fill="none" stroke="#267b9a" stroke-width="3"/>`;};
        return svg(`${label(380,30,'PWM: fixed period, three duty cycles','PWM：固定周期，三种占空比')}${wave(145,.25)}${wave(225,.5)}${wave(305,.75)}${label(90,125,'D = 25%','占空比25%')}${label(90,205,'D = 50%','占空比50%')}${label(90,285,'D = 75%','占空比75%')}<line id="pw-cursor" y1="90" y2="320" stroke="#c56b42" stroke-width="2"/>${label(380,348,'T = 1 ms; f = 1 kHz; shown time = 4 ms','周期1毫秒；频率1千赫；显示4毫秒')}${label(380,386,'D changes on-time; it does not specify exact motor speed','占空比改变导通时间，不能指定精确电机转速')}`, 'Fixed-frequency PWM duty comparison / 固定频率PWM占空比对比');
      },
      update: (s,t) => {const x=160+480*t;s.querySelector('#pw-cursor').setAttribute('x1',x);s.querySelector('#pw-cursor').setAttribute('x2',x);}
    },
    'feedback-control': {
      duration: 7000,
      html: () => svg(`${label(380,35,'Negative feedback: one specified model','负反馈：一个明确模型')}${label(80,100,'Target r = 1','目标 r = 1')}<circle cx="165" cy="165" r="22" fill="white" stroke="#17324a" stroke-width="2"/><text x="153" y="170" class="svg-label">+</text><text x="170" y="201" class="svg-label">−</text>${line(45,165,140,165,true)}${line(190,165,250,165,true)}<rect x="255" y="133" width="155" height="64" rx="5" fill="#e0ebef" stroke="#17324a"/>${label(332,158,'P controller Kp=2','比例控制器 Kp=2')}${line(410,165,465,165,true)}<rect x="470" y="133" width="155" height="64" rx="5" fill="#e0ebef" stroke="#17324a"/>${label(547,158,'G(s) = 1/(s+1)','被控对象 G(s)=1/(s+1)')}${line(625,165,715,165,true)}<path d="M665 165 V280 H165 V188" fill="none" stroke="#267b9a" stroke-width="3"/><path d="M165 230 V191" fill="none" stroke="#267b9a" stroke-width="3" marker-end="url(#arrow)"/>${label(450,245,'Ideal sensor: measured output returns','理想传感器：输出测量返回比较点')}<text id="fc-values" x="380" y="325" text-anchor="middle" class="svg-label"></text><text id="fc-values-zh" x="380" y="348" text-anchor="middle" class="svg-zh"></text>${label(380,377,'Unit step, zero initial state; P control leaves an offset','单位阶跃、零初值；比例控制保留偏差')}`, 'Negative feedback with a defined first-order model / 明确一阶模型下的负反馈'),
      update: (s,t) => {
        const time=3*t,y=2/3*(1-Math.exp(-3*time)),e=1-y,u=2*e;
        s.querySelector('#fc-values').textContent=`t = ${time.toFixed(2)} · output y = ${y.toFixed(3)} · error e = ${e.toFixed(3)} · command u = ${u.toFixed(3)}`;
        s.querySelector('#fc-values-zh').textContent=`时间 ${time.toFixed(2)} · 实际输出 ${y.toFixed(3)} · 误差 ${e.toFixed(3)} · 控制指令 ${u.toFixed(3)}`;
      }
    },
    'conveyor-sequence': {
      duration: 8000,
      html: () => svg(`${label(380,36,'Conveyor sequence: presence is not speed feedback','输送顺序：物体有无不是速度反馈')}<rect x="100" y="225" width="560" height="36" rx="18" fill="#dce9ed" stroke="#17324a" stroke-width="3"/><circle cx="122" cy="243" r="13" fill="white" stroke="#17324a"/><circle cx="638" cy="243" r="13" fill="white" stroke="#17324a"/><rect id="cv-object" y="180" width="64" height="45" fill="#8cabbc" stroke="#17324a" stroke-width="2"/><rect x="550" y="85" width="100" height="55" rx="5" fill="#e0ebef" stroke="#17324a"/>${label(600,107,'Detector','检测器')}<line id="cv-beam" x1="600" y1="143" x2="600" y2="224" stroke="#c85e45" stroke-width="3" stroke-dasharray="5 4"/>${line(310,290,440,290,true)}${label(215,115,'Drive → motor → belt','驱动器 → 电机 → 输送带')}<text id="cv-phase" x="380" y="330" text-anchor="middle" class="svg-label"></text><text id="cv-phase-zh" x="380" y="352" text-anchor="middle" class="svg-zh"></text>${label(380,380,'Qualitative sequence; instantaneous stopping is idealized','定性顺序演示；瞬间停止为理想化')}`, 'Event-triggered conveyor sequence / 事件触发的输送顺序'),
      update: (s,t) => {
        // Object leading edge reaches the detector at x=600 exactly at t=0.75.
        const travel=Math.min(1,Math.max(0,(t-.12)/.63)),x=115+(536-115)*travel;
        s.querySelector('#cv-object').setAttribute('x',x);
        const detected=travel>=1;
        s.querySelector('#cv-beam').setAttribute('stroke',detected?'#267b9a':'#c85e45');
        s.querySelector('#cv-phase').textContent=t<.12?'Ready: object loaded':detected?'Object detected → stop command':'Move: awaiting the arrival event';
        s.querySelector('#cv-phase-zh').textContent=t<.12?'就绪：物体已放入':detected?'检测到物体 → 发出停止指令':'移动：等待到达事件';
      }
    },
    'four-bar': {
      duration: 7200,
      html: () => svg(`${label(380,48,'Crank-rocker: fixed pivots and four constant lengths','曲柄摇杆：固定铰点与四根定长构件')}<line x1="160" y1="285" x2="380" y2="285" stroke="#738591" stroke-width="12"/><line id="fb-crank" stroke="#267b9a" stroke-width="10"/><line id="fb-coupler" stroke="#c85e45" stroke-width="10"/><line id="fb-rocker" stroke="#17324a" stroke-width="10"/><circle cx="160" cy="285" r="8" fill="white" stroke="#17324a" stroke-width="3"/><circle cx="380" cy="285" r="8" fill="white" stroke="#17324a" stroke-width="3"/><circle id="fb-b" r="8" fill="white" stroke="#17324a" stroke-width="3"/><circle id="fb-c" r="8" fill="white" stroke="#17324a" stroke-width="3"/>${label(160,330,'Fixed pivot A','固定铰点 A')}${label(380,330,'Fixed pivot D','固定铰点 D')}${label(560,180,'Crank 80 · Coupler 200','曲柄 80 · 连杆 200')}${label(560,235,'Rocker 140 · Ground 220','摇杆 140 · 机架 220')}${label(380,380,'Schematic lengths; one assembly branch','示意长度；固定装配分支')}`, 'Constrained planar crank-rocker four-bar / 满足约束的平面曲柄摇杆机构'),
      update: (s,t) => {
        const angle=(-55+360*t)*Math.PI/180, ax=160, ay=285, dx=380, dy=285;
        const bx=ax+80*Math.cos(angle), by=ay+80*Math.sin(angle), vx=dx-bx, vy=dy-by, d=Math.hypot(vx,vy);
        const along=(200*200-140*140+d*d)/(2*d), high=Math.sqrt(Math.max(0,200*200-along*along));
        const cx=bx+along*vx/d+high*vy/d, cy=by+along*vy/d-high*vx/d;
        for(const [id,x1,y1,x2,y2] of [['fb-crank',ax,ay,bx,by],['fb-coupler',bx,by,cx,cy],['fb-rocker',cx,cy,dx,dy]]){const e=s.querySelector('#'+id);for(const [k,v] of Object.entries({x1,y1,x2,y2}))e.setAttribute(k,v);}
        for(const [id,x,y] of [['fb-b',bx,by],['fb-c',cx,cy]]){const e=s.querySelector('#'+id);e.setAttribute('cx',x);e.setAttribute('cy',y);}
      }
    },
    'slider-crank': {
      duration: 6000,
      html: () => svg(`${label(380,48,'In-line slider-crank: rotation to straight reciprocation','对心曲柄滑块：旋转转化为直线往复')}<line x1="105" y1="250" x2="640" y2="250" stroke="#738591" stroke-width="3" stroke-dasharray="8 6"/><line id="sc-crank" stroke="#267b9a" stroke-width="10"/><line id="sc-rod" stroke="#c85e45" stroke-width="10"/><rect id="sc-slider" y="225" width="60" height="50" fill="#dce9ed" stroke="#17324a" stroke-width="3"/><circle cx="140" cy="250" r="8" fill="white" stroke="#17324a" stroke-width="3"/><circle id="sc-b" r="8" fill="white" stroke="#17324a" stroke-width="3"/><circle id="sc-pin" cy="250" r="8" fill="white" stroke="#17324a" stroke-width="3"/>${label(140,320,'Fixed pivot','固定铰点')}${label(400,320,'Straight guide','直线导轨')}${label(560,160,'Crank r = 70 · Rod = 210','曲柄 r = 70 · 连杆 = 210')}${label(380,380,'Ideal in-line geometry; slider stroke = 2r','理想对心几何；滑块行程 = 2r')}`, 'Geometrically constrained in-line slider-crank / 满足几何约束的对心曲柄滑块'),
      update: (s,t) => {
        const angle=(-55+360*t)*Math.PI/180, ax=140, ay=250, bx=ax+70*Math.cos(angle), by=ay+70*Math.sin(angle);
        const sx=bx+Math.sqrt(210*210-(by-ay)*(by-ay));
        for(const [id,x1,y1,x2,y2] of [['sc-crank',ax,ay,bx,by],['sc-rod',bx,by,sx,ay]]){const e=s.querySelector('#'+id);for(const [k,v] of Object.entries({x1,y1,x2,y2}))e.setAttribute(k,v);}
        s.querySelector('#sc-slider').setAttribute('x',sx-30);
        s.querySelector('#sc-b').setAttribute('cx',bx);s.querySelector('#sc-b').setAttribute('cy',by);
        s.querySelector('#sc-pin').setAttribute('cx',sx);
      }
    },
    'wrench-moment': {
      duration: 4800,
      html: () => svg(`${label(380,55,'Fixed force F; changing lever arm d','力 F 不变；力臂 d 变化')}<circle cx="140" cy="220" r="20" fill="#dce9ed" stroke="#17324a" stroke-width="3"/><line x1="140" y1="220" x2="660" y2="220" stroke="#17324a" stroke-width="17"/><line id="moment-force" x1="260" y1="105" x2="260" y2="200" stroke="#c85e45" stroke-width="5" marker-end="url(#arrow)"/><line id="moment-arm" x1="140" y1="278" x2="260" y2="278" stroke="#267b9a" stroke-width="4"/><text id="moment-label" x="380" y="335" text-anchor="middle" class="svg-label"></text>${label(380,375,'M = Fd for perpendicular force','垂直施力时 M = Fd')}`, 'Wrench moment with varying lever arm / 不同力臂的扳手力矩'),
      update: (s,t) => {const x=260+340*t;const f=s.querySelector('#moment-force');f.setAttribute('x1',x);f.setAttribute('x2',x);s.querySelector('#moment-arm').setAttribute('x2',x);s.querySelector('#moment-label').textContent=`d = ${Math.round(x-140)} ${local('(schematic)','（示意长度）')}`;}
    },
    'translate-rotate': {
      duration: 5200,
      html: () => svg(`${label(205,65,'Translation','平动')}${label(575,65,'Fixed-axis rotation','定轴转动')}<line x1="60" y1="300" x2="350" y2="300" stroke="#78909c" stroke-width="3"/><g id="slider" transform="translate(95 170)"><rect width="100" height="80" fill="#b8d5de" stroke="#17324a" stroke-width="3"/><circle cx="24" cy="40" r="5" fill="#c85e45"/><circle cx="76" cy="40" r="5" fill="#c85e45"/></g><circle cx="570" cy="210" r="100" fill="none" stroke="#78909c" stroke-dasharray="7 6"/><g id="wheel" transform="translate(570 210)"><circle r="85" fill="#dce9ed" stroke="#17324a" stroke-width="3"/><line x1="0" y1="0" x2="0" y2="-85" stroke="#c85e45" stroke-width="5"/><circle r="7" fill="#17324a"/></g>${label(205,360,'All points shift equally','各点位移相同')}${label(570,360,'Points follow circular paths','各点沿圆周运动')}`, 'Translation and fixed-axis rotation / 平动与定轴转动'),
      update: (s,t) => {s.querySelector('#slider').setAttribute('transform',`translate(${95+150*t} 170)`);s.querySelector('#wheel').setAttribute('transform',`translate(570 210) rotate(${360*t})`);}
    },
    'ac-dc-wave': {
      duration: 6000,
      html: () => {const points=Array.from({length:121},(_,i)=>`${110+i*4.4},${245-60*Math.sin(i/120*4*Math.PI)}`).join(' ');return svg(`${label(380,55,'Current versus time','电流随时间变化')}<line x1="105" y1="245" x2="650" y2="245" stroke="#78909c" stroke-width="2"/><line x1="105" y1="100" x2="105" y2="325" stroke="#78909c" stroke-width="2"/><line x1="110" y1="145" x2="638" y2="145" stroke="#267b9a" stroke-width="4"/><polyline points="${points}" fill="none" stroke="#c85e45" stroke-width="4"/><line id="time-line" x1="110" y1="90" x2="110" y2="320" stroke="#647584" stroke-dasharray="6 6"/><circle id="dc-point" cx="110" cy="145" r="8" fill="#267b9a"/><circle id="ac-point" cx="110" cy="245" r="8" fill="#c85e45"/>${label(675,150,'DC','直流')}${label(675,225,'AC','交流')}${label(380,375,'Constant DC and sinusoidal AC are examples','恒定直流与正弦交流是示例')}`, 'Example DC and AC current waveforms / 直流和交流电流示例波形');},
      update: (s,t) => {const x=110+528*t;s.querySelector('#time-line').setAttribute('x1',x);s.querySelector('#time-line').setAttribute('x2',x);s.querySelector('#dc-point').setAttribute('cx',x);s.querySelector('#ac-point').setAttribute('cx',x);s.querySelector('#ac-point').setAttribute('cy',245-60*Math.sin(t*4*Math.PI));}
    },
    'magnet-induction': {
      duration: 5500,
      html: () => svg(`${label(380,50,'Moving magnet → changing flux in coil','磁体运动 → 线圈磁通变化')}<g id="magnet"><rect x="105" y="160" width="100" height="75" rx="4" fill="#dce9ed" stroke="#17324a" stroke-width="3"/>${label(155,197,'N','北极')}</g><path d="M440 150 C400 160 400 245 440 255 C480 245 480 160 440 150 M460 150 C420 160 420 245 460 255 C500 245 500 160 460 150 M480 150 C440 160 440 245 480 255 C520 245 520 160 480 150" fill="none" stroke="#267b9a" stroke-width="4"/><line x1="480" y1="255" x2="480" y2="300" stroke="#17324a" stroke-width="3"/><line x1="440" y1="255" x2="440" y2="300" stroke="#17324a" stroke-width="3"/><rect x="415" y="300" width="90" height="43" rx="4" fill="#fff" stroke="#17324a" stroke-width="2"/><text id="induction-indicator" x="460" y="329" text-anchor="middle" class="svg-label"></text>${label(155,305,'Magnet','磁体')}${label(590,210,'Coil','线圈')}${label(380,385,'Voltage only while flux changes; polarity not shown','仅磁通变化时有电压；未标极性')}`, 'Magnet and coil induction / 磁体与线圈感应'),
      update: (s,t) => {const x=62.5*(1-Math.cos(2*Math.PI*t));s.querySelector('#magnet').setAttribute('transform',`translate(${x} 0)`);s.querySelector('#induction-indicator').textContent=Math.abs(Math.sin(2*Math.PI*t))<.02?'0':'EMF';}
    },
    gear: {
      duration: 6000,
      html: () => {
        const marks = (n,r) => Array.from({length:n},(_,i)=>`<line x1="0" y1="-${r-10}" x2="0" y2="-${r}" stroke="#17324a" stroke-width="${n===12?3:2}" transform="rotate(${i*360/n})"/>`).join('');
        return svg(`${label(210,72,'Driving pitch circle · z₁ = 12','主动轮节圆 · z₁ = 12')}${label(520,72,'Driven pitch circle · z₂ = 24','从动轮节圆 · z₂ = 24')}<g id="driver" transform="translate(250 205)"><circle r="50" fill="#dce9ed" stroke="#267b9a" stroke-width="4" stroke-dasharray="6 5"/>${marks(12,50)}<circle r="10" fill="#17324a"/></g><g id="driven" transform="translate(400 205)"><circle r="100" fill="#e7edef" stroke="#267b9a" stroke-width="4" stroke-dasharray="6 5"/>${marks(24,100)}<circle r="12" fill="#17324a"/></g><circle cx="300" cy="205" r="5" fill="#c85e45"/>${label(370,334,'Ideal pitch-circle motion · no tooth geometry','理想节圆运动 · 未绘制轮齿齿形')}${label(370,375,'n₂ = n₁/2; T₂ ≈ 2ηT₁ (η < 1)','n₂ = n₁/2；T₂ ≈ 2ηT₁（η < 1）')}`, 'Simplified external gear pitch-circle motion / 简化外啮合节圆运动');
      },
      update: (s,t) => {s.querySelector('#driver').setAttribute('transform',`translate(250 205) rotate(${t*360})`);s.querySelector('#driven').setAttribute('transform',`translate(400 205) rotate(${-t*180})`);}
    },
    'tension-compression': {
      duration: 4800,
      html: () => svg(`${label(185,78,'Tension','拉伸')}${label(575,78,'Compression','压缩')}<rect x="110" y="152" width="150" height="48" fill="none" stroke="#78909c" stroke-dasharray="6 5"/><rect id="tension-bar" x="110" y="152" width="150" height="48" fill="#a9cbd6" stroke="#17324a" stroke-width="2"/><rect x="500" y="152" width="150" height="48" fill="none" stroke="#78909c" stroke-dasharray="6 5"/><rect id="compression-bar" x="500" y="152" width="150" height="48" fill="#a9cbd6" stroke="#17324a" stroke-width="2"/><line id="tension-left" x1="110" y1="176" x2="60" y2="176" stroke="#c85e45" stroke-width="4" marker-end="url(#arrow)"/><line id="tension-right" x1="260" y1="176" x2="310" y2="176" stroke="#c85e45" stroke-width="4" marker-end="url(#arrow)"/><line id="compression-left" x1="450" y1="176" x2="500" y2="176" stroke="#c85e45" stroke-width="4" marker-end="url(#arrow)"/><line id="compression-right" x1="700" y1="176" x2="650" y2="176" stroke="#c85e45" stroke-width="4" marker-end="url(#arrow)"/>${label(185,268,'Original length L₀','原长 L₀')}${label(575,268,'Original length L₀','原长 L₀')}${label(380,335,'Force F → deformation ΔL','力 F → 变形 ΔL')}${label(380,367,'Deformation exaggerated','变形已夸张处理')}`, 'Axial tension and compression / 轴向拉伸与压缩'),
      update: (s,t) => {const k=(1-Math.cos(t*2*Math.PI))/2;s.querySelector('#tension-bar').setAttribute('x',110-20*k);s.querySelector('#tension-bar').setAttribute('width',150+40*k);s.querySelector('#compression-bar').setAttribute('x',500+20*k);s.querySelector('#compression-bar').setAttribute('width',150-40*k);for(const [id,a,b] of [['tension-left',110-20*k,60-20*k],['tension-right',260+20*k,310+20*k],['compression-left',450+20*k,500+20*k],['compression-right',700-20*k,650-20*k]]){s.querySelector('#'+id).setAttribute('x1',a);s.querySelector('#'+id).setAttribute('x2',b);}}
    },
    bending: {
      duration: 4600,
      html: () => svg(`${label(110,82,'Fixed end','固定端')}<rect x="74" y="123" width="22" height="160" fill="#17324a"/><path id="beam" d="M96 168 Q345 168 640 168 L640 197 Q345 197 96 197 Z" fill="#b8d5de" stroke="#17324a" stroke-width="2"/><line id="tip-force" x1="642" y1="104" x2="642" y2="154" stroke="#c85e45" stroke-width="4" marker-end="url(#arrow)"/>${label(641,82,'Tip load F','端部载荷 F')}<path d="M96 182 L640 182" stroke="#78909c" stroke-dasharray="7 6" fill="none"/>${label(370,335,'Downward deflection under load','载荷作用下向下挠曲')}${label(370,365,'Deflection exaggerated','变形已夸张处理')}`, 'Fixed-end beam bending / 固定端梁弯曲'),
      update: (s,t) => {const k=(1-Math.cos(t*2*Math.PI))/2,d=65*k;s.querySelector('#beam').setAttribute('d',`M96 168 Q380 ${168+12*k} 640 ${168+d} L640 ${197+d} Q380 ${197+12*k} 96 197 Z`);s.querySelector('#tip-force').setAttribute('y1',104+d);s.querySelector('#tip-force').setAttribute('y2',154+d);}
    },
    torsion: {
      duration: 5200,
      html: () => svg(`${label(85,83,'Fixed end','固定端')}<rect x="62" y="132" width="24" height="160" fill="#17324a"/><rect x="86" y="165" width="540" height="94" fill="#c0d6df" stroke="#17324a" stroke-width="2"/><ellipse cx="626" cy="212" rx="23" ry="47" fill="#e4eef1" stroke="#17324a" stroke-width="2"/><g id="sections"></g><path d="M648 163 A32 48 0 0 1 648 257" fill="none" stroke="#c85e45" stroke-width="5" marker-end="url(#arrow)"/>${label(665,101,'Torque T about axis','绕轴转矩 T')}${label(380,327,'Section marks rotate by different angles','截面标记转过不同角度')}${label(380,370,'Relative twist, not rigid-body rotation','相对扭转，而非整体刚体旋转')}`, 'Shaft torsion with fixed end / 固定端轴的扭转'),
      update: (s,t) => {const k=(1-Math.cos(t*2*Math.PI))/2;let h='';for(let i=0;i<6;i++){const x=115+i*95,angle=(i/5)*0.8*k;h+=`<ellipse cx="${x}" cy="212" rx="18" ry="47" fill="none" stroke="#647584" stroke-width="2"/><line x1="${x-18*Math.sin(angle)}" y1="${212-47*Math.cos(angle)}" x2="${x+18*Math.sin(angle)}" y2="${212+47*Math.cos(angle)}" stroke="#c85e45" stroke-width="4"/>`;}s.querySelector('#sections').innerHTML=h;}
    },
    'stress-curve': {
      duration: 7000,
      html: () => svg(`${label(145,62,'Tensile specimen','拉伸试样')}<path d="M335 295 L690 295 M335 295 L335 100" stroke="#17324a" stroke-width="2"/><path d="M335 295 L410 210 L440 206 Q500 170 555 142 Q600 130 625 153 Q655 195 670 247" fill="none" stroke="#267b9a" stroke-width="4"/><circle id="curve-dot" cx="335" cy="295" r="8" fill="#c85e45"/><path id="specimen" d="M116 130 L174 130 L174 270 L116 270 Z" fill="#a9cbd6" stroke="#17324a" stroke-width="2"/><path id="grips" d="M105 130 L185 130 M105 270 L185 270" stroke="#17324a" stroke-width="5"/><text id="phase-en" x="510" y="27" text-anchor="middle" class="svg-label"></text><text id="phase-zh" x="510" y="47" text-anchor="middle" class="svg-zh"></text>${label(512,337,'Engineering strain →','工程应变 →')}${label(335,75,'Engineering stress ↑','工程应力 ↑','start')}${label(380,386,'Typical ductile metal; qualitative stages','典型延性金属；定性阶段')}`, 'Typical ductile metal tensile test / 典型延性金属拉伸试验'),
      update: (s,t) => {
        // Follow the two lines and three quadratic segments in the drawing.
        // On the second quadratic, y = 142 - 24u + 35u² is smallest at u = 12/35.
        const peak = 12/35;
        const segments = [
          [0, .22, [335,295], [372.5,252.5], [410,210]],
          [.22, .32, [410,210], [425,208], [440,206]],
          [.32, .58, [440,206], [500,170], [555,142]],
          [.58, .86, [555,142], [600,130], [625,153]],
          [.86, 1, [625,153], [655,195], [670,247]]
        ];
        const [start,end,a,b,c] = segments.find(seg => t <= seg[1]);
        let u = (t-start)/(end-start);
        if (start === .58) {
          // Hold the maximum while its label is visible.
          u = t < .68 ? peak*(t-start)/(.68-start) :
            t <= .76 ? peak : peak+(1-peak)*(t-.76)/(end-.76);
        }
        if (t >= .99) u = 1;
        const [x,y] = a.map((v,i) => (1-u)**2*v + 2*(1-u)*u*b[i] + u*u*c[i]);
        s.querySelector('#curve-dot').setAttribute('cx',x);
        s.querySelector('#curve-dot').setAttribute('cy',y);
        const height = 140 + 90*(x-335)/335;
        const top = 200-height/2, bottom = 200+height/2, neck = Math.max(0,t-.76)*80;
        let shape=`M116 ${top} L174 ${top} L174 172 Q${174-neck} 200 174 228 L174 ${bottom} L116 ${bottom} L116 228 Q${116+neck} 200 116 172 Z`;
        if(t>=.99)shape=`M116 ${top} L174 ${top} L174 181 Q${155-neck/2} 188 145 188 Q${135+neck/2} 188 116 181 Z M116 219 Q${135+neck/2} 212 145 212 Q${155-neck/2} 212 174 219 L174 ${bottom} L116 ${bottom} Z`;
        s.querySelector('#specimen').setAttribute('d',shape);
        s.querySelector('#grips').setAttribute('d',`M105 ${top} L185 ${top} M105 ${bottom} L185 ${bottom}`);
        const phases = [['Elastic','弹性'],['Yield','屈服'],['Plastic','塑性'],
          ['Ultimate tensile strength','抗拉强度'],['Necking','颈缩'],['Fracture','断裂']];
        const phase = t < .22 ? 0 : t < .32 ? 1 : t < .68 ? 2 : t <= .76 ? 3 : t < .99 ? 4 : 5;
        s.querySelector('#phase-en').textContent = phases[phase][0];
        s.querySelector('#phase-zh').textContent = phases[phase][1];
      }
    }
  };
  // Articles are manual. Suspend the single active timeline without counting
  // time in a background tab or outside the viewport against the lesson.
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const instances=new Map();
  const visible=new IntersectionObserver(entries=>{
    for(const entry of entries)instances.get(entry.target)?.visibility(entry.isIntersecting);
  });
  const sizing=new ResizeObserver(entries=>{
    for(const {target} of entries){
      if(target.scrollWidth>target.clientWidth)target.tabIndex=0;
      else target.removeAttribute('tabindex');
    }
  });
  function mount(root) {
    for(const [stage,api] of instances){
      if(stage.isConnected)continue;
      api.stop();
      visible.unobserve(stage);
      sizing.unobserve(stage);
      instances.delete(stage);
    }
    root.querySelectorAll('[data-animation]').forEach(el=>{
      const def=defs[el.dataset.animation],stage=el.querySelector('.animation-stage');
      if(!def || !stage || instances.has(stage))return;
      stage.innerHTML=def.html();
      const drawing=stage.querySelector('svg'),state=el.querySelector('.animation-state');
      const buttons={play:el.querySelector('[data-action=play]'),pause:el.querySelector('[data-action=pause]'),replay:el.querySelector('[data-action=replay]')};
      let progress=0,started=0,frame=0,playing=false,inView=false;
      function update(){
        def.update(drawing,progress);
        buttons.play.disabled=playing;
        buttons.pause.disabled=!playing;
        state.textContent=playing?local('Playing','播放中'):progress>=1?local('Finished','已结束'):progress>0?local('Paused','已暂停'):local('Ready','就绪');
      }
      function suspend(){
        cancelAnimationFrame(frame);
        frame=0;
      }
      function stop(){
        if(!playing)return;
        playing=false;
        suspend();
        update();
      }
      function tick(now){
        if(!playing || !stage.isConnected){stop();return;}
        progress=Math.min(1,Math.max(0,(now-started)/def.duration));
        if(progress>=1){stop();return;}
        def.update(drawing,progress);
        frame=requestAnimationFrame(tick);
      }
      function sync(){
        if(!playing)return;
        if(motion.matches){stop();return;}
        if(document.hidden || !inView){suspend();return;}
        if(!frame){
          started=performance.now()-progress*def.duration;
          frame=requestAnimationFrame(tick);
        }
      }
      function play(restart){
        for(const other of instances.values())other.stop();
        if(restart || progress>=1)progress=0;
        if(motion.matches)progress=1;
        else playing=true;
        update();
        sync();
      }
      instances.set(stage,{stop,sync,suspend,update,visibility(value){inView=value;sync();}});
      visible.observe(stage);
      sizing.observe(stage);
      // WebKit focuses a scrollable image but does not move it on arrow keys.
      stage.addEventListener('keydown',event=>{
        if(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
           stage.scrollWidth<=stage.clientWidth || !['ArrowLeft','ArrowRight'].includes(event.key))return;
        event.preventDefault();
        stage.scrollLeft+=event.key==='ArrowLeft'?-48:48;
      });
      buttons.play.addEventListener('click',()=>play(false));
      buttons.pause.addEventListener('click',stop);
      buttons.replay.addEventListener('click',()=>play(true));
      update();
    });
  }
  const notify=method=>()=>{for(const api of instances.values())api[method]();};
  motion.addEventListener('change',notify('sync'));
  document.addEventListener('visibilitychange',notify('sync'));
  document.addEventListener('readinglanguagechange',notify('update'));
  window.addEventListener('pagehide',notify('suspend'));
  window.addEventListener('pageshow',notify('sync'));
  window.MechAnimations={mount};
})();
