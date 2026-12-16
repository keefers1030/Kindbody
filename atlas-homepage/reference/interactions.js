// Page interactions: audience accordion, pricing toggle, journey line, proof counters,
// story carousel, hero parallax, sticky mobile CTA, and contact form validation.
// READ-ONLY REFERENCE, formatted from index.html. Written as a small React-style
// component for the prototype runtime; port the behavior, not the wrapper.

// Audience accordion order (matches the panel order in the template).
const ACC_KEYS = ['consultants', 'employers', 'healthPlans', 'members'];

class Component extends DCLogic {
  state = {
    acc: 'consultants',
    story: 0,
    price: 'pepm',
    sticky: false,
    submitted: false,
    errors: {}
  };

  componentDidMount() {
    this._scan = this._scan.bind(this);
    if ('IntersectionObserver' in window) {
      this._io = new IntersectionObserver((entries) => {
        entries.forEach((e, i) => {
          if (e.isIntersecting) {
            const el = e.target;
            setTimeout(() => {
              el.classList.add('kb-anim');
              el.classList.add('kb-in');
            }, i * 70);
            this._io.unobserve(el);
          }
        });
      }, {
        rootMargin: '0px 0px -12% 0px',
        threshold: 0.08
      });
    }
    requestAnimationFrame(this._scan);
    document.documentElement.classList.add('kb-motion');
    this._priceStart = setTimeout(() => this.priceAutoplay(), 0);
    this._onScroll = () => {
      this.stickyCheck();
      this.heroParallax();
      this.scrollFx();
      this.moreFx();
    };
    this._fxTimer = setInterval(() => {
      this.scrollFx();
      this.moreFx();
    }, 400);
    window.addEventListener('scroll', this._onScroll, {
      passive: true
    });
    window.addEventListener('resize', this._onScroll);
    this._t1 = setTimeout(this._scan, 300);
    this._t2 = setTimeout(() => {
      document.querySelectorAll('[data-reveal]').forEach((n) => {
        n.classList.add('kb-in');
        const stalled = (n.getAnimations ? n.getAnimations() : []).some((a) => (a.currentTime || 0) === 0);
        if (stalled || document.visibilityState === 'hidden') {
          n.classList.remove('kb-anim');
          n.style.animation = 'none';
        }
      });
      const frozen = document.querySelectorAll('[data-kb-hero]');
      frozen.forEach((n) => {
        const running = (n.getAnimations ? n.getAnimations() : []).some((a) => (a.currentTime || 0) === 0);
        if (running || document.visibilityState === 'hidden') n.style.animation = 'none';
      });
    }, 1500);
  }

