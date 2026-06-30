/* =========================================================
   Sadaqah Jariyah — Shehta El-Tanani
   Vanilla JS. No build step. GitHub Pages friendly.
   ========================================================= */

(function () {
  "use strict";

  /* -------------------------------------------------------
     1) STORE  — the only place that knows WHERE counts live.
     Today: localStorage (private, per-device).
     To enable SHARED global totals later, replace the bodies
     of get()/add() with fetch() calls to your API and keep
     the same async signatures — nothing else needs to change.
     ------------------------------------------------------- */
  // CONFIG ----------------------------------------------------------
  //  shared:true  -> ONE global total for every visitor worldwide.
  //                  1 deed by you + 2 by someone else = 3 for all.
  //  shared:false -> private per-device counts (localStorage only).
  //  To move to your own database later (e.g. Firebase), keep this
  //  same Store interface and swap remoteGet()/remoteInc() bodies.
  // -----------------------------------------------------------------
  var CONFIG = {
    shared: true,
    namespace: "shehta-eltanani-sadaqa",        // unique global bucket for this site
    api: "https://api.counterapi.dev/v1"        // free shared-counter backend (CORS enabled)
  };

  // Deeds that roll up into "total deeds". (Juz progress is excluded;
  // only completed khatmas count.)
  var COUNTED = ["fatiha", "tasbih", "istighfar", "salawat", "khatma", "tilawa"];

  var Store = (function () {
    var cache = {};               // values currently shown in the UI
    var LS = "shehta:deed:";

    function lsGet(name) {
      var v = Number(localStorage.getItem(LS + name) || 0);
      return isNaN(v) ? 0 : v;
    }

    // One atomic +1 on the shared backend, fired in the background with retry.
    function remoteInc(name, tries) {
      tries = tries == null ? 3 : tries;
      fetch(CONFIG.api + "/" + CONFIG.namespace + "/" + name + "/up")
        .then(function (r) { if (!r.ok) throw new Error(r.status); })
        .catch(function () {
          if (tries > 1) setTimeout(function () { remoteInc(name, tries - 1); }, 1500);
        });
    }

    // Read the current shared value without incrementing.
    function remoteGet(name) {
      return fetch(CONFIG.api + "/" + CONFIG.namespace + "/" + name + "/")
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { return j && typeof j.count === "number" ? j.count : 0; })
        .catch(function () { return 0; });
    }

    return {
      // Load opening values into the cache (global totals if shared).
      init: function () {
        if (CONFIG.shared) {
          return Promise.all(COUNTED.map(function (n) {
            return remoteGet(n).then(function (v) { cache[n] = v; });
          }));
        }
        COUNTED.forEach(function (n) { cache[n] = lsGet(n); });
        return Promise.resolve();
      },

      get: function (name) {
        if (cache[name] == null) cache[name] = CONFIG.shared ? 0 : lsGet(name);
        return Promise.resolve(cache[name]);
      },

      add: function (name, n) {
        n = n || 1;
        if (cache[name] == null) cache[name] = 0;
        cache[name] += n;                                  // optimistic: UI updates instantly
        if (CONFIG.shared) {
          for (var i = 0; i < n; i++) remoteInc(name);     // add to the global total
        } else {
          localStorage.setItem(LS + name, String(cache[name]));
        }
        return Promise.resolve(cache[name]);
      },

      total: function () {
        var sum = 0;
        COUNTED.forEach(function (n) { sum += (cache[n] || 0); });
        return Promise.resolve(sum);
      }
    };
  })();

  /* -------------------------------------------------------
     2) DHIKR + DUA CONTENT
     ------------------------------------------------------- */
  var TASBIH = [
    { ar: "سُبْحَانَ اللَّهِ", en: "Glory be to Allah" },
    { ar: "الْحَمْدُ لِلَّهِ", en: "All praise is for Allah" },
    { ar: "اللَّهُ أَكْبَرُ", en: "Allah is the Greatest" },
    { ar: "لَا إِلَٰهَ إِلَّا اللَّهُ", en: "There is no god but Allah" },
    { ar: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", en: "Glory and praise be to Allah" }
  ];

  var DUAS = [
    {
      ar: "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ",
      en: "O Allah, forgive him, have mercy on him, give him well-being and pardon him."
    },
    {
      ar: "اللَّهُمَّ وَسِّعْ مُدْخَلَهُ وَنَوِّرْ لَهُ قَبْرَهُ",
      en: "O Allah, make spacious his place of entry and illuminate his grave for him."
    },
    {
      ar: "اللَّهُمَّ اجْعَلْ قَبْرَهُ رَوْضَةً مِنْ رِيَاضِ الْجَنَّةِ",
      en: "O Allah, make his grave a garden from the gardens of Paradise."
    },
    {
      ar: "اللَّهُمَّ أَبْدِلْهُ دَارًا خَيْرًا مِنْ دَارِهِ وَأَهْلًا خَيْرًا مِنْ أَهْلِهِ",
      en: "O Allah, give him a home better than his home and a family better than his family."
    }
  ];

  /* -------------------------------------------------------
     3) i18n
     ------------------------------------------------------- */
  var I18N = {
    ar: {
      "brand": "صدقة جارية",
      "nav.deeds": "الأعمال", "nav.quran": "القرآن", "nav.dua": "الدعاء", "nav.about": "عنه",
      "nav.reader": "المصحف", "nav.guestbook": "سجل الدعاء",
      "reader.title": "تلاوة سورة يس والمُلك", "reader.sub": "اقرأ واستمع، وأهدِ الثواب إلى روحه",
      "reader.yasin": "سورة يس", "reader.mulk": "سورة المُلك",
      "reader.load": "افتح المصحف", "reader.hint": "يُحمّل المصحف الكريم من موقع quran.com",
      "reader.external": "افتح في موقع quran.com ↗", "reader.dedicate": "أتممتُ التلاوة وأهديتها إليه",
      "gb.title": "سجل الدعاء", "gb.sub": "اترك دعوةً له، تبقى ذكرى وأثراً طيباً",
      "gb.namePh": "اسمك (اختياري)", "gb.msgPh": "اكتب دعاءً للمرحوم…",
      "gb.submit": "أضف دعوتك",
      "gb.note": "تُحفظ الدعوات حالياً على جهازك. يمكن لاحقاً ربطها بقاعدة بيانات لتظهر للجميع.",
      "gb.noteShared": "كل دعوة تُكتب هنا يراها جميع الزوّار. تقبّل الله منكم.",
      "gb.empty": "كن أول من يترك دعوةً له.", "gb.visitor": "زائر",
      "gb.added": "تقبّل الله دعاءك 🤲", "gb.now": "الآن",
      "hero.eyebrow": "إلى روح المغفور له بإذن الله",
      "hero.verseTr": "«إنا لله وإنا إليه راجعون»",
      "hero.lead": "هذا الموقع صدقة جارية، نُهدي ثواب الأعمال الصالحة فيه إلى روحه الطاهرة. كل تلاوة، وكل تسبيحة، وكل استغفار — في ميزان حسناته بإذن الله.",
      "hero.cta": "ابدأ عملاً صالحاً",
      "tally.total": "إجمالي الأعمال", "tally.fatiha": "الفاتحة", "tally.tasbih": "التسبيح",
      "tally.istighfar": "الاستغفار", "tally.khatma": "ختمات القرآن",
      "deeds.title": "أعمالٌ صالحة على روحه",
      "deeds.sub": "اضغط مع كل ذِكر. يُحفظ عددك على جهازك تلقائياً.",
      "tasbih.title": "سُبحة الذِّكر",
      "fatiha.title": "قراءة الفاتحة",
      "fatiha.text": "اقرأ سورة الفاتحة وأهدِ ثوابها إليه، ثم سجّل قراءتك.",
      "fatiha.read": "اقرأ نص الفاتحة ↓", "fatiha.btn": "قرأتُ الفاتحة",
      "istighfar.title": "الاستغفار",
      "istighfar.tr": "أستغفر الله العظيم", "istighfar.btn": "استغفرتُ له",
      "salawat.title": "الصلاة على النبي ﷺ",
      "salawat.tr": "اللهم صلِّ وسلِّم على نبينا محمد", "salawat.btn": "صلّيتُ على النبي",
      "khatma.title": "ختمة القرآن الكريم", "khatma.unit": "ختمة",
      "khatma.text": "علّم على كل جزء بعد قراءته. عند إتمام الثلاثين جزءاً تُحتسب ختمة كاملة على روحه ويبدأ عدّ جديد.",
      "khatma.reset": "إعادة التعليم",
      "quran.title": "سورة الفاتحة", "quran.sub": "أمُّ الكتاب — نهدي ثوابها إلى روحه",
      "quran.translation": "بسم الله الرحمن الرحيم. الحمد لله رب العالمين، الرحمن الرحيم، مالك يوم الدين، إياك نعبد وإياك نستعين، اهدنا الصراط المستقيم، صراط الذين أنعمت عليهم غير المغضوب عليهم ولا الضالين.",
      "quran.dedicate": "أهديتُ ثوابها إليه",
      "quran.more": "يُستحب أيضاً قراءة سورة «يس» وسورة «المُلك» والإكثار من الدعاء له.",
      "dua.title": "أدعية للمتوفى", "dua.sub": "ادعُ له بظهر الغيب",
      "about.title": "في ذكراه",
      "about.body": "هنا يمكنك كتابة كلمات عن المرحوم شحتة الطنانى — سيرته، أخلاقه، وأثره الطيب في من حوله. (أكمل هذا الجزء بما يليق بذكراه الطيبة.)",
      "share.title": "انشر الأجر", "share.sub": "دلّ غيرك على الخير، فالدالُّ على الخير كفاعله.",
      "share.whatsapp": "واتساب", "share.copy": "نسخ الرابط",
      "footer.note": "صُنع بحب — صدقة جارية على روح شحتة الطنانى",
      "footer.visits": "زائر",
      "toast.saved": "تُقُبِّل بإذن الله 🤲", "toast.khatma": "ختمة كاملة على روحه — تقبل الله 🤍",
      "toast.copied": "تم نسخ الرابط", "toast.reset": "تمت إعادة التعليم"
    },
    en: {
      "brand": "Sadaqah Jariyah",
      "nav.deeds": "Deeds", "nav.quran": "Qur'an", "nav.dua": "Du'a", "nav.about": "About",
      "nav.reader": "Mushaf", "nav.guestbook": "Guestbook",
      "reader.title": "Read Surah Ya-Sin & Al-Mulk", "reader.sub": "Read, listen, and dedicate the reward to him",
      "reader.yasin": "Surah Ya-Sin", "reader.mulk": "Surah Al-Mulk",
      "reader.load": "Open the Mushaf", "reader.hint": "The Qur'an loads from quran.com",
      "reader.external": "Open on quran.com ↗", "reader.dedicate": "I completed the recitation for him",
      "gb.title": "Du'a Guestbook", "gb.sub": "Leave a prayer for him — a lasting, beautiful trace",
      "gb.namePh": "Your name (optional)", "gb.msgPh": "Write a prayer for the deceased…",
      "gb.submit": "Add your prayer",
      "gb.note": "Prayers are currently saved on your device. They can later be connected to a database so everyone can see them.",
      "gb.noteShared": "Every prayer written here is seen by all visitors. May Allah accept from you all.",
      "gb.empty": "Be the first to leave a prayer for him.", "gb.visitor": "Visitor",
      "gb.added": "May Allah accept your prayer 🤲", "gb.now": "just now",
      "hero.eyebrow": "In loving memory of",
      "hero.verseTr": "\"Indeed, to Allah we belong and to Him we shall return.\"",
      "hero.lead": "This website is an ongoing charity (sadaqah jariyah). The reward of every good deed done here is dedicated to his soul — every recitation, every glorification, every seeking of forgiveness, by the will of Allah.",
      "hero.cta": "Begin a good deed",
      "tally.total": "Total deeds", "tally.fatiha": "Al-Fatiha", "tally.tasbih": "Tasbih",
      "tally.istighfar": "Istighfar", "tally.khatma": "Qur'an completions",
      "deeds.title": "Good deeds for his soul",
      "deeds.sub": "Tap with each remembrance. Your count is saved on your device automatically.",
      "tasbih.title": "Tasbih counter",
      "fatiha.title": "Recite Al-Fatiha",
      "fatiha.text": "Recite Surah Al-Fatiha, dedicate its reward to him, then log your recitation.",
      "fatiha.read": "Read Al-Fatiha ↓", "fatiha.btn": "I recited Al-Fatiha",
      "istighfar.title": "Istighfar",
      "istighfar.tr": "I seek forgiveness from Allah, the Most Great.", "istighfar.btn": "I sought forgiveness for him",
      "salawat.title": "Blessings on the Prophet ﷺ",
      "salawat.tr": "O Allah, send blessings and peace upon our Prophet Muhammad.", "salawat.btn": "I sent blessings",
      "khatma.title": "Qur'an completion (Khatma)", "khatma.unit": "completed",
      "khatma.text": "Mark each Juz' after you read it. When all 30 are done, a full completion is counted for his soul and a new one begins.",
      "khatma.reset": "Reset marks",
      "quran.title": "Surah Al-Fatiha", "quran.sub": "The Opening — its reward dedicated to him",
      "quran.translation": "In the name of Allah, the Entirely Merciful, the Especially Merciful. All praise is due to Allah, Lord of all the worlds — the Entirely Merciful, the Especially Merciful, Sovereign of the Day of Recompense. It is You we worship and You we ask for help. Guide us to the straight path — the path of those upon whom You have bestowed favor, not of those who have earned anger nor of those who are astray.",
      "quran.dedicate": "I dedicate its reward to him",
      "quran.more": "It is also recommended to recite Surah Ya-Sin and Surah Al-Mulk, and to make abundant du'a for him.",
      "dua.title": "Supplications for the deceased", "dua.sub": "Pray for him in his absence",
      "about.title": "In his memory",
      "about.body": "Here you can write about the late Shehta El-Tanani — his life, his character, and the good he left behind. (Complete this section with words befitting his blessed memory.)",
      "share.title": "Spread the reward", "share.sub": "Guide others to good — the one who guides to good is like the one who does it.",
      "share.whatsapp": "WhatsApp", "share.copy": "Copy link",
      "footer.note": "Made with love — an ongoing charity for the soul of Shehta El-Tanani",
      "footer.visits": "visitors",
      "toast.saved": "May it be accepted 🤲", "toast.khatma": "A full Qur'an completion for his soul — may Allah accept 🤍",
      "toast.copied": "Link copied", "toast.reset": "Marks reset"
    }
  };

  var lang = localStorage.getItem("shehta:lang") || "ar";

  function t(key) { return (I18N[lang] && I18N[lang][key]) || (I18N.ar[key]) || key; }

  /* -------------------------------------------------------
     4) RENDER HELPERS
     ------------------------------------------------------- */
  var fmt = function (n) {
    try { return new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-US").format(n); }
    catch (e) { return String(n); }
  };

  function applyI18n() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph")));
    });
    var lt = document.querySelector(".lang-toggle-text");
    if (lt) lt.textContent = lang === "ar" ? "EN" : "ع";
    renderDhikrSwitch();
    renderDuas();
    renderGuestbook();
    refreshCounts();
  }

  // counters shown on the cards
  function refreshCounts() {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var name = el.getAttribute("data-count");
      Store.get(name).then(function (v) { el.textContent = fmt(v); });
    });
    document.querySelectorAll("[data-total]").forEach(function (el) {
      var name = el.getAttribute("data-total");
      if (name === "total") {
        Store.total().then(function (v) { el.textContent = fmt(v); });
      } else {
        Store.get(name).then(function (v) { el.textContent = fmt(v); });
      }
    });
    updateJuzProgress();
  }

  function toast(msg) {
    var el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._tm);
    toast._tm = setTimeout(function () { el.classList.remove("show"); }, 2200);
  }

  /* -------------------------------------------------------
     5) DEED BUTTONS
     ------------------------------------------------------- */
  document.querySelectorAll("[data-count-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var name = btn.getAttribute("data-count-btn");
      Store.add(name, 1).then(function () {
        refreshCounts();
        if (name === "tasbih") animateTasbih(btn);
        else { btn.classList.add("pulse"); setTimeout(function(){ btn.classList.remove("pulse"); }, 350); toast(t("toast.saved")); }
      });
    });
  });

  /* -------------------------------------------------------
     6) TASBIH dhikr switcher
     ------------------------------------------------------- */
  var tasbihIndex = Number(localStorage.getItem("shehta:tasbihIndex") || 0);

  function setTasbih(i) {
    tasbihIndex = i % TASBIH.length;
    localStorage.setItem("shehta:tasbihIndex", String(tasbihIndex));
    document.getElementById("tasbihPhrase").textContent = TASBIH[tasbihIndex].ar;
    document.getElementById("tasbihPhraseTr").textContent = TASBIH[tasbihIndex].en;
    document.querySelectorAll(".dhikr-chip").forEach(function (c, idx) {
      c.classList.toggle("active", idx === tasbihIndex);
    });
  }

  function renderDhikrSwitch() {
    var wrap = document.getElementById("dhikrSwitch");
    wrap.innerHTML = "";
    TASBIH.forEach(function (d, idx) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dhikr-chip" + (idx === tasbihIndex ? " active" : "");
      b.textContent = d.ar;
      b.addEventListener("click", function () { setTasbih(idx); });
      wrap.appendChild(b);
    });
    setTasbih(tasbihIndex);
  }

  function animateTasbih(btn) {
    btn.classList.add("tap");
    setTimeout(function () { btn.classList.remove("tap"); }, 400);
  }

  /* -------------------------------------------------------
     7) KHATMA — 30 Juz tracker
     ------------------------------------------------------- */
  var JUZ_KEY = "shehta:juz";
  function getJuz() {
    try { return JSON.parse(localStorage.getItem(JUZ_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function setJuz(obj) { localStorage.setItem(JUZ_KEY, JSON.stringify(obj)); }

  function buildJuzGrid() {
    var grid = document.getElementById("juzGrid");
    var state = getJuz();
    grid.innerHTML = "";
    for (var i = 1; i <= 30; i++) {
      (function (n) {
        var cell = document.createElement("button");
        cell.type = "button";
        cell.className = "juz-cell" + (state[n] ? " done" : "");
        cell.textContent = n;
        cell.setAttribute("aria-pressed", state[n] ? "true" : "false");
        cell.addEventListener("click", function () { toggleJuz(n, cell); });
        grid.appendChild(cell);
      })(i);
    }
  }

  function toggleJuz(n, cell) {
    var state = getJuz();
    state[n] = !state[n];
    cell.classList.toggle("done", state[n]);
    cell.setAttribute("aria-pressed", state[n] ? "true" : "false");
    setJuz(state);

    var done = countJuz(state);
    if (done === 30) {
      // a full completion → count a khatma, reset the grid
      Store.add("khatma", 1).then(function () {
        setJuz({});
        buildJuzGrid();
        refreshCounts();
        toast(t("toast.khatma"));
      });
    } else {
      updateJuzProgress();
    }
  }

  function countJuz(state) {
    var c = 0;
    for (var k in state) { if (state[k]) c++; }
    return c;
  }

  function updateJuzProgress() {
    var el = document.getElementById("juzDone");
    if (el) el.textContent = countJuz(getJuz());
  }

  document.getElementById("juzReset").addEventListener("click", function () {
    setJuz({});
    buildJuzGrid();
    updateJuzProgress();
    toast(t("toast.reset"));
  });

  /* -------------------------------------------------------
     8) DUAS render
     ------------------------------------------------------- */
  function renderDuas() {
    var grid = document.getElementById("duaGrid");
    grid.innerHTML = "";
    DUAS.forEach(function (d) {
      var card = document.createElement("div");
      card.className = "dua-card";
      var ar = document.createElement("p");
      ar.className = "dua-ar"; ar.lang = "ar"; ar.dir = "rtl"; ar.textContent = d.ar;
      var tr = document.createElement("p");
      tr.className = "dua-tr"; tr.textContent = d.en;
      card.appendChild(ar);
      card.appendChild(tr);
      grid.appendChild(card);
    });
  }

  /* -------------------------------------------------------
     9) LANGUAGE toggle
     ------------------------------------------------------- */
  document.getElementById("langToggle").addEventListener("click", function () {
    lang = lang === "ar" ? "en" : "ar";
    localStorage.setItem("shehta:lang", lang);
    applyI18n();
  });

  /* -------------------------------------------------------
     10) SHARE
     ------------------------------------------------------- */
  (function setupShare() {
    var url = window.location.href.split("#")[0];
    var msgAr = "صدقة جارية على روح المرحوم شحتة الطنانى — شارك بعمل صالح: ";
    var msgEn = "An ongoing charity for the soul of Shehta El-Tanani — join with a good deed: ";
    var wa = document.getElementById("shareWhatsApp");
    function setWa() {
      var msg = (lang === "ar" ? msgAr : msgEn) + url;
      wa.href = "https://wa.me/?text=" + encodeURIComponent(msg);
    }
    setWa();
    document.getElementById("langToggle").addEventListener("click", setWa);

    document.getElementById("shareCopy").addEventListener("click", function () {
      var done = function () { toast(t("toast.copied")); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, done);
      else done();
    });
  })();

  /* -------------------------------------------------------
     11) QUR'AN READER (Ya-Sin / Al-Mulk via quran.com)
     Lazy-loaded: the iframe only loads after the visitor
     opens the Mushaf, keeping the page light.
     ------------------------------------------------------- */
  (function setupReader() {
    var currentSurah = "36";                       // Surah Ya-Sin opens by default
    var frame = document.getElementById("readerFrame");
    var external = document.getElementById("readerExternal");
    var tabs = document.querySelectorAll(".reader-tab");

    function url(s) { return "https://quran.com/" + s; }

    if (frame && !frame.getAttribute("src")) frame.src = url(currentSurah);

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        currentSurah = tab.getAttribute("data-surah");
        tabs.forEach(function (t2) { t2.classList.remove("active"); });
        tab.classList.add("active");
        external.href = url(currentSurah);
        frame.src = url(currentSurah);
      });
    });
  })();

  /* -------------------------------------------------------
     12) GUESTBOOK — visitors leave a du'a
     Same pattern as Store: all reads/writes go through
     GuestbookStore, so swapping localStorage for a shared
     backend later means changing only list()/add().
     ------------------------------------------------------- */
  // SHARED GUESTBOOK CONFIG --------------------------------------------
  //  To let EVERY visitor read everyone's prayers, create one free bin:
  //   1) Go to https://jsonbin.io and sign up (free).
  //   2) Create a bin whose content is exactly:   []
  //   3) Open the bin → set it to PUBLIC (so visitors can read it).
  //   4) From "API Keys", copy your Master Key.
  //   5) From the bin URL/details, copy the Bin ID.
  //   6) Paste both below.
  //  Until these are filled in, prayers are saved only on this device.
  // --------------------------------------------------------------------
  var GB_CONFIG = {
    binId: "6a430849f5f4af5e29448f0d",
    masterKey: "$2a$10$yLEuewT02hgKySfkxPqPLOMlC9yTQbfwUjF6H3QkRLCTWMZgLm5re"
  };

  var GuestbookStore = {
    _key: "shehta:guestbook",
    _shared: function () { return !!(GB_CONFIG.binId && GB_CONFIG.masterKey); },
    _api: function () { return "https://api.jsonbin.io/v3/b/" + GB_CONFIG.binId; },

    _local: function () {
      try { return JSON.parse(localStorage.getItem(this._key)) || []; }
      catch (e) { return []; }
    },
    _saveLocal: function (items) {
      try { localStorage.setItem(this._key, JSON.stringify(items)); } catch (e) {}
    },

    // Read ALL prayers (everyone's). Falls back to the local cache offline.
    list: function () {
      var self = this;
      if (!this._shared()) return Promise.resolve(this._local());
      return fetch(this._api() + "/latest", {
        headers: { "X-Master-Key": GB_CONFIG.masterKey, "X-Bin-Meta": "false" }
      })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (data) {
          // Accept either a raw array  []  or an object  { "prayers": [] }
          var items = Array.isArray(data) ? data
            : (data && Array.isArray(data.prayers) ? data.prayers
            : (data && Array.isArray(data.record) ? data.record : []));
          self._saveLocal(items);                 // cache for offline viewing
          return items;
        })
        .catch(function () { return self._local(); });
    },

    // Append one prayer so everyone can see it (read-modify-write).
    add: function (entry) {
      var self = this;
      if (!this._shared()) {
        var loc = this._local(); loc.push(entry); this._saveLocal(loc);
        return Promise.resolve(entry);
      }
      return this.list().then(function (items) {
        items.push(entry);
        return fetch(self._api(), {
          method: "PUT",
          headers: { "Content-Type": "application/json", "X-Master-Key": GB_CONFIG.masterKey },
          body: JSON.stringify(items)
        }).then(function (r) {
          if (!r.ok) throw new Error(r.status);
          self._saveLocal(items);
          return entry;
        }).catch(function () {
          var loc = self._local(); loc.push(entry); self._saveLocal(loc);  // keep the visitor's own prayer
          return entry;
        });
      });
    }
  };

  function formatDate(ts) {
    if (!ts) return "";
    var diff = Date.now() - ts;
    if (diff < 60000) return t("gb.now");
    try {
      return new Date(ts).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US",
        { year: "numeric", month: "long", day: "numeric" });
    } catch (e) { return ""; }
  }

  function renderGuestbook() {
    var listEl = document.getElementById("gbList");
    if (!listEl) return;
    var noteEl = document.querySelector(".gb-note");
    if (noteEl) noteEl.textContent = t(GuestbookStore._shared() ? "gb.noteShared" : "gb.note");
    GuestbookStore.list().then(function (items) {
      listEl.innerHTML = "";
      if (!items.length) {
        var empty = document.createElement("p");
        empty.className = "gb-empty";
        empty.textContent = t("gb.empty");
        listEl.appendChild(empty);
        return;
      }
      items.slice().reverse().forEach(function (it) {
        var card = document.createElement("div");
        card.className = "gb-card";
        var head = document.createElement("div");
        head.className = "gb-card-head";
        var name = document.createElement("span");
        name.className = "gb-name";
        name.textContent = it.name && it.name.trim() ? it.name : t("gb.visitor");
        var date = document.createElement("span");
        date.className = "gb-date";
        date.textContent = formatDate(it.ts);
        head.appendChild(name);
        head.appendChild(date);
        var msg = document.createElement("p");
        msg.className = "gb-msg";
        msg.textContent = it.msg;
        card.appendChild(head);
        card.appendChild(msg);
        listEl.appendChild(card);
      });
    });
  }

  (function setupGuestbook() {
    var form = document.getElementById("gbForm");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nameEl = document.getElementById("gbName");
      var msgEl = document.getElementById("gbMsg");
      var msg = msgEl.value.trim();
      if (!msg) return;
      GuestbookStore.add({
        name: nameEl.value.trim().slice(0, 40),
        msg: msg.slice(0, 280),
        ts: Date.now()
      }).then(function () {
        nameEl.value = "";
        msgEl.value = "";
        renderGuestbook();
        toast(t("gb.added"));
        var ok = document.getElementById("gbSuccess");
        if (ok) {
          ok.textContent = t("gb.added");
          ok.hidden = false;
          clearTimeout(setupGuestbook._tm);
          setupGuestbook._tm = setTimeout(function () { ok.hidden = true; }, 5000);
        }
      });
    });
  })();

  /* -------------------------------------------------------
     13) INIT
     ------------------------------------------------------- */
  /* -------------------------------------------------------
     VISITOR COUNTER — total visits to the site.
     Uses the same free shared backend as the deeds. Each
     visitor is counted once per browser session, so simple
     page refreshes do not inflate the number.
     ------------------------------------------------------- */
  (function setupVisitorCounter() {
    var numEl = document.getElementById("visitCount");
    var wrap = document.getElementById("footerVisits");
    if (!numEl) return;
    var base = CONFIG.api + "/" + CONFIG.namespace + "/visits";

    var alreadyCounted;
    try { alreadyCounted = sessionStorage.getItem("shehta:visited"); } catch (e) { alreadyCounted = null; }
    if (!alreadyCounted) {
      try { sessionStorage.setItem("shehta:visited", "1"); } catch (e) {}
    }

    // Smoothly count up from 0 to the real total.
    function countUp(el, target) {
      if (target <= 0) { el.textContent = fmt(0); return; }
      var dur = 1400, start = null;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);        // ease-out cubic
        el.textContent = fmt(Math.round(eased * target));
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = fmt(target);
      }
      requestAnimationFrame(step);
    }

    // First view in this session increments; later refreshes only read.
    fetch(base + (alreadyCounted ? "/" : "/up"))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var n = j && typeof j.count === "number" ? j.count : 0;
        if (wrap) {
          wrap.hidden = false;
          requestAnimationFrame(function () { wrap.classList.add("show"); });
        }
        countUp(numEl, n);
      })
      .catch(function () { /* backend unreachable: keep the badge hidden */ });
  })();

  buildJuzGrid();
  applyI18n();
  Store.init().then(refreshCounts);   // load the global shared totals, then show them

  // When the shared guestbook is configured, poll so visitors see new
  // prayers left by others without reloading the page.
  if (GuestbookStore._shared()) {
    setInterval(renderGuestbook, 30000);
  }

})();
