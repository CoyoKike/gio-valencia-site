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
/* reveals: every element fades in when it comes on screen and out when it leaves, scrolling down or up */
var wide = innerWidth > 900, far = wide ? 1 : 0.35;
function reveal(el, off, on, delay, trig){
  gsap.set(el, off(1));
  function show(){ gsap.to(el, Object.assign({ duration: 1, delay: delay || 0, ease: 'power3.out', overwrite: true }, on)); }
  function hide(dir){ gsap.to(el, Object.assign({ duration: 0.45, ease: 'power2.in', overwrite: true }, off(dir))); }
  ScrollTrigger.create({ trigger: trig || el, start: 'top 94%', end: 'bottom 9%',
    onEnter: function(){ gsap.set(el, off(1)); show(); }, onEnterBack: function(){ gsap.set(el, off(-1)); show(); },
    onLeave: function(){ hide(-1); }, onLeaveBack: function(){ hide(1); } });
}
/* drift: moves with the scroll both ways */
function drift(el, trig, from, to){ gsap.fromTo(el, from, Object.assign({ ease: 'none', scrollTrigger: { trigger: trig, start: 'top bottom', end: 'bottom top', scrub: true } }, to)); }
function all(q){ return Array.prototype.slice.call(document.querySelectorAll(q)); }

reveal('.press-head h1', function(d){ return { y: 50 * d, opacity: 0 }; }, { y: 0, opacity: 1 }, 0, '.press-head h1');
reveal('.press-head figure', function(d){ return { y: 50 * d, opacity: 0 }; }, { y: 0, opacity: 1 }, 0.1, '.press-head figure');
gsap.set('.press-head img', { scale: 1.12 });
drift('.press-head img', '.press-head', { yPercent: -5 }, { yPercent: 5 });
all('.press-card').forEach(function(c, i){
  reveal(c, function(d){ return { y: 60 * d, opacity: 0 }; }, { y: 0, opacity: 1 }, wide ? i * 0.12 : 0, c);
  var im = c.querySelector('.press-img img'); if (im.hasAttribute('data-still')) return; gsap.set(im, { scale: 1.16 });
  drift(im, c, { yPercent: -7 }, { yPercent: 7 });
});
if (document.querySelector('.press-video')) {
  reveal('.pv-frame video', function(){ return { scale: 0.94, opacity: 0 }; }, { scale: 1, opacity: 1 }, 0, '.pv-frame');
  all('.pv-txt > *').forEach(function(e, i){ reveal(e, function(){ return { x: 50, opacity: 0 }; }, { x: 0, opacity: 1 }, i * 0.14, e); });
  drift('.pv-frame', '.press-video', { y: 60 * far, '--drift': 26 * far + 'px' }, { y: -60 * far, '--drift': -26 * far + 'px' });
  drift('.pv-txt', '.press-video', { y: -50 * far }, { y: 50 * far });
}
addEventListener('load', function(){ ScrollTrigger.refresh(); });
})();
