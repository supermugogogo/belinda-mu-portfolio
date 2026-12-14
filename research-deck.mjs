const shell=document.querySelector('.research-deck');
if(shell)attachResearchDeck(shell);

function attachResearchDeck(root){
  const track=root.querySelector('.research-projects');
  const cards=[...track.querySelectorAll('.research-project')];
  const controls=root.querySelector('.research-deck-controls');
  const steps=[...root.querySelectorAll('[data-step]')];
  const dots=root.querySelector('.research-deck-dots');
  const live=root.querySelector('#research-deck-announcement');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const titles=cards.map(card=>card.querySelector('h3').textContent.trim());
  let index=0, transition=false, queued=null, touch;
  const buttons=titles.map((title,i)=>{
    const b=document.createElement('button');
    b.type='button'; b.textContent=String(i+1).padStart(2,'0'); b.title=title;
    b.setAttribute('aria-label',title);
    b.addEventListener('click',()=>show(i));
    dots.append(b);
    return b;
  });

  function refresh(){
    cards.forEach((card,i)=>{
      card.setAttribute('aria-hidden',String(i!==index));
      card.inert=i!==index;
      card.classList.remove('research-leaving','research-arriving');
    });
    buttons.forEach((button,i)=>button.setAttribute('aria-current',String(i===index)));
    steps[0].disabled=index===0;
    steps[1].disabled=index===cards.length-1;
    root.dataset.card=String(index+1);
    live.textContent='Research project '+(index+1)+' of '+cards.length+': '+titles[index];
  }

  function show(to){
    const target=Math.max(0,Math.min(cards.length-1,to));
    if(transition){queued=target;return;}
    if(index===target)return;
    const outgoing=cards[index],incoming=cards[target];
    const forward=target>index;
    if(outgoing.contains(document.activeElement))buttons[target].focus({preventScroll:true});
    index=target;
    if(reduced.matches || typeof incoming.animate!=='function'){
      refresh();return;
    }
    transition=true;
    refresh();
    outgoing.classList.add('research-leaving');
    incoming.classList.add('research-arriving');
    const distance=forward?100:-100;
    const timing={duration:450,easing:'cubic-bezier(.34,0,.17,1)',fill:'both'};
    const a=outgoing.animate([{transform:'translateX(0)'},{transform:'translateX('+(-distance)+'%)'}],timing);
    const b=incoming.animate([{transform:'translateX('+distance+'%)'},{transform:'translateX(0)'}],timing);
    Promise.allSettled([a.finished,b.finished]).then(()=>{
      refresh();a.cancel();b.cancel();transition=false;
      const target=queued;queued=null;
      if(target!==null && target!==index)show(target);
    });
  }
  steps.forEach(button=>button.addEventListener('click',()=>show(index+Number(button.dataset.step))));
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input, textarea, select, [contenteditable]'))return;
    if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return;
    if(!root.contains(document.activeElement))return;
    e.preventDefault();
    show(index+(e.key==='ArrowRight'?1:-1));
  });
  track.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||e.target.closest('a,button'))return;
    touch={id:e.pointerId,x:e.clientX,y:e.clientY};
  },{passive:true});
  track.addEventListener('pointercancel',()=>touch=undefined,{passive:true});
  track.addEventListener('pointerup',e=>{
    if(!touch||touch.id!==e.pointerId)return;
    const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
    touch=undefined;
    if(Math.abs(dx)>=48 && Math.abs(dx)>1.35*Math.abs(dy))show(index+(dx<0?1:-1));
  },{passive:true});
  root.classList.add('is-enhanced');
  controls.hidden=false;
  refresh();
}
