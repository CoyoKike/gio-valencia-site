/* Vote Gio Valencia: the same sign + Orange Line intro as the home page, for other pages (bio.html).
   Copied from the loader part of site.js; keep the two in step. */
(function(){
'use strict';
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s, r){ return (r || document).querySelector(s); }
function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
var html = document.documentElement, loader = $('#loader'), sign = $('.sign');
if (!loader || !window.gsap) { html.classList.remove('loading'); if (loader) loader.hidden = true; return; }
scrollTo(0, 0);
function block(e){ if (html.classList.contains('loading')) e.preventDefault(); }
['wheel', 'touchmove'].forEach(function(t){ addEventListener(t, block, { passive: false }); });
function start(){ html.classList.remove('loading'); scrollTo(0, 0); }
function box(a, b){ var r1 = a.getBoundingClientRect(), r2 = b.getBoundingClientRect(); return { left: r1.left, top: Math.min(r1.top, r2.top), width: r2.right - r1.left, height: Math.max(r1.bottom, r2.bottom) - Math.min(r1.top, r2.top) }; }
function liftPhone(){
  gsap.timeline({ onComplete: function(){ loader.remove(); } })
    .to('.sign-art, #signCursor', { opacity: 0, duration: 0.35, ease: 'power2.in' }, 0)
    .to(sign, { y: -40, duration: 0.5, ease: 'power2.in' }, 0.1)
    .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut' }, 0.35)
    .to(sign, { y: -innerHeight * 0.6, opacity: 0, duration: 1.0, ease: 'expo.inOut' }, 0.4)
    .add(start, 0.75);
}
function lift(){
  if (innerWidth <= 700 || reduce) return liftPhone();
  var brand = $('.brand'), from = box($('.sign-vote'), $('.sign-name'));
  gsap.set(brand, { opacity: 0 });
  var to = box($('.brand-vote'), $('.brand-name'));
  var fly = $('.sign-top').cloneNode(true);   // the sign's name flies into the header logo
  fly.className = 'sign-top sign-fly';
  fly.style.cssText = 'left:' + from.left + 'px;top:' + from.top + 'px;width:' + from.width + 'px;height:' + from.height + 'px;justify-content:flex-start;color:#1d3c95';
  $$('span', fly).forEach(function(s){ s.style.opacity = 1; });
  document.body.appendChild(fly);
  gsap.set('.sign-top', { opacity: 0 });
  gsap.timeline({ onComplete: function(){ loader.remove(); fly.remove(); } })
    .to('.sign-art, .sign-sub, .sign-frame, #signCursor', { opacity: 0, y: 10, duration: 0.45, ease: 'power2.in' }, 0)
    .to(sign, { scale: 1.03, opacity: 0, duration: 0.9, ease: 'power3.in' }, 0.15)
    .to(fly, { x: to.left - from.left, y: to.top - from.top, scale: to.width / from.width, duration: 1.25, ease: 'expo.inOut' }, 0.2)
    .to(loader, { opacity: 0, duration: 1, ease: 'power2.inOut' }, 0.55)
    .add(start, 0.75)
    .to(brand, { opacity: 1, duration: 0.3 }, 1.35)
    .to(fly, { opacity: 0, duration: 0.25 }, 1.4);
}
var heroImg = $('.bio-hero img');
function ready(){ return heroImg.complete && (!document.fonts || document.fonts.status === 'loaded'); }

if (reduce) { setTimeout(lift, 600); } else {
  // zoomed in on Cathy's city while the Orange Line rides through it; then zoom out, the riding
  // train fades and the train in the lower part of the banner appears. Transforms only, so it stays smooth.
  var city = $('#signArt .banner-art'), inner = $('#signArt .art-inner'), ride = $('#signArt .ride-train'), lower = $('#signArt .bottom-train'), wrap = $('#signArt');
  var T0 = 1.5, RIDE = 7.5, S = innerWidth <= 700 ? 5 : 2.4;
  var tl = gsap.timeline({ delay: 0.2, onComplete: function wait(){ if (ready()) setTimeout(lift, 400); else setTimeout(wait, 150); } });
  tl.fromTo(sign, { y: 50, opacity: 0, rotateX: 8, transformPerspective: 1200 }, { y: 0, opacity: 1, rotateX: 0, duration: 1.1, ease: 'expo.out' })
    .to('.f1 rect', { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 0.2)
    .to('.f2 rect', { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 0.35)
    .fromTo('.sign-vote', { opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.45, ease: 'power2.inOut' }, 0.6)
    .fromTo('.sign-name', { opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power3.inOut' }, 0.8)
    .fromTo('.sign-sub', { y: 16, opacity: 0, letterSpacing: '.2em' }, { y: 0, opacity: 1, letterSpacing: '.05em', duration: 0.8, ease: 'power3.out' }, 1.3);
  var W = wrap.clientWidth, H = inner.getBoundingClientRect().height, rw = ride.getBoundingClientRect().width || W * 0.14925;
  wrap.style.overflow = 'hidden'; wrap.style.height = Math.min(H * S, innerHeight * 0.42) + 'px';
  var view = parseFloat(wrap.style.height), yShift = -(H * S - view) * 0.55;   // keep the ground line in view
  gsap.set(inner, { scale: S, x: 0, y: yShift });
  gsap.set(ride, { x: -rw }); city.style.clipPath = 'inset(0 100% 0 0)';
  var pos = { t: 0 };
  function follow(){
    var tx = -rw + pos.t * (W + rw);                       // train position along the city (unzoomed px)
    gsap.set(ride, { x: tx });
    city.style.clipPath = 'inset(0 ' + Math.max(0, 100 - (tx + rw) / W * 100) + '% 0 0)';   // the city appears as the train goes by
    var cx = (tx + rw * 0.6) * S;                          // keep the train a little right of center
    gsap.set(inner, { x: Math.max(W - W * S, Math.min(0, W * 0.45 - cx)) });
  }
  tl.to(pos, { t: 1, duration: RIDE, ease: 'power1.inOut', onUpdate: follow }, T0)
    .set(city, { clipPath: 'inset(0 0% 0 0)' }, T0 + RIDE)
    .to(ride, { opacity: 0, duration: 0.6, ease: 'power1.out' }, T0 + RIDE - 0.5)
    .to(lower, { opacity: 1, duration: 0.6, ease: 'power1.out' }, T0 + RIDE + 0.5);
  if (innerWidth <= 700) {   // phones: the full banner is too thin, so it ends on a piece of it (neighborhoods to the Pru, with the train)
    var P = 2400 / 1078;
    tl.to(wrap, { height: H * P, duration: 1.2, ease: 'power3.inOut' }, T0 + RIDE - 0.3)
      .to(inner, { scale: P, x: 0, y: 0, duration: 1.2, ease: 'power3.inOut' }, T0 + RIDE - 0.3);
  } else {
    tl.to(wrap, { height: H, duration: 1.2, ease: 'power3.inOut' }, T0 + RIDE - 0.3)
      .to(inner, { scale: 1, x: 0, y: 0, duration: 1.2, ease: 'power3.inOut' }, T0 + RIDE - 0.3);
  }
}
loader.addEventListener('click', function(){ if (tl && tl.isActive()) tl.progress(1); });
})();
