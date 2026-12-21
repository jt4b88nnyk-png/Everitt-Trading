/* Shared by every page: opens and closes the Products menu */
(function(){
 var drop=document.querySelector('.drop'),btn=drop.querySelector('.drop-btn');
 function set(open){drop.classList.toggle('open',open);btn.setAttribute('aria-expanded',open);}
 btn.addEventListener('click',function(){set(!drop.classList.contains('open'));});
 drop.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){set(false);});});
 document.addEventListener('click',function(e){if(!drop.contains(e.target))set(false);});
 drop.addEventListener('focusout',function(e){if(e.relatedTarget&&!drop.contains(e.relatedTarget))set(false);});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&drop.classList.contains('open')){set(false);btn.focus();}});
 /* On phones, step aside while the enquiry form (which has its own WhatsApp button) is on screen */
 var form=document.getElementById('enquiry'),wa=document.querySelector('.wa');
 if(!form||!wa)return;
 function place(){var r=form.getBoundingClientRect();wa.classList.toggle('away',r.top<window.innerHeight&&r.bottom>window.innerHeight*0.5);}
 window.addEventListener('scroll',place,{passive:true});window.addEventListener('resize',place);place();
})();
