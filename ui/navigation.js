// Let one controller own each anchor click so the browser's native jump
// cannot finish the trip before the animation starts.
export function navigateToSection(id, scroller, updateHistory = true) {
  const target = document.getElementById(id);
  if (!target) return;
  if (updateHistory && location.hash !== '#' + id) history.pushState(null, '', location.pathname + location.search + '#' + id);
  const top = target.getBoundingClientRect().top;
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const destination = Math.min(document.documentElement.scrollHeight - innerHeight, Math.max(0, scrollY + top - margin));
  function focusTarget() {
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({preventScroll:true});
  }
  if (!scroller || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({top:destination, behavior:'instant'});
    focusTarget();
    return;
  }
  const distance = Math.abs(destination - scrollY);
  scroller.scrollTo(destination, {
    duration: Math.min(1.85, .75 + distance / 2500),
    easing: t => (1 - Math.cos(Math.PI * t)) / 2,
    onComplete: focusTarget
  });
}
