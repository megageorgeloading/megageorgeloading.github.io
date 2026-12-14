(() => {
  const sections = [...document.querySelectorAll('main > section')];
  const details = document.querySelector('.project-details');
  const articles = [...details.querySelectorAll('article')];
  const logo = document.querySelector('.site-logo');
  const links = [...document.querySelectorAll('.site-header nav a')];
  const toggle = document.querySelector('.menu-toggle');
  const header = document.querySelector('.site-header');
  const mobile = matchMedia("(max-width: 600px)");
  const mobileTitle = document.querySelector(".mobile-section-title");
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let lastScroll = 0;
  let hiddenDistance = 0;
  function scrollPosition() {
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    return Math.max(0, Math.min(max, window.scrollY));
  }
  function resetHeader() {
    hiddenDistance = 0;
    lastScroll = scrollPosition();
    header.style.removeProperty('--header-offset');
    header.style.removeProperty('--header-opacity');
  }
  function setMenu(open) {
    if (open) resetHeader();
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    header.classList.toggle('menu-open', open);
  }
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  const card = document.querySelector('#contact-card');
  let cardScroll = 0;
  function openCard() {
    if (card.open) return;
    cardScroll = window.scrollY;
    setMenu(false);
    card.showModal();
  }
  function closeCard() { if (card.open) card.close(); }
  card.querySelector('.contact-card-close').addEventListener('click', closeCard);
  card.addEventListener('close', () => {
    if (location.hash === '#contacto' && mobile.matches) { location.replace('#inicio'); return; }
    window.scrollTo(0,cardScroll); resetHeader();
    toggle.focus({preventScroll:true});
  });
  links.forEach(link => link.addEventListener('click', e => {
    if (mobile.matches && link.hash === '#contacto') { e.preventDefault(); openCard(); }
    else setMenu(false);
  }));
  document.addEventListener('click', e => {
    if (toggle.getAttribute('aria-expanded') === 'true' && !header.contains(e.target)) {
      setMenu(false);
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  function route() {
    setMenu(false);
    const requested = location.hash.slice(1) || 'inicio';
    const directCard = mobile.matches && requested === 'contacto';
    const id = directCard ? 'inicio' : requested;
    const article = articles.find(a => a.id === id);
    const section = sections.find(s => s.id === id) || sections[0];
    sections.forEach(s => s.hidden = !!article || s !== section);
    details.hidden = !article;
    articles.forEach(a => a.hidden = a !== article);
    const active = article ? 'proyectos' : section.id;
    header.dataset.section = active;
    mobileTitle.textContent = active === 'inicio' ? '' : ({perfil:'/perfil',proyectos:'/proyectos',formacion:'/formación',contacto:'/contacto'})[active];
    resetHeader();
    links.forEach(a => a.hash === '#' + active ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
    if (active === 'inicio') { logo.removeAttribute('href'); logo.setAttribute('aria-disabled','true'); logo.setAttribute('tabindex','-1'); }
    else { logo.href = '#inicio'; logo.removeAttribute('aria-disabled'); logo.removeAttribute('tabindex'); }
    const target = article || section;
    target.classList.remove('page-enter'); void target.offsetWidth; target.classList.add('page-enter');
    window.scrollTo(0,0);
    resetHeader();
    if (directCard) openCard();
  }
  window.addEventListener('hashchange', route);
  route();
  window.addEventListener('scroll', () => {
    const y = scrollPosition();
    if (!mobile.matches || reducedMotion.matches || header.dataset.section === 'inicio' || header.classList.contains('menu-open') || header.querySelector(':focus-visible') || y === 0) {
      resetHeader();
      return;
    }
    const height = header.offsetHeight;
    if (!height) return;
    hiddenDistance = Math.max(0, Math.min(height, hiddenDistance + y - lastScroll));
    lastScroll = y;
    header.style.setProperty('--header-offset', `${-hiddenDistance}px`);
    header.style.setProperty('--header-opacity', String(1 - hiddenDistance / height));
  }, {passive:true});
  header.addEventListener('focusin', resetHeader);
  header.addEventListener('focusout', () => { lastScroll = scrollPosition(); });
  mobile.addEventListener('change', () => { if (!mobile.matches && card.open) { closeCard(); location.hash = 'contacto'; } else if (mobile.matches && location.hash === '#contacto') route(); setMenu(false); resetHeader(); });
  reducedMotion.addEventListener('change', resetHeader);
  window.addEventListener('resize', resetHeader);
  const trigger = document.querySelector('.video-trigger');
  trigger.addEventListener('click', e => {
    e.preventDefault();
    const dialog = document.createElement('dialog');
    dialog.style.cssText = 'width:min(90vw,1000px);padding:1rem;border:0;background:#fff';
    const close = document.createElement('button'); close.textContent = 'Cerrar'; close.type = 'button';
    const video = document.createElement('video'); video.src = trigger.href; video.controls = true; video.setAttribute('controlslist', 'nodownload'); video.style.width = '100%';
    dialog.append(close,video); document.body.append(dialog);
    close.onclick = () => dialog.close();
    dialog.addEventListener('close', () => { video.pause(); dialog.remove(); trigger.focus({preventScroll:true}); });
    dialog.showModal();
    const tablet = matchMedia('(min-width: 601px) and (max-width: 850px), (min-width: 601px) and (max-width: 1023px) and (pointer: coarse)').matches;
    if (tablet) {
      let entered = false;
      const unlock = () => { try { screen.orientation?.unlock?.(); } catch (_) {} };
      const onFullscreen = () => {
        if (document.fullscreenElement === video) entered = true;
        else if (entered && dialog.open) dialog.close();
      };
      document.addEventListener('fullscreenchange', onFullscreen);
      video.addEventListener('webkitendfullscreen', () => { if (dialog.open) dialog.close(); });
      dialog.addEventListener('close', () => {
        document.removeEventListener('fullscreenchange', onFullscreen);
        if (document.fullscreenElement === video) document.exitFullscreen().catch(()=>{});
        unlock();
      });
      const nativeFullscreen = () => {
        if (!dialog.open || !video.webkitEnterFullscreen) return;
        try { video.webkitEnterFullscreen(); } catch (_) {}
      };
      if (video.requestFullscreen) {
        video.requestFullscreen().then(() => {
          if (dialog.open && screen.orientation?.lock) screen.orientation.lock('landscape').catch(()=>{});
        }).catch(nativeFullscreen);
      } else if (video.readyState >= 1) nativeFullscreen();
      else video.addEventListener('loadedmetadata', nativeFullscreen, {once:true});
    }
    video.play().catch(()=>{});
  });
})();

// Móvil 07 — aviso temporal de LinkedIn
(() => {
  const button = document.querySelector('.contact-card-linkedin');
  if (!button) return;
  const close = () => button.setAttribute('aria-expanded', 'false');
  button.addEventListener('click', () => button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true')));
  document.addEventListener('click', e => { if (!button.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  window.addEventListener('hashchange', close);
})();
