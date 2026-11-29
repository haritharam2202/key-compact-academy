document.getElementById('year').textContent=new Date().getFullYear();

// Theme switcher with persistence and accessible menu controls.
(function(){
 const THEME_KEY='kca-theme';
 const THEME_LABELS={light:'Light',dark:'Dark',ocean:'Ocean',emerald:'Emerald',royal:'Royal',crimson:'Crimson'};
 const toggle=document.getElementById('theme-toggle');
 const menu=document.getElementById('theme-menu');
 const label=document.getElementById('theme-current-label');
 const options=document.querySelectorAll('[data-theme-value]');
 if(!toggle||!menu||!options.length)return;

 function applyTheme(theme,persist){
  const next=Object.prototype.hasOwnProperty.call(THEME_LABELS,theme)?theme:'light';
  document.documentElement.setAttribute('data-theme',next);
  if(label)label.textContent=THEME_LABELS[next];
  options.forEach(btn=>{
   btn.setAttribute('aria-checked',String(btn.getAttribute('data-theme-value')===next));
  });
  if(persist){
   try{localStorage.setItem(THEME_KEY,next);}catch(e){}
  }
 }

 function setMenuOpen(open){
  menu.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',String(open));
 }

 let initial=document.documentElement.getAttribute('data-theme');
 if(!initial){
  try{initial=localStorage.getItem(THEME_KEY);}catch(e){}
 }
 applyTheme(initial||'light',false);

 toggle.addEventListener('click',function(e){
  e.stopPropagation();
  setMenuOpen(!menu.classList.contains('open'));
 });

 options.forEach(btn=>{
  btn.addEventListener('click',function(){
   applyTheme(btn.getAttribute('data-theme-value'),true);
   setMenuOpen(false);
  });
 });

 document.addEventListener('click',function(e){
  if(menu.classList.contains('open')&&!e.target.closest('.theme-switcher')){
   setMenuOpen(false);
  }
 });

 document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&menu.classList.contains('open')){
   setMenuOpen(false);
   toggle.focus();
  }
 });
})();

// Subtle scroll-reveal transitions; content remains visible if the browser lacks support.
(function(){
 const targets=document.querySelectorAll('section .section-head,section .about-grid,section .cards,section .facility-grid,section .study,section .gallery-grid,section .contact-grid');
 if(!('IntersectionObserver' in window)){targets.forEach(el=>el.classList.add('is-visible'));return;}
 const observer=new IntersectionObserver((entries)=>{
   entries.forEach(entry=>{
     if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
   });
 },{threshold:.12});
 targets.forEach(el=>observer.observe(el));
})();

document.getElementById('enquiry').addEventListener('submit',function(e){
 e.preventDefault();
 const n=document.getElementById('name').value.trim(),p=document.getElementById('phone').value.trim(),c=document.getElementById('course').value,m=document.getElementById('message').value.trim();
 const academyNumber='919000818469';
 
 const msg=`Hello Key Compact Academy. My name is ${n}. Mobile: ${p}. Interested in: ${c}. Message: ${m}`;
 window.open('https://wa.me/'+academyNumber+'?text='+encodeURIComponent(msg),'_blank');
});
