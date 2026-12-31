// Oblique cabinet view. The front and top faces share a single depth vector.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function block(x,y,w,h,d,front='blue',top='top',side='shade'){
  const rise=d*.53;
  return `<g transform="translate(${x} ${y})" stroke-linejoin="round" stroke="#b4e4ff" stroke-opacity=".34" stroke-width="1">
    <path fill="url(#${side})" d="M${w} 0l${d} -${rise}v${h}l-${d} ${rise}z"/>
    <path fill="url(#${front})" d="M0 0h${w}v${h}H0z"/>
    <path fill="url(#${top})" d="M0 0l${d} -${rise}h${w}l-${d} ${rise}z"/>
    <path stroke="white" opacity=".52" d="M1 1h${w-2}"/></g>`;
}
function cylinder(x,y,w,h,fill='chrome',r=w*.14){
  return `<g transform="translate(${x} ${y})" stroke="#cdefff" stroke-opacity=".55" stroke-width=".8">
    <path d="M-${w/2} 0v${h}a${w/2} ${r} 0 0 0 ${w} 0V0Z" fill="url(#${fill})"/>
    <ellipse rx="${w/2}" ry="${r}" fill="url(#top)"/></g>`;
}
function bolt(x,y,r=3){
  return `<circle cx="${x}" cy="${y}" r="${r}" stroke="#6991ab" fill="#0c2135"/><circle cx="${x}" cy="${y-.5}" r="${r*.54}" fill="url(#top)"/>`;
}
const finishes={
  blue:['#5583a5','#335979','#1a3c5c','#12304b'],
  light:['#e8f6ff','#a6c4df','#83a6bf','#527696'],
  shade:['#0a2034','#254964','#0b2135'],
  top:['#6089a8','#a6c3d7','#e1f4ff'],
  chrome:['#3b607c','#82a4be','#f5fcff','#91afc4','#537798','#1b3855','#85b1cf'],
  copper:['#bc5628','#ffbd75','#ffdfa1','#ea873f','#98421c'],
  navy:['#284963','#0a1d32','#0a192a']
};
export function mill(){
  return `<defs>
    ${Object.entries(finishes).map(([id,colors])=>`<linearGradient id="${id}" ${['blue','light','navy'].includes(id)?'x2="0" y2="1"':''}>
      ${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`).join('')}
    <filter id="soft"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>
  <ellipse cx="302" cy="503" rx="232" ry="22" fill="#000c19" opacity=".78" filter="url(#soft)"/>
  ${[82,368,495].map((x,i)=>cylinder(x,i===2?443:494,45,14,'shade')).join('')}
  ${block(52,472,344,27,139,'navy','blue')}
  ${block(52,467,344,7,139,'blue')}
  ${block(62,446,327,20,135)}
  ${block(78,444,296,4,132,'navy','blue')}
  ${repeat(6,i=>bolt(78+i*59,457))}
  ${block(198,67,156,318,78)}
  ${block(193,60,166,12,78,'light')}
  ${block(215,81,112,302,4,'navy','shade')}
  ${repeat(2,i=>block(204+i*122,79,16,309,6,'chrome')+repeat(9,j=>bolt(212+i*122,100+j*31,2)))}
  ${repeat(8,i=>`<path stroke="#0b2237" stroke-width="5" d="M372 ${89+i*8}l46 -24"/>`)}
  ${cylinder(274,74,20,269)}
  ${repeat(34,j=>`<path d="M264 ${85+j*7}l20 5" stroke="#12324e" stroke-width="2"/>`)}
  <path d="M388 66Q486 14 506 104V158" stroke="#091b2b" stroke-width="14" fill="none"/>
  <path d="M388 62Q486 10 508 103V158" stroke="#517792" stroke-width="3" fill="none"/>
  ${block(381,169,108,16,13,'blue')}
  ${block(452,133,122,176,15,'blue')}
  ${block(458,139,110,162,2,'navy')}
  <rect x="466" y="148" width="94" height="72" rx="3" fill="#092235" stroke="#608eab"/>
  <path d="M477 157v52h73" stroke="#6b97af" fill="none"/>
  <path d="M484 203a42 42 0 0 1 42 -42h23" stroke="#88e7ff" stroke-width="2.5" fill="none"/>
  <circle cx="498" cy="172" r="4" fill="#ffaf6c"/>
  ${repeat(4,i=>repeat(6,j=>`<rect x="${467+16*j}" y="${230+11*i}" width="11" height="7" rx="1" fill="${j===5?'#f9a567':i%2?'#a7c7dc':'#6288a4'}"/>`))}
  <circle cx="480" cy="287" r="10" fill="#e3b266"/><circle cx="480" cy="286" r="7" fill="#ec673d"/>
  ${repeat(3,i=>bolt(512+18*i,287,6))}
  ${block(102,399,244,42,107)}
  ${repeat(2,i=>block(116+i*190,395,28,9,110,'chrome'))}
  ${block(89,383,285,14,72,'navy')}
  ${block(36,348,352,34,79,'blue','light')}
  ${repeat(5,i=>block(36+15*i,348-7.95*i,352,7,12,'shade','top'))}
  ${block(54,365,306,10,2,'navy')}
  ${repeat(59,i=>`<path d="M${61+i*5} 366v${i%5?3:7}" stroke="#acd5eb"/>`)}
  ${block(287,361,37,17,3,'light')}${bolt(294,370)}${bolt(317,370)}
  ${block(130,331,159,17,57,'shade')}
  ${block(142,307,131,23,44,'light')}
  <path d="M176 302h40q33 0 48 -14h21" stroke="#0d3148" stroke-width="6" fill="none"/>
  <path d="M176 301h40q33 0 48 -14h21" stroke="#ff9e50" stroke-width="3.5" fill="none"/>
  ${repeat(2,i=>block(115+i*162,318,24,23,37,'blue')+bolt(127+i*162,329,4))}
  ${block(181,116,162,107,14,'shade')}
  ${cylinder(216,182,99,41,'shade')}
  ${cylinder(216,218,80,13)}
  ${cylinder(216,230,64,22,'chrome')}
  ${cylinder(216,250,55,6,'copper')}
  ${cylinder(216,256,41,17,'shade')}
  ${cylinder(216,273,23,8)}
  ${cylinder(216,281,13,19,'copper')}
  ${repeat(3,i=>`<path d="M210 ${288+i*6}l12 -6" stroke="#64371e" stroke-width="2.4"/>`)}
  ${block(136,122,156,88,58,'blue')}
  <path d="M136 198h156l58 -30.74v9L292 207H136Z" fill="url(#light)"/>
  <path d="M136 191h156l58 -30.74v6L292 197H136Z" fill="url(#copper)"/>
  ${block(154,83,121,40,38,'navy','blue')}
  ${repeat(10,i=>`<rect x="${164+10*i}" y="89" width="5" height="26" rx="2" fill="#456681"/>`)}
  ${block(152,76,126,8,38,'blue')}
  ${[147,280].map(x=>bolt(x,135)+bolt(x,181)).join('')}
  <path d="M192 169l12 -24h8l-12 24zm13 0 12 -24h8l-12 24zm26 -24 9 24h-9l-4 -12 -6 12h-4l12 -24z" fill="#ffbb82"/>
  <path d="M148 205q-50 6 -20 43l42 31" fill="none" stroke="#4796c6" stroke-width="9" stroke-dasharray="5 1"/>
  <path d="M166 276l11 8" stroke="#ffa65b" stroke-width="8"/>`;
}
