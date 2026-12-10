// Attribution is limited to known link placements; no visitor ID or separate collector.
(() => {
  const placements = new Set(['hero','page-nav','help','work','closing','sticky','menu','about','contact','linkedin','youtube','x']);
  const requested = new URLSearchParams(location.search).get('from');
  const entryPoint = placements.has(requested) ? requested : 'direct';
  document.querySelectorAll('[data-typeform]').forEach(frame => {
    const url = new URL(frame.dataset.typeformSrc);
    url.hash = new URLSearchParams({entry_point:entryPoint}).toString();
    // Set the source once, so attribution does not cause a second form load.
    frame.src = url.href;
  });
  document.querySelectorAll('[data-typeform-link]').forEach(link => {
    const url = new URL(link.href);
    url.hash = new URLSearchParams({entry_point:entryPoint}).toString();
    link.href = url.href;
  });
})();
