// A small orthographic mesh renderer. World coordinates are (east, up, south).
function createIsland(canvas, fx, pins, openSite) {
const TAU=Math.PI*2, C=Math.cos,S=Math.sin
let seed=1793
const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,n)=>a.map(v=>v*n)
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d], unit=a=>mul(a,1/(Math.hypot(...a)||1))
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const Y=[0,1,0], around=(r,a,h=0)=>[r*C(a),h,r*S(a)]
const faces=[],lamps=[]
const white=0xf4f2ed, ice=0xb2c4db, metal=0x667798, ink=0x293654, glass=0x1d4869, aqua=0x6fffff, gold=0xffd56a, orange=0xfc6139
const sun=unit([-.72,1,.44]), fill=unit([.55,.4,-.87])
let id=-1, origin=[0,0,0]
function tri(a,b,c,t,center,lit=false) {
 let n=unit(cross(sub(b,a),sub(c,a)))
 if(dot(n,sub(a,center))<0)n=mul(n,-1)
 let rgb=[t>>16&255,t>>8&255,t&255]
 let color=lit?rgb:rgb.map((v,i)=>Math.min(255,v*([.56,.62,.70][i]+[.66,.53,.40][i]*Math.max(0,dot(n,sun))+[.18,.24,.33][i]*Math.max(0,dot(n,fill)))+Math.max(0,-n[1])*[12,19,21][i]))
 faces.push({v:[a,b,c].map(p=>add(p,origin)),color,id,lit,n})
}
function quad(a,b,c,d,...args){tri(a,b,c,...args);tri(c,d,a,...args)}
function rod(p,q,r,t,k=8,rr=r,em=false) {
 let a=unit(sub(q,p)),u=unit(cross(a,Math.abs(a[1])>.95?[0,0,1]:Y)), v=cross(a,u),m=mul(add(p,q),.5)
 let b=add(p,mul(u,r)),d=add(q,mul(u,rr))
 for(let i=1;i<=k;i++){
  const th=TAU*i/k, z=add(mul(u,C(th)),mul(v,S(th))), e=add(p,mul(z,r)),f=add(q,mul(z,rr))
  if(r){tri(p,e,b,t,m,em);tri(b,e,f,t,m,em)}
  if(rr){tri(q,d,f,t,m,em);tri(f,d,b,t,m,em)}
  b=e;d=f
 }
}
const cy=(h,h2,r,t,rr=r,k=16,x=0,z=0,em=false)=>rod([x,h,z],[x,h2,z],r,t,k,rr,em)
function box(x,y,z,w,h,d,t,ang=0,em=false){
 const m=[x,y,z], vs=[]
 for(let i=0;i<8;i++)vs.push(add(m,add(around(w*((i&1)-.5),ang,h*((i>>1&1)-.5)),around(d*((i>>2)-.5),ang+TAU/4))))
 for(const row of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])quad(...row.map(i=>vs[i]),t,m,em)
}
function ball(p,r,t,em=false){
 const point=(i,j)=>add(p,around(r*S(j*TAU/12),i*TAU/12,r*C(j*TAU/12)))
 for(let j=0;j<6;j++)for(let i=0;i<12;i++)quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),t,p,em)
}
function glow(p,t,r){lamps.push({p:add(p,origin),r,t})}
function lamp(p,t=gold,r=.045){ball(p,r,t,true);glow(p,t,r*5)}
const spots=[[-2.58,-1.85,2.85],[2.58,-1.85,2.8],[-2.5,1.96,2.02],[2.5,1.96,2.05]]
const colors=[0xffa565,0x7fe2ad,0x9acaff,0xcbb6ff]
const pick=a=>a[Math.floor(rand()*a.length)]
// Alpine landmarks. Coordinates are local to the current plot.
function buildings(i) {
 const wood=0x763e27, log=0x4d2b23, oak=0xc48140, honey=0xf8be65
 const chalk=0xfff3d5, rock=0x9fa4a1, ash=0xcfc8ae, iron=0x304259
 const pane=0x24658b, blue=0x79d9eb, pine=0x317668, red=0xe02f39
 const flame=0xf86536, brass=0xfbc24e
 const beam=(a,b,r,c,lit=false)=>rod(a,b,r,c,4,r,lit)
 function bouquet(x,y,z,w){
  box(x,y,z,w,.067,.09,oak)
  box(x,y+.036,z,w*.97,.053,.088,0x438340)
  for(let j=-2;j<=2;j++)
   cy(y+.037,y+.092+(j%2)*.014,.043,j===-1?0xffcc54:j===1?0xf55797:red,.028,5,x+w*j*.18,z+.025)
 }
 // A window on any of the four facades. Flower boxes face the square.
 function windowAt(x,y,z,w,h,a=0,shutter=pine,flowers=false){
  const paneBox=(dx,dy,dz,W,H,D,c)=>box(x+dx*C(a)-dz*S(a),y+dy,z+dx*S(a)+dz*C(a),W,H,D,c,a)
  paneBox(0,0,.018,w+.05,h+.05,.045,log)
  paneBox(0,0,.046,w,h,.02,pane)
  paneBox(-.23*w,.21*h,.06,w*.32,h*.36,.01,blue)
  paneBox(0,0,.065,.021,h,.022,chalk)
  paneBox(0,0,.065,w,.018,.023,chalk)
  if(shutter)for(let d of [-1,1])paneBox(d*w*.77,0,.03,w*.34,h,.041,shutter)
  if(flowers)bouquet(x,y-h/2,z+.1,w*1.7)
 }
 function door(x,z,h,w,foot=0){
  box(x,foot+h*.5,z,w+.08,h+.048,.055,wood)
  box(x,foot+h*.5,z+.037,w,h,.034,log)
  box(x,foot+h*.69,z+.058,w*.53,h*.3,.023,pane)
  box(x+w*.3,foot+h*.37,z+.08,.029,.029,.025,brass)
 }
 function hall(x,z,w,d,h){
  box(x,h/2,z,w,h,d,chalk)
  box(x,.071,z,w+.06,.142,d+.06,ash)
  for(let a of [-1,1])for(let b of [-1,1])
   box(x+w*a/2,h*.55,z+d*b/2,.061,h*.91,.061,wood)
  box(x,h-.036,z,w+.075,.075,d+.075,wood)
 }
 // Tiled gable, ridge parallel to z. The long eaves extend past each facade.
 function gable(x,z,w,d,y,h,tiles,end=wood){
  const W=w/2,D=d/2,p=[x,y-.1,z]
  const at=(s,f)=>[x+s*W,y+h*(1-Math.abs(s)),z+D*f]
  for(const s of [-1,1]){
   tri(at(-1,s*.90),at(0,s*.90),at(1,s*.90),end,p)
   beam(at(1,s),at(0,s),.041,oak);beam(at(-1,s),at(0,s),.041,oak)
   for(let r=0;r<6;r++){
    const a=s*r/6,b=s*(r+1)/6
    for(let j=0;j<6;j++){
     const v=j/3-1
     quad(at(a,v),at(b,v),at(b,v+1/3),at(a,v+1/3),tiles[(j+r*3+j*r)%tiles.length],p)
    }
    beam(at(b,-1),at(b,1),.011,tiles[0])
   }
   beam(at(s,-1),at(s,1),.04,log)
  }
  beam(at(0,-1),at(0,1),.041,tiles[1])
 }
 const axisZ=[0,0,1]
 function disc(p,n,r,d,t,k=20,e=false){
  rod(p,add(p,mul(n,d)),r,t,k,r,e)
 }
 if(i===0){
  // Cuckoo-clock town hall with four working-face details and pendulum case.
  const tile=[0xa73126,0xe55336,0xd44230,0xc1382a]
  hall(0,-.036,1.42,1.14,.63)
  gable(0,-.036,1.67,1.34,.63,.55,tile)
  for(let s of [-1,1]){
   windowAt(.46*s,.356,.536,.191,.241,0,pine,true)
   windowAt(.71*s,.356,-.03,.25,.26,-s*TAU/4)
   windowAt(.40*s,.356,-.607,.207,.25,TAU/2)
  }
  door(0,.55,.474,.253,.056)
  box(0,.041,.706,.40,.082,.25,rock)
  box(0,.023,.885,.48,.046,.16,ash)
  const z=.255
  box(0,1.279,z,.774,1.258,.79,chalk)
  box(0,.965,z+.394,.388,.58,.08,wood)
  box(0,.965,z+.444,.275,.516,.036,0x214546)
  beam([0,1.23,z+.48],[-.042,.833,z+.48],.015,brass)
  disc([-.042,.833,z+.482],axisZ,.075,.025,brass,12)
  for(let a of [-1,1])for(let b of [-1,1])box(.386*a,1.292,z+.391*b,.062,1.25,.062,wood)
  box(0,1.231,z,.872,.09,.878,oak)
  box(0,1.919,z,.879,.08,.879,wood)
  for(let j=0;j<4;j++){
   let n=around(1,j*TAU/4),u=cross(Y,n),o=[0,1.59,z]
   const mark=(a,b,d=.47)=>add(o,add(mul(n,d),add(mul(u,a),[0,b,0])))
   disc(mark(0,0,.39),n,.319,.045,log)
   disc(mark(0,0,.427),n,.296,.02,brass)
   disc(mark(0,0,.441),n,.263,.018,chalk,24,true)
   for(let k=0;k<12;k++){
    let a=k*TAU/12,r=k%3?.217:.188
    beam(mark(S(a)*r,C(a)*r),mark(S(a)*.238,C(a)*.238),.011,log)
   }
   beam(mark(0,0,.481),mark(-.119,.079,.481),.020,iron)
   beam(mark(0,0,.482),mark(.162,.115,.482),.013,iron)
   disc(mark(0,0,.489),n,.026,.024,red,8)
  }
  // Flared lower course and steep pyramidal copper-red tiled roof.
  for(let j=0;j<4;j++){
   const at=(r,h,a)=>add([0,h,z],around(r*Math.SQRT2,(a+.5)*TAU/4))
   let b=[.565,1.963]
   for(let k=0;k<7;k++){
    let e=[.445-k*.069,2.035+k*.081]
    quad(at(...b,j),at(...b,j+1),at(...e,j+1),at(...e,j),tile[1+k%3],[0,1.89,z])
    beam(at(...b,j),at(...b,j+1),k?.012:.037,k?tile[0]:wood)
    b=e
   }
  }
  cy(2.49,2.54,.063,brass,.036,8,0,z)
  cy(2.54,2.8,.023,brass,.014,6,0,z)
  box(.145,2.682,z,.255,.162,.019,red)
  for(let s of [-1,1]){
   box(.141,2.685,z+s*.013,.028,.11,.008,white)
   box(.141,2.685,z+s*.014,.108,.028,.008,white)
  }
 }
 if(i===1){
  // Cableway with braced pylons, return wheel and bright red panorama car.
  const tile=[0x145457,0x329488,0x267871,0x2e8783]
  hall(-.26,-.14,.89,.95,.75)
  gable(-.26,-.14,1.12,1.17,.75,.454,tile)
  door(-.11,.36,.54,.234,.03)
  windowAt(-.52,.47,.348,.165,.24,0,pine,true)
  windowAt(-.706,.44,-.14,.27,.25,TAU/4)
  windowAt(-.26,.44,-.617,.25,.24,TAU/2)
  for(let k=0;k<4;k++)
   box(.49,.046*(4-k),.305+.132*k,.61,.092*(4-k),.14,ash)
  box(.52,.19,-.115,.65,.38,.70,rock)
  box(.52,.4,-.115,.69,.064,.729,oak)
  for(let z of [-.425,-.11,.20])box(.841,.51,z,.039,.216,.04,wood)
  box(.843,.606,-.107,.052,.051,.67,honey)
  const X=-.48
  for(let z of [.13,.34]){
   for(let s of [-1,1]){
    beam([X+s*.29,.70,z],[X+s*.115,2.18,z],.049,iron)
    beam([X+s*.17,1.76,z],[X-s*.238,1.23,z],.022,honey)
   }
   beam([X-.19,1.73,z],[X+.19,1.73,z],.045,pine)
  }
  box(X,2.08,.21,.42,.21,.36,pine)
  cy(2.20,2.58,.042,iron,.042,7,X,.24)
  cy(2.58,2.67,.06,flame,.035,7,X,.24,true)
  const wi=[X,2.151,.432]
  disc(wi,axisZ,.345,.074,iron)
  disc([X,2.151,.507],axisZ,.316,.022,honey)
  disc([X,2.151,.532],axisZ,.272,.012,0x17435b)
  for(let k=0;k<6;k++)
   beam([X,2.151,.553],[X+C(k*TAU/6)*.28,2.151+S(k*TAU/6)*.28,.553],.028,brass)
  disc([X,2.151,.556],axisZ,.083,.04,red,12)
  // Ropeway spans from the large wheel down to the small sheave on the right.
  beam([.846,.14,-.251],[.846,1.95,-.251],.058,iron)
  beam([.846,1.92,-.251],[.846,1.92,.48],.058,pine)
  beam([.846,1.49,-.251],[.846,1.92,.29],.035,honey)
  disc([.846,1.938,.45],axisZ,.11,.065,iron,14)
  disc([.846,1.938,.518],axisZ,.065,.016,brass,14)
  beam([X+.116,2.47,.47],[.89,2.034,.47],.018,iron)
  beam([X,1.81,.47],[.854,1.832,.47],.016,iron)
  box(.38,1.82,.47,.24,.074,.099,iron)
  for(let s of [-1,1])
   beam([.38+s*.082,1.81,.47],[.38+s*.18,1.452,.47],.025,iron)
  box(.38,.916,.47,.776,.291,.508,red)
  box(.38,.782,.47,.695,.111,.459,iron)
  box(.38,1.06,.47,.792,.036,.53,chalk)
  box(.38,1.222,.47,.766,.3,.496,pane)
  box(.38,1.402,.47,.81,.084,.53,red)
  box(.38,1.454,.47,.66,.027,.45,flame)
  for(let d of [-1,1]){
   for(let j of [-1,-.34,.34,1])
    box(.38+j*.376,1.218,.47+d*.245,.035,.3,.035,red)
   for(let j of [-1,0,1])box(.38+j*.25,1.316,.47+d*.253,.199,.041,.009,blue)
   box(.38,.913,.47+d*.258,.162,.054,.013,white)
   box(.38,.913,.47+d*.26,.054,.162,.013,white)
  }
 }
 if(i===2){
  // Chalet with an observation balcony and a prism on a sunny terrace.
  const tile=[0x253169,0x485bb6,0x3a4a92,0x4655a0]
  hall(-.08,-.243,1.15,.794,.962)
  box(-.08,.777,-.243,1.163,.362,.807,wood)
  gable(-.08,-.243,1.434,1.02,.945,.82,tile,oak)
  for(let s of [-1,1]){
   windowAt(-.08+s*.29,.807,.166,.211,.215,0,tile[1])
   windowAt(-.08+s*.578,.360,-.22,.241,.261,-s*TAU/4,tile[1])
   windowAt(-.08+s*.29,.356,-.66,.174,.213,TAU/2,tile[1])
   windowAt(-.08+s*.29,.788,-.66,.186,.213,TAU/2,tile[1])
  }
  windowAt(-.08,1.212,.22,.23,.222,0,tile[1])
  box(-.08,.593,.268,1.255,.074,.237,log)
  for(let k=-6;k<=6;k++)box(-.08+k*.1,.677,.379,.053,.148,.026,oak)
  box(-.08,.744,.376,1.245,.029,.049,wood)
  bouquet(-.444,.678,.41,.36);bouquet(.283,.678,.41,.36)
  box(.193,1.607,-.466,.144,.513,.151,ash)
  box(.193,1.878,-.466,.211,.079,.193,rock)
  box(.193,1.922,-.466,.109,.014,.089,log)
  door(.208,.154,.464,.252,.045)
  // White light enters the prism, separated rays fan across the front terrace.
  const z=.662,x=-.25
  cy(0,.31,.112,rock,.082,6,x,z)
  box(x,.302,z,.704,.078,.364,ash)
  box(x,.352,z,.662,.05,.293,honey)
  function peak(Z){return [[x-.328,.379,Z],[x+.328,.379,Z],[x,1.023,Z]]}
  const front=peak(z+.12),back=peak(z-.12),p=[x,.589,z]
  for(let j=0;j<3;j++){
   const k=(j+1)%3
   quad(front[j],front[k],back[k],back[j],[0x4e6ef6,0x634bd4,0x65e9ff][j],p,true)
   tri(front[j],front[k],[x-.02,.605,z+.127],[0x8068ee,0x5844c2,0x78a6fd][j],p,true)
   beam(front[j],front[k],.014,0xe4faff,true)
  }
  tri(...back,0x7179dc,p)
  cy(0,.601,.033,iron,.033,6,-.776,z)
  rod([-.851,.61,z],[-.712,.63,z],.067,iron,10)
  beam([-.715,.63,z],[x-.133,.7,z],.022,0xffffff,true)
  const band=[0xff3152,0xff872a,0xffed45,0x1bff70,0x30e3ff,0x4e85ff,0xd550ff]
  band.forEach((t,j)=>{
   const start=n=>[x+.11,.719-n*.007,z]
   const end=n=>[.895,.616-n*.061,z]
   quad(start(j),end(j),end(j+1),start(j+1),t,p,true)
  })
  glow([x,.577,z+.15],0x8d7bff,.37)
 }
 if(i===3){
  const z=-.115
  cy(0,.14,.855,rock,.823,16,0,z)
  cy(.14,.81,.738,chalk,.738,16,0,z)
  for(let j=1;j<8;j++){
   const a=j*TAU/8
   windowAt(-.733*S(a),.519,z+.733*C(a),.203,.285,a,0)
  }
  cy(.735,.82,.778,oak,.78,24,0,z)
  cy(.82,.95,.759,pane,.759,24,0,z)
  cy(.95,1.027,.795,ash,.798,24,0,z)
  cy(1.027,1.07,.74,iron,.74,24,0,z)
  for(let j=0;j<12;j++){
   const p=around(.767,j*TAU/12)
   cy(.82,.95,.027,honey,.027,4,p[0],z+p[2])
  }
  door(0,z+.725,.44,.273,.238)
  for(let j=0;j<4;j++)
   box(0,(4-j)*.033,.721+j*.105,.528,.066*(4-j),.13,j%2?rock:ash)
  for(let d of [-1,1])bouquet(.368*d,.343,z+.712,.26)
  // Open split dome. Two raised bronze rails follow the opening.
  const p=[0,1.07,z],N=unit([1,0,.52]),B=cross(N,Y)
  const ring=(a,b)=>add(p,add(mul(B,.735*S(a)),mul(add(mul(N,C(b)),[0,S(b),0]),.735*C(a))))
  for(let d of [-1,1])for(let j=0;j<6;j++)for(let k=0;k<14;k++){
   const a=d*(.265+1.304*j/6),aa=a+d*1.304/6,b=k*TAU/28,bb=b+TAU/28
   quad(ring(a,b),ring(a,bb),ring(aa,bb),ring(aa,b),j?0xb9e6eb:0x4b93af,p)
   if(j===0)beam(ring(a,b),ring(a,bb),.023,honey)
   if(j===3)beam(ring(a,b),ring(a,bb),.009,0x93bccf)
  }
  for(let k=8;k<14;k++){
   const b=k*TAU/28
   quad(ring(.265,b),ring(.265,b+TAU/28),ring(-.265,b+TAU/28),ring(-.265,b),0x64aac1,p)
  }
  ball(p,.591,iron)
  const dir=add(mul(N,.829),[0,.559,0])
  const barrel=(d,l,r,t,e=false)=>disc(add(p,mul(dir,d)),dir,r,l,t,14,e)
  barrel(.34,.797,.16,0x325685)
  barrel(.712,.048,.178,honey)
  barrel(.88,.064,.184,chalk)
  barrel(1.06,.104,.205,brass)
  barrel(1.16,.032,.181,iron)
  barrel(1.19,.014,.141,0x45dcff,true)
  barrel(1.201,.012,.10,0xb1faff,true)
  glow(add(p,mul(dir,1.21)),0x7eeaff,.3)
 }
}

