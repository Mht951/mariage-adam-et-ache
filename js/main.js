/* ==========================================================================
   ADAM TALBA & ACHE MALOUM KADIDJA — INTERACTIVE EXPERIENCE ENGINE
   Universal compatibility: iOS 12+ Safari, WhatsApp iOS/Android WebView, Desktop
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = false;
  try {
    prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {
    prefersReducedMotion = false;
  }

  /* ------------------------------------------------------------------------
     1. BACKGROUND WEDDING MUSIC ENGINE + OPENING VEIL (ROYAL SEAL CURTAIN)
     ------------------------------------------------------------------------ */
  var veil = document.getElementById('entry-veil');
  var openInviteBtn = document.getElementById('open-invitation-btn');
  var bgMusic = document.getElementById('wedding-music');
  var musicToggle = document.getElementById('music-toggle');
  var musicToggleLabel = document.getElementById('music-toggle-label');

  var TARGET_VOLUME = 0.46;
  var userMutedMusic = false;
  var wasPlayingBeforeVideo = false;
  var fadeTimer = null;

  function updateMusicUI(playing) {
    if (!musicToggle) return;
    musicToggle.classList.toggle('is-playing', playing);
    musicToggle.setAttribute('aria-pressed', String(playing));
    musicToggle.setAttribute('aria-label', playing ? 'Couper la musique de fond' : 'Activer la musique de fond');
    if (musicToggleLabel) {
      musicToggleLabel.textContent = playing ? 'Son actif' : 'Musique';
    }
  }

  function rampVolume(audioEl, targetVol, durationMs) {
    if (fadeTimer) clearInterval(fadeTimer);
    var steps = 18;
    var stepMs = (durationMs || 900) / steps;
    var startVol = 0.05;
    try {
      startVol = audioEl.volume;
    } catch (e) {
      return;
    }
    var current = 0;
    fadeTimer = setInterval(function () {
      current += 1;
      var ratio = Math.min(1, current / steps);
      try {
        audioEl.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * ratio));
      } catch (e) {
        clearInterval(fadeTimer);
        fadeTimer = null;
        return;
      }
      if (current >= steps) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, stepMs);
  }

  function playBgMusic() {
    if (!bgMusic || userMutedMusic) return;
    try {
      bgMusic.volume = 0.05;
    } catch (e) {
      /* iOS Safari treats audio.volume as read-only */
    }
    try {
      var p = bgMusic.play();
      if (p && typeof p.then === 'function') {
        p.then(function () {
          updateMusicUI(true);
          rampVolume(bgMusic, TARGET_VOLUME, 900);
        }).catch(function () {
          updateMusicUI(false);
        });
      } else {
        updateMusicUI(true);
      }
    } catch (e) {
      updateMusicUI(false);
    }
  }

  function pauseBgMusic() {
    if (!bgMusic) return;
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
    try {
      bgMusic.pause();
    } catch (e) {}
    updateMusicUI(false);
  }

  if (musicToggle) {
    musicToggle.addEventListener('click', function () {
      if (!bgMusic) return;
      if (bgMusic.paused) {
        userMutedMusic = false;
        playBgMusic();
      } else {
        userMutedMusic = true;
        pauseBgMusic();
      }
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (!bgMusic) return;
    if (document.hidden && !bgMusic.paused) {
      try {
        bgMusic.pause();
      } catch (e) {}
      updateMusicUI(false);
    } else if (!document.hidden && !userMutedMusic && veil && veil.classList.contains('is-opened')) {
      var vid = document.getElementById('official-video');
      var videoPlaying = vid && !vid.paused;
      if (!videoPlaying) playBgMusic();
    }
  });

  function dismissVeil() {
    if (!veil || veil.classList.contains('is-opened')) return;
    veil.classList.add('is-opened');
    veil.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    // Trigger hero reveals immediately
    var heroReveals = document.querySelectorAll('.hero [data-reveal]');
    for (var i = 0; i < heroReveals.length; i++) {
      heroReveals[i].classList.add('is-visible');
    }
    // Launch official wedding music inside the user's tap/click gesture
    playBgMusic();
  }

  // Expose fail-safe global hook for iOS WebView inline fallback
  window.__openWeddingInvitation = dismissVeil;

  if (veil) {
    if (window.location.hash && window.location.hash !== '#accueil') {
      veil.classList.add('is-opened');
      veil.setAttribute('aria-hidden', 'true');
    } else {
      document.body.classList.add('no-scroll');
    }

    if (openInviteBtn) {
      openInviteBtn.addEventListener('click', function (e) {
        e.preventDefault();
        dismissVeil();
      });
    }
    veil.addEventListener('click', function (e) {
      if (e.target === veil) dismissVeil();
    });
    document.addEventListener('keydown', function (e) {
      if (!veil.classList.contains('is-opened') && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
        e.preventDefault();
        dismissVeil();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. STICKY HEADER, SCROLL-SPY & MOBILE DRAWER
     ------------------------------------------------------------------------ */
  var header = document.getElementById('site-header');
  var menuToggle = document.getElementById('menu-toggle');
  var mobileDrawer = document.getElementById('mobile-drawer');
  var navLinks = document.querySelectorAll('.desktop-nav a');
  var drawerLinks = document.querySelectorAll('.mobile-drawer a');
  var sections = document.querySelectorAll('main section[id]');

  function setDrawerState(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('no-scroll', open);
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerState(!isOpen);
    });
  }

  for (var d = 0; d < drawerLinks.length; d++) {
    drawerLinks[d].addEventListener('click', function () {
      setDrawerState(false);
    });
  }

  function onScrollHeader() {
    var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 36);
    }

    var scrollMarker = scrollY + window.innerHeight * 0.35;
    var activeId = 'accueil';
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= scrollMarker) {
        activeId = sections[i].id;
      }
    }

    for (var j = 0; j < navLinks.length; j++) {
      var href = navLinks[j].getAttribute('href') || '';
      var target = href.replace('#', '');
      navLinks[j].classList.toggle('is-active', target === activeId);
    }
  }

  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ------------------------------------------------------------------------
     3. LIVE COUNTDOWN TO MERCREDI 20 JANVIER 2027 · 16H00 (WAT / UTC+1)
     ------------------------------------------------------------------------ */
  var WEDDING_START = Date.parse('2027-01-20T16:00:00+01:00');
  var WEDDING_END = Date.parse('2027-01-27T23:59:59+01:00');

  var cdDays = document.getElementById('cd-days');
  var cdHours = document.getElementById('cd-hours');
  var cdMinutes = document.getElementById('cd-minutes');
  var cdSeconds = document.getElementById('cd-seconds');
  var cdGrid = document.getElementById('countdown-grid');
  var cdStatus = document.getElementById('countdown-status');

  function pad2(n) {
    var v = Math.max(0, n);
    return v < 10 ? '0' + v : String(v);
  }

  function updateCountdown() {
    var now = Date.now();
    var diff = WEDDING_START - now;

    if (diff <= 0) {
      if (cdGrid) cdGrid.style.display = 'none';
      if (cdStatus) {
        cdStatus.hidden = false;
        cdStatus.textContent = now <= WEDDING_END
          ? 'Les célébrations du mariage sont en cours · Qu’Allah bénisse leur union.'
          : 'Merci d’avoir célébré cette union bénie avec nous.';
      }
      return;
    }

    var totalSec = Math.floor(diff / 1000);
    var days = Math.floor(totalSec / 86400);
    var hours = Math.floor((totalSec % 86400) / 3600);
    var minutes = Math.floor((totalSec % 3600) / 60);
    var seconds = totalSec % 60;

    if (cdDays) cdDays.textContent = pad2(days);
    if (cdHours) cdHours.textContent = pad2(hours);
    if (cdMinutes) cdMinutes.textContent = pad2(minutes);
    if (cdSeconds) cdSeconds.textContent = pad2(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     4. SCROLL REVEAL CHOREOGRAPHY & SUBTLE PARALLAX
     ------------------------------------------------------------------------ */
  var revealItems = document.querySelectorAll('[data-reveal]');

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add('is-visible');
            revealObserver.unobserve(entries[i].target);
          }
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    for (var r = 0; r < revealItems.length; r++) {
      revealObserver.observe(revealItems[r]);
    }
  } else {
    for (var r2 = 0; r2 < revealItems.length; r2++) {
      revealItems[r2].classList.add('is-visible');
    }
  }

  var heroPortrait = document.getElementById('hero-portrait');
  if (heroPortrait && !prefersReducedMotion) {
    var ticking = false;
    window.addEventListener(
      'scroll',
      function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          var y = window.pageYOffset || document.documentElement.scrollTop || 0;
          if (y < window.innerHeight * 1.2) {
            var offset = Math.min(28, y * 0.045);
            heroPortrait.style.transform = 'translate3d(0, ' + offset.toFixed(1) + 'px, 0)';
          }
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     5. AMBIENT GOLDEN STARLIGHT DUST CANVAS (HERO)
     ------------------------------------------------------------------------ */
  var canvas = document.getElementById('starlight-canvas');
  if (canvas && canvas.getContext && !prefersReducedMotion) {
    var ctx = canvas.getContext('2d');
    var width = 0;
    var height = 0;
    var particles = [];
    var animId = null;
    var isHeroVisible = true;

    function resizeCanvas() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = width < 700 ? 22 : 42;
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.9 + 0.6,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -(Math.random() * 0.22 + 0.06),
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.018 + 0.008,
          gold: Math.random() > 0.25,
        });
      }
    }

    function drawCanvas() {
      if (!isHeroVisible) {
        animId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        var alpha = 0.18 + ((Math.sin(p.phase) + 1) / 2) * 0.58;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? 'rgba(228, 203, 137, ' + alpha.toFixed(2) + ')'
          : 'rgba(180, 205, 255, ' + (alpha * 0.7).toFixed(2) + ')';
        ctx.fill();
      }
      animId = requestAnimationFrame(drawCanvas);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    if ('IntersectionObserver' in window) {
      var heroObserver = new IntersectionObserver(
        function (entries) {
          isHeroVisible = entries[0] ? entries[0].isIntersecting : true;
          if (isHeroVisible && !animId) drawCanvas();
        },
        { threshold: 0.05 }
      );
      heroObserver.observe(canvas.parentElement);
    }
    drawCanvas();
  }

  /* ------------------------------------------------------------------------
     6. INTERACTIVE PROGRAMME TIMELINE (DAY FILTER + GOLDEN PROGRESS SPINE)
     ------------------------------------------------------------------------ */
  var dayTabs = document.querySelectorAll('.day-tab');
  var timelineDays = document.querySelectorAll('.timeline-day');
  var timelineEl = document.getElementById('programme-timeline');
  var timelineProgress = document.getElementById('timeline-progress');

  function updateTimelineSpine() {
    if (!timelineEl || !timelineProgress) return;
    var rect = timelineEl.getBoundingClientRect();
    var viewMid = window.innerHeight * 0.62;
    var pct = Math.max(0, Math.min(1, (viewMid - rect.top) / Math.max(1, rect.height)));
    timelineProgress.style.height = (pct * 100).toFixed(1) + '%';
  }

  window.addEventListener('scroll', updateTimelineSpine, { passive: true });
  updateTimelineSpine();

  for (var t = 0; t < dayTabs.length; t++) {
    (function (tab) {
      tab.addEventListener('click', function () {
        var filter = tab.getAttribute('data-day');
        for (var k = 0; k < dayTabs.length; k++) {
          var active = dayTabs[k] === tab;
          dayTabs[k].classList.toggle('is-active', active);
          dayTabs[k].setAttribute('aria-selected', String(active));
        }

        for (var m = 0; m < timelineDays.length; m++) {
          var dayGroup = timelineDays[m];
          var match = filter === 'all' || dayGroup.getAttribute('data-day') === filter;
          dayGroup.classList.toggle('is-hidden', !match);
          if (match) {
            var els = dayGroup.querySelectorAll('[data-reveal]');
            for (var n = 0; n < els.length; n++) {
              els[n].classList.add('is-visible');
            }
          }
        }

        requestAnimationFrame(updateTimelineSpine);
      });
    })(dayTabs[t]);
  }

  /* ------------------------------------------------------------------------
     7. CALENDAR EXPORT (.ICS) — ALL 8 OFFICIAL CEREMONIES (WAT / UTC+1)
     ------------------------------------------------------------------------ */
  var icsBtn = document.getElementById('download-ics-btn');
  if (icsBtn) {
    icsBtn.addEventListener('click', function () {
      var events = [
        {
          uid: 'adam-ache-01@mariage2027',
          start: '20270120T150000Z',
          end: '20270120T180000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Transport du trousseau',
          location: 'De Pitoa à Garoua (Face grande mosquée de Djamboutou)',
          desc: 'Transport du trousseau de la mariée de Pitoa à Garoua.',
        },
        {
          uid: 'adam-ache-02@mariage2027',
          start: '20270121T150000Z',
          end: '20270121T200000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Fête d’au revoir',
          location: 'Garoua (Face grande mosquée de Djamboutou)',
          desc: 'Fête d’au revoir à Garoua (Face grande mosquée de Djamboutou).',
        },
        {
          uid: 'adam-ache-03@mariage2027',
          start: '20270122T060000Z',
          end: '20270122T090000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Cérémonie religieuse (Nikah)',
          location: 'Garoua (Face grande mosquée de Djamboutou)',
          desc: 'Cérémonie religieuse (Nikah) à Garoua (Face grande mosquée de Djamboutou).',
        },
        {
          uid: 'adam-ache-04@mariage2027',
          start: '20270122T150000Z',
          end: '20270122T190000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Cérémonie de Dambordou',
          location: 'Garoua (Face grande mosquée de Djamboutou)',
          desc: 'Cérémonie de Dambordou à Garoua (Face grande mosquée de Djamboutou).',
        },
        {
          uid: 'adam-ache-05@mariage2027',
          start: '20270123T090000Z',
          end: '20270123T120000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Mariage civil',
          location: 'Mairie de Garoua 1er, Garoua, Cameroun',
          desc: 'Cérémonie de mariage civil à la mairie de Garoua 1er.',
        },
        {
          uid: 'adam-ache-06@mariage2027',
          start: '20270123T130000Z',
          end: '20270123T150000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Présentation de l’épouse à la belle-famille',
          location: 'Pitoa / Garoua, Cameroun',
          desc: 'Présentation de l’épouse à la belle-famille.',
        },
        {
          uid: 'adam-ache-07@mariage2027',
          start: '20270123T150000Z',
          end: '20270123T200000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Miskerou / Walima',
          location: 'Pitoa (domicile ALHADJI TALBA ABBA ADAM)',
          desc: 'Miskerou/Walima à Pitoa (domicile ALHADJI TALBA ABBA ADAM).',
        },
        {
          uid: 'adam-ache-08@mariage2027',
          start: '20270127',
          end: '20270128',
          allDay: true,
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Retour à Yaoundé',
          location: 'Yaoundé, Cameroun',
          desc: 'Retour définitif des mariés dans leur domicile conjugal à Yaoundé.',
        },
      ];

      var lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Mariage Adam Talba & Ache Maloum Kadidja//FR',
        'CALSCALE:GREGORIAN',
        'X-WR-CALNAME:Mariage Adam Talba & Ache Maloum Kadidja',
      ];

      var stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      for (var i = 0; i < events.length; i++) {
        var ev = events[i];
        lines.push('BEGIN:VEVENT');
        lines.push('UID:' + ev.uid);
        lines.push('DTSTAMP:' + stamp);
        if (ev.allDay) {
          lines.push('DTSTART;VALUE=DATE:' + ev.start);
          lines.push('DTEND;VALUE=DATE:' + ev.end);
        } else {
          lines.push('DTSTART:' + ev.start);
          lines.push('DTEND:' + ev.end);
        }
        lines.push('SUMMARY:' + ev.summary);
        lines.push('LOCATION:' + ev.location);
        lines.push('DESCRIPTION:' + ev.desc);
        lines.push('END:VEVENT');
      }

      lines.push('END:VCALENDAR');

      var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'mariage-adam-talba-ache-maloum-kadidja.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    });
  }

  /* ------------------------------------------------------------------------
     8. GALLERY LIGHTBOX & FAIRE-PART MODAL
     ------------------------------------------------------------------------ */
  function setupModal(modalId, openTriggerIds, closeBtnId) {
    var modal = document.getElementById(modalId);
    if (!modal) return;
    var closeBtn = document.getElementById(closeBtnId);

    function open() {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
    }

    for (var i = 0; i < openTriggerIds.length; i++) {
      var trigger = document.getElementById(openTriggerIds[i]);
      if (trigger) trigger.addEventListener('click', open);
    }

    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
    });
  }

  setupModal('gallery-lightbox', ['open-lightbox-img', 'open-lightbox-btn'], 'close-lightbox-btn');
  setupModal('fairepart-modal', ['open-fairepart-btn'], 'close-fairepart-btn');

  /* ------------------------------------------------------------------------
     9. CINEMATOGRAPHIC VIDEO PLAYER INTERACTION
     ------------------------------------------------------------------------ */
  var videoEl = document.getElementById('official-video');
  var videoOverlay = document.getElementById('video-play-overlay');
  var videoPlayBtn = document.getElementById('video-play-btn');
  var videoFullscreenBtn = document.getElementById('video-fullscreen-btn');

  function startCinemaVideo() {
    if (!videoEl) return;
    if (videoOverlay) videoOverlay.classList.add('is-hidden');
    videoEl.controls = true;
    try {
      var playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          videoEl.controls = true;
        });
      }
    } catch (e) {
      videoEl.controls = true;
    }
  }

  if (videoPlayBtn) videoPlayBtn.addEventListener('click', startCinemaVideo);
  if (videoOverlay) {
    videoOverlay.addEventListener('click', function (e) {
      if (e.target === videoOverlay) startCinemaVideo();
    });
  }

  if (videoEl) {
    videoEl.addEventListener('play', function () {
      if (videoOverlay) videoOverlay.classList.add('is-hidden');
      videoEl.controls = true;
      if (bgMusic && !bgMusic.paused) {
        wasPlayingBeforeVideo = true;
        pauseBgMusic();
      }
    });

    videoEl.addEventListener('pause', function () {
      if (wasPlayingBeforeVideo && !userMutedMusic && !videoEl.ended) {
        wasPlayingBeforeVideo = false;
        playBgMusic();
      }
    });

    videoEl.addEventListener('ended', function () {
      if (videoOverlay) videoOverlay.classList.remove('is-hidden');
      if (wasPlayingBeforeVideo && !userMutedMusic) {
        wasPlayingBeforeVideo = false;
        playBgMusic();
      }
    });
  }

  if (videoFullscreenBtn) {
    videoFullscreenBtn.addEventListener('click', function () {
      if (!videoEl) return;
      startCinemaVideo();
      if (videoEl.requestFullscreen) {
        videoEl.requestFullscreen();
      } else if (videoEl.webkitEnterFullscreen) {
        videoEl.webkitEnterFullscreen();
      }
    });
  }
})();
