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

(function(){
 const form=document.getElementById('enquiry');
 const submitBtn=document.getElementById('submit-enquiry');
 const whatsappBtn=document.getElementById('whatsapp-enquiry');
 const note=document.getElementById('formnote');
 const academyEmail='keycompactacademy@gmail.com';
 const academyNumber='919000818469';
 if(!form)return;

 function getFields(){
  return {
   name:document.getElementById('name').value.trim(),
   phone:document.getElementById('phone').value.trim(),
   course:document.getElementById('course').value,
   message:document.getElementById('message').value.trim(),
   honey:(document.getElementById('honey')&&document.getElementById('honey').value)||''
  };
 }

 function setNote(text,state){
  if(!note)return;
  note.textContent=text;
  note.classList.remove('is-success','is-error');
  if(state==='success')note.classList.add('is-success');
  if(state==='error')note.classList.add('is-error');
 }

 form.addEventListener('submit',async function(e){
  e.preventDefault();
  const data=getFields();
  if(data.honey)return;

  if(submitBtn){
   submitBtn.disabled=true;
   submitBtn.textContent='Sending Enquiry...';
  }
  setNote('Sending your enquiry to '+academyEmail+'...','');

  try{
   const res=await fetch('https://formsubmit.co/ajax/'+encodeURIComponent(academyEmail),{
    method:'POST',
    headers:{
     'Content-Type':'application/json',
     'Accept':'application/json'
    },
    body:JSON.stringify({
     'Student / Parent Name':data.name,
     'Mobile Number':data.phone,
     'Interested Program':data.course,
     'Message':data.message||'No additional message',
     _subject:`New Admission Enquiry: ${data.course} (${data.name})`,
     _template:'table',
     _captcha:'false',
     _honey:''
    })
   });
   const result=await res.json().catch(()=>({}));
   if(res.ok&&(result.success==='true'||result.success===true)){
    setNote('Enquiry sent successfully! Our team will contact you soon.','success');
    form.reset();
   }else{
    const errMsg=result.message||'Unable to send enquiry automatically.';
    setNote(errMsg+' You can also click "Send via WhatsApp" or email '+academyEmail+'.','error');
   }
  }catch(err){
   setNote('Network issue sending email. Please use "Send via WhatsApp" or email '+academyEmail+'.','error');
  }finally{
   if(submitBtn){
    submitBtn.disabled=false;
    submitBtn.textContent='Prepare Enquiry';
   }
  }
 });

 if(whatsappBtn){
  whatsappBtn.addEventListener('click',function(){
   if(!form.reportValidity())return;
   const data=getFields();
   const msg=`Hello Key Compact Academy. My name is ${data.name}. Mobile: ${data.phone}. Interested in: ${data.course}. Message: ${data.message}`;
   window.open('https://wa.me/'+academyNumber+'?text='+encodeURIComponent(msg),'_blank','noopener');
  });
 }
})();
