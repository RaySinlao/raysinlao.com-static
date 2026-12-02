(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const disclosures = [];
  const entrances = new Set();

  // Show the mobile action between the hero and the final invitation/footer.
  const heroAction = document.querySelector('.immersive-primary');
  const stickyBar = document.querySelector('.home-page .mobile-cta');
  if (heroAction && stickyBar && 'IntersectionObserver' in window) {
    stickyBar.classList.add('sticky-ready');
    stickyBar.inert = true;
    stickyBar.setAttribute('aria-hidden', 'true');
    let heroPassed = false;
    const endings = new Map();
    function updateStickyBar() {
      const visible = heroPassed && ![...endings.values()].some(Boolean);
      stickyBar.classList.toggle('is-visible', visible);
      stickyBar.inert = !visible;
      stickyBar.setAttribute('aria-hidden', String(!visible));
    }
    new IntersectionObserver(([entry]) => {
      heroPassed = entry.boundingClientRect.bottom < 0;
      updateStickyBar();
    }).observe(heroAction);
    const endingObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => endings.set(entry.target, entry.isIntersecting));
      updateStickyBar();
    });
    document.querySelectorAll('.closing .button, .site-footer').forEach(element => {
      endings.set(element, false);
      endingObserver.observe(element);
    });
  }

  // Keep native details semantics and progressively enhance both directions.
  if (typeof Element.prototype.animate === 'function') {
    document.querySelectorAll('details').forEach(details => {
      const summary = details.querySelector(':scope > summary');
      if (!summary) return;
      const panel = document.createElement('div');
      panel.className = 'disclosure-panel';
      const content = document.createElement('div');
      content.className = 'disclosure-content';
      [...details.childNodes].forEach(node => { if (node !== summary) content.append(node); });
      panel.append(content);
      details.append(panel);
      const icon = document.createElement('span');
      icon.className = 'disclosure-icon';
      icon.setAttribute('aria-hidden', 'true');
      summary.append(icon);
      details.classList.add('motion-details');

      let expanded = details.open;
      let heightAnimation = null;
      let contentAnimation = null;
      details.dataset.expanded = String(expanded);
      panel.inert = !expanded;

      function settle() {
        heightAnimation?.cancel();
        contentAnimation?.cancel();
        heightAnimation = contentAnimation = null;
        details.open = expanded;
        details.dataset.expanded = String(expanded);
        details.style.height = '';
        details.classList.remove('is-animating');
        panel.inert = !expanded;
      }

      function toggle(next) {
        const startHeight = details.getBoundingClientRect().height;
        const wasOpen = details.open;
        const opacity = wasOpen ? getComputedStyle(panel).opacity : '0';
        const transform = wasOpen ? getComputedStyle(panel).transform : 'translateY(-5px)';
        expanded = next;
        if (preference.matches) { settle(); return; }
        heightAnimation?.cancel();
        contentAnimation?.cancel();
        details.style.height = `${startHeight}px`;
        details.classList.add('is-animating');
        details.open = true;
        details.dataset.expanded = String(expanded);
        panel.inert = !expanded;

        const style = getComputedStyle(details);
        const borders = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
        const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
        details.style.height = 'auto';
        const naturalHeight = details.getBoundingClientRect().height;
        details.style.height = `${startHeight}px`;
        const endHeight = expanded
          ? naturalHeight
          : summary.getBoundingClientRect().height + borders + padding;
        const duration = Math.min(420, Math.max(240, Math.abs(endHeight - startHeight) * 0.45 + 200));
        const animation = details.animate(
          { height: [`${startHeight}px`, `${endHeight}px`] },
          { duration, easing, fill: 'forwards' }
        );
        heightAnimation = animation;
        contentAnimation = panel.animate(
          { opacity: [opacity, expanded ? 1 : 0], transform: [transform === 'none' ? 'translateY(0)' : transform, expanded ? 'translateY(0)' : 'translateY(-5px)'] },
          { duration: duration * 0.8, easing, fill: 'forwards' }
        );
        animation.onfinish = () => { if (heightAnimation === animation) settle(); };
      }

      summary.addEventListener('click', event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        toggle(!expanded);
      });
      details.addEventListener('toggle', () => {
        if (heightAnimation) return;
        expanded = details.open;
        details.dataset.expanded = String(expanded);
        panel.inert = !expanded;
      });
      disclosures.push(settle);
    });
  }

  function enter(element, delay = 0, initiallyVisible = false) {
    element.classList.remove('reveal-pending');
    if (preference.matches || typeof element.animate !== 'function') return;
    const animation = element.animate(
      { opacity: [initiallyVisible ? 0.7 : 0, 1], transform: ['translateY(14px)', 'translateY(0)'] },
      { duration: 540, delay, easing, fill: 'backwards' }
    );
    entrances.add(animation);
    animation.onfinish = animation.oncancel = () => entrances.delete(animation);
  }

  const menu = document.querySelector('.hero-menu');
  if (menu) {
    const summary = menu.querySelector('summary');
    const menuOpen = () => menu.dataset.expanded === 'true' || (!menu.classList.contains('motion-details') && menu.open);
    document.addEventListener('click', event => {
      if (menuOpen() && (!menu.contains(event.target) || event.target.closest('a'))) summary.click();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menuOpen()) {
        summary.click();
        summary.focus({ preventScroll: true });
      }
    });
  }

  if (!preference.matches && 'IntersectionObserver' in window) {
    const targets = [...document.querySelectorAll('.immersive-content, .hero-heading, .hero-intro, .featured-quote, .section-heading, .case-card, .testimonial-card, .expertise-grid > div, .help-topic, .next-grid > li, .story-grid > figure, .story-grid > div, .idea-grid > *, .faq-list > details')];
    const observer = new IntersectionObserver(entries => {
      let stagger = 0;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        enter(entry.target, Math.min(stagger++ * 55, 110));
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
    targets.forEach((element, index) => {
      if (element.getBoundingClientRect().top < innerHeight - 24) enter(element, Math.min(index * 55, 110), true);
      else { element.classList.add('reveal-pending'); observer.observe(element); }
    });
    document.addEventListener('focusin', event => {
      const pending = event.target.closest('.reveal-pending');
      if (pending) { observer.unobserve(pending); pending.classList.remove('reveal-pending'); }
    });
    preference.addEventListener('change', () => {
      if (!preference.matches) return;
      observer.disconnect();
      targets.forEach(element => element.classList.remove('reveal-pending'));
    });
  }

  const form = document.querySelector('[data-application]');
  if (form) {
    const observer = new MutationObserver(records => {
      records.forEach(record => { if (!record.target.hidden) enter(record.target); });
    });
    form.querySelectorAll('[data-step], [data-offer-summary]').forEach(element => {
      observer.observe(element, { attributes: true, attributeFilter: ['hidden'] });
    });
  }

  preference.addEventListener('change', () => {
    if (!preference.matches) return;
    disclosures.forEach(settle => settle());
    [...entrances].forEach(animation => animation.cancel());
  });
})();
