(function(){
"use strict";
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
/* Mobile nav */
const burger=$(".burger"),nav=$("#nav");
burger.addEventListener("click",()=>{const o=nav.classList.toggle("open");burger.classList.toggle("open",o);burger.setAttribute("aria-expanded",o)});
$$("#nav a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");burger.classList.remove("open");burger.setAttribute("aria-expanded",false)}));
/* Carousel */
const slides=$$(".slide"),dotsBox=$(".dots"),hero=$(".hero");let cur=0,timer=null;
slides.forEach((_,i)=>{const b=document.createElement("button");b.setAttribute("aria-label","Go to slide "+(i+1));b.addEventListener("click",()=>{go(i);restart()});dotsBox.appendChild(b)});
const dots=$$("button",dotsBox);
function go(n){cur=(n+slides.length)%slides.length;slides.forEach((s,i)=>{s.classList.toggle("on",i===cur);s.setAttribute("aria-hidden",i!==cur)});dots.forEach((d,i)=>d.classList.toggle("on",i===cur))}
const start=()=>{stop();timer=setInterval(()=>go(cur+1),5500)},stop=()=>{if(timer)clearInterval(timer)},restart=()=>{start()};
$(".prev").addEventListener("click",()=>{go(cur-1);restart()});$(".next").addEventListener("click",()=>{go(cur+1);restart()});
hero.addEventListener("mouseenter",stop);hero.addEventListener("mouseleave",start);
hero.addEventListener("focusin",stop);hero.addEventListener("focusout",start);
let tx=0;hero.addEventListener("touchstart",e=>{tx=e.touches[0].clientX},{passive:true});
hero.addEventListener("touchend",e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50){go(cur+(d<0?1:-1));restart()}});
go(0);start();
/* Active nav state */
const links=$$("#nav a[href^='#']:not(.btn)"),secs=links.map(a=>$(a.getAttribute("href")));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.classList.toggle("active",l.getAttribute("href")==="#"+e.target.id))}}),{rootMargin:"-45% 0px -50% 0px"});
secs.forEach(s=>s&&io.observe(s));
/* Reveal on scroll */
const rv=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");rv.unobserve(e.target)}}),{threshold:.12});
$$(".rv").forEach(el=>rv.observe(el));
/* Year */
$("#year").textContent=new Date().getFullYear();
/* Prefill area of interest from service links */
$$("[data-interest]").forEach(a=>a.addEventListener("click",()=>{$("#interest").value=a.dataset.interest}));
/* Enquiry form */
const form=$("#enquiry"),status=$(".status",form),EMAIL="robertmtaji@outlook.com";
const rules={name:v=>v.trim().length>=2||"Please enter your full name.",email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)||"Please enter a valid email address.",interest:v=>!!v||"Please choose an area of interest.",message:v=>v.trim().length>=10||"Please write at least 10 characters."};
function check(el){const r=rules[el.name];if(!r)return true;const ok=r(el.value);const msg=ok===true?"":ok;el.classList.toggle("bad",!!msg);el.parentElement.querySelector(".err").textContent=msg;return !msg}
$$("input,select,textarea",form).forEach(el=>el.addEventListener("blur",()=>check(el)));
form.addEventListener("submit",async e=>{
 e.preventDefault();status.style.color="";
 const ok=$$("input,select,textarea",form).map(check).every(Boolean);
 if(!ok){status.textContent="Please correct the highlighted fields.";status.style.color="#b3261e";return}
 const d=Object.fromEntries(new FormData(form));if(d.website)return; /* honeypot */
 const btn=$("button",form);btn.disabled=true;status.textContent="Sending your enquiry...";
 try{
  const r=await fetch("https://formsubmit.co/ajax/"+EMAIL,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},
   body:JSON.stringify({name:d.name,company:d.company||"-",email:d.email,interest:d.interest,message:d.message,_subject:"Website enquiry: "+d.interest,_replyto:d.email,_template:"table"})});
  const j=await r.json();
  if(r.ok&&(j.success===true||j.success==="true")){status.textContent="Thank you. Your enquiry has been delivered to our team.";status.style.color="#1b6e3a";form.reset()}
  else throw new Error("not delivered");
 }catch(err){
  const body=`Name: ${d.name}\nCompany: ${d.company||"-"}\nEmail: ${d.email}\nArea of interest: ${d.interest}\n\n${d.message}`;
  status.textContent="We could not send this online. Your email app will open: please press Send there to deliver your enquiry. It has not been sent yet.";status.style.color="#8a5a00";
  window.location.href=`mailto:${EMAIL}?subject=${encodeURIComponent("Website enquiry: "+d.interest)}&body=${encodeURIComponent(body)}`;
 }finally{btn.disabled=false}
});
})();
/* Product image rotation */
(function(){
 const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
 document.querySelectorAll(".pc").forEach((c,n)=>{
  const im=[...c.querySelectorAll(".pi")],dt=[...c.querySelectorAll(".pdots i")];if(im.length<2)return;
  let k=0,t=null;const show=i=>{k=(i+im.length)%im.length;im.forEach((x,j)=>x.classList.toggle("on",j===k));dt.forEach((x,j)=>x.classList.toggle("on",j===k))};
  const run=()=>{stop();if(!reduce)t=setInterval(()=>show(k+1),4200)},stop=()=>{if(t)clearInterval(t)};
  show(0);setTimeout(run,n*600);c.addEventListener("mouseenter",stop);c.addEventListener("mouseleave",run);
  c.addEventListener("click",()=>{show(k+1);run()});
 });
})();