  // Pricing model viz: starts on Traditional PEPM, then flips to Atlas once, 1.4s after
  // the viz is 40% visible, unless the visitor has already used the toggle.
  priceAutoplay() {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      this.setState({
        price: 'kb'
      });
      return;
    }
    // Poll for visibility (works in any viewer, and survives re-renders): once the viz is
    // at least 40% on screen, wait 2.5s, then flip to Atlas once unless the visitor already chose.
    this._pricePoll = setInterval(() => {
      const viz = document.querySelector('.kb-viz');
      if (!viz) return;
      const r = viz.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const visible = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      if (r.height && visible / r.height >= 0.4) {
        clearInterval(this._pricePoll);
        this._priceTimer = setTimeout(() => {
          if (!this._priceTouched) this.setState({
            price: 'kb'
          });
        }, 2500);
      }
    }, 250);
  }

  pricePick(mode) {
    this._priceTouched = true;
    this.setState({
      price: mode
    });
  }

  // Phone sticky CTA: shows once the hero has scrolled away, hides again when the contact form is on screen.
  stickyCheck() {
    const hero = document.getElementById('top');
    const form = document.getElementById('sales');
    if (!hero || !form) return;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const on = hero.getBoundingClientRect().bottom < 0 && form.getBoundingClientRect().top > vh;
    if (on !== this.state.sticky) this.setState({
      sticky: on
    });
  }

  // Hero scroll parallax: as the hero scrolls away, each photo column moves at its own speed
  // (and the copy drifts slightly) so the collage separates into layers. Desktop only; skipped
  // when the visitor prefers reduced motion.
  heroParallax() {
    const hero = document.getElementById('top');
    if (!hero) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wide = window.innerWidth > 860;
    const y = Math.max(0, -hero.getBoundingClientRect().top);
    const active = wide && !reduce && y < hero.offsetHeight + 200;
    const speeds = [0.08, -0.05, 0.16];
    hero.querySelectorAll('.kb-hero-col').forEach((col, i) => {
      col.style.translate = active ? '0 ' + (y * speeds[i]).toFixed(1) + 'px' : '';
    });
    const copy = hero.querySelector('.kb-hero-copy');
    if (copy) copy.style.translate = active ? '0 ' + (y * 0.06).toFixed(1) + 'px' : '';
  }

  // Scroll-linked effects (desktop and phone; all skipped for reduced motion):
  //  - map: partner dots appear west to east as the band scrolls into view
  //  - proof: lab photo moves slower than the page; stat cards rise at slightly different speeds
  //  - journey: the line draws with scroll progress and each stage lights as the line reaches it
  scrollFx() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prog = (el, start, end) => {
      const t = el.getBoundingClientRect().top;
      return Math.min(1, Math.max(0, (vh * start - t) / (vh * (start - end))));
    };
    const map = document.getElementById('kb-map');
    if (map && map.classList.contains('built')) {
      const p = reduce ? 1 : prog(map, 0.95, 0.35);
      const pins = map.querySelectorAll('.kb-pin');
      pins.forEach((pin) => {
        if (pin._x == null) {
          const m = /translate\(([-\d.]+)/.exec(pin.parentNode.getAttribute('transform') || '');
          pin._x = m ? parseFloat(m[1]) / 945 : 0;
        }
        pin.classList.toggle('on', pin._x <= p * 1.05);
      });
    }
    const proof = document.getElementById('difference');
    if (proof) {
      const r = proof.getBoundingClientRect();
      const img = proof.querySelector('.kb-proof-bg img');
      if (img) img.style.translate = reduce ? '' : '0 ' + (Math.max(-r.height, Math.min(vh, r.top)) * -0.1).toFixed(1) + 'px';
      const p = reduce ? 1 : prog(proof.querySelector('.kb-proof-cards') || proof, 1.0, 0.55);
      proof.querySelectorAll('.kb-proof-card').forEach((c, i) => {
        c.style.transform = reduce ? '' : 'translateY(' + ((1 - p) * [10, 18, 26][i]).toFixed(1) + 'px)';
      });
    }
    const steps = document.querySelector('.kb-steps');
    if (steps) {
      const wide = window.innerWidth > 900;
      const p = reduce || !wide ? 1 : prog(steps, 0.85, 0.4);
      steps.style.setProperty('--jp', p.toFixed(3));
      steps.querySelectorAll('.kb-step').forEach((st, i) => st.classList.toggle('lit', p >= i / 4 - 0.001));
    }
  }

  // One-time staggered entrances, proof counters, and a slow photo parallax.
  moreFx() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('[data-stagger]:not(.kb-st-in)').forEach((g) => {
      if (reduce || g.getBoundingClientRect().top < vh * 0.88) g.classList.add('kb-st-in');
    });
    const cards = document.querySelector('.kb-proof-cards');
    if (cards && !this._counted && cards.getBoundingClientRect().top < vh * 0.8) {
      this._counted = true;
      if (!reduce) {
        cards.querySelectorAll('.kb-proof-card b:not(.kb-proof-word)').forEach((b) => {
          const final = b.textContent;
          const nums = final.match(/\d+(?:\.\d+)?/g) || [];
          const t0 = performance.now(),
            dur = 1100;
          const tick = () => {
            const k = Math.min(1, (performance.now() - t0) / dur);
            const e = 1 - Math.pow(1 - k, 3);
            let n = 0;
            b.textContent = final.replace(/\d+(?:\.\d+)?/g, (m) => {
              const d = (m.split('.')[1] || '').length;
              return (+nums[n++] * e).toFixed(d);
            });
            if (k < 1) setTimeout(tick, 30);
            else b.textContent = final;
          };
          tick();
        });
      }
    }
    const ph = document.querySelector('.kb-px-img');
    if (ph && !reduce) {
      const r = ph.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      ph.style.backgroundPosition = '50% ' + (36 + k * 28).toFixed(1) + '%';
    }
  }

  componentDidUpdate() {
    this._scan();
  }

  _scan() {
    document.querySelectorAll('[data-reveal]').forEach((n) => {
      if (n.classList.contains('kb-in')) return;
      if (!this._io) {
        n.classList.add('kb-in');
        n.style.animation = 'none';
        return;
      }
      if (n.dataset.kbObserved === '1') return;
      n.dataset.kbObserved = '1';
      this._io.observe(n);
    });
  }

  componentWillUnmount() {
    clearInterval(this._fxTimer);
    window.removeEventListener('scroll', this._onScroll);
    window.removeEventListener('resize', this._onScroll);
    if (this._io) this._io.disconnect();
    clearInterval(this._pricePoll);
    clearTimeout(this._priceStart);
    clearTimeout(this._priceTimer);
    clearTimeout(this._t1);
    clearTimeout(this._t2);
  }

  // Audience accordion: one panel open at a time. Hover opens on devices that support hover;
  // click/tap and Enter/Space open; arrow keys move focus to the neighbouring panel and open it.
  accOpen(key) {
    if (this.state.acc !== key) this.setState({
      acc: key
    });
  }

  accHandlers(key) {
    return {
      click: (e) => {
        if (e.target.closest && e.target.closest('a')) return;
        this.accOpen(key);
      },
      hover: () => {
        if (window.matchMedia && window.matchMedia('(hover:hover)').matches) this.accOpen(key);
      },
      key: (e) => {
        const i = ACC_KEYS.indexOf(key);
        let next = null;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.accOpen(key);
          return;
        }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % ACC_KEYS.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + ACC_KEYS.length) % ACC_KEYS.length;
        if (next === null) return;
        e.preventDefault();
        const acc = e.currentTarget.closest('.kb-acc');
        const sibling = acc && acc.querySelectorAll('.kb-acc__trigger')[next];
        if (sibling) sibling.focus();
        this.accOpen(ACC_KEYS[next]);
      },
    };
  }

  // Member stories carousel: three slides, crossfade, no autoplay.
  storyGo(n) {
    const total = 3;
    this.setState({
      story: (n + total) % total
    });
  }

  // Contact form: validate required fields, show inline errors, focus the first problem.
  submitForm(e) {
    e.preventDefault();
    const f = e.target.elements;
    const v = (n) => (f[n] && f[n].value || '').trim();
    const errors = {};
    if (!v('email')) errors.email = 'Enter your work email.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) errors.email = 'Enter an email address like name@company.com.';
    if (!v('first')) errors.first = 'Enter your first name.';
    if (!v('last')) errors.last = 'Enter your last name.';
    if (!v('org')) errors.org = 'Enter your organization.';
    this.setState({
      errors,
      submitted: Object.keys(errors).length === 0
    });
    const firstBad = ['email', 'first', 'last', 'org'].find((n) => errors[n]);
    if (firstBad && f[firstBad]) f[firstBad].focus();
  }

  renderVals() {
    const hConsultants = this.accHandlers('consultants');
    const hEmployers = this.accHandlers('employers');
    const hHealthPlans = this.accHandlers('healthPlans');
    const hMembers = this.accHandlers('members');
    return {
      submitted: this.state.submitted,
      formButtonLabel: this.state.submitted ? 'Request received' : 'Connect with Us',
      accOpenConsultants: String(this.state.acc === 'consultants'),
      accClickConsultants: hConsultants.click,
      accHoverConsultants: hConsultants.hover,
      accKeyConsultants: hConsultants.key,
      accOpenEmployers: String(this.state.acc === 'employers'),
      accClickEmployers: hEmployers.click,
      accHoverEmployers: hEmployers.hover,
      accKeyEmployers: hEmployers.key,
      accOpenHealthPlans: String(this.state.acc === 'healthPlans'),
      accClickHealthPlans: hHealthPlans.click,
      accHoverHealthPlans: hHealthPlans.hover,
      accKeyHealthPlans: hHealthPlans.key,
      accOpenMembers: String(this.state.acc === 'members'),
      accClickMembers: hMembers.click,
      accHoverMembers: hMembers.hover,
      accKeyMembers: hMembers.key,
      storyHidden0: String(this.state.story !== 0),
      storyHidden1: String(this.state.story !== 1),
      storyHidden2: String(this.state.story !== 2),
      storyCur0: String(this.state.story === 0),
      storyCur1: String(this.state.story === 1),
      storyCur2: String(this.state.story === 2),
      storyGo0: () => this.storyGo(0),
      storyGo1: () => this.storyGo(1),
      storyGo2: () => this.storyGo(2),
      storyPrev: () => this.storyGo(this.state.story - 1),
      storyNext: () => this.storyGo(this.state.story + 1),
      storyCount: (this.state.story + 1) + ' / 3',
      storyKey: (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.storyGo(this.state.story + 1);
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.storyGo(this.state.story - 1);
        }
      },
      storyTouchStart: (e) => {
        this._sx = e.touches[0].clientX;
      },
      storyTouchEnd: (e) => {
        if (this._sx == null) return;
        const dx = e.changedTouches[0].clientX - this._sx;
        this._sx = null;
        if (Math.abs(dx) > 40) this.storyGo(this.state.story + (dx < 0 ? 1 : -1));
      },
      priceMode: this.state.price,
      pricePepmOn: String(this.state.price === 'pepm'),
      priceKbOn: String(this.state.price === 'kb'),
      pricePickPepm: () => this.pricePick('pepm'),
      pricePickKb: () => this.pricePick('kb'),
      priceCaption: this.state.price === 'kb' ? 'You pay for the members in care.' : 'You pay for every employee, every month.',
      stickyOn: String(this.state.sticky),
      stickyHidden: String(!this.state.sticky),
      stickyTab: this.state.sticky ? '0' : '-1',
      submitForm: (e) => this.submitForm(e),
      errEmail: this.state.errors.email || '',
      errFirst: this.state.errors.first || '',
      errLast: this.state.errors.last || '',
      errOrg: this.state.errors.org || '',
      invEmail: String(!!this.state.errors.email),
      invFirst: String(!!this.state.errors.first),
      invLast: String(!!this.state.errors.last),
      invOrg: String(!!this.state.errors.org),
      formSummary: (() => {
        const n = Object.keys(this.state.errors).length;
        return n ? 'Please fix ' + n + (n === 1 ? ' field' : ' fields') + ' below.' : '';
      })(),
    };
  }
}
