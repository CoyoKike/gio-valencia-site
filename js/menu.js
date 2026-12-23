/* phone and tablet menu button (both pages) */
(function(){
'use strict';
var top = document.getElementById('top'), btn = document.getElementById('menuBtn'), nav = document.getElementById('mainNav');
if (!top || !btn || !nav) return;
var LABEL = { es: 'Menú', ht: 'Meni', zh: '選單', ru: 'Меню' };
function label(){ btn.setAttribute('aria-label', LABEL[document.documentElement.lang.slice(0, 2)] || 'Menu'); }
function set(open){ top.classList.toggle('menu-open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
label();
new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
btn.addEventListener('click', function(){ set(!top.classList.contains('menu-open')); });
nav.addEventListener('click', function(e){ if (e.target.closest('a')) set(false); });
document.addEventListener('click', function(e){ if (!top.contains(e.target)) set(false); });
document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && top.classList.contains('menu-open')) { set(false); btn.focus(); } });
})();
