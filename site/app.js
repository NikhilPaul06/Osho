// Osho Radio: YouTube IFrame API se lectures chalata hai, radio ki tarah
(function () {
  const cats = window.CATEGORIES || [];
  const $ = (id) => document.getElementById(id);
  const thumb = (id) => "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
  let player = null, ready = false, started = false, catIndex = 0, trackIndex = 0;
  let sp = null, spReady = false, spLoadedUri = null;   // Spotify controller
  const isSpotify = () => cats[catIndex] && cats[catIndex].type === "spotify";

  $("lecture-count").textContent = cats.reduce((n, c) => n + c.lectures.length, 0);

  // Mood chips (hero) + channel cards (neeche) dono banao
  cats.forEach((c, i) => {
    const chip = document.createElement("button");
    chip.className = "chip"; chip.dataset.index = i;
    chip.textContent = c.emoji + " " + c.name;
    chip.addEventListener("click", () => { startRadio(); playCategory(i); });
    $("chips").appendChild(chip);

    const card = document.createElement("button");
    card.className = "channel"; card.dataset.index = i;
    const img = c.type === "spotify" ? c.cover : thumb(c.lectures[0].id);
    card.style.backgroundImage = "linear-gradient(180deg, rgba(20,10,6,.35), rgba(20,10,6,.95)), url('" + img + "')";
    card.innerHTML = '<span class="emoji">' + c.emoji + "</span><strong>" + c.name + '</strong><span class="hi">' + c.nameHi +
      "</span><small>" + c.desc + "</small><em>" + (c.type === "spotify" ? "Spotify series" : c.lectures.length + " lectures") + "</em>";
    card.addEventListener("click", () => { startRadio(); playCategory(i); window.scrollTo({ top: 0, behavior: "smooth" }); });
    $("channel-grid").appendChild(card);
  });

  // Radio jaisa: channel badlo toh random lecture se shuru
  function playCategory(i) {
    catIndex = i;
    trackIndex = Math.floor(Math.random() * cats[i].lectures.length);
    loadTrack();
  }

  function loadTrack() {
    const c = cats[catIndex], t = c.lectures[trackIndex];
    document.querySelectorAll("[data-index]").forEach((el) =>
      el.classList.toggle("active", Number(el.dataset.index) === catIndex));
    const bar = document.querySelector(".player-bar");
    if (c.type === "spotify") {
      // YouTube roko, Spotify chalao
      if (ready && player.pauseVideo) player.pauseVideo();
      bar.classList.add("spotify-mode");
      $("spotify-wrap").hidden = false;
      if (spReady) {
        if (spLoadedUri !== c.uri) { sp.loadUri(c.uri); spLoadedUri = c.uri; }
        if (started) sp.play();
      }
      return;
    }
    bar.classList.remove("spotify-mode");
    $("spotify-wrap").hidden = true;
    if (spReady) sp.pause();
    $("now-title").textContent = t.title;
    $("credits").textContent = "Channel: " + c.name + " · Source: OSHO on YouTube";
    document.querySelectorAll("[data-index]").forEach((el) =>
      el.classList.toggle("active", Number(el.dataset.index) === catIndex));
    $("yt-link").href = "https://www.youtube.com/watch?v=" + t.id;
    $("blocked").style.backgroundImage = "url('" + thumb(t.id) + "')";
    $("blocked").hidden = true;
    if (ready) player.loadVideoById(t.id);
  }

  // YouTube error codes: 2 = galat ID, 5 = HTML5 error, 100 = video hata diya, 101/150 = owner ne embed band kiya
  function onPlayerError(e) {
    console.warn("YouTube error", e.data, "for", cats[catIndex].lectures[trackIndex].id);
    if (e.data === 101 || e.data === 150 || e.data === 153) {
      // Skip mat karo (warna saare ek ke baad ek fail hote), YouTube ka link dikhao
      $("blocked").hidden = false;
      $("play").textContent = "▶";
    } else {
      step(1); // video hi nahi mila toh agla
    }
  }

  function step(dir) {
    if (isSpotify()) {
      // Spotify mein agla/pichhla = 30 second aage/peeche
      if (spReady) sp.seek(Math.max(0, Math.floor(spPos / 1000) + dir * 30));
      return;
    }
    const n = cats[catIndex].lectures.length;
    trackIndex = (trackIndex + dir + n) % n;
    loadTrack();
  }

  function startRadio() {
    if (started) return;
    started = true;
    $("start-overlay").classList.add("hidden");
    loadTrack();
  }

  $("start-overlay").addEventListener("click", startRadio);
  $("prev").addEventListener("click", () => { startRadio(); step(-1); });
  $("next").addEventListener("click", () => { startRadio(); step(1); });
  $("play").addEventListener("click", () => {
    if (!started) return startRadio();
    if (isSpotify()) return spReady && sp.togglePlay();
    if (!$("blocked").hidden) return window.open($("yt-link").href, "_blank", "noopener");
    if (ready) player.getPlayerState() === 1 ? player.pauseVideo() : player.playVideo();
  });
  $("mute").addEventListener("click", () => {
    if (!ready) return;
    if (player.isMuted()) { player.unMute(); $("mute").textContent = "🔊"; }
    else { player.mute(); $("mute").textContent = "🔇"; }
  });
  // Progress bar par click = us jagah seek
  $("progress").addEventListener("click", (e) => {
    if (!ready || !player.getDuration()) return;
    const r = e.currentTarget.getBoundingClientRect();
    player.seekTo(((e.clientX - r.left) / r.width) * player.getDuration(), true);
  });

  // Change Theme: sandhya (sunset) -> raat (night) -> subah (dawn)
  const themes = ["sandhya", "raat", "subah"], labels = { sandhya: "Sandhya 🌅", raat: "Raat 🌙", subah: "Subah 🌄" };
  let th = Math.max(0, themes.indexOf(localStorage.getItem("osho-theme")));
  const applyTheme = () => { document.documentElement.dataset.theme = themes[th]; $("theme-btn").textContent = "Change Theme · " + labels[themes[th]]; };
  applyTheme();
  $("theme-btn").addEventListener("click", (e) => { e.stopPropagation(); th = (th + 1) % themes.length; localStorage.setItem("osho-theme", themes[th]); applyTheme(); });

  $("share").href = "https://wa.me/?text=" + encodeURIComponent("Osho ke pravachan non-stop sunno: " + location.href);

  const fmt = (s) => { s = Math.floor(s || 0); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = String(s % 60).padStart(2, "0");
    return h ? h + ":" + String(m).padStart(2, "0") + ":" + x : m + ":" + x; };
  setInterval(() => {
    if (!ready || !player.getDuration) return;
    const cur = player.getCurrentTime(), dur = player.getDuration();
    $("t-cur").textContent = fmt(cur); $("t-dur").textContent = fmt(dur);
    $("progress-bar").style.width = dur ? (cur / dur) * 100 + "%" : "0";
  }, 1000);

  // YouTube API ready hone par yeh call hota hai
  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player("yt-player", {
      playerVars: { rel: 0, playsinline: 1 },
      events: {
        onReady: () => { ready = true; if (started) loadTrack(); else if (!isSpotify()) player.cueVideoById(cats[catIndex].lectures[0].id); },
        onStateChange: (e) => { $("play").textContent = e.data === 1 ? "❚❚" : "▶"; if (e.data === 0) step(1); },
        onError: onPlayerError
      }
    });
  };

  // Spotify iFrame API ready hone par
  let spPos = 0;
  window.onSpotifyIframeApiReady = function (IFrameAPI) {
    const spCat = cats.find((c) => c.type === "spotify");
    if (!spCat) return;
    IFrameAPI.createController($("sp-embed"), { uri: spCat.uri, width: "100%", height: 152 }, (ctrl) => {
      sp = ctrl; spLoadedUri = spCat.uri;
      sp.addListener("ready", () => { spReady = true; if (started && isSpotify()) sp.play(); });
      sp.addListener("playback_update", (e) => {
        spPos = e.data.position;
        if (isSpotify()) $("play").textContent = e.data.isPaused ? "▶" : "❚❚";
      });
    });
  };

  // Shuru mein Spotify channel ho toh wahi dikhao
  if (isSpotify()) { document.querySelector(".player-bar").classList.add("spotify-mode"); $("spotify-wrap").hidden = false; }

  if (cats.length) {
    $("now-title").textContent = cats[0].lectures[0].title;
    if (!isSpotify()) $("yt-link").href = "https://www.youtube.com/watch?v=" + cats[0].lectures[0].id;
  }
})();
