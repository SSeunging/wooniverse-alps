(() => {
 const $=q=>document.querySelector(q)
 const glyphs={
  search:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6',
  book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
  left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',reset:'M4 5v5h5M4 10a8 8 0 1 1 0 5',
  mountain:'M1 19L10 4L19 19ZM15 12L18 7L23 19H19M7 9L10 11L12.5 8.5',
  0:'M10 2h4l.6 2.3 2.1.9 2.2-1.1 2.8 2.8-1.2 2.2.8 2 1.7.5v3l-2 .6-.8 2 1.1 2-2.7 2.4-2.1-1.1-1.9.8-.6 1.7h-4l-.6-1.9-2-.8-2.1 1-2.6-2.6 1-2.1-.8-2-1.9-.6v-3.5l2-.6.9-2-1-2.1 2.7-2.5 2.1 1.1 2-.8zM16 12a4 4 0 1 0-8 0a4 4 0 1 0 8 0',
  1:'M14.5 1L4 14h7L9 23l11-14h-7zM4 4l1 2M19 17l2 2',
  2:'M3 19L11 4L19 19ZM1 13L7 12L15 12L23 16M15 12H23M15 12L23 8',
  3:'M12 1a4.3 11 0 1 0 .01 0M21.53 6.5a4.3 11 60 1 0 .01 .01M21.53 17.5a4.3 11 120 1 0 .01 .01M12 11a1 1 0 1 0 .01 0'
 }
 const icon=n=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[n]+'"/></svg>'
 document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
 $('#all').onclick=()=>openLibrary(null)
 $('#search').onclick=()=>openLibrary(null,true)
 const open=i=>openLibrary(window.UNITS[i].id)
 function button(n,i,u){
  const b=document.createElement('button')
  b.style.setProperty('--c',u.color)
  b.setAttribute('aria-label',u.title+' 문제 보기')
  const label=document.createElement('span')
  label.textContent=u.title
  if(n==='pin'){
   b.className='pin'
   b.innerHTML='<b>0'+(i+1)+'</b>'
   b.append(label);$('#pins').append(b)
  }else{
   b.innerHTML='<i>'+icon(i)+'</i><div><small>UNIT 0'+(i+1)+'</small></div>'+icon('right')
   b.querySelector('div').append(label);$('#dock').append(b)
  }
  b.onclick=()=>open(i)
  return b
 }
 const pins=window.UNITS.map((u,i)=>{button('dock',i,u);return button('pin',i,u)})
 // A few drifting alpine swifts high above the pastures.
 for(let i=0;i<5;i++){
  const bird=document.createElement('i')
  bird.style.cssText='left:'+(i*2.1)+'vw;top:'+((i*i+2*i)%5)*6+'px;animation-delay:-'+(i*.31)+'s'
  $('#breeze').append(bird)
 }
 try{
  const turn=createIsland($('#world'),$('#fx'),pins,open)
  for(const [id,d] of [['left',-1],['right',1],['reset',0]])$('#'+id).onclick=()=>turn(d)
 }catch(e){
  console.error(e)
  $('#scene').hidden=true;$('.rotate').hidden=true
  $('.maphead p').textContent='아래에서 단원을 선택해 주세요.'
 }
})()


