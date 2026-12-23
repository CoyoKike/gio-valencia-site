/* press.html: smooth scroll and soft photo reveals */
(function(){
'use strict';
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
var top = document.getElementById('top'), lastY = 0;
addEventListener('scroll', function(){
  var y = scrollY;
  if (Math.abs(y - lastY) > 6) { top.classList.toggle('hide', y > 500 && y > lastY); lastY = y; }
}, { passive: true });
if (reduce || !window.gsap || !window.ScrollTrigger) return;
gsap.registerPlugin(ScrollTrigger);
if (window.Lenis) {
  var lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(function(t){ lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);
}
/* soft entrance, same as the cards on the home page */
gsap.from('.press-head h1', { y: 30, opacity: 0, duration: 1, ease: 'power3.out' });
gsap.fromTo('.press-head span', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut' });
gsap.set('.press-card', { opacity: 0, y: 50 });
gsap.set('.press-img img', { scale: 1.15 });
ScrollTrigger.batch('.press-card', { start: 'top 95%', once: true, onEnter: function(els){
  gsap.to(els, { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: 'power3.out' });
  gsap.to(els.map(function(e){ return e.querySelector('img'); }), { scale: 1, duration: 1.6, stagger: 0.12, ease: 'power3.out' });
} });
/* interview: fades in, then the video, its outline and the text drift at different speeds */
var band = document.querySelector('.press-video');
if (band) {
  var far = innerWidth > 900 ? 1 : 0.35, st = { trigger: band, start: 'top bottom', end: 'bottom top', scrub: true };
  gsap.from('.pv-frame video', { opacity: 0, scale: 0.94, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.pv-frame', start: 'top 80%', once: true } });
  gsap.from('.pv-txt > *', { opacity: 0, x: 40, duration: 1.1, stagger: 0.18, ease: 'power3.out', scrollTrigger: { trigger: '.pv-txt', start: 'top 85%', once: true } });
  gsap.fromTo('.pv-frame', { y: 60 * far }, { y: -60 * far, ease: 'none', scrollTrigger: st });
  gsap.fromTo('.pv-frame', { '--drift': 26 * far + 'px' }, { '--drift': -26 * far + 'px', ease: 'none', scrollTrigger: Object.assign({}, st) });
  gsap.fromTo('.pv-txt', { y: -50 * far }, { y: 50 * far, ease: 'none', scrollTrigger: Object.assign({}, st) });
}
addEventListener('load', function(){ ScrollTrigger.refresh(); });
})();
