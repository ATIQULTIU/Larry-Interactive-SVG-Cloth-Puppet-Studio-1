/* Atik's Studio: extra features by MD. Atiqul Islam (Atik) <atik.cmttiu1001@gmail.com>
   Builds on the rig's own globals: mouth(), applyExpression(), playMove(), dress(), stop(), MOVES, COSTUMES, expressions. */
(()=>{
const G=id=>document.getElementById(id), sleep=ms=>new Promise(r=>setTimeout(r,ms));
const MOVE_KEYS=Object.keys(MOVES), COSTUME_KEYS=Object.keys(COSTUMES), EXPR_KEYS=Object.keys(expressions);
const lower=a=>Object.fromEntries(a.map(k=>[k.toLowerCase(),k]));
const mvL=lower(MOVE_KEYS), coL=lower(COSTUME_KEYS), exL=lower(EXPR_KEYS);
let cancel=0;   // bump to cancel any running performance
function toast(t){let e=G('toastStudio');if(!e){e=document.createElement('div');e.id='toastStudio';document.body.append(e)}e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),1800)}
const letterShape=c=>{c=c.toLowerCase();if(c==='a')return'AH';if('eiy'.includes(c))return'EE';if(c==='o')return'OH';if('uwq'.includes(c))return'OO';if('fv'.includes(c))return'FV';if('mbp'.includes(c))return'rest';return/[a-z0-9]/.test(c)?'small':null};
const stepsFor=t=>{const s=[];for(const ch of t){const m=letterShape(ch);if(m)s.push(m);else if(/[.!?]/.test(ch))s.push('rest','rest','rest');else if(/[,;:]/.test(ch))s.push('rest','rest');else if(ch===' ')s.push('rest')}return s};
const caption=t=>G('subtitleText').textContent=t;

/* ---- 1. Real voice (Web Speech API) with lip-sync; falls back to silent mouthing ---- */
const synth=window.speechSynthesis, vSel=G('ttsVoice');
function loadVoices(){if(!synth)return;const v=synth.getVoices();vSel.innerHTML=v.map((x,i)=>`<option value="${i}">${x.name} (${x.lang})</option>`).join('')||'<option>Default</option>';const en=v.findIndex(x=>/^en/i.test(x.lang));if(en>=0)vSel.value=en}
if(synth){loadVoices();synth.onvoiceschanged=loadVoices}
function speak(text,{voice=true,token}={}){
  const my=token??++cancel; stop(); if(synth)synth.cancel(); caption(text);
  const rate=+G('ttsRate').value, steps=stepsFor(text);
  return new Promise(res=>{
    let i=0,iv=null,done=false;
    const end=()=>{if(done)return;done=true;clearInterval(iv);mouth('rest');$('rig').style.transform='none';res()};
    const run=()=>{iv=setInterval(()=>{if(my!==cancel){end();return}if(i>=steps.length)return;mouth(steps[i++]);$('rig').style.transform=`rotate(${(Math.sin(i*.45)*.8).toFixed(2)}deg)`},70/rate)};
    if(voice&&synth&&G('ttsVoice').options.length){
      const u=new SpeechSynthesisUtterance(text);const v=synth.getVoices()[+vSel.value];if(v)u.voice=v;u.rate=rate;u.pitch=+G('ttsPitch').value;
      u.onstart=run;u.onend=()=>{i=steps.length;setTimeout(end,150)};u.onerror=end;synth.speak(u);setTimeout(()=>{if(!iv&&!done)run()},700);
    }else{run();setTimeout(end,steps.length*70/rate+300)}
  });
}
G('ttsGo').onclick=()=>{const t=G('ttsText').value.trim();if(t)speak(t)};
G('ttsText').addEventListener('keydown',e=>{if(e.key==='Enter')G('ttsGo').click()});

/* ---- 2. Microphone puppeteering: Larry's mouth follows your voice ---- */
let mic=null;
G('micToggle').onclick=async()=>{
  const b=G('micToggle');
  if(mic){mic.stream.getTracks().forEach(t=>t.stop());cancelAnimationFrame(mic.raf);mic.ctx.close();mic=null;b.textContent='Mic lip-sync: off';b.classList.remove('live');mouth('rest');return}
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true}),ctx=new AudioContext(),an=ctx.createAnalyser();an.fftSize=512;
    ctx.createMediaStreamSource(stream).connect(an);const buf=new Uint8Array(an.frequencyBinCount);mic={stream,ctx,raf:0};
    const loop=()=>{an.getByteFrequencyData(buf);let s=0,w=0;for(let i=2;i<80;i++){s+=buf[i];w+=buf[i]*i}const lvl=s/78/255,cen=s?w/s:0;
      mouth(lvl<.06?'rest':lvl<.12?'small':cen>26?'EE':lvl<.3?'OH':'AH');mic.raf=requestAnimationFrame(loop)};
    stop();loop();b.textContent='Mic lip-sync: ON (tap to stop)';b.classList.add('live');
  }catch(e){toast('Microphone not available')}
};

