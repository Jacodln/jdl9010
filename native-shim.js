/* Used only inside the Android app build. Not loaded by the website. */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) { return; }
  var P = C.Plugins || {};
  var TTS = P.TextToSpeech, LN = P.LocalNotifications;

  /* ---- Spoken text: use Android text-to-speech instead of the browser one ---- */
  if (TTS) {
    var gen = 0, queue = [], busy = false;
    var Utter = function (text) {
      this.text = text; this.lang = ''; this.voice = null;
      this.rate = 1; this.pitch = 1; this.volume = 1;
      this.onend = null; this.onerror = null;
    };
    var next = function () {
      if (busy || !queue.length) { return; }
      var item = queue.shift(), u = item.u, g = item.g;
      if (g !== gen) { next(); return; }
      if (!String(u.text || '').trim() || u.volume === 0) {
        if (u.onend) { try { u.onend({}); } catch (e) {} }
        next(); return;
      }
      busy = true;
      TTS.speak({ text: String(u.text), lang: u.lang || 'th-TH', rate: u.rate || 1, pitch: u.pitch || 1, volume: 1, category: 'ambient' })
        .then(function () { if (g !== gen) { return; } busy = false; if (u.onend) { try { u.onend({}); } catch (e) {} } next(); })
        .catch(function (err) { if (g !== gen) { return; } busy = false; if (u.onerror) { try { u.onerror(err); } catch (e) {} } next(); });
    };
    var fake = {
      speaking: false, pending: false, paused: false, onvoiceschanged: null,
      getVoices: function () {
        return [
          { name: 'Android', lang: 'th-TH', voiceURI: 'android-th', default: true, localService: true },
          { name: 'Android', lang: 'en-US', voiceURI: 'android-en', default: false, localService: true }
        ];
      },
      speak: function (u) { queue.push({ u: u, g: gen }); next(); },
      cancel: function () { gen++; queue = []; busy = false; try { TTS.stop(); } catch (e) {} },
      pause: function () {}, resume: function () {},
      addEventListener: function () {}, removeEventListener: function () {}
    };
    try { Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true, writable: true }); }
    catch (e) { try { window.speechSynthesis = fake; } catch (e2) {} }
    window.SpeechSynthesisUtterance = Utter;
  }

  /* ---- End-of-sit notification, so the bell works with the screen locked ---- */
  if (LN) {
    var NID = 1001, MIN = 10, chReady = false;
    var ensureChannel = function () {
      if (chReady) { return Promise.resolve(); }
      return LN.createChannel({ id: 'bell', name: 'Deep Listening', description: '', importance: 5, visibility: 1, vibration: true })
        .then(function () { chReady = true; }).catch(function () { chReady = true; });
    };
    var plan = function () {
      LN.requestPermissions().then(function (r) {
        if (!r || r.display !== 'granted') { return; }
        return ensureChannel().then(function () {
          return LN.cancel({ notifications: [{ id: NID }] }).catch(function () {}).then(function () {
            return LN.schedule({ notifications: [{
              id: NID, title: 'Deep Listening', body: 'ครบ 10 นาที', channelId: 'bell',
              schedule: { at: new Date(Date.now() + MIN * 60000), allowWhileIdle: true }
            }] });
          });
        });
      }).catch(function () {});
    };
    var cancel = function () { try { LN.cancel({ notifications: [{ id: NID }] }).catch(function () {}); } catch (e) {} };
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('#bStart, #bStop') : null;
      if (!t) { return; }
      if (t.id === 'bStart') { plan(); } else { cancel(); }
    }, true);
  }
})();
