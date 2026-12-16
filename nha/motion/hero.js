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
        <div class="nha-cover__identity">
          <div class="nha-cover__label"></div>
          <div class="nha-cover__trust" role="list" aria-label="NHA at a glance"></div>
        </div>
        <h1></h1>
        <div class="nha-cover__description" aria-live="polite" aria-atomic="true"><span></span></div>
        <a class="nha-cover__cta"><span></span><span aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:block"><path d="M2 12h19m-8-8 8 8-8 8"/></svg></span></a>
      </div>
      <div class="nha-cover__chapters" role="group" aria-label="Choose a chapter"></div>
    </section>`;
    const root = host.firstElementChild;
    root.querySelector(".nha-cover__label").textContent = settings.label;
    const trustIcons = {
      shield:'<path d="m12 3-8 3v5c0 5 3.5 8.3 8 10 4.5-1.7 8-5 8-10V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
      scales:'<path d="M12 3v18M7 21h10M4 7h16M6 7l-3 6h6L6 7Zm12 0-3 6h6l-3-6Z"/><path d="M3 13a3 3 0 0 0 6 0m6 0a3 3 0 0 0 6 0"/>',
      globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    };
    const trust = root.querySelector(".nha-cover__trust");
    for (const indicator of settings.trustIndicators || []) {
      const item = document.createElement("span");
      item.className = "nha-cover__trust-item"; item.setAttribute("role", "listitem");
      if (Object.hasOwn(trustIcons, indicator.icon)) item.innerHTML = '<svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+trustIcons[indicator.icon]+'</svg>';
      const caption = document.createElement("span"); caption.textContent = indicator.label;
      item.appendChild(caption); trust.appendChild(item);
    }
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
    const sequenceControl = document.createElement("button");
    sequenceControl.type = "button";
    sequenceControl.className = "nha-cover__sequence";
    root.appendChild(sequenceControl);
    let playback = "off", playId = 0;
    let active = 0, wanted = 0, wantedAutomatic = false, revision = 0, destroyed = false, running = false;
    let bodyAnimations = [], zoom, dissolve, outgoing, swapTimer = 0;
    let sequenceEnabled = !mq.matches, userPaused = false, completed = false, fallback = false;
    let sequenceTimer = 0, sequenceDeadline = 0, dwellRemaining = 6000, loadTimer = 0, zoomSuspended = false;
    const holds = new Set(document.hidden ? ["visibility"] : []);
    const mediaBlocked = () => userPaused || mq.matches || [...holds].some(reason => reason !== "focus");
    const advanceBlocked = () => mediaBlocked() || holds.has("focus");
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

    function renderSequenceControl() {
      sequenceControl.hidden = mq.matches;
      const label = completed ? "Replay story" : sequenceEnabled && !userPaused ? "Pause story" : "Resume story";
      sequenceControl.textContent = label;
      sequenceControl.setAttribute("aria-label", label);
      sequenceControl.setAttribute("aria-pressed", String(userPaused || !sequenceEnabled));
    }
    // The round control is for the current film; the text control governs the sequence.
    function setControl(mode) {
      playback = mode;
      const shown = userPaused && mode === "playing" ? "paused" : mode;
      control.hidden = !shown || shown === "off" || mq.matches;
      if (!control.hidden) {
        const verb = {playing:"Pause", paused:"Resume", ended:"Replay", blocked:"Play"}[shown];
        control.title = verb + " " + chapters[active][0] + " film";
        control.setAttribute("aria-label", control.title);
        control.dataset.action = shown;
        const path = shown === "playing" ? '<path fill="currentColor" d="M6 5h4v14H6zm8 0h4v14h-4z"/>' :
          shown === "ended" ? '<path d="M4 10a8 8 0 1 1 1.2 6M4 4v6h6" fill="none" stroke="currentColor" stroke-width="2"/>' :
          '<path fill="currentColor" d="M7 4l13 8-13 8z"/>';
        control.innerHTML = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">' + path + '</svg>';
      }
      renderSequenceControl();
    }
    function clearClock(preserve = true) {
      if (sequenceTimer && preserve) dwellRemaining = Math.max(0, sequenceDeadline - Date.now());
      clearTimeout(sequenceTimer); sequenceTimer = sequenceDeadline = 0;
    }
    function clearLoad() { clearTimeout(loadTimer); loadTimer = 0; }
    function retire(i) { const video = films[i]; if (video) {video.pause();video.hidden = true;} }
    function finishSequence() {
      clearClock(false); sequenceEnabled = false; completed = true; renderSequenceControl();
    }
    function advance() {
      if (destroyed || !sequenceEnabled || advanceBlocked() || running) return;
      if (active === media.length - 1) {finishSequence();return;}
      choose(active + 1, true);
    }
    function schedule() {
      clearClock();
      if (destroyed || !sequenceEnabled || advanceBlocked() || running) return;
      if (wanted !== active && wantedAutomatic) {choose(wanted,true);return;}
      if (playback === "ended") {advance();return;}
      if (media[active].video && !fallback) return;
      sequenceDeadline = Date.now() + dwellRemaining;
      sequenceTimer = setTimeout(() => {
        sequenceTimer = sequenceDeadline = 0;dwellRemaining = 0;advance();
      },dwellRemaining);
    }
    function runFilm(i, restart) {
      if (destroyed || mediaBlocked() || !media[i].video || i !== active) return;
      if (!zoom) zoom = push(i);
      const id = ++playId;
      const current = () => !destroyed && id === playId && i === active && !mq.matches;
      let video = films[i];
      if (!video) {
        video = films[i] = document.createElement("video");
        video.hidden = true;video.muted = video.defaultMuted = true;video.playsInline = true;
        video.loop = false;video.preload = "metadata";video.disablePictureInPicture = true;
        video.poster = posters[i].src;video.src = new URL(media[i].video, baseURL).href;
        shots[i].appendChild(video);
      }
      function failed() {
        if (!current()) return;
        clearLoad();video.pause();video.hidden = true;zoom?.pause();
        fallback = true;dwellRemaining = 4000;setControl("off");schedule();
        root.dispatchEvent(new CustomEvent("nha-film-error", {detail:media[i].key, bubbles:true}));
      }
      function watch() {
        clearLoad();
        if (!mediaBlocked()) loadTimer = setTimeout(() => {if (current() && playback === "playing" && !mediaBlocked()) failed();},12000);
      }
      video.onerror = failed;
      video.onwaiting = () => {if(current() && playback === "playing")watch();};
      video.onplaying = () => {
        if (!current() || video.paused || mediaBlocked() || playback !== "playing") return;
        clearLoad();video.hidden = false;
        if (zoom?.playState === "paused") zoom.play();
      };
      video.onended = () => {
        if (!current()) return;
        clearLoad();zoom?.pause();setControl("ended");schedule();
      };
      if (restart && video.readyState >= 1) video.currentTime = 0;
      if (!restart && video.ended) {setControl("ended");schedule();return;}
      fallback = false;setControl("playing");watch();
      video.play().catch(error => {
        if (!current() || playback !== "playing" || mediaBlocked()) return;
        if (error.name !== "NotAllowedError") {failed();return;}
        clearLoad();zoom?.pause();fallback = true;dwellRemaining = 4000;
        setControl("blocked");schedule();
      });
    }
    function applySuspension() {
      if (mediaBlocked()) {
        clearClock();clearLoad();films.forEach(video => video.pause());
        if (zoom?.playState === "running") {zoomSuspended = true;zoom.pause();}
      } else {
        const video = films[active];
        if (video?.ended && playback === "playing") setControl("ended");
        else if (media[active].video && ["playing","paused"].includes(playback) && (!video || video.paused)) runFilm(active,false);
        if (zoomSuspended && zoom?.playState === "paused" && playback !== "ended" && !fallback) zoom.play();
        zoomSuspended = false;
      }
      setControl(playback);schedule();
    }
    function pauseSequence(reason = "user") {
      if (destroyed) return;
      if (reason === "user") userPaused = true;else holds.add(reason);
      applySuspension();
    }
    function resumeSequence(reason = "user") {
      if (destroyed) return;
      if (reason === "user") {
        if (completed) {
          completed = false;sequenceEnabled = true;userPaused = false;
          if (active === 0) {dwellRemaining = 6000;fallback = false;wanted = active;zoom?.cancel();zoom = push(0);applySuspension();return;}
          choose(0,true);return;
        }
        sequenceEnabled = true;userPaused = false;
        if (!zoom && !mq.matches) zoom = push(active);
      } else holds.delete(reason);
      applySuspension();
    }
    sequenceControl.onclick = () => {
      if (completed || !sequenceEnabled || userPaused) resumeSequence();else pauseSequence();
    };
    control.onclick = () => {
      if (destroyed || mq.matches || !media[active].video) return;
      if (playback === "playing" && !userPaused) {pauseSequence();return;}
      const replay = playback === "ended";
      if (replay) {sequenceEnabled = false;completed = false;if (zoom) zoom.currentTime = 0;}
      userPaused = false;clearClock();runFilm(active,replay);renderSequenceControl();
    };
    function cancelText() {
      clearTimeout(swapTimer);bodyAnimations.forEach(a => a.cancel());bodyAnimations = [];
    }
    function setImmediate(i) {
      ++playId;clearClock(false);clearLoad();setControl("off");
      films.forEach((film,j) => retire(j));cancelText();
      if (dissolve) dissolve.onfinish = null;
      dissolve?.cancel();zoom?.cancel();
      shots.forEach((el,j) => {el.getAnimations?.().forEach(a => a.cancel());el.hidden = i !== j;el.style.zIndex = "0";});
      active = i;outgoing = dissolve = zoom = null;zoomSuspended = false;running = false;
      fallback = false;dwellRemaining = media[i].video ? 4000 : 6000;
      selectButton(i);updateCopy(i);
      if (media[i].video && !mq.matches) {setControl("paused");runFilm(i,true);}
      applySuspension();
    }
    function go(i) {
      if (destroyed || i === active) return;
      if (mq.matches || !shots[i].animate) {setImmediate(i);return;}
      running = true;++playId;clearClock(false);clearLoad();
      const previous = active;films[previous]?.pause();setControl("off");
      outgoing = shots[previous];zoom?.pause();
      const incoming = shots[i];incoming.getAnimations().forEach(a => a.cancel());
      outgoing.style.zIndex = "0";incoming.style.zIndex = "1";incoming.hidden = false;
      active = i;fallback = false;dwellRemaining = media[i].video ? 4000 : 6000;zoomSuspended = false;
      selectButton(i);zoom = push(i);
      if (media[i].video) {setControl("paused");runFilm(i,true);}
      dissolve = incoming.animate([{opacity:0},{opacity:1}],{duration:timing.crossfade,easing:"cubic-bezier(.33,0,.67,1)"});
      cancelText();
      bodyAnimations = [copy,label].map(el => el.animate([{opacity:1},{opacity:0}],{duration:timing.textOut,easing:"ease-in-out",fill:"forwards"}));
      swapTimer = setTimeout(() => {
        cancelText();updateCopy(i);
        bodyAnimations = [copy,label].map(el => el.animate([{opacity:0},{opacity:1}],{duration:timing.textIn,easing:"ease-out"}));
      },timing.textOut);
      const previousShot = outgoing;
      dissolve.onfinish = () => {
        if (destroyed) return;
        retire(previous);previousShot.hidden = true;previousShot.getAnimations().forEach(a => a.cancel());
        outgoing = null;running = false;
        if (wanted !== active) choose(wanted,wantedAutomatic);else schedule();
      };
      applySuspension();
    }
    async function choose(i, automatic = false) {
      if (destroyed || !Number.isInteger(i) || !shots[i]) return;
      if (!automatic) {sequenceEnabled = false;completed = false;clearClock();renderSequenceControl();}
      else if (!sequenceEnabled || advanceBlocked()) return;
      wanted = i;wantedAutomatic = automatic;
      const request = ++revision;
      if (i === active || running) return;
      const img = posters[i];
      if (!img.getAttribute("src")) img.src = new URL(media[i].still,baseURL).href;
      try {
        if (img.decode) await img.decode();
        else if (!img.complete) await new Promise((resolve,reject) => {img.addEventListener("load",resolve,{once:true});img.addEventListener("error",reject,{once:true});});
        if (!img.naturalWidth) throw new Error("Missing photo");
      } catch {
        if (request === revision && !destroyed) {
          wanted = active;if (automatic) finishSequence();
          root.dispatchEvent(new CustomEvent("nha-image-error",{detail:chapters[i][1],bubbles:true}));
        }
        return;
      }
      if (!destroyed && request === revision && (!automatic || !advanceBlocked())) go(i);
    }
    function reduce() {
      if (destroyed) return;
      sequenceEnabled = false;completed = false;clearClock(false);clearLoad();
      if (mq.matches) {const target = wanted;setImmediate(active);if (target !== active) choose(target,false);}
      else setControl(media[active].video ? "blocked" : "off");
      renderSequenceControl();
    }
    function push(i) {
      if (mq.matches || !shots[i].animate) return null;
      const phone = window.matchMedia("(max-width: 740px)").matches;
      const scale = media[i].zoom[phone ? "phone" : "desktop"];
      return shots[i].animate([{transform:"scale(1)"},{transform:"scale("+scale+")"}],{duration:timing.push,easing:"cubic-bezier(.26,.65,.54,1)",fill:"forwards"});
    }
    function suspend() {if (document.hidden) pauseSequence("visibility");else resumeSequence("visibility");}
    function policyMessage(event) {if (event.detail?.open) pauseSequence("policy-message");else resumeSequence("policy-message");}
    const focusedAction = target => link.contains(target) || !!root.querySelector(".nha-cover__watch")?.contains(target);
    function focusIn(event) {if (focusedAction(event.target)) {holds.add("focus");schedule();}}
    function focusOut(event) {if (!focusedAction(event.relatedTarget)) {holds.delete("focus");schedule();}}
    root.addEventListener("focusin",focusIn);root.addEventListener("focusout",focusOut);
    host.addEventListener("nha:policy-message",policyMessage);
    document.addEventListener("visibilitychange",suspend);mq.addEventListener("change",reduce);
    const observer = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.target === root) {
        if (entry.isIntersecting) resumeSequence("offscreen");else pauseSequence("offscreen");
      }
    },{threshold:0}) : null;
    observer?.observe(root);
    zoom = push(0);
    if (media[0].video) {setControl("paused");runFilm(0,true);}
    applySuspension();renderSequenceControl();
    return {
      select:i => choose(i,false),pause:pauseSequence,resume:resumeSequence,
      destroy() {
        if (destroyed) return;
        destroyed = true;++playId;clearClock(false);clearLoad();observer?.disconnect();
        films.forEach(video => {
          video.onplaying = video.onended = video.onerror = video.onwaiting = null;
          video.pause();video.removeAttribute("src");video.load();
        });
        ++revision;mq.removeEventListener("change",reduce);document.removeEventListener("visibilitychange",suspend);
        host.removeEventListener("nha:policy-message",policyMessage);
        root.removeEventListener("focusin",focusIn);root.removeEventListener("focusout",focusOut);
        if (dissolve) dissolve.onfinish = null;
        cancelText();shots.forEach(el => el.getAnimations?.().forEach(a => a.cancel()));root.remove();
      }
    };
  };
})();
