/* press.html video: subtitles follow the language picked on the site. If the viewer turns them off, they stay off. */
(function(){
'use strict';
var v = document.getElementById('pressVid');
if (!v) return;
function site(){ return document.documentElement.lang.slice(0, 2); }
function list(){ return Array.prototype.slice.call(v.textTracks); }
function show(){ var l = site(); list().forEach(function(t){ t.mode = t.language.slice(0, 2) === l ? 'showing' : 'disabled'; }); }
show();
v.addEventListener('loadedmetadata', show, { once: true });
new MutationObserver(function(){
  var off = v.currentTime > 0 && !list().some(function(t){ return t.mode === 'showing'; });
  if (!off) show();
}).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
