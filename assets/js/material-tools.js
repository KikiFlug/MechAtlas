// Shared by the star map, shaft exercises and course diagrams.
export const materialDefs=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="ma-metal" x2="0" y2="1">
  <stop stop-color="#88a5bd"/><stop offset=".08" stop-color="#e8f6ff"/><stop offset=".19" stop-color="#a8c6e1"/><stop offset=".35" stop-color="#5983a5"/><stop offset=".48" stop-color="#bedaf0"/><stop offset=".54" stop-color="#f8ffff"/><stop offset=".69" stop-color="#91b0c9"/><stop offset=".88" stop-color="#2e506e"/><stop offset="1" stop-color="#6a8da8"/>
  </linearGradient>
  <linearGradient id="ma-end" x2=".9" y2="1"><stop stop-color="#d3ebff"/><stop offset=".3" stop-color="#7b9ebd"/><stop offset=".6" stop-color="#243f5d"/><stop offset="1" stop-color="#577996"/></linearGradient>
  <linearGradient id="ma-copper" x2=".1" y2="1"><stop stop-color="#ffeed1"/><stop offset=".24" stop-color="#ffaf68"/><stop offset=".41" stop-color="#ae512d"/><stop offset=".52" stop-color="#ffe2b7"/><stop offset=".74" stop-color="#e48342"/><stop offset="1" stop-color="#793922"/></linearGradient>
  <radialGradient id="ma-aura"><stop stop-color="#8fddff" stop-opacity=".17"/><stop offset="1" stop-color="#8fddff" stop-opacity="0"/></radialGradient>
  <linearGradient id="ma-heat"><stop stop-color="#ea8050"/><stop offset=".45" stop-color="#ffdeb4"/><stop offset="1" stop-color="#80e9ff"/></linearGradient>
  </defs></svg>`;
export function materialTools(t){
  const ice='#9ee6ff',warm='#ffb274',steel='url(#ma-metal)',copper='url(#ma-copper)',end='url(#ma-end)',dark='#0c1e30';
  const path=(d,color=ice,w=1.6,fill='none',extra='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
  const group=(tr,body)=>'<g transform="'+tr+'">'+body+'</g>';
  const el=(x,y,r,h,f,s='none',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
  const arrow=(x,y,xx,yy,c=warm,w=2.5,r=7)=>path('M'+x+' '+y+'L'+xx+' '+yy,c,w)+group('translate('+xx+' '+yy+') rotate('+Math.atan2(yy-y,xx-x)*180/Math.PI+')',path('M1 0L-'+r+' '+r*.5+'V-'+r*.5+'Z',c,.6,c));
  const label=(x,y,str,color=ice,n=15,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-family="inherit" font-size="'+n+'" font-weight="550" text-anchor="'+anchor+'" fill="'+color+'">'+str+'</text>';
  const shaft=(x,y,len,r,fill=steel,k=.37,face=end)=>group('translate('+x+' '+y+')',path('M0 '+(-r)+'h'+len+'v'+2*r+'H0A'+r*k+' '+r+' 0 0 1 0 '+(-r), '#c1d9e9',.65,fill)+el(len,0,r*k,r,face,'#d4ebfa',.8));
  const box=(x,y,w,h,d=6)=>group('translate('+x+' '+y+')',path('M0 0l'+d+' -'+d+'h'+w+'l-'+d+' '+d+'Z','#deedf9',.65,'#b5d3e9')+path('M0 0h'+w+'v'+h+'H0Z','#bfdbf3',.6,steel)+path('M'+w+' 0l'+d+' -'+d+'v'+h+'l-'+d+' '+d+'Z','#9ab7ce',.6,'#2c506d'));
  const dash='stroke-dasharray="5 6"';
  function twistModel(ratio,percent=100){
   // Solid circular section, T = 100 N·m. Stress in N/mm², twist magnified for visibility.
   const torque=1000*percent, polarMoment=Math.PI*ratio**4/2;
   const r=ratio*3.25,tau=torque*ratio/polarMoment,k=.44,a=.93*(10/ratio)**4*percent/100;
   let model=el(268,157,253,148,'url(#ma-aura)')+shaft(64,160,28,98,end,.39)+shaft(92,160,6,98,steel,.39)+el(98,160,31,79,dark,'#bdd5f1',1)+el(98,160,29,76,end);
   for(const x of [-1,1])for(const y of [-1,1])model+=el(98+x*22,160+y*62,4,9,dark,'#ccedff',1)+el(99+x*22,159+y*62,2,5,steel);
   model+=shaft(98,160,303,r,steel,k);
   for(let i=1;i<=4;i++)model+=path('M'+(98+60*i)+' '+(160-r)+'a'+k*r+' '+r+' 0 0 1 0 '+2*r,'#274a64',.8);
   model+=path('M101 160H401','#112e49',1.5,'none',dash);
   for(let i=-1;i<=1;i++){
   let d='';
   for(let n=0;n<=40;n++){const s=n/40,q=i*.54+s*a;d+=(n?' L':'M')+(98+303*s+k*r*Math.cos(q))+' '+(160+r*Math.sin(q))}
   model+=path(d,i?'#2d5879':'#9c4117',i?1:4);
   if(!i)model+=path(d,warm,2);
   }
   const ex=401+r*k*Math.cos(a),ey=160+r*Math.sin(a);
   model+=el(401,160,r*k,r,end,'#e4f4ff',1.3)+el(401,160,r*k*.94,r*.94,'none','#6488a8',1)+path('M401 160L'+ex+' '+ey,warm,2.5)+el(401,160,2,2,ice)+el(ex,ey,4,4,warm);
   if(percent)model+=path('M384 75C454 20 482 252 404 247',warm,3)+path('M395 244l14 -4 -3 13Z',warm,1,warm);
   model+=label(379,36,percent+' N·m',warm,18)+path('M94 58V30H48',ice,1)+label(48,23,t('固定端','Fixed'),ice,16);
   model+=path('M'+ex+' '+ey+' L'+(ex+24)+' 270H349',warm,1)+label(341,276,t('最大剪应力','Peak shear stress'),ice,16,'end')+label(341,306,tau.toFixed(2)+' MPa',warm,25,'end');
   return model;
  }
  return {ice,warm,steel,copper,end,dark,path,group,el,arrow,label,shaft,box,twistModel};
}
