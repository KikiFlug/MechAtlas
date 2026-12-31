// One workpiece, aligned axes, translation only. The last two checks use
// the X coordinate at the endpoint and a direct table position reading.
export const application=[
  {
    unit:'origin',title:['找基准','Origin'],
    prompt:['工件原点 W 的机床坐标为 (10, 10) mm。工件上的终点 B 是 (40, 15) mm。机床要走到哪里？','The work origin W is at (10, 10) mm in machine coordinates. B is at (40, 15) mm in work coordinates. What are its machine coordinates?'],
    hint:['坐标轴方向相同，只平移原点。','The axes are aligned. Only the origin shifts.'],
    answer:['把工件坐标加上原点偏置。X 是 10 + 40，Y 是 10 + 15，所以 B 的机床坐标为 (50, 25) mm。','Add the work offset. X is 10 plus 40. Y is 10 plus 15. B is at (50, 25) mm in machine coordinates.']
  },
  {
    unit:'path',title:['走直线','Path'],
    prompt:['在工件坐标系里，从 A (10, 0) 沿直线走到 B (40, 15)。走到路径一半时，两轴各在什么位置？','In work coordinates, move along a line from A (10, 0) to B (40, 15). Where are the axes halfway along the path?'],
    hint:['从起点加上各轴位移的一半。','Start at A and add half the travel on each axis.'],
    answer:['X 的总位移是 30 mm，Y 是 15 mm。走到一半，X 为 25 mm，Y 为 7.5 mm。两轴完成的比例相同。','X travels 30 mm and Y travels 15 mm. Halfway along the line, X is 25 mm and Y is 7.5 mm. Both axes complete the same fraction of their travel.']
  },
  {
    unit:'feedback',title:['读误差','Error'],
    prompt:['到达 B 的指令已发出。此刻机床 X 指令为 50.0 mm，工作台读数为 49.8 mm。能据此断定零件短了 0.2 mm 吗？','At this instant the machine X command is 50.0 mm. The table reads 49.8 mm. Does this prove the part is 0.2 mm too short?'],
    hint:['区分轴的位置和零件的最终尺寸。','Compare the axis position with the final part size.'],
    answer:['不能。此刻的随动误差是 +0.2 mm，等于指令减读数。这个数只描述轴在这一刻的跟踪情况。还要测量零件才能判断尺寸。','No. The following error is +0.2 mm, the command minus the reading. It describes axis tracking at this instant. We still need to measure the part.']
  },
  {
    unit:'origin',title:['查偏移','Diagnosis'],
    prompt:['假设工件没动，程序也没变，但设置的 W 向右偏了 2 mm。若两轴完全跟上指令，轨迹还会偏吗？','The part and program stay the same. The work origin is set 2 mm too far right. If both axes track perfectly, will the path still shift?'],
    hint:['反馈能判断原点设对了吗？','Can position feedback check the choice of origin?'],
    answer:['会。B 的机床 X 指令从 50 变成 52 mm，整条路径向右移了 2 mm。随动误差可以为零，因为轴跟上了按错误原点计算的指令。','Yes. The machine X command for B changes from 50 to 52 mm. The whole path shifts 2 mm to the right. The following error can be zero because the axes follow the wrong targets.']
  }
];
export function diagram(step,t){
  const text=(x,y,label,color='#d8edff',size=18)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-size="${size}">${label}</text>`;
  const copper='#ffb47d',blue='#91d7eb';
  const dot=(x,y,c=blue)=>`<circle cx="${x}" cy="${y}" r="6" fill="${c}" stroke="#0a2034" stroke-width="2"/>`;
  const line=(d,c=blue,width=2,pattern='none')=>`<path d="${d}" stroke="${c}" fill="none" stroke-width="${width}" stroke-dasharray="${pattern}"/>`;
  if(step===2)return text(255,36,t('B 点 · 同一时刻的机床 X 坐标','Point B · machine X at one instant'))+
    line('M55 181H455')+Array.from({length:9},(_,i)=>line('M'+(55+50*i)+' 181v10')+
      (i%2?'':text(55+50*i,218,(49.5+i*.1).toFixed(1)))).join('')+
    line('M205 115V181')+dot(205,181)+text(148,99,t('读数 49.8','Reading 49.8'),blue)+
    line('M305 115V181',copper)+dot(305,181,copper)+text(365,99,t('指令 50.0','Target 50.0'),copper)+
    text(255,280,t('随动误差 = 指令 − 测量值  (mm)','Following error = target − reading (mm)'),blue);
  const work=step===1,shift=step===3;
  const start=work?145:215,end=work?355:425,y=work?253:183;
  return text(255,33,t('从正 Z 方向俯视 XY 平面','XY plane viewed from +Z')+' · mm')+
    line('M75 255H478l-8 -5m8 5-8 5M75 255V55l-5 8m5 -8 5 8')+text(85,52,'Y')+text(490,260,'X')+
    text(57,278,work?'W':'M')+
    (work?'':line('M75 183H145V255',blue,1.5,'4 4')+dot(145,183)+text(126,175,'W',blue))+
    line(`M${start} ${y}l210 -105`,shift?blue:copper,3,shift?'6 4':'none')+
    dot(start,y)+dot(end,y-105)+text(start-6,y+27,'A')+text(end+15,y-112,'B')+
    (work?dot(250,200.5,copper)+text(293,228,'50%',copper):'')+
    (shift?dot(159,183,copper)+line('M229 183L439 78',copper,3)+dot(439,78,copper)+dot(229,183,copper)+text(468,99,'B′',copper):'')+
    text(255,309,work?'A (10, 0)   →   B (40, 15)':shift?t('蓝色为原路径 · 橙色为偏移路径','Blue original · orange shifted path'):t('机床原点 M · 工件原点 W','M machine origin · W work origin'),blue);
}

// Keep the notes example separate from the two paths in the comparison lab.
// A millimetre occupies the same space on X and Y. Positive Y points up.
export function referenceSketch(arc,t){
  const title=arc?t('圆心 (30, 0)，半径 30 mm 的四分之一圆','Quarter circle about (30, 0), radius 30 mm'):
    t('从 (0, 0) 到 (60, 30) mm 的直线路径','Straight path from (0, 0) to (60, 30) mm');
  const points=Array.from({length:7},(_,i)=>{
    const f=i/6,a=f*Math.PI/2;
    const x=arc?30+30*Math.cos(a):60*f;
    const y=arc?30*Math.sin(a):30*f;
    return `<circle cx="${88+4*x}" cy="${154-4*y}" r="4.3" fill="#b54e21"/>`;
  }).join('');
  return `<svg class="sketch" viewBox="0 0 460 194" role="img" aria-label="${title}">
    <g stroke="#557489" fill="none" stroke-width="1.5">
      <path d="M88 154V16m-4 7 4-7 4 7M88 154H414l-7 -4m7 4-7 4"/>
      <path stroke-dasharray="4 4" d="${arc?'M208 154V34':'M88 34H328V154'}"/>
    </g>
    <path d="${arc?'M328 154A120 120 0 0 0 208 34':'M88 154L328 34'}" fill="none" stroke="#166583" stroke-width="3"/>
    ${points}
    <g text-anchor="middle" font-size="15" fill="#17324a">
      <text x="52" y="24">Y (mm)</text><text x="411" y="181">X (mm)</text>
      <text x="88" y="180">(0, 0)</text>
      ${arc?'<circle cx="208" cy="154" r="4" fill="#166583"/><text x="208" y="181">(30, 0)</text><text x="166" y="31">(30, 30)</text><text x="328" y="181">(60, 0)</text><text x="165" y="100">R = 30</text>':
        '<text x="367" y="32">(60, 30)</text><text x="248" y="116">(30, 15)</text>'}
    </g></svg>`;
}
