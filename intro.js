/* Home page opening: Skip, and the slowly changing pictures behind the headline */
(function(){
 var root=document.documentElement,hero=document.querySelector('.hero'),box=hero.querySelector('.scenes'),pause=hero.querySelector('.pause'),skip=document.querySelector('.skip');
 function end(){root.classList.remove('opening');window.removeEventListener('scroll',end);}
 if(root.classList.contains('opening')){
  setTimeout(end,4800);
  skip.addEventListener('click',end);
  window.addEventListener('scroll',end,{passive:true});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')end();});
 }
 var still=matchMedia('(prefers-reduced-motion:reduce)').matches,save=navigator.connection&&navigator.connection.saveData;
 if(still||save)return;
 var size=innerWidth<900?'?w=900&h=1600':'?w=2000&h=1200',at=-1,off=false,timer,
  list=['1650612157176-b9e3b50c24b6','1573408301185-9146fe634ad0','1728614669329-29e10a0698ea','1769144256181-698b8f807066'].map(function(id){
   return 'https://images.unsplash.com/photo-'+id+size+'&q=75&auto=format&fit=crop';}),els=[];
 /* each picture is fetched only when it is nearly its turn; -1 is the ship picture underneath */
 function get(i,done){
  if(els[i])return done&&done();
  var im=new Image();im.onload=function(){var d=document.createElement('div');d.style.backgroundImage='url("'+list[i]+'")';box.appendChild(d);els[i]=d;if(done)requestAnimationFrame(function(){requestAnimationFrame(done);});};im.src=list[i];
 }
 function show(){
  if(off||document.hidden||hero.getBoundingClientRect().bottom<0)return;
  var n=at+1;if(n>=list.length)n=-1;
  function swap(){els.forEach(function(d,i){d.classList.toggle('on',i===n);});at=n;if(n+1<list.length)get(n+1);}
  if(n<0)swap();else get(n,swap);
 }
 pause.addEventListener('click',function(){off=!off;pause.classList.toggle('off',off);pause.setAttribute('aria-label',off?'Play the moving pictures':'Pause the moving pictures');});
 window.addEventListener('load',function(){pause.hidden=false;get(0);timer=setInterval(show,6000);});
})();
