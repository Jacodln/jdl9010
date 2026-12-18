/* Recorded Thai voices (ElevenLabs: Bua, Mali) used in place of the device voice.
   Only used when the page is in Thai. If a file cannot be played, the page
   falls back to the device voice by calling onFail. */
(function () {
  var CLIPS = {
    did: ['audio/t2300-mali.mp3'],
    happens: ['audio/t2313-bua.mp3'],
    rule: ['audio/t2319-bua.mp3'],
    clearing: ['audio/t2326-bua.mp3'],
    sharing: ['audio/t2334-bua.mp3'],
    recreate: ['audio/t2341-bua.mp3'],
    today: ['audio/t2240-bua.mp3', 'audio/t2247-mali.mp3']
  };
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
    var src = pick(key);
    if (!src) { return false; }
    stop();
    var my = token;
    var a = new Audio(src);
    var done = false;
    el = a;
    function finish(cb) {
      if (done || my !== token) { return; }
      done = true; el = null;
      if (cb) { cb(); }
    }
    a.addEventListener('ended', function () { finish(onEnd); });
    a.addEventListener('error', function () { finish(onFail); });
    try {
      var p = a.play();
      if (p && p.catch) { p.catch(function () { finish(onFail); }); }
    } catch (e) { finish(onFail); }
    return true;
  }

  window.DLClip = {
    has: function (key) { return !!(CLIPS[key] && CLIPS[key].length); },
    play: play,
    stop: stop
  };
})();