spots.forEach(([x,z],i)=>{origin=[x,.028,z];id=i;buildings(i)})
origin=[0,0,0];id=-1
{
 const turf=[0x83bb52,0x84bd58,0x82c052,0x8ac157,0x8fc45b,0x92c45a]
 const cliff=[0x768496,0x546978,0x637584,0x8394a6,0x627088,0x66778c]
 const ledge=[0x5e9850,0x6da153,0x7eba53,0x95bf61]
 const snow=[0xeef6fd,0xe0ecff,0xf9fbff,0xd6e6f3]
 const under=[0,-4,0], n=40
 const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,i*TAU/n))
 // The meadow extends to an overhanging circular rim. Keep the lip even at the three outlets.
 const rim=loop(n,(i,a)=>{
  const r=(Math.abs(S(a))<.2||S(a)>.97)?1:.96+rand()*.08
  return [C(a)*5.22*r,0,S(a)*4.34*r]
 })
 function band(a,b,palette,m,em=false){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   tri(a[i],b[i],b[j],pick(palette),m,em)
   tri(a[i],a[j],b[j],pick(palette),m,em)
  }
 }
 function fan(a,p,palette,m,em=false){a.forEach((v,i)=>tri(p,v,a[(i+1)%a.length],pick(palette),m,em))}
 let ring=rim
 for(const u of [.78,.51,.23]){
  let next=rim.map(p=>mul(p,u+rand()*.10))
  band(ring,next,turf,under);ring=next
 }
 fan(ring,[0,0,0],turf,under)
 ring=rim
 for(const [r,h,j,pal] of [[.989,-.17,.09,ledge],[.94,-.51,.23,cliff],[.87,-1.06,.35,cliff],[.56,-2.04,.5,cliff],[.3,-2.65,.5,cliff]]){
  let next=rim.map(p=>add(mul(p,r-rand()*j*.38),[0,h+(rand()-.5)*j,0]))
  band(ring,next,pal,[0,-.5,0]);ring=next
 }
 fan(ring,[.18,-3.49,-.16],cliff,[0,-.5,0])
 function rock(x,y,z,r,h,palette=cliff){
  const m=[x,y,z],t=pick(palette)
  const r0=loop(5,(i,a)=>add(m,around((.8+.36*rand())*r,a,rand()*.22*h)))
  const r1=r0.map(p=>add(m,add(mul(sub(p,m),.67),[r*.12,h*.64,0])))
  band(r0,r1,[t],m)
  fan(r1,[x+r*.04,y+h,z-.12*r],[t],m)
 }
 function pine(x,y,z,h){
  const t=pick([0x267e59,0x287949,0x296d59,0x23765a])
  cy(y,y+.35*h,.047*h,0x704326,.03*h,5,x,z)
  for(let i=0;i<4;i++){
   const b=y+h*(.175+i*.16),r=(.219-i*.031)*h
   cy(b,b+h*.35,r,t+0x040900*i,0,6,x,z)
  }
 }
 // Buttresses break up the silhouette, with hanging gardens in the crevices.
 rim.forEach(([x,,z],i)=>{
  if(Math.abs(z)<.49||(Math.abs(x)<.49&&z>0))return
  const m=[x*.84,-.55-rand()*.55,z*.84],r=.43+rand()*.42
  const shelf=loop(6,(j,a)=>add(m,around(r,a)))
  const base=shelf.map(p=>[p[0]*.92,m[1]-.24-rand()*.65,p[2]*.92])
  band(shelf,base,cliff,add(m,[0,-.35,0]))
  fan(base,[x*.65,-1.9-rand()*.93,z*.65],cliff,m)
  fan(shelf,m,ledge,under)
  if(i%3===1){
   const p=add(m,mul(unit([x,0,z]),r*.77))
   pine(...p,.38+rand()*.25)
  }
 })
 // One characteristic Alpine horn rises above a fan of ridges and snowfields.
 function peak(x,z,r,h){
  const mid=[x,0,z], foot=loop(10,(i,a)=>[x+r*C(a),0,z+.70*r*S(a)])
  let ring=foot
  for(const [f,q,j] of [[.30,.67,.17],[.62,.43,.22],[.82,.22,.055]]){
   const next=loop(10,(i,a)=>{
    const y=f+j*(rand()-.5),k=q*(i%2?.72:1.27)
    return [x+r*(k*C(a+.13)+.27*y),h*y,z+.76*r*k*S(a+.13)]
   })
   band(ring,next,f>.75?snow:cliff,mid);ring=next
  }
  fan(ring,[x+.16*r,h,z-.036],snow,mid)
 }
 peak(-.80,-3.28,.63,1.26)
 peak(.78,-3.19,.75,1.46)
 peak(-.08,-3.41,1.21,2.23)
 // Three winding spillways with pale shoals, thin foam strips and falling ribbons.
 const deep=[0x149bbc,0x129abe,0x189fbc], blue=[0x27b9ce,0x22b6cd],shallow=[0x5cd9d6,0x79e3de]
 const sand=[0xffda9b,0xeac692]
 const lake=loop(28,(i,a)=>[C(a)*(1.46+rand()*.14),.021,S(a)*(1.43+rand()*.19)])
 ring=lake.map(p=>[p[0]*1.046,.010,p[2]*1.046])
 for(const [k,pal] of [[1,sand],[.9,shallow],[.73,blue],[.4,deep]]){
  const b=lake.map(p=>[p[0]*k,.021,p[2]*k])
  band(ring,b,pal,under,k===1?false:2);ring=b
 }
 fan(ring,[0,.021,0],deep,under,2)
 function water(side){
  const end=side?5.22:4.34,wide=side?.202:.35
  const row=(d,w,y,offset)=>[-1,-.85,-.67,.55,.78,1].map(q=>
    side?[side*d,y,q*w+offset]:[q*w+offset,y,d])
  let prev
  function stitch(cur,pal){
   if(prev)for(let j=0;j<5;j++)quad(prev[j],prev[j+1],cur[j+1],cur[j],pal[j],under,2)
   prev=cur
  }
  const stream=[0x91e9de,0x44d6d3,0x20b4cb,0x3fcdd5,0x83e7db]
  for(let i=0;i<=14;i++){
   const u=i/14,d=1.20+(end-1.20)*u
   const c=.193*S(TAU*u)*(side===1?-1:1)
   stitch(row(d,wide*(1+.17*S(15*u)),.026,c),stream)
   if(i>=2&&i!==6&&i!==7&&rand()<.55){
    const [x,y,z]=prev[rand()<.5?0:5]
    rock(x,y-.025,z,.063+.057*rand(),.077)
   }
  }
  const fall=[0xd8ffff,0x57dee5,0x1dbcd3,0x78e8ee,0xbdfaff]
  for(const [d,y,r] of [[.085,-.04,1.03],[.12,-.22,.95],[.145,-.92,.82],[.15,-1.36,.72]]){
   stitch(row(end+d,wide*r,y,.014),fall)
  }
  // Irregular tips and whitewater streaks, so the falls dissolve into droplets.
  for(let j=0;j<5;j++){
   const p=mul(add(prev[j],prev[j+1]),.5)
   const v=add(p,[0,-.25-rand()*.43,0])
   tri(prev[j],prev[j+1],v,fall[j],under,2)
   if(j%2===0)cy(v[1]-.18,v[1]-.068,.017,0x9beff1,0,4,v[0],v[2],true)
  }
  for(let i=0;i<7;i++){
   const v=rand()*wide*1.55-wide*.78,d=end+.159+rand()*.02
   const y=-.26-rand()*.52
   const [x,,z]=side?[side*d,0,v]:[v,0,d]
   cy(y,y-.46-rand()*.57,.008+rand()*.012,0xdfffff,0,4,x,z,2)
  }
 }
 water(0);water(1);water(-1)
 const beam=0x9d5835,honey=0xe79e51,path=[0xeaca8c,0xe0bc81,0xe2c391]
 function trail(points){
  let last
  for(let i=0;i<points.length;i++){
   let [x,z]=points[i],p=points[Math.max(0,i-1)],q=points[Math.min(points.length-1,i+1)]
   const crossway=mul(unit([q[1]-p[1],0,p[0]-q[0]]),.15+rand()*.03),mid=[x,.014,z]
   const sides=[sub(mid,crossway), add(mid,crossway)]
   if(last)quad(last[0],last[1],sides[1],sides[0],pick(path),under)
   last=sides
  }
 }
 function fence(points){
  let old
  for(const [x,z] of points){
   box(x,.104,z,.055,.213,.055,beam)
   if(old)for(let h of [.064,.16])rod([old[0],h,old[1]],[x,h,z],.024,honey,4)
   old=[x,z]
  }
 }
 function bridge(x,z,half,side){
  const coord=(u,h,v)=>side?[x+v,h,z+u*half]:[x+u*half,h,z+v]
  for(let i=-6;i<6;i++){
   let k=(i+.5)/6
   box(...coord(k,.066+.082*(1-k*k),0),half/6-.004,.057,.53,
     i%3===0?0xe69b5a:0xc98247,side?TAU/4:0)
  }
  for(let d of [-.231,.231]){
   let prev
   for(let k of [-1,-.5,0,.5,1]){
    const p=coord(k,.115+.08*(1-k*k),d)
    box(...p,.065,.257,.064,beam)
    if(prev)rod(add(prev,[0,.09,0]),add(p,[0,.09,0]),.031,0xefa656,5)
    prev=p
   }
  }
 }
 trail([[-2.51,-1.72],[-1.7,-1.6],[-.95,-1.79],[-.53,-1.96],[.27,-2.01],[.86,-1.92],[1.6,-1.59],[2.46,-1.62]])
 bridge(0,2.71,.81,false)
 for(let s of [-1,1]){
  bridge(s*3.12,0,.63,true)
  trail([[s*.72,2.71],[s*1.1,2.75],[s*1.49,2.92],[s*2.20,3.10],[s*2.53,2.84]])
  trail([[s*3.12,-.59],[s*3.02,-.85],[s*2.61,-1.12]])
  trail([[s*3.12,.59],[s*3.03,.84],[s*2.90,1.28]])
  fence([[s*1.81,3.7],[s*2.18,3.55],[s*2.52,3.4],[s*2.81,3.21]])
 }
 // Tiny red-sailed boat, pale wake, and a short dock on the lakeshore.
 for(let i=0;i<7;i++)box(-.17,.09,-1.79+i*.105,.4,.044,.095,i%2?beam:honey)
 for(let x of [-.36,.02])cy(.01,.21,.034,beam,.034,6,x,-1.15)
 const boat=[.18,.115,.12],hull=loop(8,(i,a)=>add(boat,[C(a)*.49,0,S(a)*.168]))
 band(hull,hull.map(p=>add(boat,add(mul(sub(p,boat),.74),[0,-.099,0]))),[0xffecc2],boat)
 fan(hull,boat,[honey],under)
 const mast=add(boat,[0,.73,0])
 rod(boat,mast,.016,beam,5)
 const sail=(u,v)=>add(boat,[u,v,.018])
 tri(sail(-.03,.64),sail(-.382,.081),sail(-.03,.081),0xff4c38,[.18,.3,-1],true)
 tri(sail(.035,.55),sail(.32,.105),sail(.035,.105),0xfff4cf,[.18,.3,-1],true)
 box(.014,.359,.144,.122,.036,.013,white,0,true)
 box(.014,.359,.144,.036,.122,.013,white,0,true)
 for(let i=0;i<23;i++){
  const [x,,z]=around(.51+rand()*.82,rand()*TAU)
  tri([x,.025,z],[x+.09,.025,z+.019],[x+.162,.025,z],0xadf9f5,under,2)
 }
 // A few uneven groves, rather than a dense screen hiding the landmarks.
 const trees=[[-1.29,-2.36,.90],[1.17,-2.34,.82],[.17,-2.38,.54],
 [-1.75,-3.21,1.04],[-1.43,-3.7,1.20],[1.70,-3.28,1.29],[1.22,-3.7,1.14],
 [-.59,-2.32,.73],[1.73,-.69,.74],[-1.58,-.73,.48],[1.48,1.19,.53],
 [-1.60,.9,.55],[-1.12,1.61,.59],[1,2.11,.40],[-2.83,3.33,.55]]
 for(let s of [-1,1]){
  for(const [x,z,h] of [[4.0,-1.37,1.37],[3.91,-2.29,1.48],[4.36,-1.94,.98],[4.68,-.82,.79],
    [3.56,-2.78,1],[2.32,-3.38,1.16],[4.12,.89,1.25],[4.72,.6,.86],[4.4,1.47,.98],[3.98,2.16,.99],[3.73,2.59,.6]]){
    trees.push([s*x,z+rand()*.09,h*(.85+rand()*.28)])
  }
 }
 trees.forEach(([x,z,h])=>{
  pine(x,0,z,h)
  rock(x+.14,-.03,z+.10,.08+.08*rand(),.10+rand()*.08)
 })
 function bouquet(x,z,r){
  const petals=pick([0xff5960,0xffc01b,0xfff3c8,0xff7396,0xcb9eff])
  for(let i=0;i<8;i++){
    const a=TAU*rand(),u=x+r*C(a)*rand(),v=z+r*S(a)*rand(),y=.04+rand()*.045
    const m=[u,y,v],petal=loop(4,(j,b)=>add(m,around(.034+rand()*.025,b)))
    tri([u-.014,0,v],[u+.023,0,v],m,0x326835,[u,0,v-1])
    fan(petal,add(m,[0,.027,0]),[i%3?petals:0xffedbe],under,true)
  }
 }
 for(let s of [-1,1]){
  for(const [x,z] of [[1.16,2.26],[1.66,3.24],[1.9,3.52],[2.47,3.38],[3.4,2.86],[.8,3.9],[4.22,.48],[4.48,-1.17],
  [1.95,.49],[2.28,.44],[2.17,-.53],[1.43,-1.12],[.91,-1.56],[.07,-2.21],[1.54,-2.75],[3.78,.91],[3.79,1.71]])bouquet(x*s,z,.23)
 }
 // Woolly sheep in the south meadow.
 function oval(m,w,h,d,t){
  const r=loop(7,(i,a)=>add(m,[w*C(a),0,d*S(a)]))
  for(const sign of [1,-1]){
   const q=r.map(p=>add(m,add(mul(sub(p,m),.73),[0,sign*h*.73,0])))
   band(r,q,[t],m);fan(q,add(m,[0,h*sign,0]),[t],m)
  }
 }
 function sheep(x,z,s){
  const brown=0x543932,cream=0xfff2c8
  for(let a of [-1,1])for(let b of [-1,1])cy(.004,.12,.023,brown,.024,4,x+a*.103,z+b*.06)
  oval([x,.162,z],.19,.105,.113,cream)
  const m=[x+s*.168,.19,z+.03]
  oval(m,.084,.079,.066,brown)
  box(...add(m,[0,.043,0]),.043,.028,.19,brown)
  box(...add(m,[s*.034,.025,.051]),.019,.016,.025,white,0,true)
  box(...add(m,[-s*.061,-.061,.07]),.031,.03,.031,gold,0,true)
 }
 sheep(-1.45,3.68,1);sheep(-.92,3.28,-1);sheep(1.28,3.73,-1)
 // Miniature walker with hiking staff and feathered Tyrolean hat.
 origin=[.86,.012,3.33]
 box(0,.209,-.078,.186,.161,.107,0x3978a2)
 for(let s of [-1,1]){
  cy(.035,.15,.032,0x644538,.043,6,s*.042)
  box(s*.043,.032,.018,.076,.062,.109,0x402b20)
  rod([s*.072,.225,0],[s*.127,s>0?.152:.311,.051],.032,0xe94734,5)
 }
 cy(.135,.264,.088,0xe9482f,.075,8)
 oval([0,.32,0],.087,.093,.078,0xffce97)
 cy(.363,.387,.132,0x316866,.127,8)
 cy(.385,.457,.089,0x50876e,.051,7)
 cy(.391,.411,.091,0xf0ad37,.078,7)
 rod([.08,.399,0],[.134,.506,.008],.015,orange,4,0)
 rod([-.139,.001,.047],[-.133,.37,.047],.013,beam,5)
 origin=[0,0,0]
}

