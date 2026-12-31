// All dimensions in mm except the integer fit offsets in micrometres.
// Store tenths of a millimetre for cut depth, hundredths for feed per rev.
export const limits={
  pull:[5,30,20],stage:[0,3,1],cut:[5,30,20],rpm:[300,1200,600],feed:[5,30,15],
  fit:[0,2,0],bore:[10,30,20],rod:[-10,0,-5],reverse:[0,1,0],pressure:[2,6,4],flow:[3,9,6],stroke:[0,100,0]
};
export const zones=[[-10,0],[5,35],[40,50]];
export function restore(q){
  const s={};
  for(const [key,range] of Object.entries(limits)){
    const [min,max,initial]=key==='rod'?zones[s.fit]:range;
    const n=Number(q.get(key));
    s[key]=q.get(key)&&Number.isInteger(n)&&(key!=='rpm'||n%50===0)&&n>=min&&n<=max?n:initial??(min+max)/2;
  }
  return s;
}
export function measures(id,s){
  const area=Math.PI*30**2/4;
  if(id==='material'){
    const extension=E=>s.pull*300/(area*E);
    return {steel:extension(210),al:extension(70),stress:s.pull*1000/area};
  }
  if(id==='process'){
    const diameter=[36,30.6,30,30][s.stage];
    return {diameter,allowance:(diameter-30)/2};
  }
  if(id==='turning')return {diameter:36-s.cut/5,speed:Math.PI*36*s.rpm/1000,travel:s.feed*s.rpm/100};
  if(id==='fit'){
    const [min,max]=zones[s.fit];
    return {min:10-max,max:30-min,gap:s.bore-s.rod};
  }
  const cap=Math.PI*50**2/4,annulus=cap-area;
  const inlet=s.reverse?annulus:cap,outlet=s.reverse?cap:annulus;
  const speed=s.flow*1e6/(60*inlet);
  return {speed,force:s.pressure*inlet/1000,drain:s.flow*outlet/inlet,time:100/speed};
}
