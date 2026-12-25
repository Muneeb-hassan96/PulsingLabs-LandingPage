(function(){'use strict';
// Contact page: three questions, one at a time, then POST /api/leads. s = the answer as a sentence (goes in the message).
const API=/^(localhost|127\.)/.test(location.hostname)||location.protocol==='file:'?'http://localhost:3000/api':'https://api.pulsinglabs.com/api'; // same rule as API_BASE in app.js
const INTEREST={me:'Book appointment',team:'For my company',lab:'Lab or clinic partnership'}; // the names the team already sees in enquiry emails
async function send(A){
  const r=await fetch(API+'/leads',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout?.(45000),body:JSON.stringify({
    [A.reach.kind==='text'?'phone':'email']:A.reach.t,interest:INTEREST[A.who.v],message:A.who.s+' '+A.need.s,source:'marketing_contact',website:document.getElementById('cfHp').value})});
  if(!r.ok)throw Error('leads '+r.status)}
// Site buttons land here with ?topic=checkup|company|lab and ?package=standard|premium: skip what they already answered.
function prefill(){const q=new URLSearchParams(location.search),A={},w={checkup:'me',company:'team',lab:'lab'}[q.get('topic')];
  if(w)A.who=WHO.o.find(o=>o.v===w);if(w==='me'){const n=NEXT.me.o.find(o=>o.v===q.get('package'));if(n)A.need=n}return A}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,calm?0:ms));
const make=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x.replace(/check-up/g,'check\u2060-\u2060up');return e}; // keeps check-up on one line
const WHO={k:'who',q:'What do you need?',big:1,o:[
  {v:'me',t:'A check-up at home',d:'For me or my family',n:'Home check-up',s:'I need a check-up at home.'},
  {v:'team',t:'Check-ups for my team',d:'For a company or office',n:'Company',s:'I need check-ups for my team.'},
  {v:'lab',t:'To work with you',d:'I run a lab or clinic',n:'Lab partner',s:'I run a lab and want to work with you.'}]};
const NEXT={
  me:{k:'need',q:'Which check-up suits you?',h:'No fasting for either one.',o:[
    {v:'standard',t:'Standard',d:'22 tests, PKR 9,999',n:'Standard',s:'The Standard one, please.'},
    {v:'premium',t:'Premium',d:'32 tests, PKR 19,999',n:'Premium',s:'The Premium one, please.'},
    {v:'unsure',t:'Not sure yet',d:'We help you choose',n:'Help me choose',s:'Please help me choose.'}]},
  team:{k:'need',q:'How many people are on your team?',h:'A rough number is fine.',o:['Under 20','20 to 50','50 to 200','Over 200'].map(t=>({v:t,t,n:t+' people',s:t.replace('Under','There are under').replace('Over','There are over').replace(/^(\d)/,'There are $1')+' of us.'}))},
  lab:{k:'need',q:'Do you collect samples at home?',h:'All our check-ups happen at the patient\'s home.',o:[
    {v:'yes',t:'Yes, we do',n:'Collects at home',s:'We already collect at home.'},
    {v:'start',t:'Not yet, but we want to',n:'Wants to start',s:'We want to start collecting at home.'},
    {v:'no',t:'No, lab only',n:'Lab only',s:'We only test at our lab.'}]}};
const REACH={k:'reach',q:'Where do we text or email you?',h:'Type a mobile number or an email.'};
const stepsFor=A=>[WHO,NEXT[A.who?.v||'me'],REACH];
// Phone (11 digits, +92 accepted) or email. Returns {t,kind} or null.
function readReach(v){v=v.trim();
  if(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))return{t:v,kind:'email'};
  if(!/^[+\d\s()-]+$/.test(v))return null;
  let d=v.replace(/\D/g,'');if(d.startsWith('0092'))d=d.slice(2);if(d.startsWith('92'))d='0'+d.slice(2);
  return /^03\d{9}$/.test(d)?{t:d.slice(0,4)+' '+d.slice(4),kind:'text'}:null}
const wrong=v=>!v.trim()?'Please add a number or an email.':/[a-z@]/i.test(v)?'That email looks incomplete, like you@email.com.':'A mobile number has 11 digits, like 0300 1234567.';
const thanks=A=>`We'll ${A.reach.kind} you at ${A.reach.t}, usually within one business day.`;
const tick=()=>{const d=make('div','tick');d.setAttribute('aria-hidden','true');d.innerHTML='<svg viewBox="0 0 100 100"><circle class="tr" cx="50" cy="50" r="44"/><circle class="tc" cx="50" cy="50" r="44"/><path class="tp" pathLength="1" d="M30 52l14 14 27-30"/></svg>';return d};
function reachField(submit,label){
  const w=make('div','entry'),i=make('input'),y=make('div','say','');
  i.id='reach';i.placeholder='0300 1234567 or you@email.com';i.autocomplete='on';i.maxLength=200;i.setAttribute('aria-label',label);y.setAttribute('role','status');
  i.oninput=()=>{const r=readReach(i.value);y.className='say';y.textContent=r?(r.kind==='text'?"Mobile number. We'll text you.":"Email. We'll write to you."):''};
  const go=()=>{const r=readReach(i.value);if(r)return submit(r,i);y.className='say bad';y.textContent=wrong(i.value);i.classList.remove('shake');void i.offsetWidth;i.classList.add('shake');i.focus()};
  i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};w.append(i,y);return{w,i,y,go}}