// Static shadow map and Z buffer rasterization work without WebGL.
const side=680,lightX=unit(cross(Y,sun)),lightY=cross(sun,lightX)
const shadow=new Float32Array(side*side).fill(-99)
function raster(v,w,h,fn){
 const [[x,y,z],[b,c,d],[e,f,g]]=v, X=b-x,D=c-y,E=e-x,F=f-y
 let den=X*F-D*E;if(Math.abs(den)<.0001)return
 let minX=Math.max(0,Math.ceil(Math.min(x,b,e))),maxX=Math.min(w-1,Math.floor(Math.max(x,b,e)))
 let minY=Math.max(0,Math.ceil(Math.min(y,c,f))),maxY=Math.min(h-1,Math.floor(Math.max(y,c,f)))
 let dx=F/den,dy=-D/den
 for(let j=minY;j<=maxY;j++){
  let q=((minX-x)*F-(j-y)*E)/den,t=((j-y)*X-(minX-x)*D)/den
  for(let i=minX;i<=maxX;i++,q+=dx,t+=dy)
   if(q>=-1e-6&&t>=-1e-6&&q+t<=1.000001)fn(j*w+i,z+(d-z)*q+(g-z)*t,q,t)
 }
}
const packed=([r,g,b])=>(255<<24)|(b<<16)|(g<<8)|r
for(const face of faces){
 face.s=face.v.map(p=>[340+dot(lightX,p)*49,340+dot(lightY,p)*49,dot(sun,p)])
 raster(face.s,side,side,(i,z)=>{if(z>shadow[i])shadow[i]=z})
 face.c=packed(face.color)
 face.dim=packed(face.color.map((v,j)=>v*[.61,.71,.83][j]))
 face.bias=Math.max(.036,.024/Math.max(.18,Math.abs(dot(face.n,sun))))
}

