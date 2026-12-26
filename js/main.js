/* ==========================================================================
   ADAM TALBA & ACHE MALOUM KADIDJA — INTERACTIVE EXPERIENCE ENGINE
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. BACKGROUND WEDDING MUSIC ENGINE + OPENING VEIL (ROYAL SEAL CURTAIN)
     ------------------------------------------------------------------------ */
  const veil = document.getElementById('entry-veil');
  const openInviteBtn = document.getElementById('open-invitation-btn');
  const bgMusic = document.getElementById('wedding-music');
  const musicToggle = document.getElementById('music-toggle');
  const musicToggleLabel = document.getElementById('music-toggle-label');

  const TARGET_VOLUME = 0.46;
  let userMutedMusic = false;
  let wasPlayingBeforeVideo = false;
  let fadeTimer = null;

  const updateMusicUI = (playing) => {
    if (!musicToggle) return;
    musicToggle.classList.toggle('is-playing', playing);
    musicToggle.setAttribute('aria-pressed', String(playing));
    musicToggle.setAttribute('aria-label', playing ? 'Couper la musique de fond' : 'Activer la musique de fond');
    if (musicToggleLabel) {
      musicToggleLabel.textContent = playing ? 'Son actif' : 'Musique';
    }
  };

  const rampVolume = (audioEl, targetVol, durationMs = 900) => {
    if (fadeTimer) clearInterval(fadeTimer);
    const steps = 18;
    const stepMs = durationMs / steps;
    const startVol = audioEl.volume;
    let current = 0;
    fadeTimer = setInterval(() => {
      current += 1;
      const ratio = Math.min(1, current / steps);
      audioEl.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * ratio));
      if (current >= steps) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, stepMs);
  };

  const playBgMusic = () => {
    if (!bgMusic || userMutedMusic) return;
    bgMusic.volume = 0.05;
    const p = bgMusic.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        updateMusicUI(true);
        rampVolume(bgMusic, TARGET_VOLUME, 900);
      }).catch(() => {
        updateMusicUI(false);
      });
    } else {
      bgMusic.volume = TARGET_VOLUME;
      updateMusicUI(true);
    }
  };

  const pauseBgMusic = () => {
    if (!bgMusic) return;
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
    bgMusic.pause();
    updateMusicUI(false);
  };

  musicToggle?.addEventListener('click', () => {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      userMutedMusic = false;
      playBgMusic();
    } else {
      userMutedMusic = true;
      pauseBgMusic();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!bgMusic) return;
    if (document.hidden && !bgMusic.paused) {
      bgMusic.pause();
      updateMusicUI(false);
    } else if (!document.hidden && !userMutedMusic && veil?.classList.contains('is-opened')) {
      const videoPlaying = document.getElementById('official-video') && !document.getElementById('official-video').paused;
      if (!videoPlaying) playBgMusic();
    }
  });

  const dismissVeil = () => {
    if (!veil || veil.classList.contains('is-opened')) return;
    veil.classList.add('is-opened');
    veil.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    // Launch official wedding music inside the user's tap/click gesture
    playBgMusic();
    // Trigger hero reveals right after curtain parts
    document.querySelectorAll('.hero [data-reveal]').forEach((el) => {
      el.classList.add('is-visible');
    });
  };

  if (veil) {
    // If visitor arrived via a direct anchor link (e.g. #programme or #contact), skip veil
    if (window.location.hash && window.location.hash !== '#accueil') {
      veil.classList.add('is-opened');
      veil.setAttribute('aria-hidden', 'true');
    } else {
      document.body.classList.add('no-scroll');
    }

    openInviteBtn?.addEventListener('click', dismissVeil);
    veil.addEventListener('click', (e) => {
      if (e.target === veil) dismissVeil();
    });
    document.addEventListener('keydown', (e) => {
      if (!veil.classList.contains('is-opened') && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
        e.preventDefault();
        dismissVeil();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. STICKY HEADER, SCROLL-SPY & MOBILE DRAWER
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const navLinks = document.querySelectorAll('.desktop-nav a');
  const drawerLinks = document.querySelectorAll('.mobile-drawer a');
  const sections = document.querySelectorAll('main section[id]');

  const setDrawerState = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('no-scroll', open);
  };

  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setDrawerState(!isOpen);
  });

  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => setDrawerState(false));
  });

  const onScrollHeader = () => {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 36);
    }

    // Active section highlight
    const scrollMarker = window.scrollY + window.innerHeight * 0.35;
    let activeId = 'accueil';
    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollMarker) {
        activeId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('is-active', target === activeId);
    });
  };

  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ------------------------------------------------------------------------
     3. LIVE COUNTDOWN TO MERCREDI 20 JANVIER 2027 · 16H00 (WAT / UTC+1)
     ------------------------------------------------------------------------ */
  const WEDDING_START = new Date('2027-01-20T16:00:00+01:00').getTime();
  const WEDDING_END = new Date('2027-01-27T23:59:59+01:00').getTime();

  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');
  const cdGrid = document.getElementById('countdown-grid');
  const cdStatus = document.getElementById('countdown-status');

  const pad2 = (n) => String(Math.max(0, n)).padStart(2, '0');

  const updateCountdown = () => {
    const now = Date.now();
    const diff = WEDDING_START - now;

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

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    if (cdDays) cdDays.textContent = pad2(days);
    if (cdHours) cdHours.textContent = pad2(hours);
    if (cdMinutes) cdMinutes.textContent = pad2(minutes);
    if (cdSeconds) cdSeconds.textContent = pad2(seconds);
  };

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     4. SCROLL REVEAL CHOREOGRAPHY & SUBTLE PARALLAX
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('[data-reveal]');

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // Subtle GPU-accelerated parallax on hero portrait
  const heroPortrait = document.getElementById('hero-portrait');
  if (heroPortrait && !prefersReducedMotion) {
    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = window.scrollY;
          if (y < window.innerHeight * 1.2) {
            const offset = Math.min(28, y * 0.045);
            heroPortrait.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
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
  const canvas = document.getElementById('starlight-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    let animId = null;
    let isHeroVisible = true;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 700 ? 24 : 44;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.9 + 0.6,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -(Math.random() * 0.22 + 0.06),
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.018 + 0.008,
        gold: Math.random() > 0.25,
      }));
    };

    const draw = () => {
      if (!isHeroVisible) {
        animId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const alpha = 0.18 + ((Math.sin(p.phase) + 1) / 2) * 0.58;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(228, 203, 137, ${alpha.toFixed(2)})`
          : `rgba(180, 205, 255, ${(alpha * 0.7).toFixed(2)})`;
        ctx.fill();
      }
      animId = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0]?.isIntersecting ?? true;
          if (isHeroVisible && !animId) draw();
        },
        { threshold: 0.05 }
      );
      heroObserver.observe(canvas.parentElement);
    }
    draw();
  }

  /* ------------------------------------------------------------------------
     6. INTERACTIVE PROGRAMME TIMELINE (DAY FILTER + GOLDEN PROGRESS SPINE)
     ------------------------------------------------------------------------ */
  const dayTabs = document.querySelectorAll('.day-tab');
  const timelineDays = document.querySelectorAll('.timeline-day');
  const timelineEl = document.getElementById('programme-timeline');
  const timelineProgress = document.getElementById('timeline-progress');

  const updateTimelineSpine = () => {
    if (!timelineEl || !timelineProgress) return;
    const rect = timelineEl.getBoundingClientRect();
    const viewMid = window.innerHeight * 0.62;
    const pct = Math.max(0, Math.min(1, (viewMid - rect.top) / Math.max(1, rect.height)));
    timelineProgress.style.height = `${(pct * 100).toFixed(1)}%`;
  };

  window.addEventListener('scroll', updateTimelineSpine, { passive: true });
  updateTimelineSpine();

  dayTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.day;
      dayTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      timelineDays.forEach((dayGroup) => {
        const match = filter === 'all' || dayGroup.dataset.day === filter;
        dayGroup.classList.toggle('is-hidden', !match);
        if (match) {
          dayGroup.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
        }
      });

      requestAnimationFrame(updateTimelineSpine);
    });
  });

  /* ------------------------------------------------------------------------
     7. CALENDAR EXPORT (.ICS) — ALL 8 OFFICIAL CEREMONIES (WAT / UTC+1)
     ------------------------------------------------------------------------ */
  const icsBtn = document.getElementById('download-ics-btn');
  if (icsBtn) {
    icsBtn.addEventListener('click', () => {
      const events = [
        {
          uid: 'adam-ache-01@mariage2027',
          start: '20270120T150000Z', // 16:00 WAT
          end: '20270120T180000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Transport du trousseau',
          location: 'De Pitoa à Garoua (Face grande mosquée de Djamboutou)',
          desc: 'Transport du trousseau de la mariée de Pitoa à Garoua.',
        },
        {
          uid: 'adam-ache-02@mariage2027',
          start: '20270121T150000Z', // 16:00 WAT
          end: '20270121T200000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Fête d’au revoir',
          location: 'Garoua (Face grande mosquée de Djamboutou)',
          desc: 'Fête d’au revoir à Garoua (Face grande mosquée de Djamboutou).',
        },
        {
          uid: 'adam-ache-03@mariage2027',
          start: '20270122T060000Z', // 07:00 WAT
          end: '20270122T090000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Cérémonie religieuse (Nikah)',
          location: 'Garoua (Face grande mosquée de Djamboutou)',
          desc: 'Cérémonie religieuse (Nikah) à Garoua (Face grande mosquée de Djamboutou).',
        },
        {
          uid: 'adam-ache-04@mariage2027',
          start: '20270122T150000Z', // 16:00 WAT
          end: '20270122T190000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Cérémonie de Dambordou',
          location: 'Garoua (Face grande mosquée de Djamboutou)',
          desc: 'Cérémonie de Dambordou à Garoua (Face grande mosquée de Djamboutou).',
        },
        {
          uid: 'adam-ache-05@mariage2027',
          start: '20270123T090000Z', // 10:00 WAT
          end: '20270123T120000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Mariage civil',
          location: 'Mairie de Garoua 1er, Garoua, Cameroun',
          desc: 'Cérémonie de mariage civil à la mairie de Garoua 1er.',
        },
        {
          uid: 'adam-ache-06@mariage2027',
          start: '20270123T130000Z', // 14:00 WAT
          end: '20270123T150000Z',
          summary: 'Mariage Adam Talba & Ache Maloum Kadidja — Présentation de l’épouse à la belle-famille',
          location: 'Pitoa / Garoua, Cameroun',
          desc: 'Présentation de l’épouse à la belle-famille.',
        },
        {
          uid: 'adam-ache-07@mariage2027',
          start: '20270123T150000Z', // 16:00 WAT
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

      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Mariage Adam Talba & Ache Maloum Kadidja//FR',
        'CALSCALE:GREGORIAN',
        'X-WR-CALNAME:Mariage Adam Talba & Ache Maloum Kadidja',
      ];

      const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      events.forEach((ev) => {
        lines.push('BEGIN:VEVENT');
        lines.push(`UID:${ev.uid}`);
        lines.push(`DTSTAMP:${stamp}`);
        if (ev.allDay) {
          lines.push(`DTSTART;VALUE=DATE:${ev.start}`);
          lines.push(`DTEND;VALUE=DATE:${ev.end}`);
        } else {
          lines.push(`DTSTART:${ev.start}`);
          lines.push(`DTEND:${ev.end}`);
        }
        lines.push(`SUMMARY:${ev.summary}`);
        lines.push(`LOCATION:${ev.location}`);
        lines.push(`DESCRIPTION:${ev.desc}`);
        lines.push('END:VEVENT');
      });

      lines.push('END:VCALENDAR');

      const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'mariage-adam-talba-ache-maloum-kadidja.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  /* ------------------------------------------------------------------------
     8. GALLERY LIGHTBOX & FAIRE-PART MODAL
     ------------------------------------------------------------------------ */
  const setupModal = (modalId, openTriggerIds, closeBtnId) => {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    const closeBtn = document.getElementById(closeBtnId);

    const open = () => {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      closeBtn?.focus();
    };

    const close = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
    };

    openTriggerIds.forEach((id) => {
      document.getElementById(id)?.addEventListener('click', open);
    });

    closeBtn?.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
    });
  };

  setupModal('gallery-lightbox', ['open-lightbox-img', 'open-lightbox-btn'], 'close-lightbox-btn');
  setupModal('fairepart-modal', ['open-fairepart-btn'], 'close-fairepart-btn');

  /* ------------------------------------------------------------------------
     9. CINEMATOGRAPHIC VIDEO PLAYER INTERACTION
     ------------------------------------------------------------------------ */
  const videoEl = document.getElementById('official-video');
  const videoOverlay = document.getElementById('video-play-overlay');
  const videoPlayBtn = document.getElementById('video-play-btn');
  const videoFullscreenBtn = document.getElementById('video-fullscreen-btn');

  const startCinemaVideo = () => {
    if (!videoEl) return;
    videoOverlay?.classList.add('is-hidden');
    videoEl.controls = true;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback if browser blocks unmuted programmatic play
        videoEl.controls = true;
      });
    }
  };

  videoPlayBtn?.addEventListener('click', startCinemaVideo);
  videoOverlay?.addEventListener('click', (e) => {
    if (e.target === videoOverlay) startCinemaVideo();
  });

  videoEl?.addEventListener('play', () => {
    videoOverlay?.classList.add('is-hidden');
    videoEl.controls = true;
    if (bgMusic && !bgMusic.paused) {
      wasPlayingBeforeVideo = true;
      pauseBgMusic();
    }
  });

  videoEl?.addEventListener('pause', () => {
    if (wasPlayingBeforeVideo && !userMutedMusic && !videoEl.ended) {
      wasPlayingBeforeVideo = false;
      playBgMusic();
    }
  });

  videoEl?.addEventListener('ended', () => {
    videoOverlay?.classList.remove('is-hidden');
    if (wasPlayingBeforeVideo && !userMutedMusic) {
      wasPlayingBeforeVideo = false;
      playBgMusic();
    }
  });

  videoFullscreenBtn?.addEventListener('click', () => {
    if (!videoEl) return;
    startCinemaVideo();
    if (videoEl.requestFullscreen) {
      videoEl.requestFullscreen();
    } else if (videoEl.webkitEnterFullscreen) {
      videoEl.webkitEnterFullscreen();
    }
  });
})();