/* ---- 3. Dev jokes ---- */
const JOKES=["Why do programmers prefer dark mode? Because light attracts bugs.","There are only 10 kinds of people: those who understand binary and those who don't.","A SQL query walks into a bar, walks up to two tables and asks: can I join you?","It works on my machine. Then we'll ship your machine.","I would tell you a UDP joke, but you might not get it.","Why did the developer go broke? He used up all his cache.","Debugging: being the detective in a crime movie where you are also the murderer.","To understand recursion, you must first understand recursion."];
let ji=-1;
async function joke(){ji=(ji+1+Math.floor(Math.random()*3))%JOKES.length;applyExpression('Mischievous',false);await speak(JOKES[ji]);applyExpression('Laughing');await sleep(250);mouth('laugh');playMove('clap');await sleep(1600);applyExpression('Friendly')}
G('jokeBtn').onclick=joke;

/* ---- 4. Eyes follow the cursor / finger ---- */
addEventListener('pointermove',e=>{if(!G('eyeFollow').checked)return;const r=G('puppet').getBoundingClientRect(),cx=r.left+r.width*.5,cy=r.top+r.height*.3;
  const x=Math.max(-48,Math.min(48,(e.clientX-cx)/r.width*160)),y=Math.max(-30,Math.min(30,(e.clientY-cy)/r.height*90));
  G('lookX').value=x;G('lookY').value=y;G('lookX').dispatchEvent(new Event('input'))});

/* ---- 5. Poke Larry ---- */
const POKES=[['Surprised','Hey!'],['Annoyed','Personal space, please.'],['Laughing','Hehe, that tickles!'],['Shy','Oh... hello.'],['Scared','Who touched me?!'],['Smug','Yes, I am famous.']];
G('puppet').addEventListener('click',()=>{if(!G('pokeOn').checked)return;const [ex,line]=POKES[Math.floor(Math.random()*POKES.length)];applyExpression(ex);caption(line);playMove(['shrug','jump','wave','think'][Math.floor(Math.random()*4)]);clearTimeout(poke.t);poke.t=setTimeout(()=>{caption('');applyExpression('Friendly')},2000)});
function poke(){}

/* ---- 6. Stage lights ---- */
const LIGHTS={warm:'255,217,160,.28',cool:'120,180,255,.32',neon:'255,60,180,.34',forest:'90,230,140,.28',gold:'251,231,161,.36',off:'255,255,255,.05'};
G('lightTheme').onchange=e=>{const s=document.querySelector('.spotlight');s.style.background=`radial-gradient(ellipse at 50% 18%,rgba(${LIGHTS[e.target.value]}) 0%,rgba(0,0,0,0) 68%)`};

/* ---- 7. Confetti (canvas particles) ---- */
function confetti(){let c=G('confetti');if(!c){c=document.createElement('canvas');c.id='confetti';document.body.append(c)}
  c.width=innerWidth;c.height=innerHeight;const x=c.getContext('2d'),cols=['#e2b54e','#ff5d8f','#4cc9f0','#7ae582','#fff'];
  const P=Array.from({length:160},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.4,vx:(Math.random()-.5)*3,vy:2+Math.random()*4,s:5+Math.random()*7,r:Math.random()*6,vr:(Math.random()-.5)*.3,c:cols[Math.random()*5|0]}));
  const t0=performance.now();(function f(n){x.clearRect(0,0,c.width,c.height);for(const p of P){p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);x.restore()}
    if(n-t0<3500)requestAnimationFrame(f);else x.clearRect(0,0,c.width,c.height)})(t0)}
G('confettiBtn').onclick=()=>{confetti();applyExpression('Delighted');playMove('tada')};

/* ---- 8. Random costume + keyboard shortcuts ---- */
const surprise=()=>{const n=COSTUME_KEYS[Math.floor(Math.random()*COSTUME_KEYS.length)];dress(n);toast('Costume: '+COSTUMES[n].label)};
G('randCostume').onclick=surprise;
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
  if(/^[1-9]$/.test(e.key)){const m=MOVE_KEYS[+e.key-1];if(m){playMove(m);toast('Move: '+MOVES[m].label)}}
  else if(e.key==='j'||e.key==='J')joke();else if(e.key==='r'||e.key==='R')surprise()});

/* ---- 9. Script Director: "cue: line" per row ---- */
async function runScript(text){
  const my=++cancel;stop();if(synth)synth.cancel();
  for(const raw of text.split('\n')){if(my!==cancel)return;const ln=raw.trim();if(!ln)continue;
    const m=ln.match(/^([\w ]+?)\s*:\s*(.*)$/),cue=m?m[1].trim().toLowerCase():'',line=m?m[2]:ln;
    if(coL[cue])dress(coL[cue]);else if(mvL[cue])playMove(mvL[cue]);else if(exL[cue])applyExpression(exL[cue],false);
    else if(m)toast('Unknown cue: '+m[1]);
    if(line){await speak(line,{token:my});if(my!==cancel)return;await sleep(350)}else await sleep(1200)}
  applyExpression('Friendly');caption('')}
G('scriptRun').onclick=()=>runScript(G('scriptBox').value);
G('scriptStop').onclick=()=>{cancel++;if(synth)synth.cancel();stop();mouth('rest');caption('');toast('Cut!')};
const REEL=`Happy: Hello, I'm Larry, a cloth puppet built with SVG and JavaScript.
wave: This show was developed by MD. Atiqul Islam, also known as Atik.
bandmaster: Atik is a software engineer who loves web technologies and AI.
parade: Here is a little march for clean code.
tux: Every bug is just a feature in disguise.
tada: Thank you for watching!
bow:`;
G('reelBtn').onclick=()=>{G('scriptBox').value=REEL;runScript(REEL)};
})();
