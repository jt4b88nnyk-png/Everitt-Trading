/* Header, product tiles and the phone action bar */
(function(){
 var header=document.getElementById('top'),hero=document.querySelector('.hero'),bar=document.querySelector('.bar'),form=document.getElementById('enquiry');
 function place(){
  var y=window.scrollY,h=hero?hero.offsetHeight:0,busy=false;
  header.classList.toggle('scrolled',y>(h?24:-1));
  if(form){var r=form.getBoundingClientRect();busy=r.top<window.innerHeight*0.8&&r.bottom>120;}
  if(bar)bar.classList.toggle('on',y>h*0.6&&!busy);
 }
 window.addEventListener('scroll',place,{passive:true});window.addEventListener('resize',place);place();

 var tabs=[].slice.call(document.querySelectorAll('.tile[role=tab]'));
 if(!tabs.length)return;
 function pick(t,focus){
  tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on;});
  if(focus)t.focus();
 }
 tabs.forEach(function(t,i){
  t.addEventListener('click',function(){
   pick(t);
   var p=document.getElementById(t.getAttribute('aria-controls')),r=p.getBoundingClientRect();
   if(r.top>window.innerHeight*0.62)window.scrollBy({top:r.top-window.innerHeight*0.4,behavior:'smooth'});
  });
  t.addEventListener('keydown',function(e){
   var n={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:tabs.length-1}[e.key];
   if(n===undefined)return;e.preventDefault();pick(tabs[(n+tabs.length)%tabs.length],true);
  });
 });
 /* links such as index.html#beverages open that product line */
 function fromHash(){
  var id=location.hash.slice(1),t=tabs.filter(function(x){return x.getAttribute('aria-controls')===id;})[0];
  if(!t)return false;
  pick(t);document.getElementById('products').scrollIntoView();return true;
 }
 if(!fromHash())pick(tabs[0]);
 /* once the page has loaded, fetch the pictures of the other product lines, so they are ready when a tile is opened */
 window.addEventListener('load',function(){setTimeout(function(){document.querySelectorAll('.panel[hidden] img').forEach(function(i){i.loading='eager';});},600);});
 window.addEventListener('hashchange',fromHash);
 document.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(){if(a.getAttribute('href')===location.hash)setTimeout(fromHash,0);});});
})();
