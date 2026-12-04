// Pass between two wooded ridges. Only transforms and opacity animate.
(() => {
 const $=s=>document.querySelector(s),root=document.documentElement,map=$('#map')
 let stop
 function makeRidge(){
  const w=innerWidth/innerHeight*1000
  let seed=13
  const rand=()=>(seed=(seed*16807)%2147483647)/2147483647
  let scene='<svg viewBox="0 0 '+w+' 1000" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'
  function pine(x,y,h,color){
   scene+='<g transform="translate('+x+' '+y+') scale('+h+')"><path fill="#51422b" d="M-.014 0l.014-1 .016 1z"/>'
   for(let n=7;n>=0;n--){
    const t=-1+n*.082, b=t+.31, r=.065+n*.012
    for(const sign of [-1,1]){
     scene+='<path fill="'+color[sign>0?1:0]+'" d="M0 '+t+' L'
     for(let k=1;k<8;k++){
      const dx=sign*r*(k/8)*(k%2?.69:1)
      scene+=dx+' '+(t+k*.032+rand()*.046)+' '
     }
     scene+=sign*r+' '+b+' 0 '+(b-.027)+'Z"/>'
    }
   }
   scene+='</g>'
  }
  for(let dir of [-1,1]){
   for(let i=0;i<10;i++){
    const x=w*(.5+dir*(.23+rand()*.27))
    pine(x,1070,Math.min(450+300*rand(),w*.72),['#539671','#235755'])
   }
   pine(w*(.5+dir*.465),1060,Math.min(w*1.35,990),['#28654f','#123e39'])
  }
  $('#pass').innerHTML=scene+'</svg>'
 }
 function enter(manual){
  if(stop)return
  clearTimeout(window.entryGuard)
  try{sessionStorage.setItem('alps-arrived','1')}catch{}
  const animations=[]
  function done(){
   if(stop!==done)return
   clearTimeout(guard);stop=null
   root.classList.remove('approach');map.inert=false
   animations.forEach(a=>a.cancel())
   $('#pass').replaceChildren()
   if(manual)$('#replay').focus({preventScroll:true})
  }
  const guard=setTimeout(done,5600);stop=done
  map.inert=true;root.classList.add('approach')
  if(manual)$('#skip').focus({preventScroll:true})
  makeRidge()
  function play(s,k,d,t=0,ease='ease-in-out'){
   const a=$(s).animate(k,{duration:d,delay:t,easing:ease,fill:'both'})
   animations.push(a);return a
  }
  play('#mist',[{opacity:.97},{opacity:.32,offset:.4},{opacity:0}],2180)
  play('#pass',[{opacity:.65,transform:'scale(.99)'},{opacity:1,transform:'scale(1.38)',offset:.41},{opacity:0,transform:'scale(4.2)'}],2670,0,'ease-in')
  play('#welcome',[{opacity:1},{opacity:0,transform:'translateY(32px)'}],690,1150)
  play('#scene',[
   {transform:'translateY(13vh) scale(.15)',easing:'ease-in'},
   {transform:'translateY(4vh) scale(.45)',offset:.55,easing:'cubic-bezier(.3,.27,.3,1)'},
   {transform:'translateY(0) scale(1)'}],3390,0,'linear')
  play('#panorama',[{scale:'1.13',transformOrigin:'0 0',translate:'0 -5vh'},{scale:'1',transformOrigin:'0 0',translate:'0 0'}],2950)
  for(const s of ['#pins','.maphead','.foot'])play(s,[{opacity:0},{opacity:1}],570,3000)
  play('#skip',[{opacity:1},{opacity:0}],300,3310).onfinish=done
 }
 $('#replay').onclick=()=>enter(true)
 $('#skip').onclick=()=>stop?.()
 document.addEventListener('keydown',e=>{if(e.key==='Escape')stop?.()})
 for(const event of ['hashchange','pagehide'])window.addEventListener(event,()=>stop?.())
 if(root.classList.contains('approach'))enter(false)
})()
