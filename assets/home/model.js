// Orthographic, procedural mesh for the review page. All dimensions are illustrative.
const {sin,cos,atan2,hypot} = Math;

function buildParts() {
  const pieces = [];
  let vertices, indices, material, part;
  function group(name, generate) {
    vertices = []; indices = [];
    generate();
    pieces.push({name,vertices:new Float32Array(vertices),indices:new Uint32Array(indices)});
  }
  function vertex(x,y,z,nx,ny,nz) {
    vertices.push(x,y,z,nx,ny,nz,material,part);
    return vertices.length/8-1;
  }
  function quad(a,b,c,d) { indices.push(a,b,c,a,c,d); }
  // Sweep a profile around the spindle. Split profile edges preserve the machined chamfers.
  function profile(points, x=0,y=0,n=112) {
    for(let j=1;j<points.length;j++) {
      const [r1,z1] = points[j-1], [r2,z2] = points[j];
      const len = hypot(r2-r1,z2-z1);
      const nr=(z1-z2)/len,nz=(r2-r1)/len;
      const start=vertices.length/8;
      for(let i=0;i<=n;i++) {
        const c=cos(TAU*i/n),s=sin(TAU*i/n);
        vertex(x+r1*c,y+r1*s,z1,nr*c,nr*s,nz);
        vertex(x+r2*c,y+r2*s,z2,nr*c,nr*s,nz);
        if(i) {const b=start+i*2;quad(b-2,b-1,b+1,b);}
      }
    }
  }
  function ring(inner,outer,z,h,b,n=112,x=0,y=0) {
    profile([[inner,z+h-b],[inner+b,z+h],[outer-b,z+h],[outer,z+h-b],
      [outer,z-h+b],[outer-b,z-h],[inner+b,z-h],[inner,z-h+b],[inner,z+h-b]],x,y,n);
  }
  function ball(x,y,r) {
    const rows=16,cols=32;
    for(let j=0;j<=rows;j++) {
      const a=j*Math.PI/rows;
      for(let i=0;i<=cols;i++) {
        const b=i*TAU/cols,nx=sin(a)*cos(b),ny=sin(a)*sin(b),nz=cos(a);
        const k=vertex(x+r*nx,y+r*ny,r*nz,nx,ny,nz);
        if(i&&j)quad(k-cols-2,k-cols-1,k,k-1);
      }
    }
  }
  // Annular web, with a circular opening and a bevel in each radial sector.
  function web(ri,ro,h,centre,hole,b,n) {
    for(let j=0;j<n;j++) {
      const mid=j*TAU/n, left=mid-Math.PI/n,right=mid+Math.PI/n;
      const x=centre*cos(mid),y=centre*sin(mid);
      profile([[hole+b,-h],[hole,-h+b],[hole,h-b],[hole+b,h]],x,y,48);
      for(const side of [-1,1]) {
        const boundary=[];
        for(let i=0;i<16;i++)boundary.push([ro,left+(right-left)*i/16]);
        for(let i=0;i<10;i++)boundary.push([mix(ro,ri,i/10),right]);
        for(let i=0;i<16;i++)boundary.push([ri,right+(left-right)*i/16]);
        for(let i=0;i<=10;i++)boundary.push([mix(ri,ro,i/10),left]);
        const start=vertices.length/8;
        for(const [r,a] of boundary) {
          const X=r*cos(a),Y=r*sin(a),p=atan2(Y-y,X-x);
          const k=vertex(X,Y,side*h,0,0,side);
          vertex(x+(hole+b)*cos(p),y+(hole+b)*sin(p),side*h,0,0,side);
          if(k>start)quad(k-2,k-1,k+1,k);
        }
      }
    }
  }
  // Spur teeth with tapered flanks, root relief and tip chamfers. No meshing simulation.
  function teeth(count,root,tip,half,b,shape) {
    const outline=[];
    for(let j=0;j<count;j++) for(const [u,t] of shape) {
      const a=(j+u)*TAU/count,r=mix(root,tip,t);
      outline.push([r*cos(a),r*sin(a),a]);
    }
    for(let i=0;i<outline.length;i++) {
      const [x,y,a]=outline[i], [X,Y,A]=outline[(i+1)%outline.length];
      const l=hypot(X-x,Y-y), nx=(Y-y)/l, ny=(x-X)/l;
      const base=root-.027;
      for(const s of [1,-1]) {
        const k=vertex(base*cos(a),base*sin(a),s*half,0,0,s);
        vertex(base*cos(A),base*sin(A),s*half,0,0,s);
        vertex(X-b*cos(A),Y-b*sin(A),s*half,0,0,s);
        vertex(x-b*cos(a),y-b*sin(a),s*half,0,0,s);
        quad(k,k+1,k+2,k+3);
        const z=s*(half-b);
        vertex(x-b*cos(a),y-b*sin(a),s*half,nx,ny,s);
        vertex(X-b*cos(A),Y-b*sin(A),s*half,nx,ny,s);
        vertex(X,Y,z,nx,ny,s); vertex(x,y,z,nx,ny,s);
        quad(k+4,k+5,k+6,k+7);
      }
      const k=vertex(x,y,half-b,nx,ny,0);
      vertex(X,Y,half-b,nx,ny,0); vertex(X,Y,b-half,nx,ny,0);vertex(x,y,b-half,nx,ny,0);
      quad(k,k+1,k+2,k+3);
    }
  }
  function bearing(rear) {
    part=rear?9:3; material=2;
    profile([[.703,.205],[.726,.229],[.788,.229],[.795,.222],[.802,.229],[.83,.229],[.852,.207],
      [.852,-.207],[.83,-.229],[.726,-.229],[.703,-.205],[.703,-.092],[.726,-.043],[.733,0],[.726,.043],[.703,.092],[.703,.205]]);
    if(!rear)part=4;
    profile([[.323,.208],[.344,.229],[.444,.229],[.465,.208],[.465,.092],[.442,.043],[.435,0],[.442,-.043],[.465,-.092],[.465,-.208],[.444,-.229],[.344,-.229],[.323,-.208],[.323,.208]]);
    if(!rear)part=5;
    material=4;
    for(let j=0;j<8;j++)ball(.584*cos(j*TAU/8),.584*sin(j*TAU/8),.145);
    if(!rear)part=6;
    material=3;
    // Pocketed cage with narrow continuous side bands between the races.
    ring(.477,.692,0,.075,.01);
    for(let j=0;j<8;j++) {
      const a=(j+.5)*TAU/8;
      material=2;ring(0,.032,0,.089,.007,16,.584*cos(a),.584*sin(a));
    }
  }
  group('shaft',()=>{
    part=2;material=2;
    profile([[.126,.79],[.126,1.184],[.142,1.20],[.22,1.20],[.226,1.194],[.232,1.20],
      [.292,1.20],[.32,1.172],[.32,-1.343],[.40,-1.343],[.418,-1.361],[.418,-1.574],
      [.4,-1.59],[.366,-1.59],[.366,-1.8],[.348,-1.82],[.297,-1.82],[.297,-2.074],
      [.268,-2.10],[.116,-2.10],[.116,-1.66]]);
    ring(0,.127,.782,.012,.004);
  });
  group('rear',()=>bearing(true));
  group('washer',()=>{part=8;material=3;ring(.323,.49,0,.054,.012);});
  group('gear',()=>{
    part=1;material=1;
    ring(.323,.59,0,.385,.035);
    web(.574,1.14,.142,.849,.186,.017,8);
    profile([[1.116,.23],[1.151,.265],[1.255,.265],[1.263,.258],[1.271,.265],[1.354,.265],
      [1.354,-.265],[1.15,-.265],[1.116,-.23],[1.116,.23]]);
    teeth(32,1.374,1.57,.265,.015,[[-.5,0],[-.385,0],[-.344,.064],[-.26,.43],[-.136,.95],[-.108,1],[.108,1],[.136,.95],[.26,.43],[.344,.064],[.385,0]]);
    material=3;
    ring(.62,.643,0,.15,.004);ring(1.154,1.197,0,.271,.004);
    material=2;ring(.436,.479,0,.39,.004);
  });
  group('spacer',()=>{part=8;material=3;ring(.323,.505,0,.055,.012);});
  group('front',()=>bearing(false));
  group('collar',()=>{
    part=7;material=5;
    ring(.324,.414,0,.112,.01);
    teeth(8,.43,.491,.112,.011,[[-.5,0],[-.15,0],[-.145,.88],[-.126,1],[0,1],[.126,1],[.145,.88],[.15,0]]);
    ring(.324,.459,-.117,.021,.006);
    material=3;ring(.363,.38,.112,.006,.002);
  });
  return pieces;
}

