// Only configured external forms receive the selected public offer name.
// No submission endpoint or analytics collector runs on this static website.
(() => {
  const offer=new URLSearchParams(location.search).get('offer');
  if(!offer)return;
  document.querySelectorAll('[data-typeform],[data-typeform-link]').forEach(element=>{
    const url=new URL(element.getAttribute('src')||element.getAttribute('href'));
    url.hash=new URLSearchParams({requested_offer:offer}).toString();
    element.setAttribute(element.tagName==='IFRAME'?'src':'href',url.href);
  });
})();
