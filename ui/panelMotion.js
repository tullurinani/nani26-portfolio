export function closePanel(element, finish) {
  if (!element || !element.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finish();
    return;
  }
  if (element.dataset.closing) return;
  element.dataset.closing = 'true';
  const drawer = element.classList.contains('note-reader');
  const animation = element.animate([
    {opacity:1, transform:'none'},
    {opacity:0, transform:drawer ? 'translateX(2rem)' : 'translateY(.55rem)'}
  ], {duration:190, easing:'ease-in', fill:'forwards'});
  animation.onfinish = finish;
}
