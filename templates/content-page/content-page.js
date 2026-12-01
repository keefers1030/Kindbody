/* Kindbody content page template: scroll reveal + close mobile menu on link tap */
(function(){
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce&&'IntersectionObserver' in window){
    document.documentElement.classList.add('cp-js');
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -10% 0px',threshold:0.08});
    document.querySelectorAll('[data-reveal]').forEach(function(n){io.observe(n);});
    setTimeout(function(){document.querySelectorAll('[data-reveal]').forEach(function(n){var r=n.getBoundingClientRect();if(r.top<innerHeight)n.classList.add('is-in');});},1200);
  }
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.kb-burger a');if(a){var d=a.closest('.kb-burger');if(d)d.open=false;}});
})();
/* Tabs (keyboard accessible) */
(function(){
  document.querySelectorAll('.cp-tablist').forEach(function(list){
    var tabs=[].slice.call(list.querySelectorAll('[role="tab"]'));
    function sel(t){tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on;});}
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){sel(t);});
      t.addEventListener('keydown',function(e){var k=e.key,n=null;
        if(k==='ArrowDown'||k==='ArrowRight')n=tabs[(i+1)%tabs.length];
        if(k==='ArrowUp'||k==='ArrowLeft')n=tabs[(i-1+tabs.length)%tabs.length];
        if(n){e.preventDefault();n.focus();sel(n);}});
    });
  });
})();

/* Kindbody interior pages: slide-over panel (Leadership bios, Locations).
   Vanilla JS, no dependencies.

   How it works
   - Each card has a button: <button data-panel-open="sasan">.
   - The panel content for that card lives in <template data-panel="sasan"> in the same page,
     so it is easy for the client to edit and it ships with the page (no extra request).
   - Opening copies the template into #kbi-panel-body, locks page scroll, moves focus to the
     close button, and updates the URL hash (#sasan) so a person can be linked straight to it.
   - Closing (x, scrim, Esc) returns focus to the card button that opened it.
   - Previous / next step through the cards in page order.
*/
(function () {
  var page = document.documentElement;
  var panel = document.getElementById('kbi-panel');
  if (!panel) return;
  var body = document.getElementById('kbi-panel-body');
  var scrim = document.getElementById('kbi-scrim');
  var closeBtn = panel.querySelector('[data-panel-close]');
  var prevBtn = panel.querySelector('[data-panel-prev]');
  var nextBtn = panel.querySelector('[data-panel-next]');
  var templates = Array.prototype.slice.call(document.querySelectorAll('template[data-panel]'));
  var ids = templates.map(function (t) { return t.getAttribute('data-panel'); });
  var current = -1;
  var lastTrigger = null;

  function show(i, fromHash) {
    var n = ids.length;
    current = (i + n) % n;
    var tpl = templates[current];
    body.innerHTML = '';
    body.appendChild(tpl.content.cloneNode(true));
    body.scrollTop = 0;
    panel.setAttribute('aria-label', tpl.getAttribute('data-label') || 'Details');
    page.classList.add('kbi-panel-open');
    panel.setAttribute('aria-hidden', 'false');
    if (!fromHash && window.history && history.replaceState) {
      history.replaceState(null, '', '#' + ids[current]);
    }
    closeBtn.focus();
  }

  function hide() {
    if (current < 0) return;
    page.classList.remove('kbi-panel-open');
    panel.setAttribute('aria-hidden', 'true');
    current = -1;
    if (window.history && history.replaceState) {
      history.replaceState(null, '', location.pathname + location.search);
    }
    if (lastTrigger) lastTrigger.focus();
  }

  document.addEventListener('click', function (e) {
    var open = e.target.closest('[data-panel-open]');
    if (open) {
      lastTrigger = open;
      show(ids.indexOf(open.getAttribute('data-panel-open')));
    }
  });
  closeBtn.addEventListener('click', hide);
  scrim.addEventListener('click', hide);
  prevBtn.addEventListener('click', function () { show(current - 1); });
  nextBtn.addEventListener('click', function () { show(current + 1); });

  document.addEventListener('keydown', function (e) {
    if (current < 0) return;
    if (e.key === 'Escape') { e.preventDefault(); hide(); return; }
    if (e.key !== 'Tab') return;
    /* Keep Tab inside the panel while it is open. */
    var f = panel.querySelectorAll('a[href],button:not([disabled])');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* Deep link: page.html#westphal opens that card on load. */
  function fromHash() {
    var h = decodeURIComponent((location.hash || '').slice(1));
    var i = ids.indexOf(h);
    if (i >= 0) show(i, true);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
/* Whole card opens the lightbox (the card's "Read bio" / details button stays the accessible trigger) */
(function(){
  document.addEventListener('click',function(e){
    var card=e.target.closest&&e.target.closest('.cp-dcard');
    if(!card||e.target.closest('a,button')) return;
    var btn=card.querySelector('[data-panel-open]');
    if(btn) btn.click();
  });
})();

/* Resource grid filters */
document.querySelectorAll('[data-rfilter]').forEach(function(group){
  group.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return;
    group.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    var f=b.getAttribute('data-f'), grid=document.getElementById(group.getAttribute('data-rfilter')), shown=0;
    grid.querySelectorAll('.cp-rcard').forEach(function(c){var ok=f==='all'||(' '+c.getAttribute('data-tags')+' ').indexOf(' '+f+' ')>-1;c.hidden=!ok;if(ok)shown++;});
    var empty=grid.parentNode.querySelector('.cp-rempty'); if(empty) empty.hidden=shown>0;
  });
});