function optList(s,pick,sel){const w=make('div','opts'+(s.big?' big':''));s.o.forEach(o=>{const b=make('button','opt'+(sel?.v===o.v?' on':''),o.t);b.dataset.v=o.v;if(o.d)b.append(make('small','',o.d));b.onclick=()=>pick(o,b);w.append(b)});return w}
function Flow(root,H={}){
  const A=prefill();let i=A.need?2:A.who?1:0,busy=false,f;const ax=H.axis||'X',move=(a,b,ms)=>calm||!root.firstElementChild?0:root.firstElementChild.animate([a,b],{duration:ms,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'}).finished;
  function draw(dir){const s=stepsFor(A)[i],q=make('div','cfq'),h=make('h2','',s.q);h.tabIndex=-1;q.append(h);if(s.h)q.append(make('p','hint',s.h));
    const n=make('div','cfnav');f=null;
    if(s.o)q.append(optList(s,(o,b)=>{if(busy)return;b.parentNode.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');take(s,o,b)},A[s.k]));
    else{f=reachField((r,el)=>take(s,r,el),s.q);if(A.reach)f.i.value=A.reach.t;q.append(f.w);const g=make('button','go','Send');g.onclick=f.go;f.b=g;n.append(g)}
    if(i){const b=make('button','back','Back');b.onclick=()=>{if(!busy)go(-1)};n.append(b)}
    n.append(make('span','count',`Question ${i+1} of 3`));q.append(n);root.replaceChildren(q);H.step?.({i,s,A});
    if(dir){move({opacity:0,transform:`translate${ax}(${44*dir}px)`},{opacity:1,transform:'none'},520);(f?.i||h).focus({preventScroll:true})}}
  async function go(d){busy=true;await move({opacity:1,transform:'none'},{opacity:0,transform:`translate${ax}(${-40*d}px)`},220);i+=d;draw(d);busy=false}
  async function take(s,v,el){if(busy)return;busy=true;if(s.k==='who'&&A.who?.v!==v.v)delete A.need;A[s.k]=v;
    if(s===REACH){ // thank-you only after the server has it; on failure the answer stays typed in
      f.i.readOnly=f.b.disabled=true;f.b.textContent='Sending…';f.y.className='say';f.y.textContent='';
      try{await send(A)}catch(_){f.i.readOnly=f.b.disabled=busy=false;f.b.textContent='Try again';f.y.className='say bad';
        f.y.textContent='That did not send. Please try again, or call +92 333 5556534 or email contact@pulsinglabs.com.';return}}
    await H.answer?.(s.k,v,el,A);
    if(i<2)return go(1);
    await move({opacity:1},{opacity:0},240);if(H.done)await H.done(A);
    const q=make('div','cfq cfend'),h=make('h2','','Thank you.');h.tabIndex=-1;q.append(tick(),h,make('p','hint',thanks(A)));const n=make('div','cfnav'),r=make('button','back','Send another');r.onclick=()=>{for(const k in A)delete A[k];i=0;busy=false;draw(1)};n.append(r);q.append(n);root.replaceChildren(q);
    move({opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'},700);h.focus({preventScroll:true})}
  draw(0)}


{const c=document.getElementById('cfHelix'),g=c.getContext('2d');let W,H,ph=0,p=0,goal=.2,v=.008,seen=true;
const mix=(a,b,t)=>a.map((x,i)=>Math.round(x+(b[i]-x)*t)),T=[0,191,165],V=[91,61,220],G=[208,220,216];
function draw(){g.setTransform(W/c.clientWidth,0,0,H/c.clientHeight,0,0);const w=c.clientWidth,h=c.clientHeight,flat=w>h*1.3;g.clearRect(0,0,w,h);const L=flat?w:h,R=(flat?h:w)*.33,N=flat?30:34,q=[];
for(let j=0;j<N;j++){const t=(j+.5)/N,a=t*Math.PI*(flat?4.4:3.6)+ph,on=Math.max(0,Math.min(1,(p-t)*N+.5)),y=flat?t*L:L-t*L,o=Math.cos(a)*R,z=Math.sin(a),m=(flat?h:w)/2;
const P=s=>flat?[y,m+s*o]:[m+s*o,y];q.push([-2,P(1),P(-1),on]);q.push([z,P(1),null,on,T]);q.push([-z,P(-1),null,on,V])}
q.sort((a,b)=>a[0]-b[0]).forEach(([z,A,B,on,C])=>{if(B){g.strokeStyle='rgba('+mix(G,[120,190,190],on)+','+(.45+.3*on)+')';g.lineWidth=2;g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke()}else{const r=(flat?4.2:7)+(flat?2:4)*z;g.fillStyle='rgb('+mix(mix(G,C,on),[255,255,255],(1-z)*.22)+')';g.beginPath();g.arc(A[0],A[1],r*(1+on*.25),0,7);g.fill()}})}
function loop(){ph+=v;v+=(.008-v)*.02;p+=(goal-p)*.05;if(seen)draw();requestAnimationFrame(loop)}
const ro=new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,2);W=c.width=c.clientWidth*d;H=c.height=c.clientHeight*d;draw()});ro.observe(c);new IntersectionObserver(e=>{seen=e[0].isIntersecting}).observe(c);
const to=(x,s)=>{goal=x;if(calm){p=x;if(W)draw()}else v=s};
Flow(document.getElementById('cfFlow'),{axis:'Y',step:({i})=>to([.2,.45,.72][i],.05),answer:()=>{to(goal+.12,.09);return wait(450)},done(){to(1.05,.22);return wait(900)}});if(!calm)loop()}
})();