let theta=0,tilt=.47,scale,cx,cy0,w,h,W,H,bx,by,bz,ratio,ids,grab,pending=false,tween
let gpu=null,ctx,img,buf,depth,dirty=true
const sky=document.getElementById('panorama'),map=document.getElementById('map')
const spin=document.getElementById('spin'),motion=matchMedia('(prefers-reduced-motion: reduce)')
const portrait=matchMedia('(max-aspect-ratio:1/1)')
let period=1,skyHeight=1,auto=false,lastTurn=null,spinTimer
function sizeSky(){
 const mh=map.clientHeight
 skyHeight=Math.ceil(mh*1.09)
 // A continuous range of mountains tracks the camera for a full turn.
 period=2*Math.ceil(Math.max(w+4,skyHeight*(portrait.matches ? .46 : 1.72)))
 sky.style.setProperty('--wall',period/2+'px')
 sky.style.setProperty('--sky-height',skyHeight+'px')
}
function moveSky(){
 const turns=theta/TAU
 const x=(turns-Math.round(turns))*period
 const y=(.47-tilt)*skyHeight*.20
 sky.style.transform='translate3d(calc(-50% + '+x+'px),calc(-50% + '+y+'px),0)'
}
function restartSpin(delay=0){
 clearTimeout(spinTimer)
 lastTurn=null
 if(auto&&!map.inert&&!map.hidden&&!document.hidden){
  spinTimer=setTimeout(()=>{lastTurn=performance.now();request()},delay)
 }
 request()
}
function setSpin(value,delay){
 auto=value
 spin.setAttribute('aria-pressed',String(auto))
 spin.title=auto?'자동 회전 멈추기':'자동 회전 시작'
 restartSpin(delay)
}
spin.onclick=()=>{tween=null;setSpin(!auto)}
motion.addEventListener('change',e=>{if(e.matches)setSpin(false);request()})
portrait.addEventListener('change',()=>{dirty=true;request()})
document.addEventListener('visibilitychange',()=>restartSpin())
document.addEventListener('close',()=>restartSpin(800),true)
new MutationObserver(()=>restartSpin(2000)).observe(map,{attributes:true,attributeFilter:['hidden','inert']})
const sizes=[],wires=pins.map((pin,i)=>{
 const line=document.createElement('i')
 line.className='wire'
 line.style.color='#'+colors[i].toString(16)
 pin.parentElement.prepend(line)
 return line
})
function fallback(){
 // A WebGL canvas cannot be reused as a Canvas2D context.
 gpu=null;setSpin(false);spin.hidden=true
 const next=canvas.cloneNode(false)
 canvas.replaceWith(next);canvas=next
 canvas.dataset.renderer='canvas2d'
 ctx=canvas.getContext('2d')
 dirty=true;request()
}
try {gpu=window.makeGPU?.(canvas,faces,lamps,shadow,side)}catch{}
if(gpu){
 canvas.addEventListener('webglcontextlost',fallback,{once:true})
 setSpin(!motion.matches,2000)
}
else fallback()
function project(p){return [cx+scale*dot(p,bx),cy0-scale*dot(p,by),dot(p,bz)]}
let lastFrame=-Infinity
function render(now){
 pending=false
 if(map.hidden)return
 const active=!document.hidden&&!map.inert&&!document.querySelector('dialog[open]')
 const rotating=active&&auto&&lastTurn!==null
 if(!active)lastTurn=null
 if(gpu&&active&&(rotating||!motion.matches)){
  request()
  if(!tween&&!grab&&!dirty&&now-lastFrame<31)return
 }
 lastFrame=now
 if(rotating){theta+=Math.min(55,Math.max(0,now-lastTurn))*TAU/235000;lastTurn=now}
 if(dirty){
  w=fx.clientWidth;h=fx.clientHeight
  if(!w||!h)return
  dirty=false
  pins.forEach((p,i)=>sizes[i]=[p.offsetWidth,p.offsetHeight])
  scale=Math.min(w/11.75,(h-43)/8.23)
  cx=w/2;cy0=h/2+16
  sizeSky()
  const cw=scale*14.6,ch=scale*10.2
  Object.assign(canvas.style,{width:cw+'px',height:ch+'px',left:(cx-cw/2)+'px',top:(cy0-ch/2)+'px'})
 }
 if(tween){
  const u=Math.min(1,Math.max(0,(now-tween.start)/290)),t=1-(1-u)**3
  theta=tween.from+t*(tween.to-tween.from)
  tilt=tween.up+t*(tween.end-tween.up)
  if(u<1)request();else tween=null
 }
 ratio=gpu?Math.min(2,Math.max(1.25,window.devicePixelRatio||1),105/scale):
   grab?.moved?Math.min(1,48/scale):Math.min(2,125/scale)
 W=Math.round(scale*14.6*ratio);H=Math.round(scale*10.2*ratio)
 bx=[C(theta),0,-S(theta)]; bz=[S(theta)*C(tilt),S(tilt),C(theta)*C(tilt)];by=cross(bz,bx)
 if(gpu)gpu.draw(W,H,bx,by,bz,scale*ratio,motion.matches?0:now)
 else software()
 moveSky()
 labels()
}
function software(){
 if(!img||canvas.width!==W||canvas.height!==H){
  canvas.width=W;canvas.height=H
  img=ctx.createImageData(W,H);buf=new Uint32Array(img.data.buffer)
  depth=new Float32Array(buf.length); ids=new Int8Array(buf.length)
 }else buf.fill(0)
 depth.fill(-99);ids.fill(-1)
 const toPixel=p=>[W/2+scale*ratio*dot(p,bx),H/2-scale*ratio*dot(p,by),dot(p,bz)]
 const pts=[[0,0,0],[0,0,0],[0,0,0]],s=scale*ratio
 for(const face of faces){
  const [a,b,c]=face.s
  for(let m=0;m<3;m++){
   const p=face.v[m],v=pts[m]
   v[0]=W/2+s*dot(p,bx);v[1]=H/2-s*dot(p,by);v[2]=dot(p,bz)
  }
  // Increment barycentric coordinates in-place. No per-triangle allocations.
  const [l,m,n]=pts,x=l[0],y=l[1],X=m[0]-x,D=m[1]-y,E=n[0]-x,F=n[1]-y
  const den=X*F-D*E;if(Math.abs(den)<.0001)continue
  const minX=Math.max(0,Math.ceil(Math.min(x,m[0],n[0]))),maxX=Math.min(W-1,Math.floor(Math.max(x,m[0],n[0])))
  const minY=Math.max(0,Math.ceil(Math.min(y,m[1],n[1]))),maxY=Math.min(H-1,Math.floor(Math.max(y,m[1],n[1])))
  const du=F/den,dv=-D/den
  for(let j=minY;j<=maxY;j++){
   let u=((minX-x)*F-(j-y)*E)/den,v=((j-y)*X-(minX-x)*D)/den
   for(let col=minX,i=j*W+minX;col<=maxX;col++,i++,u+=du,v+=dv){
    const t=1-u-v
    if(u< -1e-6||v< -1e-6||t< -1e-6)continue
    const z=l[2]*t+m[2]*u+n[2]*v
    if(z<=depth[i])continue
    depth[i]=z;ids[i]=face.id;buf[i]=face.c
    if(face.lit)continue
    const sx=(a[0]*t+b[0]*u+c[0]*v+.5)|0,sy=(a[1]*t+b[1]*u+c[1]*v+.5)|0
    if(shadow[sy*side+sx]>a[2]*t+b[2]*u+c[2]*v+face.bias)buf[i]=face.dim
   }
  }
 }
 ctx.putImageData(img,0,0)
 ctx.globalCompositeOperation='lighter'
 for(let {p,r,t} of lamps){
  const [x,y,z]=toPixel(p)
  if(depth[(y|0)*W+(x|0)]>z+Math.max(.08,r*.4))continue
  let rad=scale*ratio*r,col='#'+t.toString(16).padStart(6,'0')
  let grad=ctx.createRadialGradient(x,y,0,x,y,rad)
  grad.addColorStop(0,col+'df');grad.addColorStop(.27,col+'57');grad.addColorStop(1,col+'00')
  ctx.fillStyle=grad;ctx.fillRect(x-rad,y-rad,rad*2,rad*2)
 }
 ctx.globalCompositeOperation='source-over'
}
function labels(){
 const labels=spots.map(([x,z,t],i)=>{
  const p=pins[i],dx=dot([x,0,z],bx),front=Math.min(1,Math.max(0,(dot([x,0,z],bz)-.15)/1.55))
  const [u,v]=project([x,t+.06,z]),[pw,ph]=sizes[i]
  const shift=Math.tanh(dx*1.2)*front,off=shift*Math.min(2.6*scale,pw*1.2)
  return {p,i,u,v,pw,ph,x:Math.max(pw/2+6,Math.min(w-pw/2-6,u+off)),y:Math.max(ph/2+6,v-(ph/2+16)*(1-Math.abs(shift))+scale*.32*Math.abs(shift))}
 }).sort((a,b)=>a.y-b.y)
 for(let k=0;k<labels.length;k++){
  let l=labels[k]
  for(let j=0;j<k;j++){let m=labels[j];if(Math.abs(l.x-m.x)<(l.pw+m.pw)/2+5&&Math.abs(l.y-m.y)<(l.ph+m.ph)/2+6)l.y=m.y+(l.ph+m.ph)/2+6}
  let {x,y,u,v,p,i}=l
  p.style.translate=x+'px '+y+'px'
  const line=wires[i]
  line.style.transform='translate('+u+'px,'+v+'px) rotate('+Math.atan2(y-v,x-u)+'rad)'
  line.style.setProperty('--length',Math.hypot(x-u,y-v)/128)
 }
}
function request(){if(!pending){requestAnimationFrame(render);pending=true}}
function pickAt(e){
 if(!W||(!gpu&&!ids))return -1
 const r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)*W/r.width),y=Math.floor((e.clientY-r.top)*H/r.height)
 return x<0||x>=W||y<0||y>=H?-1:gpu?gpu.pick(x,y):ids[y*W+x]
}
let hover=null
// Freeze the view before selecting a moving building or dragging the scene.
fx.parentElement.addEventListener('pointerdown',()=>{if(auto)setSpin(false)},true)
fx.parentElement.addEventListener('focusin',()=>{if(auto)setSpin(false)})
fx.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;fx.onpointerleave();tween=null;fx.setPointerCapture(e.pointerId);grab={x:e.clientX,y:e.clientY,theta,tilt,moved:false}}
fx.onpointermove=e=>{
 if(!e.isPrimary)return
 if(!grab){
  if(!hover)requestAnimationFrame(()=>{
   if(!hover)return
   const j=pickAt(hover);hover=null;fx.style.cursor=j<0?'grab':'pointer'
   pins.forEach((p,i)=>p.classList.toggle('hovered',i===j))
  })
  hover=e;return
 }
 let dx=e.clientX-grab.x,dy=e.clientY-grab.y
 if(Math.abs(dx)+Math.abs(dy)>5)grab.moved=true
 if(grab.moved){fx.style.cursor='grabbing';theta=grab.theta-dx/(scale*4);tilt=Math.min(.66,Math.max(.30,grab.tilt+dy*.003));request()}
}
fx.onpointerleave=()=>{hover=null;pins.forEach(p=>p.classList.remove('hovered'))}
fx.onpointerup=e=>{
 if(!grab||!e.isPrimary)return
 let i=grab.moved?-1:pickAt(e);grab=null;fx.style.cursor='grab';if(i>=0)openSite(i);else request()
}
fx.onlostpointercapture=()=>{if(grab){grab=null;request()}}
const resize=new ResizeObserver(()=>{dirty=true;request()})
resize.observe(fx);pins.forEach(p=>resize.observe(p))
request()
return d=>{
 if(auto)setSpin(false)
 const to=d?(tween?.to??theta)+d*TAU/16:Math.round(theta/TAU)*TAU,end=d?tilt:.47
 if(gpu&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  tween={start:performance.now(),from:theta,to,up:tilt,end}
 else{theta=to;tilt=end}
 request()
}
}




