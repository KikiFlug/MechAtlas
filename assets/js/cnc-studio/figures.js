import {ncSystemLabs} from '../nc-system-labs.js';
export const defs=`
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="ma-metal" x2="0" y2="1">
  <stop stop-color="#88a5bd"/><stop offset=".08" stop-color="#e8f6ff"/><stop offset=".19" stop-color="#a8c6e1"/><stop offset=".35" stop-color="#5983a5"/><stop offset=".48" stop-color="#bedaf0"/><stop offset=".54" stop-color="#f8ffff"/><stop offset=".69" stop-color="#91b0c9"/><stop offset=".88" stop-color="#2e506e"/><stop offset="1" stop-color="#6a8da8"/>
  </linearGradient>
  <linearGradient id="ma-end" x2=".9" y2="1"><stop stop-color="#d3ebff"/><stop offset=".3" stop-color="#7b9ebd"/><stop offset=".6" stop-color="#243f5d"/><stop offset="1" stop-color="#577996"/></linearGradient>
  </defs></svg>
`;
export function buildFigures(t){
  const ice='#9ee6ff',warm='#ffb274',steel='url(#ma-metal)',end='url(#ma-end)',dark='#0c1e30';
  const path=(d,color=ice,w=1.6,fill='none',extra='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
  const group=(tr,body)=>'<g transform="'+tr+'">'+body+'</g>';
  const el=(x,y,r,h,f,s='none',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
  const arrow=(x,y,xx,yy,c=warm,w=2.5,r=7)=>path('M'+x+' '+y+'L'+xx+' '+yy,c,w)+group('translate('+xx+' '+yy+') rotate('+Math.atan2(yy-y,xx-x)*180/Math.PI+')',path('M1 0L-'+r+' '+r*.5+'V-'+r*.5+'Z',c,.6,c));
  const label=(x,y,str,color=ice,n=15,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-family="inherit" font-size="'+n+'" font-weight="550" text-anchor="'+anchor+'" fill="'+color+'">'+str+'</text>';
  const box=(x,y,w,h,d=6)=>group('translate('+x+' '+y+')',path('M0 0l'+d+' -'+d+'h'+w+'l-'+d+' '+d+'Z','#deedf9',.65,'#b5d3e9')+path('M0 0h'+w+'v'+h+'H0Z','#bfdbf3',.6,steel)+path('M'+w+' 0l'+d+' -'+d+'v'+h+'l-'+d+' '+d+'Z','#9ab7ce',.6,'#2c506d'));
  const figures=ncSystemLabs({t,label,el,path,arrow,group,box,ice,warm,steel,end,dark}).topics;

  // Variations change the geometry, so they need their own diagrams.
  figures.reverseTable = {draw(f){
    const x=40+136*f;
    return label(255,28,t('主轴中心固定','Fixed spindle centre'),ice,20)+
      box(22,237,449,21)+box(x,203,295,30)+box(x+16,168,258,33)+
      path('M'+(x+192)+' 172v22',dark,3)+
      box(191,56,82,47)+box(208,103,48,26)+box(216,129,32,38)+
      arrow(59,142,166,142,ice,3,10)+label(112,119,t('工作台','Table'),ice,18)+
      arrow(334,277,226,277,warm,3,10)+
      label(255,310,t('刀具相对工件的运动','Tool motion relative to work'),warm,19);
  }};
  figures.zeroStart = {draw(f){
    return label(255,28,t('起点为零 · 输入 X20','Start at zero · input X20'),ice,20)+
      ['G90','G91'].map((mode,i)=>{
        const y=110+105*i;
        return label(60,y+6,mode,ice,19)+path('M110 '+y+'h300',ice,2)+
          path('M110 '+(y-7)+'v14M410 '+(y-7)+'v14',ice,2)+
          label(110,y+33,'0',ice,18)+label(410,y+33,'20 mm',ice,18)+
          path('M110 '+y+'h'+300*f,warm,4)+el(110+300*f,y,7,7,warm);
      }).join('')+label(255,310,'X = '+(20*f).toFixed(1)+' mm',warm,19);
  }};
  return figures;
}
