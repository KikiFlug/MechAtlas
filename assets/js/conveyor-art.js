// Side elevation. The motor shaft is normal to the page, coaxial with the pinion.
const steel='url(#cv-steel)', rim='url(#cv-rim)', dark='#0e263b';
const circle=(x,y,r,fill,stroke='#a6d4ec')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
const box=(x,y,w,h,r,fill=steel)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="#afd4ec"/>`;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function gear(x,n){
  const r=2.2*n;
  const teeth=Array.from({length:n},(_,i)=>[[-.5,-5],[-.29,-5],[-.16,4],[.16,4],[.29,-5]].map(([a,d])=>{
    const t=2*Math.PI*(i+a+(n===28 ? .5 : 0))/n;
    return [(r+d)*Math.cos(t),(r+d)*Math.sin(t)].map(v=>v.toFixed(2)).join(',');
  }).join(' ')).join(' ');
  return `<g transform="translate(${x} 204)"><polygon points="${teeth}" fill="${rim}" stroke="#c3e3fc"/>
    ${circle(0,0,r-8,dark)}${circle(0,0,r-11,steel,'#ef995a')}
    ${n===28?repeat(6,i=>`<g transform="rotate(${i*60})">${circle(0,34,8,dark)}</g>`):''}
    ${circle(0,0,16,rim)}${circle(0,0,9,dark)}${circle(0,0,5,steel)}</g>`;
}
export const glyphs=[
 'M3 10h15v12H3z M6 10V7h7v3 M7 13v6m4-6v6m4-6v6m3-5h6v4h-6M4 25h14',
 'M11 5v3m0 12v3m-9-9h3m12 0h3M5 8l2 2m8 8 2 2M5 20l2-2m8-8 2-2M17 14a6 6 0 1 1-12 0 6 6 0 1 1 12 0M26 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 'M7 11h14a5 5 0 1 1 0 10H7a5 5 0 1 1 0-10 M8 16h.1m12 0h.1M11 11V5h7v6',
 'M6 3h16v7H6zM10 10v3h8v-3M14 16v5M8 16l-3 5m15-5 3 5M4 25h20',
 'M3 5h22v16H3z M6 14h4l2-5 4 9 2-6h4M14 21v4m-5 0h10'
];
export const cube='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 2 2 7.5v9L12 22l10-5.5v-9zM2 7.5l10 5.6 10-5.6M12 13v9"/></svg>';
export function machine(parts,selected,t){
  const layer=(i,body)=>`<g class="cv-unit ${i===selected?'lit':''}" data-part="${parts[i].id}"><title>${t(parts[i].name)}</title>${body}</g>`;
  return `<svg class="cv-machine" viewBox="0 0 720 338" role="img" aria-label="${t(['输送机侧视图，工件向右，信号从探头送往控制柜','Conveyor side view. Parts travel right. The sensor sends a signal to the controller.'])}">
    <defs>
      <linearGradient id="cv-steel" x2="0" y2="1"><stop stop-color="#edfaff"/><stop offset=".21" stop-color="#84aaca"/><stop offset=".46" stop-color="#385e7e"/><stop offset=".61" stop-color="#88b4d6"/><stop offset=".86" stop-color="#365472"/><stop offset="1" stop-color="#1a344e"/></linearGradient>
      <linearGradient id="cv-rim" x2=".75" y2="1"><stop stop-color="#f1fcff"/><stop offset=".28" stop-color="#7cabc8"/><stop offset=".58" stop-color="#2f506d"/><stop offset=".85" stop-color="#bad7ea"/><stop offset="1" stop-color="#466783"/></linearGradient>
      <marker id="cv-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4 0 8Z" fill="#96e7ff"/></marker>
    </defs>
    <path d="M20 301H698M35 312H685" stroke="#87cbef" stroke-opacity=".22"/>
    ${[98,236,590].map(x=>box(x,235,24,62,2,rim)+box(x-10,291,44,9,2)).join('')}
    ${box(76,240,570,15,3)}
    ${layer(2,`
      <rect x="159" y="152" width="516" height="104" rx="52" fill="#132d42" stroke="#8acde5" stroke-width="9"/>
      <rect x="159" y="152" width="516" height="104" rx="52" fill="none" stroke="#243e55" stroke-width="6"/>
      ${repeat(5,i=>circle(300+i*59,177,20,steel)+circle(300+i*59,177,8,dark))}
      ${box(252,201,375,16,4)}${circle(623,204,47,rim)}${circle(623,204,38,dark)}${circle(623,204,26,steel)}${circle(623,204,12,dark)}
      ${[259,398,568].map(x=>box(x,109,64,38,4,rim)+box(x+7,113,50,29,2,'#31516b')+circle(x+32,128,9,dark)).join('')}
      <path d="M250 79H389m-16-10 16 10-16 10" fill="none" stroke="#ffb373" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    `)}
    ${layer(0,`${box(39,157,103,94,14,rim)}${box(56,136,47,22,4)}${repeat(7,i=>box(46,168+i*11,48,5,2))}${box(38,249,114,10,2)}`)}
    ${layer(1,gear(118.6,14)+gear(211,28)+
      '<path d="M145 148Q127 130 110 148m4-10-4 10 11 1 M177 134Q211 115 245 134m-11 2 11-2-5-10" fill="none" stroke="#ffb373" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>')}
    ${layer(3,`<path d="M543 149V45H487V65" stroke="#85a8bf" stroke-width="9" fill="none"/>${box(460,58,55,36,6,rim)}${box(475,94,25,9,2,dark)}
       ${circle(472,71,4,'#8df4ff')}<path d="M487 104V147" stroke="#ffaf68" stroke-width="3" stroke-dasharray="5 3"/>
       <path d="M488 56V32H574" marker-end="url(#cv-tip)" stroke="#96e7ff" stroke-width="2.4" fill="none"/>`)}
    ${layer(4,`${box(578,12,101,83,6,rim)}${box(588,21,81,45,3,dark)}
       <path d="M594 53h14V36h15v17h15V36h14v17h12" stroke="#91e8ff" stroke-width="2.5" fill="none"/>
       ${circle(599,80,4,'#ffb773')}${circle(614,80,4,'#80e8ff')}${circle(629,80,4,dark)}
       <path d="M578 76H558V15H79V131" fill="none" stroke="#96e7ff" stroke-dasharray="7 6" stroke-width="2" marker-end="url(#cv-tip)"/>`)}
    </svg>`;
}

// Unit static gain, one-second time constant. At t=1 s, the load and optional
// sensor bias step on. u = 1 + K(1 - measured), dv/dt = (u - v - d)/tau.
export function response(gain,loss,bias,time=Infinity){
  if(time<=1)return 1;
  return 1-(loss+gain*bias)/(1+gain)*(1-Math.exp(-(1+gain)*(time-1)));
}
export function graph(t,curves){
  const [gain,loss,bias]=curves[1];
  const top=bias?1.2:1, ticks=bias?7:5;
  const X=time=>54+time*91, Y=speed=>38+(top-speed)*2200/ticks;
  // The sensor reading jumps at 1 s. The belt has inertia and stays continuous.
  const reading=bias?'<path class="cv-measured" fill="none" stroke="currentColor" stroke-width="3.5" stroke-dasharray="2 7" stroke-linecap="round" d="M54 '+Y(1)+'H145V'+Y(1+bias)+
    repeat(125,i=>'L'+X(1+(i+1)/25).toFixed(2)+' '+Y(response(gain,loss,bias,1+(i+1)/25)+bias).toFixed(2))+'"/>':'';
  const line=([k,d,b,color],index)=>`<path d="${repeat(151,i=>(i?'L':'M')+X(i/25).toFixed(2)+' '+Y(response(k,d,b,i/25)).toFixed(2))}" fill="none" stroke="${color}" stroke-width="4" ${index?'':'stroke-dasharray="7 6"'}/>${circle(X(6),Y(response(k,d,b,6)),5,color)}`;
  return `<svg class="cv-plot" viewBox="0 0 630 312" role="img" aria-label="${t(['带速随时间变化，1 秒时加入扰动','Belt speed over time. The disturbance starts at one second.'])}">
    <g fill="currentColor" font-size="16" text-anchor="end">
    ${repeat(ticks+1,i=>`<path d="M54 ${Y(top-i/10)}H600" stroke="currentColor" opacity=".24"/><text x="45" y="${Y(top-i/10)+6}">${(top-i/10).toFixed(1)}</text>`)}
    ${repeat(7,i=>`<text x="${X(i)}" y="284" text-anchor="middle">${i}</text>`)}
    <path d="M54 ${Y(1)}H600M145 36V258" stroke="currentColor" stroke-dasharray="4 5"/>
    <text x="54" y="22" text-anchor="start">m/s</text><text x="156" y="22" text-anchor="start">${t(['施加扰动','Disturbance'])}</text>
    <text x="588" y="22">${t(['目标','Target'])} 1.00</text><text x="600" y="305">${t(['时间','Time'])} (s)</text></g>
    ${curves.map(line).join('')}${reading}</svg>`;
}

// The controller includes nominal feed-forward, so K=0 keeps u=r.
export function loop(t){
  const arrow=d=>`<path d="${d}" stroke="#255979" stroke-width="2.5" fill="none" marker-end="url(#cv-arr)"/>`;
  const text=(x,y,pair)=>`<text x="${x}" y="${y}" text-anchor="middle">${t(pair)}</text>`;
  return `<svg class="cv-loop" viewBox="0 0 550 186" role="img" aria-label="${t(['目标与测速结果进入控制器，控制器调节驱动，带速经测量反馈','The controller uses target and measured speeds to adjust the drive. Measured belt speed feeds back.'])}">
    <defs><marker id="cv-arr" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5 0 5Z" fill="#255979"/></marker></defs>
    <g font-size="18" fill="#102b43">
      ${text(45,60,['目标 r','Target r'])}${arrow('M14 70H98')}
      <rect x="100" y="32" width="170" height="76" rx="8" fill="#fff1df" stroke="#a7612c"/>
      ${text(185,61,['控制器','Controller'])}<text x="185" y="88" text-anchor="middle">u = r + K (r − m)</text>
      ${arrow('M270 70H335')}${text(302,57,['u','u'])}
      <rect x="337" y="32" width="132" height="76" rx="8" fill="#deeff8" stroke="#266882"/>
      ${text(403,63,['驱动与带面','Drive + belt'])}${text(403,87,['负载降速 d','Loss d'])}
      ${arrow('M469 70H537')}${text(506,57,['v','v'])}
      ${arrow('M502 70V150H375')}${arrow('M225 150H185V110')}
      <rect x="225" y="128" width="148" height="44" rx="7" fill="#deeff8" stroke="#266882"/>
      ${text(299,156,['测速 m = v + b','m = v + b'])}${text(110,155,['测量值 m','Reading m'])}
    </g></svg>`;
}
