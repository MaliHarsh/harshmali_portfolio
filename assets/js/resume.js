(function resume(){
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const num = n => String(n).padStart(2, '0');
  const mobile = matchMedia('(max-width:800px)');
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  const video = $('.film video');
  const scrub = $('#scrub');
  const play = $('#play-clip');
  const clips = all('[data-clip]');
  // Each playback file has its own timeline at ten frames per second.
  const fps = 10;
  function position() {
    if (!scrub.matches(':active')) {
      scrub.value = Math.floor(video.currentTime*fps+.001)+1;
    }
    $('#clip-position').value = `${num(scrub.value)} / ${scrub.max}`;
    scrub.setAttribute('aria-valuetext',`Frame ${scrub.value} of ${scrub.max}`);
  }
  function buttons() {
    play.textContent = video.paused ? '▶' : 'Ⅱ';
    play.setAttribute('aria-label',video.paused ? 'Play clip' : 'Pause clip');
  }
  function metadata(){
    if (!Number.isFinite(video.duration)) return;
    video.controls = false;
    scrub.max = Math.round(video.duration*fps);
    $('.film-tools').hidden = false;
    $('.film-head [role=group]').hidden = false;
    position();
  }
  video.addEventListener('loadedmetadata',metadata);
  if (video.readyState >= 1) metadata();
  video.addEventListener('timeupdate',position);
  video.addEventListener('seeked',position);
  video.addEventListener('play',buttons);
  video.addEventListener('pause',buttons);
  video.addEventListener('error',()=>{ $('.film-tools').hidden=true; video.controls=true; });
  play.addEventListener('click',()=>{
    if(video.paused) video.play().catch(()=>{video.controls=true;});
    else video.pause();
  });
  scrub.addEventListener('input',()=>{
    video.pause();
    video.currentTime = (scrub.valueAsNumber - .5)/fps;
    position();
  });
  clips.forEach(btn=>btn.addEventListener('click',()=>{
    if(btn.getAttribute('aria-pressed')==='true') return;
    const raw=btn.dataset.clip==='original';
    video.pause();
    video.poster=`assets/images/${raw?'raw':'processed'}-poster.png`;
    video.src=`assets/video/research-${btn.dataset.clip}-web.mp4`;
    video.setAttribute('aria-label',raw?'High-speed X-ray footage of powder bed fusion':'Segmented regions in the powder bed fusion footage');
    clips.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
    video.load();
    video.play().catch(()=>buttons());
  }));

  const tabs = all('.role-list button');
  const list = $('.role-list');
  const panels = all('.role-panel');
  let current=0;
  list.hidden=false;
  list.setAttribute('role','tablist');
  $('.cv-heading .arrow-pair').hidden=false;
  function orient(){
    list.setAttribute('aria-orientation',mobile.matches?'horizontal':'vertical');
  }
  orient();
  mobile.addEventListener('change',orient);
  function select(index, focus=false){
    current=(index+tabs.length)%tabs.length;
    if(current!==0) video.pause();
    tabs.forEach((btn,i)=>{
      btn.setAttribute('aria-selected',String(i===current));
      btn.tabIndex=i===current?0:-1;
      panels[i].hidden=i!==current;
    });
    $('#role-count').textContent=`${num(current+1)} / ${num(tabs.length)}`;
    const active=tabs[current];
    if(focus) active.focus({preventScroll:true});
    if(mobile.matches) {
      const rect=active.getBoundingClientRect();
      if(rect.right>list.clientWidth || rect.left<0){
        list.scrollBy({left:rect.left - (list.clientWidth-rect.width)/2,behavior:motion.matches?'instant':'smooth'});
      }
    }
  }
  tabs.forEach((btn,i)=>{
    btn.setAttribute('role','tab');
    panels[i].setAttribute('role','tabpanel');
    panels[i].setAttribute('aria-labelledby',btn.id);
    panels[i].tabIndex=0;
    btn.addEventListener('click',()=>select(i));
    btn.addEventListener('keydown',e=>{
      const next = {Home:0,End:tabs.length-1,ArrowUp:i-1,ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i+1}[e.key];
      if(next===undefined) return;
      e.preventDefault();
      select(next,true);
    });
  });
  all('.cv-heading .arrow-pair button').forEach((btn,i)=>btn.addEventListener('click',()=>select(current+(i?1:-1))));
  select(0);
  const preview=$('#pdf-preview');
  if(!preview.showModal) return;
  const launch=$('#open-preview');
  const zoom=$('#magnify');
  const page=$('.document');
  function setZoom(on) {
    zoom.setAttribute('aria-pressed',String(on));
    zoom.textContent=on?'Fit width':'Zoom in';
    page.classList.toggle('zoom',on);
    page.scrollTo(0,0);
  }
  launch.setAttribute('aria-haspopup','dialog');
  launch.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    e.preventDefault();
    video.pause();
    const img=page.querySelector('img');
    if(!img.getAttribute('src')) img.src=img.dataset.src;
    preview.showModal();
    setZoom(false);
  });
  $('#exit-preview').addEventListener('click',()=>preview.close());
  preview.addEventListener('click',e=>{if(e.target===preview) preview.close();});
  zoom.addEventListener('click',()=>setZoom(!page.classList.contains('zoom')));
  window.addEventListener('pagehide',()=>{video.pause();if(preview.open)preview.close();});
})();
