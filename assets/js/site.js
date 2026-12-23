(function portfolio() {
  'use strict';

  const projects = [
    {
      path: 'efx.html', title: 'ASME EFx robot', field: 'Robotics & manufacturing',
      photo: 'project-2.png', alt: 'The waste-collection robot on its tracks at EFx',
      intro: 'I led manufacturing and assembly for our waste-collection robot. Our team placed third nationally at EFx.'
    },
    {
      path: 'research.html', title: 'Metal 3D printing', field: 'S.H.A.P.E. Lab',
      photo: 'lpbf-machine-illustration.png', alt: 'Illustration of a laser powder bed fusion machine',
      intro: 'I used high-speed X-ray images to track droplets of molten metal and study how bronze and stainless steel mix during printing.'
    },
    {
      path: 'reaction-wheel.html', title: 'Reaction wheel', field: 'Mechatronics & controls',
      photo: 'project-9.jpg', alt: 'Blue reaction-wheel prototype on its stand',
      intro: 'I built a balancing platform that senses its tilt and changes the speed of a reaction wheel to bring itself upright.'
    },
    {
      path: 'emch-213.html', title: '3D-printed beam tests', field: 'EMCH 213 Honors Option',
      photo: 'emch-213/bars.jpg', alt: 'Black PLA, white ABS and orange TPU bars after testing',
      intro: 'Which filament would I use for a shaft mount? I printed three beams and measured the force each carried as it bent.'
    },
    {
      path: 'prism.html', title: 'Prism', field: 'HackPSU · Research track',
      photo: 'app-home.jpg', alt: 'Prism’s multilingual search interface with a globe',
      intro: 'Our five-person team built a search tool that looks for research across 18 languages and shows the evidence behind each match.'
    }
  ];
  const nav = document.querySelector('.site-nav');
  const onHome = document.body.classList.contains('home');
  const current = projects.findIndex(p => location.pathname.endsWith('/' + p.path));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const num = n => String(n).padStart(2, '0');
  const wrap = (i, count = projects.length) => (i + count) % count;
  const asset = p => 'assets/images/' + p.photo;
  const picture = p => `<img src="${asset(p)}" alt="${p.alt}" loading="lazy">`;
  if (onHome) {
    nav.querySelectorAll('a[href^="index.html#"]').forEach(a => a.setAttribute('href', a.hash));
  }
  const icon = {
    next: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
    prev: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    open: '<path d="M5 19 19 5M5 5h14v14"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
    expand: '<path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5"/>',
    up: '<path d="M12 20V4m-7 7 7-7 7 7"/>'
  };
  const svg = key => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icon[key]}</svg>`;
  const round = (key, name) => `<button type="button" class="round ${key}" aria-label="${name}">${svg(key)}</button>`;

  // Keep the underlying links usable while photos and transitions load.
  function animate(node, frames, duration = 350) {
    if (!reduced.matches && node.animate) {
      node.getAnimations().forEach(a => a.cancel());
      node.animate(frames, { duration, easing: 'cubic-bezier(.2,.72,.2,1)' });
    }
  }
  function swapPhoto(link, index, direction) {
    const p = projects[index];
    link.href = p.path;
    link.dataset.project = index;
    const img = link.querySelector('img');
    img.src = asset(p);
    img.alt = p.alt;
    animate(img, [
      { clipPath: `inset(0 ${direction > 0 ? '85% 0 0' : '0 0 85%'})`, transform: 'scale(1.06)' },
      { clipPath: 'inset(0)', transform: 'scale(1)' }
    ], 450);
  }
  function browse(node, change, vertical = false) {
    node.querySelector('.prev')?.addEventListener('click', () => change(-1));
    node.querySelector('.next')?.addEventListener('click', () => change(1));
    node.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const back = e.key === 'ArrowLeft' || (vertical && e.key === 'ArrowUp');
      if (!back && e.key !== 'ArrowRight' && !(vertical && e.key === 'ArrowDown')) return;
      e.preventDefault();
      change(back ? -1 : 1);
    });
    let start;
    node.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive: true});
    node.addEventListener('touchend', e => {
      if (!start || node.classList.contains('zoomed')) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5)) change(dx < 0 ? 1 : -1);
    }, {passive: true});
  }

  const showcase = document.querySelector('.showcase');
  let featured = 0;
  if (showcase) {
    const photo = showcase.querySelector('a');
    photo.dataset.project = 0;
    photo.querySelector('.photo-title').setAttribute('aria-live', 'polite');
    photo.insertAdjacentHTML('beforeend', `<span class="open-mark">${svg('open')}</span>`);
    showcase.insertAdjacentHTML('beforeend', `
      <div class="showcase-controls">
        <div class="thumbs">${projects.map((p, i) => `<button type="button" aria-label="Show ${p.title}" aria-pressed="${i === 0}" data-project="${i}"><img src="${asset(p)}" alt="" loading="lazy"></button>`).join('')}</div>
        <div class="arrow-pair">${round('prev','Previous project')}${round('next','Next project')}</div>
      </div>`);
    const thumbs = [...showcase.querySelectorAll('.thumbs button')];
    function show(next, direction) {
      if (next === featured) return;
      thumbs[featured].setAttribute('aria-pressed', 'false');
      featured = next;
      thumbs[featured].setAttribute('aria-pressed', 'true');
      swapPhoto(photo, featured, direction);
      photo.querySelector('small').textContent = `${num(featured + 1)} / ${num(projects.length)}`;
      photo.querySelector('strong').textContent = projects[featured].title;
      animate(photo.querySelector('.photo-title'), [{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}]);
    }
    thumbs.forEach((button, i) => button.addEventListener('click', () => show(i, i - featured)));
    browse(showcase, dir => {
      show(wrap(featured + dir), dir);
      if (thumbs.includes(document.activeElement)) thumbs[featured].focus({preventScroll: true});
    });
  }

  // Native dialogs provide the focus trap, Escape key and focus return.
  function prepare(dialog) {
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target === dialog) dialog.close();
    });
    window.addEventListener('pagehide', () => { if (dialog.open) dialog.close(); });
  }
  function projectIndex() {
    const trigger = document.createElement('button');
    trigger.className = 'index-button';
    trigger.type = 'button';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.innerHTML = `${svg('grid')}<span>Project index</span><span>Menu</span>`;
    nav.append(trigger);
    nav.classList.add('enhanced');
    const modal = document.createElement('dialog');
    modal.className = 'project-index';
    modal.setAttribute('aria-labelledby', 'index-title');
    modal.innerHTML = `
      <div class="index-inner">
        <div class="dialog-head"><h2 id="index-title">Project index</h2>${round('close','Close project index')}</div>
        <div class="index-content">
          <div class="index-list">${projects.map((p, i) => `
            <a href="${p.path}" data-project="${i}" ${current===i?'aria-current="page"':''}>
              <span>${num(i+1)}</span><img src="${asset(p)}" alt="" loading="lazy">
              <span><strong>${p.title}</strong><small>${p.field}</small></span>${svg('open')}
            </a>`).join('')}
          </div>
          <div class="index-preview">
            <a class="preview-image" href="">${picture(projects[0])}</a>
            <div class="preview-body">
              <div aria-live="polite"><div class="meta"></div><h3></h3><p></p></div>
              <div class="preview-actions"><a class="button" href="">Open project ${svg('open')}</a>
              <div class="arrow-pair">${round('prev','Preview previous project')}${round('next','Preview next project')}</div></div>
            </div>
          </div>
        </div>
        <div class="mobile-links">${nav.querySelector('.links').innerHTML}</div>
      </div>`;
    document.body.append(modal);
    prepare(modal);
    const rows = [...modal.querySelectorAll('.index-list a')];
    const preview = modal.querySelector('.index-preview');
    let selected = -1;
    function select(i, dir) {
      if (selected === i) return;
      const p = projects[i];
      rows[selected]?.classList.remove('selected');
      rows[i].classList.add('selected');
      swapPhoto(preview.querySelector('.preview-image'), i, dir || i - selected);
      preview.querySelector('.meta').textContent = `${num(i+1)} / ${p.field}`;
      preview.querySelector('h3').textContent = p.title;
      preview.querySelector('p').textContent = p.intro;
      preview.querySelector('.button').href = p.path;
      selected = i;
    }
    function open(i, quick = false) {
      modal.classList.toggle('quick', quick);
      modal.querySelector('h2').textContent = quick ? 'Quick look' : 'Project index';
      select(i);
      modal.showModal();
      modal.scrollTop = 0;
    }
    rows.forEach((row, i) => {
      row.addEventListener('pointermove', e => {
        if (e.pointerType === 'mouse') select(i);
      });
      row.addEventListener('focus', () => select(i));
    });
    browse(modal, dir => {
      select(wrap(selected + dir), dir);
      if (rows.includes(document.activeElement) || getComputedStyle(preview).display === 'none') rows[selected].focus();
    }, true);
    modal.addEventListener('click', e => {
      if (e.target.closest('a') && !e.ctrlKey && !e.metaKey) modal.close();
    });
    trigger.addEventListener('click', () => open(current < 0 ? featured : current));
    document.querySelectorAll('.project-image').forEach(link => {
      const i = projects.findIndex(p => p.path === link.getAttribute('href'));
      if (i < 0) return;
      const frame = document.createElement('div');
      frame.className = 'project-frame';
      link.before(frame);
      frame.append(link);
      const quick = document.createElement('button');
      quick.type = 'button';
      quick.className = 'quick-button';
      quick.setAttribute('aria-label', `Quick look at ${projects[i].title}`);
      quick.setAttribute('aria-haspopup', 'dialog');
      quick.innerHTML = `${svg('expand')} Quick look`;
      quick.addEventListener('click', () => open(i, true));
      frame.append(quick);
    });
    document.querySelectorAll('.more-work a[href="index.html#work"]').forEach(a => {
      a.insertAdjacentHTML('afterend', `<button type="button" class="button light" aria-haspopup="dialog">Project index ${svg('grid')}</button>`);
      a.nextElementSibling.addEventListener('click', () => open(current));
    });
  }

  function lightbox() {
    const viewers = [...document.querySelectorAll('button.viewer')].filter(b => b.querySelector('img'));
    const dialog = document.querySelector('#lightbox');
    if (!dialog || !viewers.length) return;
    dialog.setAttribute('aria-label', 'Photo viewer');
    dialog.innerHTML = `<div class="lightbox-inner">
      <div class="dialog-head"><span class="meta"></span>${round('close', 'Close viewer')}</div>
      <div class="photo-stage"><button class="zoom-photo" type="button" aria-label="Zoom in" aria-pressed="false"><img alt=""></button></div>
      <div class="photo-info"><p aria-live="polite"></p>${viewers.length > 1 ? `<div class="arrow-pair">${round('prev','Previous image')}${round('next','Next image')}</div>` : ''}</div>
    </div>`;
    prepare(dialog);
    const image = dialog.querySelector('img');
    const zoom = dialog.querySelector('.zoom-photo');
    const stage = dialog.querySelector('.photo-stage');
    let active;
    function magnify(on, event) {
      const box = image.getBoundingClientRect();
      const x = event?.detail ? (event.clientX - box.left) / box.width : .5;
      const y = event?.detail ? (event.clientY - box.top) / box.height : .5;
      dialog.classList.toggle('zoomed', on);
      zoom.setAttribute('aria-pressed', String(on));
      zoom.setAttribute('aria-label', on ? 'Zoom out' : 'Zoom in');
      if (on) {
        stage.scrollLeft = x * image.clientWidth - stage.clientWidth / 2;
        stage.scrollTop = y * image.clientHeight - stage.clientHeight / 2;
      }
    }
    zoom.addEventListener('click', e => magnify(!dialog.classList.contains('zoomed'), e));
    function render(i) {
      active = i;
      magnify(false);
      const source = viewers[i].querySelector('img');
      image.src = source.currentSrc || source.src;
      image.alt = source.alt;
      dialog.querySelector('.meta').textContent = `${num(i+1)} / ${num(viewers.length)}`;
      dialog.querySelector('p').textContent = source.alt;
      animate(image, [{opacity: .35, transform:'scale(.975)'}, {opacity: 1, transform:'none'}]);
    }
    viewers.forEach((button, i) => {
      button.setAttribute('aria-haspopup', 'dialog');
      button.addEventListener('click', () => {
        render(i);
        dialog.showModal();
      });
    });
    if (viewers.length > 1) browse(dialog, dir => render(wrap(active + dir, viewers.length)));
  }

  if (window.HTMLDialogElement?.prototype.showModal) {
    if (nav) projectIndex();
    lightbox();
  }
  const more = document.querySelector('.more-work');
  if (current >= 0 && more) {
    const next = projects[wrap(current+1)];
    more.insertAdjacentHTML('beforebegin', `<a class="next-case" href="${next.path}" data-project="${wrap(current+1)}">
      ${picture(next)}<span><small class="meta">Next project</small><strong>${next.title}</strong></span>${svg('next')}</a>`);
  }

  if (nav) {
    const bar = document.createElement('div');
    bar.className = 'reading-progress';
    nav.append(bar);
    const top = document.createElement('a');
    top.className = 'to-top';
    top.href = '#main';
    top.setAttribute('aria-label', 'Back to top');
    top.innerHTML = svg('up');
    document.body.append(top);
    const links = [...nav.querySelectorAll('.links a')];
    const sections = onHome ? links.filter(l => l.hash).map(l => [l,document.querySelector(l.hash)]) : [];
    if (!onHome) {
      const page = links.find(l => location.pathname.endsWith('/resume.html') ? !l.hash : l.hash === (current===4 ? '#hackathons' : '#work'));
      page?.classList.add('here');
    }
    let queued = false;
    function update() {
      queued = false;
      const height = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${height > 0 ? Math.min(1,Math.max(0,scrollY / height)) : 0})`;
      top.classList.toggle('shown', scrollY > innerHeight);
      if (sections.length) {
        const here = sections.filter(([,el]) => el && el.getBoundingClientRect().top < innerHeight * .4).pop();
        const target = scrollY >= height - 8 ? sections.at(-1)[0] : here?.[0];
        for (const link of links) link.classList.toggle('here', link === target);
      }
    }
    function schedule() {
      if (!queued) { queued = true; requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    update();
  }
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveal.unobserve(entry.target);
        animate(entry.target, [{opacity:.25, transform:'translateY(12px)'}, {opacity:1, transform:'none'}], 440);
      }
    });
    document.querySelectorAll('.project, .next-case, .fixture-grid figure, .contact, .principle').forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) reveal.observe(el);
    });
  }
  document.querySelectorAll('video').forEach(video => {
    video.addEventListener('error', () => {
      if (video.nextElementSibling?.classList.contains('video-error')) return;
      const note = document.createElement('p');
      note.className = 'video-error';
      note.textContent = 'Playback could not start. ';
      const link = document.createElement('a');
      link.href = video.querySelector('source')?.src || video.currentSrc;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'Open the MP4 directly ↗';
      note.append(link);
      video.after(note);
    });
  });
})();
