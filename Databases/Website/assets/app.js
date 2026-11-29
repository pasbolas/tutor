// Databases notes: theme switch, section rail, back-to-top and code copy buttons,
// matching the rest of the site. The theme choice is shared with every other page ("theme" key).
(function(){
  var root = document.documentElement;
  try {
    var old = localStorage.getItem('db-theme');
    if (old && !localStorage.getItem('theme')) localStorage.setItem('theme', old);
    if (old) localStorage.removeItem('db-theme');
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) {}

  var GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';

  function initTheme(){
    var box = document.createElement('div');
    box.className = 'db-settings';
    box.innerHTML =
      '<div class="db-panel" id="db-theme-panel" role="radiogroup" aria-label="Theme">' +
      '<button class="db-opt" role="radio" data-theme="system"><span class="sw sys"></span>System<span class="ck">✓</span></button>' +
      '<button class="db-opt" role="radio" data-theme="light"><span class="sw lt"></span>Light<span class="ck">✓</span></button>' +
      '<button class="db-opt" role="radio" data-theme="dark"><span class="sw dk"></span>Dark<span class="ck">✓</span></button>' +
      '</div><button class="db-gear" aria-label="Theme" aria-expanded="false" aria-controls="db-theme-panel">' + GEAR + '</button>';
    document.body.appendChild(box);
    var gear = box.querySelector('.db-gear');
    var opts = Array.prototype.slice.call(box.querySelectorAll('.db-opt'));
    function mark(){
      var cur = root.getAttribute('data-theme') || 'system';
      opts.forEach(function(o){ o.setAttribute('aria-checked', String(o.getAttribute('data-theme') === cur)); });
    }
    function apply(t){
      if (t === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', t);
      try { if (t === 'system') localStorage.removeItem('theme'); else localStorage.setItem('theme', t); } catch (e) {}
      mark();
    }
    function toggle(open){ box.classList.toggle('open', open); gear.setAttribute('aria-expanded', String(open)); }
    gear.addEventListener('click', function(e){ e.stopPropagation(); toggle(!box.classList.contains('open')); });
    opts.forEach(function(o){ o.addEventListener('click', function(e){ e.stopPropagation(); apply(o.getAttribute('data-theme')); }); });
    document.addEventListener('click', function(e){ if (!box.contains(e.target)) toggle(false); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') toggle(false); });
    mark();
  }

  function initToTop(){
    var btn = document.createElement('button');
    btn.className = 'db-totop';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = 'Top<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3.5M3.5 7.5L8 3l4.5 4.5"/></svg>';
    document.body.appendChild(btn);
    window.addEventListener('scroll', function(){ btn.classList.toggle('show', document.documentElement.scrollTop > 600); }, {passive:true});
    btn.addEventListener('click', function(){ window.scrollTo({top:0, behavior:'smooth'}); });
  }

  function initCopy(){
    document.querySelectorAll('figure.code-figure').forEach(function(fig){
      var pre = fig.querySelector('pre');
      if (!pre) return;
      var b = document.createElement('button');
      b.className = 'db-copy';
      b.textContent = 'Copy';
      b.addEventListener('click', function(){
        navigator.clipboard.writeText(pre.innerText).then(function(){
          b.textContent = 'Copied';
          setTimeout(function(){ b.textContent = 'Copy'; }, 1500);
        }).catch(function(){ b.textContent = 'Select & copy'; });
      });
      fig.appendChild(b);
    });
  }

  // One bar per section; the current one grows and shows its name.
  function initRail(){
    var sections = Array.prototype.slice.call(document.querySelectorAll('.prose section[id]'));
    if (sections.length < 2) return;
    var rail = document.createElement('nav');
    rail.className = 'db-rail';
    rail.setAttribute('aria-label', 'Sections');
    var items = sections.map(function(sec){
      var h2 = sec.querySelector('h2');
      var label = h2 ? h2.textContent.replace(/^\s*\d+\s*/, '').trim() : sec.id;
      if (label.length > 28) label = label.slice(0, 27) + '…';
      var a = document.createElement('a');
      a.href = '#' + sec.id;
      a.innerHTML = '<span class="lbl"></span><span class="bar"></span>';
      a.querySelector('.lbl').textContent = label;
      rail.appendChild(a);
      return {el: sec, link: a};
    });
    document.body.appendChild(rail);
    var ticking = false;
    function update(){
      ticking = false;
      var line = window.innerHeight * 0.35, cur = null;
      items.forEach(function(it){ if (it.el.getBoundingClientRect().top <= line) cur = it; });
      items.forEach(function(it){ it.link.classList.toggle('active', it === cur); });
      rail.style.opacity = cur ? 1 : 0.6;
    }
    window.addEventListener('scroll', function(){ if (!ticking){ ticking = true; requestAnimationFrame(update); } }, {passive:true});
    window.addEventListener('resize', update);
    update();
  }

  document.addEventListener('DOMContentLoaded', function(){
    initTheme();
    initToTop();
    initCopy();
    initRail();
  });
})();
