/* Load as a classic script, then call mountNhaHero(element, {base: "nha/"}).
   base contains images/, media/ and fonts/. The host page supplies its own masthead. */
(() => {
  "use strict";
  window.mountNhaHero = function mountNhaHero(host, {base, settings = window.NHAMedia, onChange = () => {}} = {}) {
    if (!host || !settings?.chapters?.length) throw new Error("NHA hero requires a host and the central media settings.");
    const media = settings.chapters;
    const chapters = media.map(c => [c.title,c.frame,c.description,c.action,c.url]);
    const timing = settings.transition;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const baseURL = new URL(base ?? settings.base, document.baseURI);
    host.innerHTML = `<section class="nha-cover" aria-label="American hemp">
      <div class="nha-cover__stage" aria-hidden="true"></div>
      <div class="nha-cover__text">
        <div class="nha-cover__label"></div>
        <h1></h1>
        <div class="nha-cover__description" aria-live="polite" aria-atomic="true"><span></span></div>
        <a class="nha-cover__cta"><span></span><span aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:block"><path d="M2 12h19m-8-8 8 8-8 8"/></svg></span></a>
      </div>
      <div class="nha-cover__chapters" role="group" aria-label="Choose a chapter"></div>
    </section>`;
    const root = host.firstElementChild;
    root.querySelector(".nha-cover__label").textContent = settings.label;
    const heading = root.querySelector("h1");
    heading.append(document.createTextNode(settings.headline[0]), document.createElement("br"), document.createTextNode(settings.headline[1]));
    const select = s => root.querySelector(".nha-cover__" + s);
    const stage = select("stage"), group = select("chapters"), link = select("cta");
    const copy = select("description").firstElementChild, label = link.firstElementChild;
    const shots = [], posters = [], films = [], buttons = [];
    const control = document.createElement("button");
    control.type = "button";
    control.className = "nha-cover__playback";
    control.hidden = true;
    root.appendChild(control);
    let playback = "off", playId = 0, resumeFilm = false, resumeZoom = false;
    let active = 0, wanted = 0, revision = 0, destroyed = false, running = false;
    let bodyAnimations = [], zoom, dissolve, outgoing, swapTimer = 0;
    function updateCopy(i) {
      const [chapter,,,action,url] = chapters[i];
      copy.textContent = chapters[i][2];
      label.textContent = action;
      link.setAttribute("href", url);
      onChange({chapter, key:media[i].key, index:i, action, url});
    }
    function selectButton(i) {
      buttons.forEach((btn, j) => btn.setAttribute("aria-pressed", String(j === i)));
    }
    chapters.forEach(([title,id], i) => {
      const shot = document.createElement("div");
      shot.className = "nha-cover__shot";
      shot.dataset.frame = id;
      for (const [name,value] of Object.entries(media[i].framing)) shot.style.setProperty("--"+name.replace(/[A-Z]/g,c=>"-"+c.toLowerCase()),value);
      shot.hidden = i !== 0;
      const img = document.createElement("img");
      img.alt = "";
      img.decoding = "async";
      if (!i) {
        img.fetchPriority = "high";
        img.src = new URL(media[i].still, baseURL).href;
      }
      shot.appendChild(img);
      stage.appendChild(shot);
      shots.push(shot);
      posters.push(img);
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = '<span aria-hidden="true">0' + (i + 1) + '</span>';
      button.appendChild(document.createTextNode(media[i].shortTitle));
      if (title !== media[i].shortTitle) {
        const long = document.createElement("span");long.className = "nha-cover__long";
        long.textContent = title.slice(media[i].shortTitle.length);button.appendChild(long);
      }
      button.setAttribute("aria-label", title);
      button.onclick = () => choose(i);
      button.onkeydown = e => {
        const j = {ArrowLeft:(i+chapters.length-1)%chapters.length, ArrowRight:(i+1)%chapters.length,Home:0,End:chapters.length-1}[e.key];
        if (!Number.isInteger(j)) return;
        e.preventDefault();
        buttons[j].focus();
        choose(j);
      };
      group.appendChild(button);
      buttons.push(button);
    });
    selectButton(0);
    updateCopy(0);

    // Keep the real poster underneath the film until a decoded frame is playing.
    function setControl(mode) {
      playback = mode;
      control.hidden = !mode || mode === "off" || mq.matches;
      if (control.hidden) return;
      const verb = {playing:"Pause", paused:"Resume", ended:"Replay", blocked:"Play"}[mode];
      control.title = verb + " " + chapters[active][0] + " film";
      control.setAttribute("aria-label", control.title);
      control.dataset.action = mode;
      const path = mode === "playing" ? '<path fill="currentColor" d="M6 5h4v14H6zm8 0h4v14h-4z"/>' :
        mode === "ended" ? '<path d="M4 10a8 8 0 1 1 1.2 6M4 4v6h6" fill="none" stroke="currentColor" stroke-width="2"/>' :
        '<path fill="currentColor" d="M7 4l13 8-13 8z"/>';
      control.innerHTML = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">' + path + '</svg>';
    }
    function retire(i) {
      const video = films[i];
      if (!video) return;
      video.pause();
      video.hidden = true;
    }
    function runFilm(i, restart) {
      if (destroyed || mq.matches || !media[i].video || i !== active || document.hidden) return;
      if (!zoom) zoom = push(i);
      const id = ++playId;
      const current = () => !destroyed && id === playId && i === active && !mq.matches;
      let video = films[i];
      if (!video) {
        video = films[i] = document.createElement("video");
        video.hidden = true;
        video.muted = video.defaultMuted = true;
        video.playsInline = true;
        video.loop = false;
        video.preload = "metadata";
        video.disablePictureInPicture = true;
        video.poster = posters[i].src;
        video.src = new URL(media[i].video, baseURL).href;
        shots[i].appendChild(video);
      }
      function failed() {
        if (!current()) return;
        video.pause();
        video.hidden = true;
        zoom?.pause();
        setControl("off");
        root.dispatchEvent(new CustomEvent("nha-film-error", {detail:media[i].key, bubbles:true}));
      }
      video.onerror = failed;
      video.onplaying = () => {
        if (!current() || video.paused || playback !== "playing") return;
        video.hidden = false;
        if (zoom?.playState === "paused") zoom.play();
      };
      video.onended = () => {
        if (!current()) return;
        // Don't seek, loop or replace the element: the final frame stays on screen.
        zoom?.pause();
        setControl("ended");
      };
      if (restart && video.readyState >= 1) video.currentTime = 0;
      setControl("playing");
      video.play().catch(error => {
        if (!current() || playback !== "playing") return;
        if (error.name !== "NotAllowedError") { failed(); return; }
        zoom?.pause();
        setControl("blocked");
      });
    }
    control.onclick = () => {
      if (destroyed || mq.matches || !media[active].video) return;
      resumeFilm = resumeZoom = false;
      if (playback === "playing") {
        films[active].pause();
        zoom?.pause();
        setControl("paused");
      } else {
        const replay = playback === "ended";
        if (replay && zoom) zoom.currentTime = 0;
        runFilm(active, replay);
      }
    };
    function cancelText() {
      clearTimeout(swapTimer);
      bodyAnimations.forEach(a => a.cancel());
      bodyAnimations = [];
    }
    function setImmediate(i) {
      ++playId;
      resumeFilm = resumeZoom = false;
      setControl("off");
      films.forEach((film, j) => retire(j));
      cancelText();
      if (dissolve) dissolve.onfinish = null;
      dissolve?.cancel();
      zoom?.cancel();
      shots.forEach((el,j) => {
        el.getAnimations?.().forEach(a => a.cancel());
        el.hidden = i !== j;
        el.style.zIndex = "0";
      });
      active = i;
      outgoing = dissolve = zoom = null;
      running = false;
      selectButton(i);
      updateCopy(i);
    }
    function go(i) {
      if (destroyed || i === active) return;
      if (mq.matches || !shots[i].animate) { setImmediate(i); return; }
      // A new selection can supersede a pending one. Keep at most two photos visible.
      running = true;
      ++playId;
      const previous = active;
      films[previous]?.pause();
      setControl("off");
      outgoing = shots[previous];
      zoom?.pause();
      const incoming = shots[i];
      incoming.getAnimations().forEach(a => a.cancel());
      outgoing.style.zIndex = "0";
      incoming.style.zIndex = "1";
      incoming.hidden = false;
      active = i;
      selectButton(i);
      zoom = push(i);
      if (i) runFilm(i, true);
      dissolve = incoming.animate([{opacity:0},{opacity:1}],
        {duration:timing.crossfade, easing:"cubic-bezier(.33,0,.67,1)"});
      cancelText();
      bodyAnimations = [copy,label].map(el => el.animate([{opacity:1},{opacity:0}],
        {duration:timing.textOut, easing:"ease-in-out",fill:"forwards"}));
      swapTimer = setTimeout(() => {
        cancelText();
        updateCopy(i);
        bodyAnimations = [copy,label].map(el => el.animate([{opacity:0},{opacity:1}],
          {duration:timing.textIn,easing:"ease-out"}));
      },timing.textOut);
      dissolve.onfinish = () => {
        if (destroyed) return;
        retire(previous);
        outgoing.hidden = true;
        outgoing.getAnimations().forEach(a => a.cancel());
        outgoing = null;
        running = false;
        if (wanted !== active) choose(wanted);
      };
    }
    async function choose(i) {
      if (destroyed || !Number.isInteger(i) || !shots[i]) return;
      wanted = i;
      resumeFilm = resumeZoom = false;
      const request = ++revision;
      if (i === active || running) return;
      const img = posters[i];
      if (!img.getAttribute("src")) img.src = new URL(media[i].still, baseURL).href;
      try {
        if (img.decode) await img.decode();
        else if (!img.complete) await new Promise((resolve, reject) => {
          img.addEventListener("load", resolve, {once:true});
          img.addEventListener("error", reject, {once:true});
        });
        if (!img.naturalWidth) throw new Error("Missing photo");
      } catch {
        if (request === revision && !destroyed) {
          wanted = active;
          root.dispatchEvent(new CustomEvent("nha-image-error",{detail:chapters[i][1],bubbles:true}));
        }
        return;
      }
      if (!destroyed && request === revision) go(i);
    }
    function reduce() {
      if (destroyed) return;
      if (!mq.matches) {
        if (active) setControl("blocked");
        return;
      }
      const target = wanted;
      setImmediate(active);
      if (target !== active) choose(target);
    }
    function push(i) {
      if (mq.matches || !shots[i].animate) return null;
      const phone = window.matchMedia("(max-width: 740px)").matches;
      const scale = media[i].zoom[phone ? "phone" : "desktop"];
      return shots[i].animate([{transform:"scale(1)"},{transform:"scale("+scale+")"}],
        {duration:timing.push,easing:"cubic-bezier(.26,.65,.54,1)",fill:"forwards"});
    }
    function suspend() {
      if (destroyed) return;
      if (document.hidden) {
        resumeFilm = playback === "playing";
        resumeZoom = zoom?.playState === "running";
        if (resumeFilm) {films[active]?.pause();setControl("paused");}
        zoom?.pause();
      } else {
        if (resumeFilm && films[active] && !films[active].ended) runFilm(active,false);
        else if (resumeZoom && !mq.matches) zoom?.play();
        resumeFilm = resumeZoom = false;
      }
    }
    document.addEventListener("visibilitychange",suspend);
    mq.addEventListener("change",reduce);
    zoom = push(0);
    if (document.hidden) {resumeZoom=!!zoom;zoom?.pause();}
    return {
      select: choose,
      destroy() {
        if (destroyed) return;
        destroyed = true;
        ++playId;
        films.forEach(video => {
          video.onplaying = video.onended = video.onerror = null;
          video.pause();
          video.removeAttribute("src");
          video.load();
        });
        ++revision;
        mq.removeEventListener("change",reduce);
        document.removeEventListener("visibilitychange",suspend);
        if (dissolve) dissolve.onfinish = null;
        cancelText();
        shots.forEach(el => el.getAnimations?.().forEach(a => a.cancel()));
        root.remove();
      }
    };
  };
})();