const vertexSource = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 surface;
uniform mat3 orientation;
uniform vec3 origin;
uniform vec2 extent;
out vec3 N, P;
flat out vec2 S;
void main(){
  N=orientation*normal; P=pos; S=surface;
  vec3 q=orientation*pos;
  gl_Position=vec4(q.xy*extent+origin.xy,-(q.z+origin.z)*.06,1.);
}`;
const fragmentSource = `#version 300 es
precision highp float;
in vec3 N, P;
flat in vec2 S;
uniform mat3 orientation;
uniform float pick, focus, opacity, shadow, spin, teethFocus;
out vec4 color;

vec3 studio(vec3 v,float rough){
  vec3 steel=vec3(.67,.81,1.);
  vec3 c=vec3(.032,.054,.085)+steel*.18*max(0.,v.y);
  float az=atan(v.z,v.x);
  float elev=v.y+.13*sin(az*2.);
  float top=smoothstep(.58-rough,.76+rough,elev);
  c+=vec3(1.,.985,.94)*top*(.7+.56*cos(az+.38));
  c+=steel*.95*exp(-abs(elev-.44)*10.);
  c+=steel*1.12*exp(-abs(elev+.72)*8.);
  c+=vec3(.95,.99,1.)*1.32*(1.-smoothstep(.009,.035+rough,abs(elev-.51)));
  c+=vec3(.85,.94,1.)*1.16*(1.-smoothstep(.025,.125+rough,abs(v.x+.61+.14*v.y)))*smoothstep(-.75,-.19,v.y);
  c+=vec3(.68,.79,1.)*(1.-smoothstep(.09,.31+rough,abs(v.x-.88)))*.86;
  c+=vec3(1.,.74,.55)*(1.-smoothstep(.004,.048+rough,abs(v.y+.38+.17*v.x)))*max(0.,v.x)*1.12;
  return c;
}
void main(){
  float r=length(P.xy);
  float a=atan(P.y,P.x);
  // Radial ball pockets in the retainer.
  if((S.y==6.||S.y==9.)&&S.x==3.&&
     length(vec3(r*cos(mod(a+.392699,.785398)-.392699)-.584,r*sin(mod(a+.392699,.785398)-.392699),P.z))<.149)discard;
  if(pick>0.){color=vec4(S.y/255.,0.,0.,1.);return;}
  vec3 n=normalize(N);
  vec3 v=reflect(vec3(0,0,-1),n);
  float fres=pow(1.-clamp(n.z,0.,1.),3.);
  float face=abs(dot(n,orientation[2]));
  float ao=.97;
  if(S.y==1.){
    if(r<1.12 && r>.59)ao*=.51+.29*smoothstep(.0,.17,min(r-.59,1.12-r));
    if(r>1.36)ao*=.66+.34*smoothstep(1.365,1.49,r);
    ao*=1.-shadow*.45*(1.-smoothstep(.48,.95,r));
  }
  if(S.y==2.)ao*=mix(.81,1.,smoothstep(.5,1.21,P.z));
  if(S.y>=3.&&S.y<=6.||S.y==9.){
    if(r>.466&&r<.702)ao*=.33+.6*smoothstep(.035,.155,P.z);
    if(r<.335)ao*=.6;
  }
  if(S.y==7.)ao*=.92;
  vec3 mat=S.x==1.?vec3(.65,.715,.806):vec3(.88,.916,.977);
  if(S.x==3.)mat=vec3(1.85,.87,.376);
  if(S.x==5.)mat=vec3(.346,.416,.512);
  vec3 light=studio(v,S.x==4.?.008:.063);
  if(face>.99 && S.x!=4.){
    float sweep=cos(2.*(a+spin+.53))*.5+.5;
    light=mix(light,vec3(.026,.067,.132)+vec3(1.24,1.278,1.32)*pow(sweep,3.5),.87);
  }
  float grain=sin((face>.9?r:P.z)*856.)*.015;
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
  float diffuse=max(0.,dot(n,normalize(vec3(.52,.81,.24))));
  vec3 c=mat*(.55*light+.055+diffuse*.3+grain+noise*.035)*ao;
  c+=vec3(.52,.72,1.)*(fres*.49+.04)*ao;
  if(S.x==4.)c+=light*.26*ao;
  c*=.78+.23*n.z;
  c+=vec3(.62,.81,1.)*pow(max(0.,dot(n,normalize(vec3(-.84,.44,.32)))),9.)*.81*ao;
  c+=vec3(1.,.62,.28)*pow(max(0.,dot(n,normalize(vec3(.75,-.63,.2)))),12.)*.76*ao;
  bool selected=focus==S.y || (focus==10. && (S.y==3. || S.y==4.));
  if(teethFocus>0. && S.y==1. && r>1.369)selected=true;
  if(selected) c=c*vec3(1.32,.84,.46)+vec3(.25,.103,.025)+vec3(.6,.34,.12)*fres;
  color=vec4(clamp(c,0.,1.)*opacity,opacity);
}`;

function assembly(canvas) {
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});
  if(!gl) return null;
  const program=gl.createProgram();
  function shader(type,src) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  shader(gl.VERTEX_SHADER,vertexSource);
  shader(gl.FRAGMENT_SHADER,fragmentSource);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const u={};
  for(const name of ['orientation','extent','origin','spin','pick','focus','opacity','shadow','teethFocus'])
    u[name]=gl.getUniformLocation(program,name);
  const pieces=buildParts().map(({name,vertices,indices})=>{
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    for(const index of [0,1,2]){
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index,index===2?2:3,gl.FLOAT,false,32,index*12);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    return {name,vao,count:indices.length};
  });
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.DITHER);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const pickBuffer=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,pickBuffer);
  const depth=gl.createRenderbuffer(),ids=gl.createRenderbuffer();
  let w,h,pw,ph,poses,dirty=true;
  let pixels;
  function resize(){
    const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight);
    const dpr=Math.min(devicePixelRatio,2,Math.sqrt(3300000/(width*height)));
    if(w===width && h===height && canvas.width===Math.round(w*dpr) && canvas.height===Math.round(h*dpr))return;
    w=width;h=height;
    if(canvas.width!==Math.round(w*dpr))canvas.width=Math.round(w*dpr);
    if(canvas.height!==Math.round(h*dpr))canvas.height=Math.round(h*dpr);
    pw=Math.ceil(w*.5);ph=Math.ceil(h*.5);
    pixels=new Uint8Array(4*pw*ph);
    gl.bindFramebuffer(gl.FRAMEBUFFER,pickBuffer);
    for(const [buffer,format,attachment] of [[ids,gl.RGBA8,gl.COLOR_ATTACHMENT0],[depth,gl.DEPTH_COMPONENT16,gl.DEPTH_ATTACHMENT]]) {
      gl.bindRenderbuffer(gl.RENDERBUFFER,buffer);
      gl.renderbufferStorage(gl.RENDERBUFFER,format,pw,ph);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attachment,gl.RENDERBUFFER,buffer);
    }
    dirty=true;
  }
  function pose(t, turn, zoom, framing) {
    const open=smooth(0,.58,t),split=smooth(.47,.96,t),out=smooth(.49,.75,t);
    // Frame both shaft ends as the parts travel along their common axis.
    const pitch=.806-.285*open;
    const rearExtent=(1.83+2.33*open)*cos(pitch)+.33;
    // The outer tooth radius is 1.57 model units. Use the same frame for picking.
    const startScale=framing.diameter/(2*1.57);
    const worldScale=Math.min(mix(startScale,h*.21,open),w*.471/rearExtent);
    const z={
      shaft:-2.45*open-5*out, rear:-1.114-2.45*open-5*out,
      washer:-.83-1.86*open-4*out, gear:-.39-.17*open, spacer:.05+.49*open,
      front:.334+1.34*open,collar:.701+2.38*open+6*out
    };
    poses=pieces.map(({name,vao,count})=>{
      const gear=name==='gear',bearing=name==='front',hero=gear||bearing;
      const a=mix(mix(pitch,gear ? .85 : .93,split),Math.PI/2,turn);
      const roll=mix(.314-.164*open,gear ? .32 : .37,split)*(1-turn);
      const spin=mix(.12+.44*open+.38*split,Math.PI/2,turn);
      const X=cos(a)*(z[name]+.27+.12*open);
      let x=w*.5+worldScale*cos(roll)*X,y=mix(framing.center,h*.47,open)+worldScale*sin(roll)*X;
      let scale=worldScale;
      if(hero){
        x=mix(x,w*(gear ? .262 : .738),split);
        y=mix(y,h*(.394+.125*turn),split);
        scale=mix(scale,gear?Math.min(w*.122,h*.137):Math.min(w*.191,h*.222),split);
        scale=mix(scale,Math.min(.131*w,.206*h)/(gear?1.57:.852),turn);
      }
      const expand=gear?Math.max(0,-zoom):Math.max(0,zoom);
      if(hero && expand) {
        x=mix(x,w*.5,expand);
        scale*=1+.44*expand;
      }
      const opacity=hero?1-smooth(0,.42,Math.abs(zoom)-expand):1-smooth(.5,name==='spacer' ? .68 : .76,t);
      const basis=(i,j,k)=>{
        const p=i*cos(spin)-j*sin(spin),q=i*sin(spin)+j*cos(spin);
        const along=sin(a)*p+cos(a)*k;
        return [along*cos(roll)+q*sin(roll),q*cos(roll)-along*sin(roll),-cos(a)*p+sin(a)*k];
      };
      const matrix=[...basis(1,0,0),...basis(0,1,0),...basis(0,0,1)];
      return {name,vao,count,x,y,scale,matrix,spin,opacity,depth:sin(a)*z[name],shadow:1-open};
    });
    dirty=true;
  }
  function render(pick,focus=0,teeth=false){
    gl.bindFramebuffer(gl.FRAMEBUFFER,pick?pickBuffer:null);
    gl.viewport(0,0,pick?pw:canvas.width,pick?ph:canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(u.teethFocus,teeth?1:0);
    gl.uniform1f(u.pick,pick?1:0);gl.uniform1f(u.focus,focus);
    for(const m of poses){
      if(m.opacity<(pick ? .45 : .001))continue;
      if(!pick && m.opacity<1)gl.enable(gl.BLEND);else gl.disable(gl.BLEND);
      gl.uniform3f(u.origin,2*m.x/w-1,1-2*m.y/h,m.depth);
      gl.uniform2f(u.extent,m.scale*2/w,m.scale*2/h);
      gl.uniformMatrix3fv(u.orientation,false,m.matrix);
      gl.uniform1f(u.spin,m.spin);gl.uniform1f(u.shadow,m.shadow);gl.uniform1f(u.opacity,m.opacity);
      gl.bindVertexArray(m.vao);
      gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);
    }
  }
  function hit(x,y) {
    if(x<0||x>=w||y<0||y>=h)return 0;
    // Read once at rest. Pointer movement never stalls the animation for a readback.
    if(dirty){
      render(true);
      gl.readPixels(0,0,pw,ph,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      dirty=false;
    }
    return pixels[((ph-1-Math.floor(y*ph/h))*pw+Math.floor(x*pw/w))*4];
  }
  resize();
  return {resize,pose,draw:(id,teeth)=>render(false,id,teeth),hit};
}
