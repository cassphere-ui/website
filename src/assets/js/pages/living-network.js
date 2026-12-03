const NS='http://www.w3.org/2000/svg',q=id=>document.getElementById(id),svg=q('network'),stage=q('stage');
const data=[ {
  cat:['Data &','visibility'],issues:['Fragmented tools','Rising data costs'],fix:['Connectors','Logger']
}
, {
  cat:['Threat','detection'],issues:['Detection blind spots','Manual threat hunting'],fix:['Mini SIEM','Threat hunter']
}
, {
  cat:['Investigation'],issues:['Alert fatigue','Manual triage'],fix:['Alert optimization','AI analysts']
}
, {
  cat:['Response'],issues:['SOAR complexity','Delayed incident response'],fix:['Playbooks','Governed response']
}
];
const positions=[[252,137],[748,137],[748,423],[252,423]];
function el(tag,attrs,parent) {
  const e=document.createElementNS(NS,tag);
  for(const [k,v] of Object.entries(attrs)) {
    if(k==='style') {
      e.style.animationDelay=String(v).split(':').slice(1).join(':')
    }
    else {
      e.setAttribute(k,v)
    }
  }
  parent.append(e);
  return e
}
function txt(parent,x,y,value,cl) {
  let e=el('text', {
    x,y,class:cl
  }
  ,parent);
  e.textContent=value;
  return e
}
const entries=data.map((d,i)=> {
  let[x,y]=positions[i],line=el('line', {
    x1:500,y1:280,x2:x,y2:y,class:'spoke'
  }
  ,q('links')),p=el('circle', {
    r:3.5,class:'particle'
  }
  ,q('particles'));
  el('animateMotion', {
    path:`M${x} ${y} L500 280`,dur:'2.2s',begin:`${i*.2}s`,repeatCount:'indefinite'
  }
  ,p);
  let node=el('g', {
    class:'node'
  }
  ,q('nodes'));
  node.style.transform=`translate(${x}px,${y}px)`;
  el('circle', {
    r:112,class:'halo'
  }
  ,node);
  el('circle', {
    r:104,class:'disc'
  }
  ,node);
  let cats=d.cat.map((c,j)=>txt(node,0,d.cat.length===1?-26:-37+j*23,c,'category'));
  let a=txt(node,0,25,'','detail'),b=txt(node,0,46,'','detail');
  return {
    node,line,p,a,b,cats
  }
}
);
const flies=[[185,122],[270,190],[327,80],[713,103],[821,172],[681,199],[151,385],[286,444],[361,493],[679,470],[783,386],[866,455],[435,129],[564,468],[111,260],[910,270]];
flies.forEach(([x,y],i)=> {
  const g=el('g', {
    class:'glow-point',style:'animation-delay:'+(i%7)*.31+'s'
  }
  ,q('afterglow'));
  el('circle', {
    cx:x,cy:y,r:9+(i%3),fill:'url(#glowFade)'
  }
  ,g);
  el('circle', {
    cx:x,cy:y,r:1.4+i%3*.5,fill:'#78e9db'
  }
  ,g)
}
);
for(let i=0;
i<8;
i++)q('progress').append(document.createElement('i'));
// Each final letter is selected from the actual capability labels on screen.
const picks=[[3,0,'P'],[2,0,'A'],[0,0,'N'],[0,1,'O'],[1,1,'R'],[3,1,'E'],[2,0,'O'],[1,0,'N']];
let running=false;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function phase(name,color,caption) {
  q('phase').textContent=name;
  q('phase').className='phase '+color;
  q('caption').textContent=caption
}
function reset() {
  svg.classList.remove('merging');
  q('orb').setAttribute('class','orb');
  q('endorse').setAttribute('class','endorse');
  q('cassphere').setAttribute('class','endorse');
  q('afterglow').setAttribute('class','afterglow');
  q('letters').replaceChildren();
  q('core').setAttribute('class','core');
  q('core').style.opacity='';
  q('progress').style.visibility='';
  [...q('progress').children].forEach(e=>e.className='');
  entries.forEach((e,i)=> {
    e.node.setAttribute('class','node');
    e.line.setAttribute('class','spoke');
    e.p.setAttribute('class','particle');
    e.node.style.opacity='';
    e.node.style.transform=`translate(${positions[i][0]}px,${positions[i][1]}px)`;
    e.a.textContent='';
    e.b.textContent=''
  }
  );
  q('hint').textContent="Hover over the network to see what's holding it back.";
  phase('EXPLORE THE SOC','','Four areas. One connected security operation.')
}
function change(i,color) {
  let e=entries[i],d=data[i],items=color==='red'?d.issues:d.fix;
  e.node.setAttribute('class','node emerged '+color);
  e.line.setAttribute('class','spoke emerged '+color);
  e.p.setAttribute('class','particle '+(color==='teal'?'on':''));
  e.a.textContent=items[0];
  e.b.textContent=items[1];
  q('progress').children[(color==='red'?0:4)+i].className=color;
  phase(color==='red'?'01 / SOC CHALLENGES':'02 / HOW PANOREON ADDRESSES THEM',color,d.cat.join(' ')+' — '+items.join(' · '))
}
function harvest() {
  return picks.map(([i,row,char])=> {
    const source=row?entries[i].b:entries[i].a;
    const original=source.textContent,idx=original.toUpperCase().indexOf(char);
    let x=positions[i][0],y=positions[i][1]+(row?46:25);
    if(idx>=0&&source.getStartPositionOfChar) {
      try {
        let a=source.getStartPositionOfChar(idx),b=source.getEndPositionOfChar(idx);
        x=positions[i][0]+(a.x+b.x)/2;
        y=positions[i][1]+a.y
      }
      catch {
      }
    }
    const e=txt(q('letters'),0,0,char,'letter');
    e.style.transform=`translate(${x}px,${y}px)`;
    return e
  }
  )
}
async function start() {
  if(reducedMotion||running)return;
  running=true;
  reset();
  await wait(150);
  change(0,'red');
  for(let i=1;
  i<4;
  i++) {
    await wait(1050);
    change(i,'red');
    change(i-1,'teal');
    q('hint').textContent='What if your SOC worked differently?';
    phase('CHALLENGES & SOLUTIONS','teal',data[i-1].cat.join(' ')+' — '+data[i-1].fix.join(' · '))
  }
  await wait(1050);
  change(3,'teal');
  q('core').setAttribute('class','core teal');
  await wait(700);
  phase('03 / ONE CONNECTED SYSTEM','teal','');
  const letters=harvest();
  await wait(50);
  letters.forEach(e=>e.classList.add('visible'));
  svg.classList.add('merging');
  entries.forEach(e=>e.node.style.transform='translate(500px,280px) scale(.92)');
  q('orb').setAttribute('class','orb show');
  q('core').style.opacity='0';
  letters.forEach((e,i)=> {
    e.classList.add('arrive');
    e.style.transform=`translate(${500+(i-3.5)*42}px,300px)`
  }
  );
  await wait(180);
  q('orb').setAttribute('class','orb show expand');
  q('afterglow').setAttribute('class','afterglow show');
  await wait(770);
  entries.forEach(e=>e.node.style.opacity='0');
  await wait(800);
  q('endorse').setAttribute('class','endorse show');
  await wait(950);
  q('cassphere').setAttribute('class','endorse show');
  await wait(950);
  q('progress').style.visibility='hidden';
  q('phase').textContent='';
  q('caption').textContent='Move away and hover again to replay.';
  q('hint').textContent='SOC transformation system';
  running=false
}
stage.addEventListener('pointerenter',start);
stage.addEventListener('focus',start);
stage.addEventListener('pointerdown',e=> {
  if(e.pointerType!=='mouse')start()
}
);
if(matchMedia('(hover:none)').matches) {
  const observer=new IntersectionObserver(entries=> {
    if(entries.some(e=>e.isIntersecting)) {
      observer.disconnect();
      start()
    }
  }
  , {
    threshold:.3
  }
  );
  observer.observe(stage)
}
// Keyboard activation complements the original hover and touch interaction.
stage.setAttribute('role','button');
stage.setAttribute('aria-label','Play the SOC transformation animation');
stage.addEventListener('keydown',event=> {
  if(event.key==='Enter'||event.key===' ') {
    event.preventDefault();
    start()
  }
}
);
if(reducedMotion) {
  entries.forEach((entry,index)=>change(index,'teal'));
  if(svg.pauseAnimations)svg.pauseAnimations();
  q('hint').textContent='Animation disabled by your reduced-motion preference.';
}
