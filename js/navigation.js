export function initNavigation() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const sidebar = document.querySelector('.sidebar');
  const scrim = document.querySelector('#nav-scrim');
  const close = document.querySelector('.nav-close');
  sidebar.setAttribute('aria-hidden', String(matchMedia('(max-width: 767px)').matches));
  function setOpen(open) {
    sidebar.classList.toggle('open', open); scrim.hidden = !open; scrim.classList.toggle('open', open);
    document.body.classList.toggle('nav-open', open);
    sidebar.setAttribute('aria-hidden', String(!open && matchMedia('(max-width: 767px)').matches));
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if (open) close.focus(); else if (document.activeElement === close) toggle.focus();
  }
  toggle.addEventListener('click', () => setOpen(!sidebar.classList.contains('open')));
  close.addEventListener('click', () => setOpen(false));
  scrim.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && sidebar.classList.contains('open')) { setOpen(false); return; }
    if (event.key === 'Tab' && sidebar.classList.contains('open')) {
      const items = [...sidebar.querySelectorAll('a[href],button:not([disabled])')];
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    setOpen(false);
  }));
  window.addEventListener('resize', () => {
    if (!matchMedia('(max-width: 767px)').matches) {
      sidebar.setAttribute('aria-hidden', 'false'); sidebar.classList.remove('open'); scrim.hidden = true;
      scrim.classList.remove('open'); document.body.classList.remove('nav-open'); toggle.setAttribute('aria-expanded', 'false');
    } else if (!sidebar.classList.contains('open')) sidebar.setAttribute('aria-hidden', 'true');
  });
  const sections = [...document.querySelectorAll('main section[id]')];
  const links = [...nav.querySelectorAll('a')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      links.forEach(link => {
        const active = link.getAttribute('href') === `#${visible.target.id}`;
        if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
        link.classList.toggle('active', active);
      });
    }, { rootMargin: '-20% 0px -60% 0px', threshold: [0, .15, .4] });
    sections.forEach(section => observer.observe(section));
  }
}
