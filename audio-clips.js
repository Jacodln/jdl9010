/* Recorded Thai voices (ElevenLabs: Bua, Mali) used in place of the device voice.
   Only used when the page is in Thai. If a file cannot be played, the page
   falls back to the device voice by calling onFail.
   A key listed in SEQ plays all its files one after another; any other key
   alternates between its files, one per press. */
(function () {
  var CLIPS = {
    hero: ['audio/t2253-mali.mp3'],
    did: ['audio/t2300-mali.mp3'],
    happens: ['audio/t2313-bua.mp3'],
    rule: ['audio/t2319-bua.mp3'],
    sharing: ['audio/t2334-bua.mp3'],
    recreate: ['audio/t2341-bua.mp3'],
    today: ['audio/t2240-bua.mp3', 'audio/t2247-mali.mp3'],
    introHero: ['audio/t1909-bua.mp3'],
    introduction: ['audio/t1935-bua.mp3'],
    format: ['audio/t1948-bua.mp3'],
    training: ['audio/t1952-bua.mp3'],
    question: ['audio/t1959-bua.mp3'],
    tool: ['audio/t2003-bua.mp3'],
    welcome: ['audio/t2029-bua.mp3'],
    clearing: ['audio/t2041-bua.mp3', 'audio/t2050-bua.mp3', 'audio/t2053-bua.mp3'],
    leading: ['audio/t2058-bua.mp3'],
    gameRules: ['audio/t2103-bua.mp3'],
    sessionOrder: ['audio/t2105-bua.mp3'],
    aiAfterSit: ['audio/m-sessionOrder-bua.mp3'],
    faq: ['audio/m-faq-bua.mp3'],
    timeUp: ['audio/m-timeUp-bua.mp3'],
    reflectQs: ['audio/m-reflectQs-bua.mp3'],
    upset: ['audio/m-upset-bua.mp3'],
    hereNow: ['audio/m-herenow-bua.mp3'],
    element8: ['audio/m-element8-bua.mp3'],
    integrity: ['audio/m-integrity1-bua.mp3', 'audio/m-integrity2-bua.mp3'],
    angry: ['audio/m-angry-bua.mp3'],
    aiRules: ['audio/m-aiRules-bua.mp3'],
    aiAngry: ['audio/m-aiAngry-bua.mp3'],
    aiClearing: ['audio/m-aiClearing-bua.mp3'],
    aiSharing: ['audio/m-aiSharing-bua.mp3'],
    aiRecreate: ['audio/m-aiRecreate-bua.mp3'],
    aiLeading: ['audio/m-aiLeading-bua.mp3'],
    aiExLeading: ['audio/m-aiExLeading-bua.mp3'],
    aiUpset: ['audio/m-aiUpset-bua.mp3'],
    aiExAngry: ['audio/m-aiExAngry-bua.mp3'],
    aiAskSit: ['audio/m-aiAskSit-bua.mp3'],
    aiIntegrity: ['audio/m-aiIntegrity-bua.mp3'],
    aiNoDo: ['audio/m-aiNoDo-bua.mp3'],
    aiExSharing: ['audio/m-aiExSharing-bua.mp3']
  };
  var SEQ = { clearing: true, integrity: true };
  var el = null, token = 0;

  function pick(key) {
    var list = CLIPS[key];
    if (!list || !list.length) { return ''; }
    var n = 0;
    try { n = parseInt(localStorage.getItem('dlClipN_' + key) || '0', 10) || 0; localStorage.setItem('dlClipN_' + key, String(n + 1)); } catch (e) {}
    return list[n % list.length];
  }

  function stop() {
    token++;
    if (el) { try { el.pause(); } catch (e) {} el = null; }
  }

  function play(key, onEnd, onFail) {
    var list = CLIPS[key];
    if (!list || !list.length) { return false; }
    var seq = !!SEQ[key];
    var first = seq ? list[0] : pick(key);
    stop();
    var my = token;
    var done = false;
    var i = 0;
    function finish(cb) {
      if (done || my !== token) { return; }
      done = true; el = null;
      if (cb) { cb(); }
    }
    function start(s) {
      var a = new Audio(s);
      el = a;
      a.addEventListener('ended', function () {
        if (my !== token) { return; }
        if (seq && i + 1 < list.length) { i++; start(list[i]); } else { finish(onEnd); }
      });
      a.addEventListener('error', function () { finish(onFail); });
      try {
        var p = a.play();
        if (p && p.catch) { p.catch(function () { finish(onFail); }); }
      } catch (e) { finish(onFail); }
    }
    start(first);
    return true;
  }

  window.DLClip = {
    has: function (key) { return !!(CLIPS[key] && CLIPS[key].length); },
    play: play,
    stop: stop
  };
})();
