(function(){
'use strict';
/* Campaign settings: paste the ActBlue link and the Google Form endpoints here once they exist. */
var SHEET = 'https://script.google.com/macros/s/AKfycby-WfxPSexWerlP3b-qNX4YQKjmZHv8Fkbj8wCtjteJgUdIZ6KxNgwnkp7Rzua-fmiK/exec';
var CONFIG = {
  actblue: 'https://secure.actblue.com/donate/gioforboston',          // e.g. https://secure.actblue.com/donate/gio-valencia  (?amount= is added)
  forms: { join: SHEET, news: SHEET, volunteer: SHEET, survey: SHEET },  // all go to the gio@ Google Sheet (Apps Script web app)
  site: 'https://gioforboston.com'
};

var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger);
function $(s, r){ return (r || document).querySelector(s); }
function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
var html = document.documentElement;
var T = window.GIO_T || function(k, fb){ return fb; };

/* smooth scroll */
var lenis = null;
if (!reduce && window.Lenis) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(function(t){ lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach(function(a){
  a.addEventListener('click', function(e){
    var id = a.getAttribute('href'); if (id.length < 2) return;
    var el = $(id); if (!el) return;
    e.preventDefault();
    var y = id === '#main' || id === '#top' ? 0 : -60;
    if (lenis) lenis.scrollTo(el, { offset: y }); else el.scrollIntoView({ behavior: 'smooth' });
  });
});

/* header hides on scroll down */
var top = $('#top'), lastY = 0;
addEventListener('scroll', function(){
  var y = scrollY;
  if (Math.abs(y - lastY) > 6) { top.classList.toggle('hide', y > 500 && y > lastY && !document.body.classList.contains('modal-open')); lastY = y; }
}, { passive: true });

/* reveal on scroll */
var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
$$('.rv').forEach(function(el){ io.observe(el); });

/* wide photo opens to full bleed */
if (!reduce && document.getElementById('wideFrame')) {
  gsap.fromTo('#wideFrame', { clipPath: 'inset(8% 8% 8% 8%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
    scrollTrigger: { trigger: '#wideFrame', start: 'top 85%', end: 'top top', scrub: true } });
  gsap.fromTo('#wideFrame img', { yPercent: -8, scale: 1.1 }, { yPercent: 6, scale: 1, ease: 'none',
    scrollTrigger: { trigger: '#wideFrame', start: 'top bottom', end: 'bottom top', scrub: true } });
}

/* ---------- motion: subtle depth on the hero, cards and About photos ---------- */
if (!reduce) {
  // hero: photo drifts and zooms slowly, copy lifts a little faster
  gsap.to('.hero-photo img', { yPercent: 12, scale: 1.12, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-panel', { y: -70, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // cards: photo wipes up from the bottom, one after another, then drifts inside its frame
  gsap.set('.pillar', { opacity: 0, y: 60 });
  gsap.set('.pillar-img', { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.set('.pillar-img img', { scale: 1.25 });
  ScrollTrigger.batch('.pillar', { start: 'top 85%', once: true, onEnter: function(els){
    var imgs = els.map(function(e){ return e.querySelector('.pillar-img'); });
    gsap.timeline()
      .to(els, { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: 'power3.out' }, 0)
      .to(imgs, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, stagger: 0.12, ease: 'expo.inOut' }, 0.1)
      .to(imgs.map(function(i){ return i.querySelector('img'); }), { scale: 1.08, duration: 1.6, stagger: 0.12, ease: 'power3.out' }, 0.1);
  } });
  $$('.pillar-img').forEach(function(box){
    gsap.fromTo(box.querySelector('img'), { yPercent: -5 }, { yPercent: 5, ease: 'none',
      scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // your voice: photo wipes open, zooms out with scroll, drifts with the mouse; title rises after
  var vm = $('.voice-media'), vimg = $('.voice-media img');
  gsap.set(vimg, { scale: 1.12 });
  gsap.timeline({ scrollTrigger: { trigger: '.voice', start: 'top 75%' } })
    .fromTo(vm, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut' })
    .from('.voice-title > *', { y: 30, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out' }, 0.6);
  gsap.fromTo(vimg, { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.04, ease: 'none',
    scrollTrigger: { trigger: '.voice', start: 'top bottom', end: 'bottom top', scrub: true } });
  if (matchMedia('(hover: hover)').matches) {
    var mx = gsap.quickTo(vimg, 'x', { duration: 1.2, ease: 'power3.out' }), my = gsap.quickTo('.voice-title', 'y', { duration: 1.2, ease: 'power3.out' });
    vm.addEventListener('mousemove', function(e){ var r = vm.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5; mx(-dx * 12); my(dy * -6); });
    vm.addEventListener('mouseleave', function(){ mx(0); my(0); });
  }

  // about: Gio's family under the rainbow. The section holds still while you scroll: the photo opens from a
  // small frame to the whole screen and zooms out (like the city banner), and the other family photos grow
  // and rush past at different speeds. Then the headline comes up and the page moves on.
  var phone = innerWidth <= 700;
  if (document.getElementById('fam')) {
  gsap.set('.fam-hero', { xPercent: -50, yPercent: -50, x: 0, y: 0 });
  gsap.fromTo('.fam-f', { yPercent: function(n){ return [70, 110, 45, 85][n]; } }, { yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: '#fam', start: 'top bottom', end: 'top top', scrub: true } });
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#fam', start: 'top top', end: phone ? '+=150%' : '+=200%', pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true } })
    .fromTo('.fam-hero', {
        width: function(){ return innerWidth * (phone ? 0.66 : 0.36); },
        height: function(){ return innerWidth * (phone ? 0.66 : 0.36) * 0.75; },
        borderWidth: 6 },
      { width: function(){ return innerWidth; },
        height: function(){ return phone ? innerWidth * 0.75 : document.getElementById('fam').offsetHeight; },
        borderWidth: 0, duration: 0.7 }, 0)
    .fromTo('.fam-hero img', { scale: 1.12 }, { scale: 1, duration: 0.8 }, 0)
    .to('.fam-f.a', { x: '-34vw', y: '-95vh', scale: 1.9, rotate: -7, duration: 0.7 }, 0)
    .to('.fam-f.b', { x: '28vw', y: '-115vh', scale: 2.3, rotate: 6, duration: 0.55 }, 0.06)
    .to('.fam-f.c', { x: '-36vw', y: '80vh', scale: 2.0, rotate: 5, duration: 0.65 }, 0.1)
    .to('.fam-f.d', { x: '32vw', y: '90vh', scale: 2.1, rotate: -5, duration: 0.6 }, 0.03)
    .fromTo('.fam-shade', { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.6)
    .fromTo('.fam-cap > *', { y: 70, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.07, duration: 0.25 }, 0.68)
    .to({}, { duration: 0.2 });   // hold the full photo a moment before the page moves on
  }
} else {
  gsap.set('.fam-f', { display: 'none' });
}

/* about: Learn more opens Gio's story right here */
var moreBtn = $('#bioMoreBtn'), more = $('#bioMore');
if (moreBtn && more) moreBtn.addEventListener('click', function(){
  var open = more.hidden;
  moreBtn.setAttribute('aria-expanded', String(open));
  $$('[data-st]', moreBtn).forEach(function(s){ s.hidden = (s.dataset.st === 'open') !== open; });
  if (open) {
    more.hidden = false;
    if (reduce) { ScrollTrigger.refresh(); return; }
    gsap.fromTo(more, { height: 0, opacity: 0 }, { height: more.scrollHeight, opacity: 1, duration: 0.9, ease: 'power3.inOut',
      onComplete: function(){ more.style.height = ''; ScrollTrigger.refresh(); } });
    gsap.fromTo($$('.chap', more), { y: 80, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15, duration: 1.1, ease: 'power3.out', delay: 0.15 });
    if (!more.dataset.fx) {   // the photos and the words drift at different speeds as you read
      more.dataset.fx = '1';
      $$('.chap', more).forEach(function(c){
        gsap.fromTo($('.chap-img', c), { y: 60 }, { y: -60, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.fromTo($('.chap-txt', c), { y: 20 }, { y: -20, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }
  } else {
    if (lenis) lenis.scrollTo(moreBtn, { offset: -innerHeight * 0.4 }); else moreBtn.scrollIntoView({ block: 'center' });
    gsap.to(more, { height: 0, opacity: 0, duration: 0.6, ease: 'power3.inOut',
      onComplete: function(){ more.hidden = true; more.style.height = ''; more.style.opacity = ''; ScrollTrigger.refresh(); } });
  }
});

/* ---------- dialogs ---------- */
var openModal = null, lastFocus = null;
function show(name){
  var m = $('#m-' + name); if (!m) return;
  if (openModal) hide(true);
  lastFocus = lastFocus || document.activeElement;
  m.hidden = false; openModal = m;
  document.body.classList.add('modal-open'); if (lenis) lenis.stop();
  var note = $('.modal-note', m); if (note) note.hidden = true;
  var f = $('input:not([type=checkbox]), .amounts button, button', m.querySelector('.modal-box form') || m);
  setTimeout(function(){ (f || $('.x', m)).focus(); }, 30);
}
function hide(swap){
  if (!openModal) return;
  openModal.hidden = true; openModal = null;
  if (swap) return;
  document.body.classList.remove('modal-open'); if (lenis) lenis.start();
  if (lastFocus && lastFocus.focus) lastFocus.focus(); lastFocus = null;
}
document.addEventListener('click', function(e){
  var o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); show(o.dataset.open); return; }
  if (e.target.closest('[data-close]')) hide();
});
addEventListener('keydown', function(e){
  if (!openModal) return;
  if (e.key === 'Escape') hide();
  if (e.key === 'Tab') {  // keep focus inside the dialog
    var f = $$('button, input, select, textarea, a[href]', openModal).filter(function(x){ return x.offsetParent; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});

/* donate amounts: go to ActBlue with the amount, or say giving opens at launch */
document.addEventListener('click', function(e){
  var b = e.target.closest('.amounts button'); if (!b) return;
  if (CONFIG.actblue) {
    var a = b.dataset.amt;
    window.open(CONFIG.actblue + (a ? (CONFIG.actblue.indexOf('?') < 0 ? '?' : '&') + 'amount=' + a : ''), '_blank', 'noopener');
    return;
  }
  if (!$('#m-donate').hidden) { $('#m-donate .modal-note').hidden = false; return; }
  show('donate'); $('#m-donate .modal-note').hidden = false;
});

/* ---------- forms (mockup: answers go to Google Forms once CONFIG.forms is filled) ---------- */
function okEmail(v){ return /^\S+@\S+\.\S+$/.test(v.trim()); }
function send(kind, data){
  var url = CONFIG.forms[kind]; if (!url) return;
  var body = new URLSearchParams(); Object.keys(data).forEach(function(k){ body.append(k, data[k]); });
  body.append('form', kind); body.append('lang', document.documentElement.lang || 'en');   // the Apps Script files each form in its own tab
  fetch(url, { method: 'POST', mode: 'no-cors', body: body }).catch(function(){});
}
function collect(f){
  var d = {};
  $$('input, select, textarea', f).forEach(function(i){
    if (!i.name) return;
    if (i.type === 'checkbox') { if (i.checked) d[i.name] = (d[i.name] ? d[i.name] + ', ' : '') + i.value; }
    else d[i.name] = i.value.trim();
  });
  return d;
}
function err(f, on, k){ $$('.form-err', f).forEach(function(p, n){ p.hidden = !on || (k ? p.dataset.i !== k : n > 0); }); }

$('#heroForm').addEventListener('submit', function(e){
  e.preventDefault(); var f = e.target;
  if (!f.name.value.trim()) { err(f, true, 'errName'); f.name.focus(); return; }
  if (!okEmail(f.email.value)) { err(f, true, 'errEmail'); f.email.focus(); return; }
  var d = collect(f); err(f, false); send('join', d);
  var wantsGive = f.querySelector('input[value=donate]').checked;
  var wantsVol = f.querySelector('input[value=volunteer]').checked;
  f.reset(); f.querySelector('input[value=news]').checked = true;
  var v = $('#m-volunteer form'); v.email.value = d.email || ''; if (d.name) v.name.value = d.name;   // ready if they pick Volunteer
  show('thanks');
});
$$('.mform').forEach(function(f){
  f.addEventListener('submit', function(e){
    e.preventDefault();
    if (f.name && f.name.value !== undefined && f.name.required && !f.name.value.trim()) { err(f, true, 'errName'); f.name.focus(); return; }
    if (!okEmail(f.email.value)) { err(f, true, 'errEmail'); f.email.focus(); return; }
    err(f, false); send(f.dataset.kind, collect(f)); f.reset(); show('thanks');
  });
});
$('#surveyForm').addEventListener('submit', function(e){
  e.preventDefault(); var f = e.target, d = collect(f);
  if (!d.pri && !d.other) { err(f, true); return; }
  if (d.email && !okEmail(d.email)) { f.email.focus(); return; }
  err(f, false); send('survey', d); f.reset(); show('thanks');
});
/* survey: at most three */
$$('#surveyForm input[name=pri]').forEach(function(c){
  c.addEventListener('change', function(){
    var on = $$('#surveyForm input[name=pri]:checked');
    if (on.length > 3) c.checked = false;
  });
});

/* share with a friend: opens the visitor's own email with the message written */
$('#shareForm') && $('#shareForm').addEventListener('submit', function(e){
  e.preventDefault(); var f = e.target;
  var to = f.to.value.split(/[\s,;]+/).filter(okEmail).join(',');
  var from = f.from.value.trim();
  var subj = T('mailSubj', 'Check out Gio Valencia for Boston City Council');
  var body = (from ? T('mailHi', 'Hi! {name} thinks you should check out Gio Valencia, running for Boston City Council At-Large.').replace('{name}', from)
                   : T('mailHi2', 'Hi! Check out Gio Valencia, running for Boston City Council At-Large.')) + '\n\n' + CONFIG.site;
  location.href = 'mailto:?bcc=' + encodeURIComponent(to) + '&subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
});
$('#copyLink') && $('#copyLink').addEventListener('click', function(){
  var done = function(){ $('#copied').hidden = false; setTimeout(function(){ $('#copied').hidden = true; }, 2500); };
  if (navigator.clipboard) navigator.clipboard.writeText(CONFIG.site).then(done, done); else done();
});

/* ---------- loading screen: the sign draws itself, then the donate pop-up ---------- */
var loader = $('#loader'), sign = $('.sign');
scrollTo(0, 0);
if (lenis) lenis.stop();
function block(e){ if (html.classList.contains('loading')) e.preventDefault(); }
['wheel', 'touchmove'].forEach(function(t){ addEventListener(t, block, { passive: false }); });

function popup(){
  /* review mode: shows on every load. For launch, set ONCE_PER_VISIT = true. */
  var ONCE_PER_VISIT = false, seen = false;
  if (ONCE_PER_VISIT) { try { seen = sessionStorage.getItem('gioPop') === '1'; sessionStorage.setItem('gioPop', '1'); } catch (e) {} }
  if (!seen && !openModal) show('donate');
}
function start(){
  html.classList.remove('loading');
  scrollTo(0, 0); if (lenis) { lenis.scrollTo(0, { immediate: true, force: true }); lenis.start(); }
  ScrollTrigger.refresh();
  setTimeout(popup, reduce ? 300 : 1500);
}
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
var heroImg = $('.hero-photo img');
function ready(){ return heroImg.complete && (!document.fonts || document.fonts.status === 'loaded'); }

/* coming from another page to a section (index.html#stands): go straight there, no loading screen or pop-up */
var jump = /^#(hero|stands|voice|about|give|move)$/.test(location.hash) ? $(location.hash) : null;
if (jump) {
  loader.remove(); html.classList.remove('loading'); if (lenis) lenis.start();
  var land = function(){ ScrollTrigger.refresh(); scrollTo(0, location.hash === '#hero' ? 0 : jump.getBoundingClientRect().top + scrollY - 60); };
  land(); addEventListener('load', function(){ setTimeout(land, 60); });
} else if (reduce) { setTimeout(lift, 600); } else {
  // zoomed in on Cathy's city while the Orange Line rides through it; then zoom out, the riding
  // train fades and the train in the lower part of the banner appears. Transforms only, so it stays smooth.
  var city = $('#signArt .banner-art'), inner = $('#signArt .art-inner'), ride = $('#signArt .ride-train'), lower = $('#signArt .bottom-train'), wrap = $('#signArt');
  var T0 = 1.5, RIDE = 4.5, S = innerWidth <= 700 ? 3.5 : 1.8;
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
/* the loader can be skipped with a click or a key */
loader.addEventListener('click', function(){ if (tl && tl.isActive()) tl.progress(1); });

/* hero video: the photo turns into the video, and comes back when it ends or is closed.
   One file per language, English when a language has none.
   Spanish: add video/gio-intro-es.mp4, then add  es: 'video/gio-intro-es.mp4'  below. */
var VIDEOS = { en: 'video/gio-intro-en.mp4?v=2' };
(function(){
  var v = document.getElementById('heroVideo'), play = document.getElementById('heroPlay'), stop = document.getElementById('heroStop'), sel = document.getElementById('langSel');
  if (!v) return;
  var fig = v.parentNode;
  function close(){
    if (!fig.classList.contains('playing')) return;
    var had = fig.contains(document.activeElement);
    v.pause(); v.controls = false; fig.classList.remove('playing');
    if (had) play.focus({ preventScroll: true });
    setTimeout(function(){ ScrollTrigger.refresh(); }, 700);
  }
  play.addEventListener('click', function(){
    var f = VIDEOS[document.documentElement.lang] || VIDEOS.en;
    if (v.getAttribute('src') !== f) v.src = f; else v.currentTime = 0;
    v.controls = true; fig.classList.add('playing'); v.play(); v.focus({ preventScroll: true });
    setTimeout(function(){ ScrollTrigger.refresh(); }, 700);
  });
  stop.addEventListener('click', close);
  v.addEventListener('ended', close);
  if (sel) sel.addEventListener('change', close);
})();

addEventListener('load', function(){ ScrollTrigger.refresh(); });
})();
