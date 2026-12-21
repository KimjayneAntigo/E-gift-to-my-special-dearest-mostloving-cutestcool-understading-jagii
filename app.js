/* =====================================================================
   MIDNIGHT BLUE ANNIVERSARY · INTERACTIVE CONTROLLER
   Passcode (1227) -> Scroll-to-Open Envelope -> Letter -> Orchestra Stage
   Mixtape unlocks Forget-Me-Not Bouquet -> Redirects to bouquet.html
   ===================================================================== */

(() => {
  'use strict';

  const PASSCODE = '1227';
  const WRONG_MSG = 'Gulang na jud ka Jagii. Please try again!!';
  const STORAGE_MIXTAPE = 'midnight_anniv_mixtape_opened';
  const STORAGE_UNLOCKED = 'midnight_anniv_unlocked';

  const $ = (id) => document.getElementById(id);
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const mapRange = (v, a, b) => clamp((v - a) / (b - a));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /* -------------------- Elements -------------------- */
  const gate = $('gate');
  const lockBadge = $('lockBadge');
  const pinDots = $('pinDots');
  const dots = Array.from(pinDots.querySelectorAll('.dot'));
  const pinError = $('pinError');
  const journey = $('journey');
  const progressFill = $('progressFill');

  const envelopeTrack = $('envelopeTrack');
  const deliveryHeader = $('deliveryHeader');
  const envelopeHover = $('envelopeHover');
  const envelopeWrap = $('envelopeWrap');
  const envFlapHinge = $('envFlapHinge');
  const waxSeal = $('waxSeal');
  const letterCard = $('letterCard');
  const cueOpen = $('cueOpen');
  const cueNext = $('cueNext');
  const stickers = Array.from(document.querySelectorAll('.env-sticker'));

  const stageSection = $('stage');
  const stageFrame = stageSection.querySelector('.stage-frame');
  const stageSubtitle = $('stageSubtitle');
  const propBouquet = $('propBouquet');
  const bouquetBadge = $('bouquetBadge');
  const propMixtape = $('propMixtape');
  const mixtapeBadge = $('mixtapeBadge');

  const toastEl = $('toast');
  const toastIcon = $('toastIcon');
  const toastText = $('toastText');
  const bloomTransition = $('bloomTransition');

  /* -------------------- Ambient & Stage Stars -------------------- */
  function populateStars(container, count, sizeRange) {
    if (!container) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const s = document.createElement('i');
      s.className = container.id === 'stageStars' ? 'stage-star' : 'amb-star';
      const sz = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]);
      s.style.cssText =
        `left:${(Math.random() * 100).toFixed(2)}%;` +
        `top:${(Math.random() * 100).toFixed(2)}%;` +
        `width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;` +
        `--t:${(2.6 + Math.random() * 3.8).toFixed(2)}s;` +
        `--d:${(Math.random() * 5).toFixed(2)}s;` +
        (Math.random() < 0.25 ? 'background:#cfe4ff;' : '');
      frag.appendChild(s);
    }
    container.appendChild(frag);
  }
  populateStars($('ambientStars'), 78, [1, 2.8]);
  populateStars($('stageStars'), 38, [1, 2.6]);

  /* -------------------- Toast Helper -------------------- */
  let toastTimer = null;
  function showToast(message, icon = '💙', duration = 3600) {
    clearTimeout(toastTimer);
    toastEl.classList.remove('is-hiding');
    toastIcon.textContent = icon;
    toastText.textContent = message;
    toastEl.hidden = false;
    // Force reflow so repeat triggers re-play entrance cleanly
    void toastEl.offsetWidth;
    toastTimer = setTimeout(() => {
      toastEl.classList.add('is-hiding');
      setTimeout(() => {
        if (toastEl.classList.contains('is-hiding')) toastEl.hidden = true;
      }, 280);
    }, duration);
  }

  /* -------------------- State -------------------- */
  let entered = '';
  let isChecking = false;
  let mixtapeOpened = false;
  let awaitingMixtapeReturn = false;

  try {
    mixtapeOpened = sessionStorage.getItem(STORAGE_MIXTAPE) === '1';
  } catch { /* ignore storage errors */ }

  /* -------------------- Page 1: Passcode Logic -------------------- */
  function renderDots() {
    dots.forEach((dot, idx) => {
      dot.classList.toggle('filled', idx < entered.length);
    });
    pinDots.setAttribute('aria-label', `${entered.length} of 4 digits entered`);
  }

  function revealJourney(scrollToStage = false) {
    document.body.classList.remove('locked');
    gate.hidden = true;
    journey.hidden = false;
    try { sessionStorage.setItem(STORAGE_UNLOCKED, '1'); } catch { /* ignore */ }
    requestAnimationFrame(() => {
      updateScrollAnimations();
      if (scrollToStage) {
        stageSection.scrollIntoView({ behavior: 'auto' });
        updateScrollAnimations();
      }
    });
  }

  function handleDigit(d) {
    if (isChecking || entered.length >= 4 || !document.body.classList.contains('locked')) return;
    pinError.textContent = '';
    pinDots.classList.remove('is-error', 'is-shake');
    entered += d;
    renderDots();
    if (navigator.vibrate) navigator.vibrate(10);

    if (entered.length === 4) {
      isChecking = true;
      if (entered === PASSCODE) {
        lockBadge.classList.add('is-open');
        if (navigator.vibrate) navigator.vibrate([18, 40, 24]);
        setTimeout(() => {
          gate.classList.add('unlocking');
          setTimeout(() => {
            revealJourney(false);
            window.scrollTo(0, 0);
            gate.classList.remove('unlocking');
            isChecking = false;
          }, 760);
        }, 360);
      } else {
        pinError.textContent = WRONG_MSG;
        pinDots.classList.add('is-error', 'is-shake');
        if (navigator.vibrate) navigator.vibrate([45, 50, 45]);
        setTimeout(() => {
          entered = '';
          renderDots();
          pinDots.classList.remove('is-error', 'is-shake');
          isChecking = false;
        }, 720);
      }
    }
  }

  function handleBackspace() {
    if (isChecking || !entered.length || !document.body.classList.contains('locked')) return;
    entered = entered.slice(0, -1);
    pinError.textContent = '';
    pinDots.classList.remove('is-error', 'is-shake');
    renderDots();
  }

  gate.querySelectorAll('.key[data-digit]').forEach((btn) => {
    btn.addEventListener('click', () => handleDigit(btn.dataset.digit));
  });
  $('keyBack').addEventListener('click', handleBackspace);

  window.addEventListener('keydown', (e) => {
    if (!document.body.classList.contains('locked')) return;
    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      handleDigit(e.key);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      handleBackspace();
    }
  });

  /* -------------------- Pages 2 & 3: Scroll-to-Open Envelope -------------------- */
  // Outward parallax vectors for each sticker so the envelope breathes as it opens
  const stickerVectors = stickers.map((el) => {
    if (el.classList.contains('s-star-tl')) return [-44, -36, -14];
    if (el.classList.contains('s-moon-tl')) return [-30, -52, -8];
    if (el.classList.contains('s-heart-l')) return [-56, -10, -18];
    if (el.classList.contains('s-bow-tr')) return [54, -44, 18];
    if (el.classList.contains('s-butterfly')) return [62, -16, 22];
    if (el.classList.contains('s-books-bl')) return [-58, 36, -12];
    if (el.classList.contains('s-headset')) return [-36, 48, -12];
    if (el.classList.contains('s-cat-br')) return [52, 34, 12];
    if (el.classList.contains('s-guitar-r')) return [64, 8, 14];
    if (el.classList.contains('s-sprig-r')) return [-58, 8, -16];
    if (el.classList.contains('s-gifts-bl')) return [34, 46, 12];
    if (el.classList.contains('memories-tiles')) return [0, 56, 0];
    return [0, -24, 0];
  });

  const stickerBaseTransforms = [
    'rotate(-16deg)', 'rotate(-18deg)', 'rotate(22deg)', 'rotate(16deg)',
    'rotate(-6deg)', 'rotate(-10deg)', 'rotate(7deg)', 'rotate(14deg)',
    'rotate(-10deg)', 'rotate(-20deg)', 'rotate(8deg)', 'translateX(-50%) rotate(-1.5deg)'
  ];

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = null;

  function updateScrollAnimations() {
    rafId = null;
    if (journey.hidden) return;

    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const totalProgress = clamp(window.scrollY / docH);
    progressFill.style.transform = `scaleX(${totalProgress.toFixed(4)})`;

    // Track progress inside the tall envelope section (0 = closed, 1 = letter fully open)
    const rect = envelopeTrack.getBoundingClientRect();
    const scrollable = Math.max(1, envelopeTrack.offsetHeight - window.innerHeight);
    const p = clamp(-rect.top / scrollable);

    // Enable hover wiggle only while the envelope is still closed / opening
    envelopeHover.classList.toggle('is-wiggle-ready', p < 0.35);

    // 1. Header fades & rises subtly as envelope opens
    const headerFade = easeOutCubic(mapRange(p, 0.04, 0.34));
    deliveryHeader.style.opacity = String(1 - headerFade);
    deliveryHeader.style.transform = `translate3d(0, ${(-38 * headerFade).toFixed(1)}px, 0)`;

    // 2. Real wax seal lifts off & dissolves just before flap swings open
    const sealFade = easeOutCubic(mapRange(p, 0.03, 0.22));
    waxSeal.style.opacity = String(1 - sealFade);
    waxSeal.style.transform = `translate(-50%, -50%) translate3d(0, ${(-26 * sealFade).toFixed(1)}px, 0) scale(${(1 + 0.14 * sealFade).toFixed(3)})`;
    waxSeal.style.pointerEvents = p > 0.22 ? 'none' : 'auto';

    // 3. Top flap rotates open smoothly in 3D (0deg -> 178deg), revealing starry liner
    const flapT = easeInOutCubic(mapRange(p, 0.08, 0.42));
    const flapAngle = flapT * 178;
    envFlapHinge.style.transform = `rotateX(${flapAngle.toFixed(2)}deg)`;
    // Tuck opened flap behind the rising letter so the card slides cleanly out front
    envFlapHinge.style.zIndex = flapT > 0.46 ? '1' : '5';

    // 4. Letter card slides UP out of the pocket, then pops cleanly IN FRONT of the envelope!
    const pullT = easeOutCubic(mapRange(p, 0.28, 0.56));   // emerges vertically from pocket
    const revealT = easeInOutCubic(mapRange(p, 0.54, 0.84)); // glides cleanly forward & centers

    const startScale = window.innerWidth < 520 ? 0.84 : 0.88;
    const endScale = window.innerWidth < 520 ? 0.98 : 1.08;
    const letterScale = startScale + (0.94 - startScale) * pullT + (endScale - 0.94) * revealT;
    // Slide up out of the pocket (-66%), then settle comfortably in center (-26%) in front of envelope
    const letterY = 12 - pullT * 78 + revealT * 42;

    letterCard.style.opacity = String(clamp(pullT * 2.2));
    // Once emerged clear of the envelope lip, raise ABOVE all folds & stickers!
    const isLetterFront = revealT > 0.05;
    letterCard.style.zIndex = isLetterFront ? '18' : '3';
    envelopeHover.classList.toggle('is-letter-front', isLetterFront);
    letterCard.style.transform = `translate3d(-50%, ${letterY.toFixed(2)}%, 0) scale(${letterScale.toFixed(3)})`;

    // 5. Envelope itself gently settles downward & scales down slightly behind the open letter
    const envSettle = easeInOutCubic(mapRange(p, 0.36, 0.84));
    envelopeWrap.style.transform = `translate3d(0, ${(envSettle * 18).toFixed(2)}vh, 0) scale(${(1 - envSettle * 0.10).toFixed(3)})`;

    // 6. Stickers parallax outward softly & dim gently so letter stays ultra-legible
    const drift = easeOutCubic(mapRange(p, 0.06, 0.56));
    const stickerDim = 1 - 0.48 * easeOutCubic(mapRange(p, 0.38, 0.76));
    stickers.forEach((el, i) => {
      const [dx, dy, dr] = stickerVectors[i];
      const base = stickerBaseTransforms[i] || '';
      if (reducedMotion.matches) {
        el.style.opacity = String(stickerDim);
        return;
      }
      el.style.transform =
        `${base} translate3d(${(dx * drift).toFixed(1)}px, ${(dy * drift).toFixed(1)}px, 0) rotate(${(dr * drift).toFixed(1)}deg)`;
      el.style.opacity = String(clamp(stickerDim, 0.38, 1));
    });

    // 7. Toggle scroll cues ("scroll to open ↓" -> "scroll to next page ↓")
    const openCueOp = 1 - easeOutCubic(mapRange(p, 0.06, 0.28));
    cueOpen.style.opacity = String(openCueOp);
    cueOpen.style.pointerEvents = openCueOp > 0.25 ? 'auto' : 'none';

    const nextCueOp = easeOutCubic(mapRange(p, 0.68, 0.90));
    cueNext.style.opacity = String(nextCueOp);
    cueNext.style.pointerEvents = nextCueOp > 0.25 ? 'auto' : 'none';
  }

  function scheduleScrollUpdate() {
    if (rafId == null) {
      rafId = requestAnimationFrame(updateScrollAnimations);
    }
  }

  window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
  window.addEventListener('resize', scheduleScrollUpdate, { passive: true });

  // Helpful click shortcuts on wax seal / cues / top nav
  function scrollToLetterOpen() {
    const scrollable = Math.max(1, envelopeTrack.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: envelopeTrack.offsetTop + scrollable * 0.86,
      behavior: reducedMotion.matches ? 'auto' : 'smooth'
    });
  }
  waxSeal.addEventListener('click', scrollToLetterOpen);
  // Also allow clicking the closed envelope itself to smoothly open it
  envelopeHover.addEventListener('click', (e) => {
    if (envelopeHover.classList.contains('is-wiggle-ready') && !e.target.closest('#letterCard')) {
      scrollToLetterOpen();
    }
  });
  cueOpen.addEventListener('click', scrollToLetterOpen);
  cueNext.addEventListener('click', () => {
    stageSection.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  });

  /* -------------------- Page 4: Stage Mixtape -> Bouquet Unlock -------------------- */
  function applyStageState() {
    if (mixtapeOpened) {
      stageFrame.classList.add('bouquet-unlocked');
      propBouquet.classList.remove('is-locked');
      propBouquet.classList.add('is-unlocked');
      propBouquet.setAttribute('aria-label', 'Open your unlocked Forget-Me-Not Bouquet');
      bouquetBadge.textContent = 'Unlocked ✨';

      propMixtape.classList.remove('is-ready');
      propMixtape.classList.add('is-opened');
      mixtapeBadge.textContent = 'Opened ✓ ♪';

      stageSubtitle.textContent = 'Your Forget-Me-Not Bouquet is unlocked — tap it on the left! 💐💙';
    } else {
      stageFrame.classList.remove('bouquet-unlocked');
      propBouquet.classList.add('is-locked');
      propBouquet.classList.remove('is-unlocked');
      propBouquet.setAttribute('aria-label', 'Forget-me-not flower bouquet (locked until Mixtape is opened)');
      bouquetBadge.textContent = '🔒 Locked';

      propMixtape.classList.add('is-ready');
      propMixtape.classList.remove('is-opened');
      mixtapeBadge.textContent = 'Play First ♪';

      stageSubtitle.textContent = 'Start with the Mixtape on the right to unlock your bouquet ♪';
    }
  }

  function unlockBouquetState() {
    if (mixtapeOpened) return;
    mixtapeOpened = true;
    try { sessionStorage.setItem(STORAGE_MIXTAPE, '1'); } catch { /* ignore */ }
    applyStageState();
  }

  // Clicking the Mixtape opens https://tinyurl.com/2yxezvcf in a new tab AND unlocks the bouquet
  propMixtape.addEventListener('click', () => {
    const wasLocked = !mixtapeOpened;
    unlockBouquetState();
    if (wasLocked) {
      awaitingMixtapeReturn = true;
    }
  });

  // Welcome notification when returning from the Mixtape tab!
  function onReturnToTab() {
    if (document.visibilityState === 'visible' && awaitingMixtapeReturn && mixtapeOpened) {
      awaitingMixtapeReturn = false;
      showToast('Your Forget-Me-Not Bouquet is now unlocked! Tap it on the left 💐💙', '✨', 4600);
    }
  }
  document.addEventListener('visibilitychange', onReturnToTab);
  window.addEventListener('focus', onReturnToTab);

  // Clicking the Forget-Me-Not Bouquet
  propBouquet.addEventListener('click', () => {
    if (!mixtapeOpened) {
      // Shake bouquet & show notification + spotlight the mixtape!
      propBouquet.classList.remove('is-shake');
      void propBouquet.offsetWidth;
      propBouquet.classList.add('is-shake');

      stageFrame.classList.remove('mixtape-pulse');
      propMixtape.classList.remove('is-attention');
      void propMixtape.offsetWidth;
      stageFrame.classList.add('mixtape-pulse');
      propMixtape.classList.add('is-attention');
      setTimeout(() => {
        stageFrame.classList.remove('mixtape-pulse');
        propMixtape.classList.remove('is-attention');
      }, 1700);

      if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
      showToast('Psst! Open the Mixtape on the right first to unlock your bouquet ♪💙', '🎵', 3800);
      return;
    }

    // Unlocked! Play brief glowing bloom transition and go to bouquet.html
    bloomTransition.classList.add('active');
    if (navigator.vibrate) navigator.vibrate([20, 30, 40]);
    setTimeout(() => {
      window.location.href = 'bouquet.html';
    }, reducedMotion.matches ? 40 : 560);
  });

  /* -------------------- Initial Boot -------------------- */
  // If coming back from bouquet.html via "← Stage" (#stage), skip straight to Page 4 unlocked!
  if (window.location.hash === '#stage') {
    unlockBouquetState();
    applyStageState();
    revealJourney(true);
  } else {
    applyStageState();
    renderDots();
  }
})();
