
(() => {
  const homeView = document.getElementById("homeView");
  const worksView = document.getElementById("worksView");
  const navLinks = document.querySelectorAll("nav a");

  function route() {
    const hash = window.location.hash.slice(1);
    const showingWorks = hash === "works";

    homeView.hidden = showingWorks;
    worksView.hidden = !showingWorks;

    navLinks.forEach((link) => link.removeAttribute("aria-current"));
    const currentTarget = showingWorks
      ? "works"
      : hash === "about"
        ? "about"
        : "home";
    const currentLink = document.querySelector(`nav a[href="#${currentTarget}"]`);

    if (currentLink) currentLink.setAttribute("aria-current", "page");

    const target = !showingWorks && hash
      ? document.getElementById(hash)
      : null;

    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", route);
  route();

  /* Pachelbel's Canon in D (public domain), played as a music box. */
  var ctx, master, rev, dl;
  var playing = false;
  var schedulerId = null;
  var suspendTimeoutId = null;
  var nextSectionAt = null;
  var si = 0;
  var CH = 1.8;
  var nz;

  var bass = [50,45,47,42,43,38,43,45];
  var padN = [
    [62,66,69],[61,64,69],[62,66,71],[61,66,69],
    [62,67,71],[62,66,69],[62,67,71],[61,64,69]
  ];
  var melA = [78,76,74,73,71,69,71,73];
  var melB = [
    [78,74],[76,73],[74,71],[73,69],
    [71,67],[69,66],[71,67],[73,69]
  ];
  var melC = [
    [74,78,81,78],[73,76,81,76],
    [74,78,83,78],[73,78,81,78],
    [74,79,83,79],[74,78,81,78],
    [74,79,83,79],[73,76,81,76]
  ];
  var order = ['C','B','D','A'];

  var beatT0 = 0;
  var amp = 0;
  var swaying = false;
  var shotsEl = document.querySelector('#travel .trip');
  var calm = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  function fq(n) {
    return 440 * Math.pow(2, (n - 69) / 12);
  }

  function initAudio() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();

    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    nz = ctx.createBuffer(
      1,
      Math.floor(ctx.sampleRate * .2),
      ctx.sampleRate
    );

    var nd = nz.getChannelData(0);
    for (var q = 0; q < nd.length; q++) {
      nd[q] = Math.random() * 2 - 1;
    }

    var len = Math.floor(ctx.sampleRate * 3.2);
    var buf = ctx.createBuffer(2, len, ctx.sampleRate);

    for (var c = 0; c < 2; c++) {
      var d = buf.getChannelData(c);
      for (var i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) *
          Math.pow(1 - i / len, 2.4);
      }
    }

    rev = ctx.createConvolver();
    rev.buffer = buf;

    var wet = ctx.createGain();
    wet.gain.value = .65;
    rev.connect(wet);
    wet.connect(master);

    dl = ctx.createDelay(1);
    dl.delayTime.value = .5;

    var fb = ctx.createGain();
    fb.gain.value = .25;
    dl.connect(fb);
    fb.connect(dl);
    dl.connect(rev);
  }

  function box(t, n, v, dur) {
    var f = fq(n);
    dur = dur || (n > 84 ? 1.5 : 2.4);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.09 * v, t + .006);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);

    [[1,1],[2,.28],[4.01,.09]].forEach(function(p) {
      var o = ctx.createOscillator();
      var pg = ctx.createGain();

      o.type = 'sine';
      o.frequency.value = f * p[0];
      pg.gain.value = p[1];

      o.connect(pg);
      pg.connect(g);
      o.start(t);
      o.stop(t + dur + .1);
    });

    var send = ctx.createGain();
    send.gain.value = .55;

    g.connect(master);
    g.connect(send);
    send.connect(rev);
    send.connect(dl);
  }

  function soft(t, n, gain, len, cut) {
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    var f = ctx.createBiquadFilter();

    o.type = 'triangle';
    o.frequency.value = fq(n);
    f.type = 'lowpass';
    f.frequency.value = cut;

    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + .6);
    g.gain.setValueAtTime(gain, t + len);
    g.gain.linearRampToValueAtTime(0, t + len + 1.4);

    o.connect(f);
    f.connect(g);
    g.connect(rev);
    g.connect(master);

    o.start(t);
    o.stop(t + len + 1.5);
  }

  function hat(t, v) {
    var src = ctx.createBufferSource();
    var f = ctx.createBiquadFilter();
    var g = ctx.createGain();

    src.buffer = nz;
    f.type = 'highpass';
    f.frequency.value = 7000;

    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.035 * v, t + .004);
    g.gain.exponentialRampToValueAtTime(.0001, t + .07);

    src.connect(f);
    f.connect(g);
    g.connect(master);

    src.start(t);
    src.stop(t + .1);
  }

  function pluck(t, n, v) {
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    var f = ctx.createBiquadFilter();

    o.type = 'triangle';
    o.frequency.value = fq(n);
    f.type = 'lowpass';
    f.frequency.value = 800;

    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.13 * v, t + .006);
    g.gain.exponentialRampToValueAtTime(.0001, t + .42);

    o.connect(f);
    f.connect(g);
    g.connect(master);

    o.start(t);
    o.stop(t + .5);
  }

  /* Schedule one complete music section at a specific audio-clock time. */
  function playSection(t0) {
    var kind = order[si % order.length];
    var bt = CH / 4;

    beatT0 = t0;

    for (var i = 0; i < 8; i++) {
      var t = t0 + i * CH;

      [[0,0,1],[1,12,.55],[2,0,.9],[3,12,.55]].forEach(function(p) {
        pluck(t + p[0] * bt, bass[i] + p[1], p[2]);
      });

      padN[i].forEach(function(n) {
        soft(t, n, .014, CH, 1200);
      });

      padN[i].forEach(function(n, k) {
        box(t + bt + k * .012, n, .22, .5);
        box(t + 3 * bt + k * .012, n, .2, .5);
      });

      for (var k = 0; k < 8; k++) {
        hat(t + k * CH / 8, k % 2 ? .8 : .35);
      }

      if (kind === 'A') {
        box(t, melA[i], 1, 2.6);
        if (i % 2 === 1) {
          box(t + CH / 2, melA[i] + 12, .35, 1.2);
        }
      } else if (kind === 'B') {
        box(t, melB[i][0], 1, 1.6);
        box(t + CH / 2, melB[i][1], .85, 1.4);
      } else if (kind === 'C') {
        melC[i].forEach(function(n, k) {
          box(
            t + k * bt + (Math.random() - .5) * .01,
            n,
            k === 0 ? 1 : .75,
            1.1
          );
        });
      } else {
        var m = melC[i];
        var q = [m[0],m[1],m[2],m[3],m[2],m[1],m[0],m[1]];

        q.forEach(function(n, k) {
          box(
            t + k * bt / 2 + (Math.random() - .5) * .008,
            n,
            k % 2 === 0 ? .95 : .65,
            .8
          );
        });
      }
    }

    if (kind === 'A') {
      var r = t0 + 7 * CH + CH * .55;
      [86,90,93,98].forEach(function(n, k) {
        box(r + k * .1, n, .4);
      });
    }

    si++;
  }

  /* Audio-clock scheduler: never schedule a section twice. */
  function scheduleNextSection() {
    if (!playing || !ctx || ctx.state !== 'running') return;

    if (nextSectionAt === null) {
      nextSectionAt = ctx.currentTime + .08;
    }

    if (ctx.currentTime >= nextSectionAt - .5) {
      var t0 = Math.max(ctx.currentTime + .08, nextSectionAt);

      playSection(t0);
      nextSectionAt = t0 + CH * 8;
    }
  }

  function startScheduler() {
    if (!playing || !ctx || ctx.state !== 'running') return;
    if (schedulerId !== null) return;

    scheduleNextSection();
    schedulerId = setInterval(scheduleNextSection, 250);
  }

  function stopScheduler() {
    if (schedulerId !== null) {
      clearInterval(schedulerId);
      schedulerId = null;
    }
  }

  /* Travel photos sway left-right on the beat. */
  function swayLoop() {
    var tt = ctx
      ? ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) - beatT0
      : 0;

    amp += ((playing ? 1 : 0) - amp) * .08;

    var ph = Math.cos(Math.PI * tt / (CH / 4));

    if (shotsEl) {
      shotsEl.style.setProperty('--sx', (ph * 7 * amp).toFixed(2));
      shotsEl.style.setProperty('--sr', (ph * 2.2 * amp).toFixed(3));
    }

    if (!playing && amp < .003) {
      if (shotsEl) {
        shotsEl.style.setProperty('--sx', 0);
        shotsEl.style.setProperty('--sr', 0);
      }
      swaying = false;
      return;
    }

    requestAnimationFrame(swayLoop);
  }

  function startSway() {
    if (calm || !shotsEl || swaying) return;

    swaying = true;
    requestAnimationFrame(swayLoop);
  }

  async function setMusic(on) {
    if (on) {
      if (!ctx) initAudio();

      if (suspendTimeoutId !== null) {
        clearTimeout(suspendTimeoutId);
        suspendTimeoutId = null;
      }

      await ctx.resume();

      playing = true;

      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(.9, ctx.currentTime, 1.0);

      /* Keep nextSectionAt: already queued notes must not be scheduled again. */
      startScheduler();
      startSway();

    } else if (ctx) {
      playing = false;
      stopScheduler();

      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, .5);

      if (suspendTimeoutId !== null) {
        clearTimeout(suspendTimeoutId);
      }

      suspendTimeoutId = setTimeout(function() {
        suspendTimeoutId = null;

        if (!playing && ctx && ctx.state === 'running') {
          ctx.suspend();
        }
      }, 2500);
    }
  }

  /* Pause the scheduler while the page is hidden, then resume its audio clock. */
  document.addEventListener('visibilitychange', function() {
    if (!ctx || !playing) return;

    if (document.hidden) {
      stopScheduler();
      ctx.suspend();
    } else {
      ctx.resume().then(function() {
        if (playing && !document.hidden) {
          startScheduler();
        }
      }).catch(function(error) {
        console.error("Audio could not be resumed:", error);
      });
    }
  });

  const musicButton = document.getElementById("music");

  function syncMusicButton(isPlaying) {
    musicButton.setAttribute("aria-pressed", String(isPlaying));
    musicButton.classList.toggle("is-playing", isPlaying);
  }

  musicButton.addEventListener("click", async () => {
    const turnOn = musicButton.getAttribute("aria-pressed") !== "true";

    syncMusicButton(turnOn);

    try {
      await setMusic(turnOn);
    } catch (error) {
      syncMusicButton(false);
      console.error("Background music could not be started:", error);
    }
  });

  /* Portfolio image lightbox. */
  const lightbox = document.getElementById("lb");
  const lightboxImage = lightbox.querySelector("img");

  worksView.addEventListener("click", (event) => {
    const image = event.target.closest("img.pg");
    if (!image) return;

    lightboxImage.src = image.src;
    lightbox.hidden = false;
    lightbox.scrollTop = 0;
  });

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImage.removeAttribute("src");
  }

  lightbox.addEventListener("click", closeLightbox);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
