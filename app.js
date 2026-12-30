/* ==========================================================================
   between us — Core App Logic (v5)
   • Fixed Anniversary: 7.7.2025
   • Bilingual Cute Conversational UI (English & မြန်မာ) + Animated Emojis
   • Auto Live Weather for Dubai & Yangon (Open-Meteo)
   • Persistent IndexedDB Mini Music Player
   • Our Memories 3:4 Photo Gallery (Unlimited WebP Photos + Centered Crop + Slow Loop)
   • Static Phone-Screen Wallpaper (position: fixed, vivid & adjustable White/Black veil!)
   • 5 Shared Couple Question Cards (Covered ONLY ONCE on open!)
   • Save Favorite Answers Journal
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    LANG: 'between_us_lang',
    THEME: 'between_us_theme',
    TIME_24H: 'between_us_time_24h',
    COUNTER_VIEW: 'between_us_counter_view',
    ASKED_MAP: 'between_us_asked_v5',
    NOTES_MAP: 'between_us_saved_notes_v1',
    WEATHER_CACHE: 'between_us_weather_cache_v1',
    VEIL_PCT: 'between_us_wallpaper_veil_pct'
  };

  const FIXED_ANNIVERSARY = { year: 2025, month: 7, day: 7 };

  const params = new URLSearchParams(window.location.search);
  const urlTheme = params.get('theme');
  const urlLang = params.get('lang');

  const savedVeil = Number(localStorage.getItem(STORAGE_KEYS.VEIL_PCT));

  const state = {
    lang: (urlLang === 'en' || urlLang === 'my')
      ? urlLang
      : (localStorage.getItem(STORAGE_KEYS.LANG) || 'en'),
    theme: (urlTheme === 'dark' || urlTheme === 'light')
      ? urlTheme
      : (localStorage.getItem(STORAGE_KEYS.THEME) || 'light'),
    use24Hour: localStorage.getItem(STORAGE_KEYS.TIME_24H) === 'true',
    counterView: localStorage.getItem(STORAGE_KEYS.COUNTER_VIEW) || 'days',
    coupleDateKey: window.getSharedCoupleDateKey(),
    setIndex: 0,
    cardIndex: 0,
    questions: [],
    // Covered ONCE at start; once tapped, all remaining cards stay open!
    deckUnwrapped: false,
    askedMap: loadJson(STORAGE_KEYS.ASKED_MAP, {}),
    notesMap: loadJson(STORAGE_KEYS.NOTES_MAP, {}),
    weather: loadJson(STORAGE_KEYS.WEATHER_CACHE, { dubai: null, yangon: null }),
    editingNoteTarget: null,
    noteWhoTag: 'Both',
    musicSnap: null,

    // Memories & Static Screen Wallpaper state
    photos: [],
    photoObjectUrls: new Map(),
    viewingPhotoId: null,
    hasWallpaper: false,
    wallpaperObjectUrl: null,
    veilPercent: Number.isFinite(savedVeil) && savedVeil >= 10 && savedVeil <= 75 ? savedVeil : 32,

    // Crop queue state
    cropMode: 'memory',
    cropQueue: [],
    cropQueueIndex: 0
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage quota errors
    }
  }

  function t() {
    return window.BETWEEN_US_I18N[state.lang] || window.BETWEEN_US_I18N.en;
  }

  // DOM Elements
  const el = {
    appRoot: document.getElementById('appRoot'),
    shellWallpaperLayer: document.getElementById('shellWallpaperLayer'),
    shellWallpaperImg: document.getElementById('shellWallpaperImg'),
    wallpaperFileInput: document.getElementById('wallpaperFileInput'),

    metaThemeColor: document.getElementById('metaThemeColor'),
    openJournalBtn: document.getElementById('openJournalBtn'),
    savedNotesBadge: document.getElementById('savedNotesBadge'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeIcon: document.getElementById('themeIcon'),
    openSettingsBtn: document.getElementById('openSettingsBtn'),

    togetherCaption: document.getElementById('togetherCaption'),
    toggleCounterModeBtn: document.getElementById('toggleCounterModeBtn'),
    daysPrimaryView: document.getElementById('daysPrimaryView'),
    daysBreakdownView: document.getElementById('daysBreakdownView'),
    daysCountNumber: document.getElementById('daysCountNumber'),
    daysUnitLabel: document.getElementById('daysUnitLabel'),
    daysBreakdownText: document.getElementById('daysBreakdownText'),
    sinceLabelText: document.getElementById('sinceLabelText'),
    milestoneText: document.getElementById('milestoneText'),

    dubaiClockCard: document.getElementById('dubaiClockCard'),
    dubaiSkyIcon: document.getElementById('dubaiSkyIcon'),
    dubaiDate: document.getElementById('dubaiDate'),
    dubaiDigits: document.getElementById('dubaiDigits'),
    dubaiAmPm: document.getElementById('dubaiAmPm'),
    dubaiWeatherIcon: document.getElementById('dubaiWeatherIcon'),
    dubaiTemp: document.getElementById('dubaiTemp'),
    dubaiWeatherDesc: document.getElementById('dubaiWeatherDesc'),

    yangonClockCard: document.getElementById('yangonClockCard'),
    yangonSkyIcon: document.getElementById('yangonSkyIcon'),
    yangonDate: document.getElementById('yangonDate'),
    yangonDigits: document.getElementById('yangonDigits'),
    yangonAmPm: document.getElementById('yangonAmPm'),
    yangonWeatherIcon: document.getElementById('yangonWeatherIcon'),
    yangonTemp: document.getElementById('yangonTemp'),
    yangonWeatherDesc: document.getElementById('yangonWeatherDesc'),

    musicFileInput: document.getElementById('musicFileInput'),
    musicEmptyState: document.getElementById('musicEmptyState'),
    musicEmptyTitle: document.getElementById('musicEmptyTitle'),
    musicEmptySub: document.getElementById('musicEmptySub'),
    emptyUploadBtn: document.getElementById('emptyUploadBtn'),
    musicUploadBtnLabel: document.getElementById('musicUploadBtnLabel'),
    musicLoadedState: document.getElementById('musicLoadedState'),
    discToggleBtn: document.getElementById('discToggleBtn'),
    vinylDisc: document.getElementById('vinylDisc'),
    musicTrackName: document.getElementById('musicTrackName'),
    musicTimeLabel: document.getElementById('musicTimeLabel'),
    musicSeekSlider: document.getElementById('musicSeekSlider'),
    musicPlayBtn: document.getElementById('musicPlayBtn'),
    musicPlayIcon: document.getElementById('musicPlayIcon'),
    openPlaylistBtn: document.getElementById('openPlaylistBtn'),

    memoryPhotosInput: document.getElementById('memoryPhotosInput'),
    memoriesTitle: document.getElementById('memoriesTitle'),
    memoriesCountPill: document.getElementById('memoriesCountPill'),
    addMemoryPhotosBtn: document.getElementById('addMemoryPhotosBtn'),
    memoriesAddBtnLabel: document.getElementById('memoriesAddBtnLabel'),
    memoriesStaticGrid: document.getElementById('memoriesStaticGrid'),
    memoriesMarqueeTrack: document.getElementById('memoriesMarqueeTrack'),

    cropModal: document.getElementById('cropModal'),
    cropModalTitle: document.getElementById('cropModalTitle'),
    closeCropModalBtn: document.getElementById('closeCropModalBtn'),
    cropHintText: document.getElementById('cropHintText'),
    cropViewport: document.getElementById('cropViewport'),
    cropCanvas: document.getElementById('cropCanvas'),
    cropZoomLabel: document.getElementById('cropZoomLabel'),
    cropZoomSlider: document.getElementById('cropZoomSlider'),
    cropAutoAllBtn: document.getElementById('cropAutoAllBtn'),
    cancelCropBtn: document.getElementById('cancelCropBtn'),
    confirmCropBtn: document.getElementById('confirmCropBtn'),

    photoViewerModal: document.getElementById('photoViewerModal'),
    photoViewerTitle: document.getElementById('photoViewerTitle'),
    closePhotoViewerBtn: document.getElementById('closePhotoViewerBtn'),
    lightboxImg: document.getElementById('lightboxImg'),
    deletePhotoBtn: document.getElementById('deletePhotoBtn'),
    donePhotoViewerBtn: document.getElementById('donePhotoViewerBtn'),

    questionsTitle: document.getElementById('questionsTitle'),
    dailySetSubtitle: document.getElementById('dailySetSubtitle'),
    askedCountText: document.getElementById('askedCountText'),
    cardStepsRow: document.getElementById('cardStepsRow'),
    cardDeckStage: document.getElementById('cardDeckStage'),
    activeQuestionCard: document.getElementById('activeQuestionCard'),
    qSharedPill: document.getElementById('qSharedPill'),
    rehideCardBtn: document.getElementById('rehideCardBtn'),
    qNumberPill: document.getElementById('qNumberPill'),
    questionCoverVeil: document.getElementById('questionCoverVeil'),
    coverSharedTitle: document.getElementById('coverSharedTitle'),
    coverTapHint: document.getElementById('coverTapHint'),
    questionRevealedWrap: document.getElementById('questionRevealedWrap'),
    qText: document.getElementById('qText'),
    savedNotePreviewBtn: document.getElementById('savedNotePreviewBtn'),
    savedNotePrefixLabel: document.getElementById('savedNotePrefixLabel'),
    savedNoteSnippet: document.getElementById('savedNoteSnippet'),
    copyQuestionBtn: document.getElementById('copyQuestionBtn'),
    copyBtnLabel: document.getElementById('copyBtnLabel'),
    openNoteModalBtn: document.getElementById('openNoteModalBtn'),
    saveNoteBtnLabel: document.getElementById('saveNoteBtnLabel'),
    markAskedBtn: document.getElementById('markAskedBtn'),
    markAskedIcon: document.getElementById('markAskedIcon'),
    markAskedLabel: document.getElementById('markAskedLabel'),
    floatingHeartsBox: document.getElementById('floatingHeartsBox'),
    prevCardBtn: document.getElementById('prevCardBtn'),
    prevBtnLabel: document.getElementById('prevBtnLabel'),
    bonusSetBtn: document.getElementById('bonusSetBtn'),
    bonusSetLabel: document.getElementById('bonusSetLabel'),
    nextCardBtn: document.getElementById('nextCardBtn'),
    nextBtnLabel: document.getElementById('nextBtnLabel'),
    nextBtnArrow: document.getElementById('nextBtnArrow'),
    allDoneCard: document.getElementById('allDoneCard'),
    allDoneTitle: document.getElementById('allDoneTitle'),
    allDoneSub: document.getElementById('allDoneSub'),
    footerText: document.getElementById('footerText'),

    noteModal: document.getElementById('noteModal'),
    noteModalTitle: document.getElementById('noteModalTitle'),
    closeNoteModalBtn: document.getElementById('closeNoteModalBtn'),
    noteModalQuestionQuote: document.getElementById('noteModalQuestionQuote'),
    noteForm: document.getElementById('noteForm'),
    noteWhoLabel: document.getElementById('noteWhoLabel'),
    noteWhoMgBtn: document.getElementById('noteWhoMgBtn'),
    noteWhoMaBtn: document.getElementById('noteWhoMaBtn'),
    noteWhoBothBtn: document.getElementById('noteWhoBothBtn'),
    noteInputLabel: document.getElementById('noteInputLabel'),
    noteTextarea: document.getElementById('noteTextarea'),
    deleteNoteBtn: document.getElementById('deleteNoteBtn'),
    cancelNoteBtn: document.getElementById('cancelNoteBtn'),
    saveNoteSubmitBtn: document.getElementById('saveNoteSubmitBtn'),

    journalModal: document.getElementById('journalModal'),
    journalModalTitle: document.getElementById('journalModalTitle'),
    closeJournalModalBtn: document.getElementById('closeJournalModalBtn'),
    journalListContainer: document.getElementById('journalListContainer'),

    playlistModal: document.getElementById('playlistModal'),
    playlistModalTitle: document.getElementById('playlistModalTitle'),
    closePlaylistModalBtn: document.getElementById('closePlaylistModalBtn'),
    modalUploadSongBtn: document.getElementById('modalUploadSongBtn'),
    modalAddMoreLabel: document.getElementById('modalAddMoreLabel'),
    toggleLoopBtn: document.getElementById('toggleLoopBtn'),
    loopModeLabel: document.getElementById('loopModeLabel'),
    playlistTracksContainer: document.getElementById('playlistTracksContainer'),

    settingsModal: document.getElementById('settingsModal'),
    settingsModalTitle: document.getElementById('settingsModalTitle'),
    closeSettingsModalBtn: document.getElementById('closeSettingsModalBtn'),
    langSectionLabel: document.getElementById('langSectionLabel'),
    langEnBtn: document.getElementById('langEnBtn'),
    langMyBtn: document.getElementById('langMyBtn'),
    themeSectionLabel: document.getElementById('themeSectionLabel'),
    setLightBtn: document.getElementById('setLightBtn'),
    setDarkBtn: document.getElementById('setDarkBtn'),
    clockSectionLabel: document.getElementById('clockSectionLabel'),
    setClock12Btn: document.getElementById('setClock12Btn'),
    setClock24Btn: document.getElementById('setClock24Btn'),
    wallpaperSectionLabel: document.getElementById('wallpaperSectionLabel'),
    pickWallpaperBtn: document.getElementById('pickWallpaperBtn'),
    resetWallpaperBtn: document.getElementById('resetWallpaperBtn'),
    wallpaperDimRow: document.getElementById('wallpaperDimRow'),
    wallpaperFilterLabel: document.getElementById('wallpaperFilterLabel'),
    wallpaperDimValueLabel: document.getElementById('wallpaperDimValueLabel'),
    wallpaperDimSlider: document.getElementById('wallpaperDimSlider'),
    settingsDoneBtn: document.getElementById('settingsDoneBtn'),

    toastMsg: document.getElementById('toastMsg')
  };

  let toastTimer = null;
  function showToast(message) {
    el.toastMsg.textContent = message;
    el.toastMsg.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toastMsg.classList.add('hidden');
    }, 2300);
  }

  /* ========================================================================
     1. Theme, Wallpaper Filter Veil & Bilingual Language Management
     ======================================================================== */

  function applyVeilOpacity() {
    document.documentElement.style.setProperty('--veil-alpha', (state.veilPercent / 100).toFixed(2));
    el.wallpaperDimSlider.value = String(state.veilPercent);
    el.wallpaperDimValueLabel.textContent = `${state.veilPercent}%`;
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    el.themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    el.metaThemeColor.setAttribute('content', theme === 'dark' ? '#171320' : '#FFF9F7');
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    syncSettingsControls();
  }

  function applyLanguage(lang, announce = false) {
    state.lang = lang;
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
    document.documentElement.setAttribute('lang', lang);

    const dict = t();
    el.openJournalBtn.title = dict.savedNotesTitle;
    el.openSettingsBtn.title = dict.settingsTitle;
    el.togetherCaption.textContent = dict.togetherCaption;
    el.sinceLabelText.textContent = dict.sinceLabel;

    el.musicEmptyTitle.textContent = dict.musicEmptyTitle;
    el.musicEmptySub.textContent = dict.musicEmptySub;
    el.musicUploadBtnLabel.textContent = dict.musicUploadBtn;
    el.playlistModalTitle.textContent = dict.musicPlaylistTitle;
    el.modalAddMoreLabel.textContent = dict.musicAddMoreBtn;

    el.memoriesTitle.textContent = dict.memoriesTitle;
    el.memoriesAddBtnLabel.textContent = dict.memoriesAddBtn;

    el.cropModalTitle.textContent = dict.cropMemoryTitle(1, 1);
    el.cropHintText.textContent = dict.cropHint;
    el.cropZoomLabel.textContent = dict.cropZoomLabel;
    el.cancelCropBtn.textContent = dict.cropCancelBtn;
    el.confirmCropBtn.textContent = dict.cropSaveBtn;

    el.photoViewerTitle.textContent = dict.photoViewerTitle;
    el.deletePhotoBtn.textContent = dict.photoDeleteBtn;
    el.donePhotoViewerBtn.textContent = dict.photoCloseBtn;

    el.questionsTitle.textContent = dict.questionsTitle;
    el.qSharedPill.textContent = dict.sharedCardBadge;
    el.rehideCardBtn.title = dict.hideCardTip;
    el.coverSharedTitle.textContent = dict.coverSharedTitle;
    el.coverTapHint.textContent = dict.coverHint;
    el.savedNotePrefixLabel.textContent = dict.savedNotePrefix;
    el.copyBtnLabel.textContent = dict.copyBtn;
    el.prevBtnLabel.textContent = dict.prevBtn;
    el.allDoneTitle.textContent = dict.allDoneTitle;
    el.allDoneSub.textContent = dict.allDoneSub;
    el.footerText.textContent = dict.footerText;

    el.noteModalTitle.textContent = dict.noteModalTitle;
    el.noteWhoLabel.textContent = dict.noteWhoLabel;
    el.noteWhoBothBtn.textContent = dict.noteWhoBoth;
    el.noteInputLabel.textContent = dict.noteInputLabel;
    el.noteTextarea.placeholder = dict.noteInputPlaceholder;
    el.cancelNoteBtn.textContent = dict.noteCancelBtn;
    el.saveNoteSubmitBtn.textContent = dict.noteSaveBtn;
    el.deleteNoteBtn.textContent = dict.noteDeleteBtn;

    el.journalModalTitle.textContent = dict.journalModalTitle;

    el.settingsModalTitle.textContent = dict.settingsModalTitle;
    el.langSectionLabel.textContent = dict.langSectionLabel;
    el.themeSectionLabel.textContent = dict.themeSectionLabel;
    el.setLightBtn.textContent = dict.themeLightBtn;
    el.setDarkBtn.textContent = dict.themeDarkBtn;
    el.clockSectionLabel.textContent = dict.clockSectionLabel;
    el.setClock12Btn.textContent = dict.clock12Btn;
    el.setClock24Btn.textContent = dict.clock24Btn;
    el.wallpaperSectionLabel.textContent = dict.wallpaperSectionLabel;
    el.pickWallpaperBtn.textContent = dict.wallpaperPickBtn;
    el.resetWallpaperBtn.textContent = dict.wallpaperResetBtn;
    el.wallpaperFilterLabel.textContent = dict.wallpaperFilterLabel;
    el.settingsDoneBtn.textContent = dict.settingsDoneBtn;

    syncSettingsControls();
    renderDaysCounter();
    renderWeatherUI();
    renderMemoriesGallery();
    renderQuestionDeck();
    if (state.musicSnap) renderMusicUI(state.musicSnap);

    if (announce) {
      showToast(dict.toastLangChanged);
    }
  }

  function syncSettingsControls() {
    el.langEnBtn.classList.toggle('active', state.lang === 'en');
    el.langMyBtn.classList.toggle('active', state.lang === 'my');
    el.setLightBtn.classList.toggle('active', state.theme === 'light');
    el.setDarkBtn.classList.toggle('active', state.theme === 'dark');
    el.setClock12Btn.classList.toggle('active', !state.use24Hour);
    el.setClock24Btn.classList.toggle('active', state.use24Hour);
    el.resetWallpaperBtn.classList.toggle('hidden', !state.hasWallpaper);
    el.wallpaperDimRow.classList.toggle('hidden', !state.hasWallpaper);
  }

  el.themeToggleBtn.addEventListener('click', () => {
    const next = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    showToast(next === 'dark' ? t().toastDark : t().toastLight);
  });

  /* ========================================================================
     2. Fixed 7.7.2025 Days Counter & Milestones
     ======================================================================== */

  function getTodayPartsInTimezone(timeZone) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());
    const map = {};
    for (const p of parts) map[p.type] = p.value;
    return { year: Number(map.year), month: Number(map.month), day: Number(map.day) };
  }

  function calculateYMD(startY, startM, startD, endY, endM, endD) {
    let years = endY - startY;
    let months = endM - startM;
    let days = endD - startD;
    if (days < 0) {
      months -= 1;
      const prevMonthDays = new Date(endY, endM - 1, 0).getDate();
      days += prevMonthDays;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    return { years: Math.max(0, years), months: Math.max(0, months), days: Math.max(0, days) };
  }

  function computeNextMilestone(totalDays, todayParts) {
    const dict = t();
    if (todayParts.month === FIXED_ANNIVERSARY.month && todayParts.day === FIXED_ANNIVERSARY.day) {
      const yrs = todayParts.year - FIXED_ANNIVERSARY.year;
      if (yrs > 0) return dict.happyYearAnniv(yrs);
    }

    const specialDays = [100, 200, 300, 365, 400, 500, 600, 700, 730, 800, 900, 1000, 1095, 1200, 1460, 1500, 1825, 2000];
    for (const m of specialDays) {
      if (m === totalDays) return dict.happyDaysMilestone(m);
      if (m > totalDays) {
        const left = m - totalDays;
        if (m === 730) return dict.daysToYears(left, 2);
        if (m === 1095) return dict.daysToYears(left, 3);
        if (m === 1460) return dict.daysToYears(left, 4);
        if (m === 1825) return dict.daysToYears(left, 5);
        return dict.daysToMilestone(left, m);
      }
    }
    const nextFiveHundred = Math.ceil((totalDays + 1) / 500) * 500;
    return dict.daysToMilestone(nextFiveHundred - totalDays, nextFiveHundred);
  }

  function renderDaysCounter() {
    const dict = t();
    const { year: sy, month: sm, day: sd } = FIXED_ANNIVERSARY;
    const nowYgn = getTodayPartsInTimezone('Asia/Yangon');

    const startUTC = Date.UTC(sy, sm - 1, sd);
    const todayUTC = Date.UTC(nowYgn.year, nowYgn.month - 1, nowYgn.day);
    const rawDiff = Math.max(0, Math.floor((todayUTC - startUTC) / 86400000));
    const totalDays = rawDiff + 1;

    el.daysCountNumber.textContent = totalDays.toLocaleString('en-US');
    el.daysUnitLabel.textContent = totalDays === 1 ? dict.daySingular : dict.dayPlural;

    const ymd = calculateYMD(sy, sm, sd, nowYgn.year, nowYgn.month, nowYgn.day);
    const parts = [];
    if (ymd.years > 0) parts.push(`${ymd.years} ${ymd.years === 1 ? dict.yrSingular : dict.yrPlural}`);
    if (ymd.months > 0 || ymd.years > 0) parts.push(`${ymd.months} ${ymd.months === 1 ? dict.moSingular : dict.moPlural}`);
    const remDays = ymd.years === 0 && ymd.months === 0 ? totalDays : ymd.days;
    parts.push(`${remDays} ${remDays === 1 ? dict.daySingular : dict.dayPlural}`);
    el.daysBreakdownText.textContent = parts.join(' • ');

    el.daysPrimaryView.classList.toggle('hidden', state.counterView === 'breakdown');
    el.daysBreakdownView.classList.toggle('hidden', state.counterView !== 'breakdown');
    el.milestoneText.textContent = computeNextMilestone(totalDays, nowYgn);
  }

  el.toggleCounterModeBtn.addEventListener('click', () => {
    state.counterView = state.counterView === 'days' ? 'breakdown' : 'days';
    localStorage.setItem(STORAGE_KEYS.COUNTER_VIEW, state.counterView);
    renderDaysCounter();
  });

  /* ========================================================================
     3. Live Clocks + Automatic Dubai & Yangon Weather (Open-Meteo)
     ======================================================================== */

  function getZoneClockData(now, timeZone, use24Hour) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).formatToParts(now);

    const map = {};
    for (const p of parts) map[p.type] = p.value;

    let hour24 = Number(map.hour);
    if (hour24 === 24) hour24 = 0;
    const minute = map.minute;

    let displayHour;
    let ampm = '';
    if (use24Hour) {
      displayHour = String(hour24).padStart(2, '0');
    } else {
      ampm = hour24 >= 12 ? 'PM' : 'AM';
      const h12 = hour24 % 12 || 12;
      displayHour = String(h12).padStart(2, '0');
    }

    let phase = 'day';
    let icon = '☀️';
    const decimalHour = hour24 + Number(minute) / 60;
    if (decimalHour >= 5 && decimalHour < 9.5) {
      phase = 'morning';
      icon = '🌅';
    } else if (decimalHour >= 9.5 && decimalHour < 16.75) {
      phase = 'day';
      icon = '☀️';
    } else if (decimalHour >= 16.75 && decimalHour < 19.75) {
      phase = 'evening';
      icon = '🌇';
    } else if (decimalHour >= 19.75 && decimalHour < 23.5) {
      phase = 'night';
      icon = '🌙';
    } else {
      phase = 'sleep';
      icon = '💤';
    }

    return {
      digits: `${displayHour}:${minute}`,
      ampm,
      dateLabel: `${map.weekday}, ${map.day} ${map.month}`,
      dayNum: Number(map.day),
      phase,
      icon
    };
  }

  function updateClocks() {
    const now = new Date();
    const dxb = getZoneClockData(now, 'Asia/Dubai', state.use24Hour);
    const ygn = getZoneClockData(now, 'Asia/Yangon', state.use24Hour);

    el.dubaiClockCard.setAttribute('data-phase', dxb.phase);
    el.dubaiSkyIcon.textContent = dxb.icon;
    el.dubaiDigits.textContent = dxb.digits;
    el.dubaiAmPm.textContent = dxb.ampm;
    el.dubaiDate.textContent = dxb.dateLabel;

    el.yangonClockCard.setAttribute('data-phase', ygn.phase);
    el.yangonSkyIcon.textContent = ygn.icon;
    el.yangonDigits.textContent = ygn.digits;
    el.yangonAmPm.textContent = ygn.ampm;
    el.yangonDate.textContent = ygn.dayNum !== dxb.dayNum ? `${ygn.dateLabel} (+1)` : ygn.dateLabel;

    const latestKey = window.getSharedCoupleDateKey(now);
    if (latestKey !== state.coupleDateKey) {
      state.coupleDateKey = latestKey;
      state.setIndex = 0;
      state.cardIndex = 0;
      state.deckUnwrapped = false;
      loadQuestionDeck();
      renderDaysCounter();
    }
  }

  function interpretWmoWeather(code, isDay) {
    if (code === 0) return isDay ? { icon: '☀️', key: 'clearDay' } : { icon: '🌙', key: 'clearNight' };
    if (code === 1) return isDay ? { icon: '🌤️', key: 'mainlyClearDay' } : { icon: '🌙', key: 'mainlyClearNight' };
    if (code === 2) return { icon: isDay ? '⛅' : '☁️', key: 'partlyCloudy' };
    if (code === 3) return { icon: '☁️', key: 'overcast' };
    if (code === 45 || code === 48) return { icon: '🌫️', key: 'fog' };
    if (code >= 51 && code <= 57) return { icon: '🌦️', key: 'drizzle' };
    if ((code >= 61 && code <= 65) || (code >= 80 && code <= 81)) return { icon: '🌧️', key: 'rain' };
    if (code === 66 || code === 67 || code === 82) return { icon: '⛈️', key: 'heavyRain' };
    if (code >= 71 && code <= 77) return { icon: '❄️', key: 'snow' };
    if (code >= 95) return { icon: '⛈️', key: 'thunder' };
    return { icon: '⛅', key: 'partlyCloudy' };
  }

  function renderCityWeather(data, iconEl, tempEl, descEl) {
    const dict = t();
    if (!data || typeof data.temp !== 'number') {
      tempEl.textContent = '--°C';
      descEl.textContent = dict.weatherLoading;
      return;
    }
    const info = interpretWmoWeather(data.code, data.isDay);
    iconEl.textContent = info.icon;
    tempEl.textContent = `${Math.round(data.temp)}°C`;
    descEl.textContent = dict.weatherCodes[info.key] || dict.weatherCodes.partlyCloudy;
  }

  function renderWeatherUI() {
    renderCityWeather(state.weather.dubai, el.dubaiWeatherIcon, el.dubaiTemp, el.dubaiWeatherDesc);
    renderCityWeather(state.weather.yangon, el.yangonWeatherIcon, el.yangonTemp, el.yangonWeatherDesc);
  }

  async function fetchSingleCityWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Weather HTTP error');
    const json = await res.json();
    return {
      temp: json.current.temperature_2m,
      code: json.current.weather_code,
      isDay: json.current.is_day === 1,
      ts: Date.now()
    };
  }

  async function refreshWeather() {
    try {
      const [dubai, yangon] = await Promise.all([
        fetchSingleCityWeather(25.2048, 55.2708),
        fetchSingleCityWeather(16.8409, 96.1735)
      ]);
      state.weather = { dubai, yangon };
      saveJson(STORAGE_KEYS.WEATHER_CACHE, state.weather);
      renderWeatherUI();
    } catch {
      if (!state.weather.dubai) el.dubaiWeatherDesc.textContent = t().weatherOffline;
      if (!state.weather.yangon) el.yangonWeatherDesc.textContent = t().weatherOffline;
    }
  }

  /* ========================================================================
     4. Persistent Mini Music Player Wiring
     ======================================================================== */

  const music = window.createMusicController({
    onStateChange(snap) {
      state.musicSnap = snap;
      renderMusicUI(snap);
    }
  });

  function renderMusicUI(snap) {
    const dict = t();
    const hasSongs = snap.tracks.length > 0 && snap.currentTrack;

    el.musicEmptyState.classList.toggle('hidden', Boolean(hasSongs));
    el.musicLoadedState.classList.toggle('hidden', !hasSongs);

    if (hasSongs) {
      el.musicTrackName.textContent = snap.currentTrack.name;
      el.musicPlayIcon.textContent = snap.isPlaying ? '❚❚' : '▶';
      el.vinylDisc.classList.toggle('spinning', snap.isPlaying);
      el.musicTimeLabel.textContent = `${snap.formatSeconds(snap.currentTime)} / ${snap.formatSeconds(snap.duration)}`;
      el.musicSeekSlider.value = snap.duration > 0
        ? String(Math.round((snap.currentTime / snap.duration) * 1000))
        : '0';
    }

    el.loopModeLabel.textContent = snap.loopOne ? dict.musicLoopOn : dict.musicLoopAll;
    renderPlaylistRows(snap);
  }

  function renderPlaylistRows(snap) {
    el.playlistTracksContainer.innerHTML = '';
    if (snap.tracks.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'journal-empty';
      empty.textContent = t().musicNoTracks;
      el.playlistTracksContainer.appendChild(empty);
      return;
    }

    snap.tracks.forEach((tr, idx) => {
      const row = document.createElement('div');
      row.className = 'track-row' + (idx === snap.currentIndex ? ' active' : '');

      const pickBtn = document.createElement('button');
      pickBtn.type = 'button';
      pickBtn.className = 'track-select-btn';
      pickBtn.innerHTML = `<span>${idx === snap.currentIndex && snap.isPlaying ? '🔊' : '🎵'}</span><span class="track-select-name"></span>`;
      pickBtn.querySelector('.track-select-name').textContent = tr.name;
      pickBtn.addEventListener('click', () => music.selectTrack(idx));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'track-del-btn';
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', () => music.removeTrack(tr.id));

      row.appendChild(pickBtn);
      row.appendChild(delBtn);
      el.playlistTracksContainer.appendChild(row);
    });
  }

  el.emptyUploadBtn.addEventListener('click', () => el.musicFileInput.click());
  el.modalUploadSongBtn.addEventListener('click', () => el.musicFileInput.click());
  el.musicFileInput.addEventListener('change', async () => {
    const added = await music.addFiles(el.musicFileInput.files);
    el.musicFileInput.value = '';
    if (added) showToast(t().toastSongAdded);
  });

  el.musicPlayBtn.addEventListener('click', () => music.togglePlay());
  el.discToggleBtn.addEventListener('click', () => music.togglePlay());
  el.musicSeekSlider.addEventListener('input', () => {
    music.seekToRatio(Number(el.musicSeekSlider.value) / 1000);
  });
  el.toggleLoopBtn.addEventListener('click', () => music.toggleLoopMode());

  el.openPlaylistBtn.addEventListener('click', () => el.playlistModal.classList.remove('hidden'));
  el.closePlaylistModalBtn.addEventListener('click', () => el.playlistModal.classList.add('hidden'));
  el.playlistModal.addEventListener('click', (e) => {
    if (e.target === el.playlistModal) el.playlistModal.classList.add('hidden');
  });

  /* ========================================================================
     5. Our Memories 3:4 Photo Gallery (Slow Loop + Centered Auto WebP Cropper)
        & Static Vivid Phone-Screen Wallpaper
     ======================================================================== */

  const cropper = window.BetweenUsMedia.createInteractiveCropper({
    viewport: el.cropViewport,
    canvas: el.cropCanvas,
    zoomSlider: el.cropZoomSlider
  });

  function ensurePhotoUrl(photo) {
    if (!state.photoObjectUrls.has(photo.id)) {
      state.photoObjectUrls.set(photo.id, URL.createObjectURL(photo.blob));
    }
    return state.photoObjectUrls.get(photo.id);
  }

  async function reloadPhotosFromDB() {
    const list = await window.BetweenUsMedia.getAllPhotos();
    const validIds = new Set(list.map((p) => p.id));
    for (const [id, url] of state.photoObjectUrls.entries()) {
      if (!validIds.has(id)) {
        URL.revokeObjectURL(url);
        state.photoObjectUrls.delete(id);
      }
    }
    state.photos = list;
    renderMemoriesGallery();
  }

  function createThumbElement(photo) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'memory-thumb';
    const img = document.createElement('img');
    img.src = ensurePhotoUrl(photo);
    img.alt = 'Our memory';
    img.loading = 'lazy';
    btn.appendChild(img);
    btn.addEventListener('click', () => openPhotoLightbox(photo));
    return btn;
  }

  function createPlaceholderSlot() {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'memory-placeholder-slot';
    slot.innerHTML = `<span class="placeholder-plus">+</span><span class="placeholder-caption"></span>`;
    slot.querySelector('.placeholder-caption').textContent = t().memoriesSlotHint;
    slot.addEventListener('click', () => el.memoryPhotosInput.click());
    return slot;
  }

  function renderMemoriesGallery() {
    const dict = t();
    const count = state.photos.length;

    if (count > 0) {
      el.memoriesCountPill.textContent = dict.memoriesCount(count);
      el.memoriesCountPill.classList.remove('hidden');
    } else {
      el.memoriesCountPill.classList.add('hidden');
    }

    el.memoriesStaticGrid.innerHTML = '';
    el.memoriesMarqueeTrack.innerHTML = '';

    if (count < 3) {
      el.memoriesStaticGrid.classList.remove('hidden');
      el.memoriesMarqueeTrack.classList.add('hidden');

      state.photos.forEach((p) => {
        el.memoriesStaticGrid.appendChild(createThumbElement(p));
      });
      for (let i = count; i < 3; i++) {
        el.memoriesStaticGrid.appendChild(createPlaceholderSlot());
      }
    } else {
      el.memoriesStaticGrid.classList.add('hidden');
      el.memoriesMarqueeTrack.classList.remove('hidden');

      const durationSec = Math.max(18, count * 7.2);
      el.memoriesMarqueeTrack.style.setProperty('--loop-duration', `${durationSec}s`);

      const doubled = [...state.photos, ...state.photos];
      doubled.forEach((p) => {
        el.memoriesMarqueeTrack.appendChild(createThumbElement(p));
      });
    }
  }

  function openPhotoLightbox(photo) {
    state.viewingPhotoId = photo.id;
    el.lightboxImg.src = ensurePhotoUrl(photo);
    el.photoViewerModal.classList.remove('hidden');
  }

  function closePhotoLightbox() {
    el.photoViewerModal.classList.add('hidden');
    state.viewingPhotoId = null;
  }

  el.closePhotoViewerBtn.addEventListener('click', closePhotoLightbox);
  el.donePhotoViewerBtn.addEventListener('click', closePhotoLightbox);
  el.photoViewerModal.addEventListener('click', (e) => {
    if (e.target === el.photoViewerModal) closePhotoLightbox();
  });

  el.deletePhotoBtn.addEventListener('click', async () => {
    if (!state.viewingPhotoId) return;
    await window.BetweenUsMedia.deletePhotoRecord(state.viewingPhotoId);
    closePhotoLightbox();
    await reloadPhotosFromDB();
    showToast(t().toastPhotoDeleted);
  });

  async function openCropStep() {
    const dict = t();
    const file = state.cropQueue[state.cropQueueIndex];
    if (!file) {
      closeCropModal();
      return;
    }

    await cropper.loadFile(file, state.cropMode);

    if (state.cropMode === 'wallpaper') {
      el.cropModalTitle.textContent = dict.cropWallpaperTitle;
      el.confirmCropBtn.textContent = dict.cropSaveBtn;
      el.cropAutoAllBtn.classList.add('hidden');
    } else {
      const total = state.cropQueue.length;
      const cur = state.cropQueueIndex + 1;
      el.cropModalTitle.textContent = dict.cropMemoryTitle(cur, total);
      const remaining = total - state.cropQueueIndex;
      if (remaining > 1) {
        el.confirmCropBtn.textContent = dict.cropNextBtn;
        el.cropAutoAllBtn.textContent = dict.cropAutoAllBtn(remaining);
        el.cropAutoAllBtn.classList.remove('hidden');
      } else {
        el.confirmCropBtn.textContent = dict.cropSaveBtn;
        el.cropAutoAllBtn.classList.add('hidden');
      }
    }

    el.cropModal.classList.remove('hidden');
  }

  function closeCropModal() {
    el.cropModal.classList.add('hidden');
    cropper.clear();
    state.cropQueue = [];
    state.cropQueueIndex = 0;
  }

  el.addMemoryPhotosBtn.addEventListener('click', () => el.memoryPhotosInput.click());

  el.memoryPhotosInput.addEventListener('change', async () => {
    const files = Array.from(el.memoryPhotosInput.files || []).filter((f) => f.type.startsWith('image/'));
    el.memoryPhotosInput.value = '';
    if (files.length === 0) return;

    state.cropMode = 'memory';
    state.cropQueue = files;
    state.cropQueueIndex = 0;
    await openCropStep();
  });

  el.confirmCropBtn.addEventListener('click', async () => {
    el.confirmCropBtn.disabled = true;
    try {
      const webpBlob = await cropper.exportWebPBlob();
      const kb = Math.max(1, Math.round(webpBlob.size / 1024));

      if (state.cropMode === 'wallpaper') {
        await window.BetweenUsMedia.saveWallpaperRecord(webpBlob);
        await applyStoredWallpaper();
        closeCropModal();
        showToast(t().toastWallpaperSaved);
      } else {
        await window.BetweenUsMedia.savePhotoRecord({
          id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          blob: webpBlob,
          sizeBytes: webpBlob.size,
          mime: webpBlob.type,
          addedAt: Date.now()
        });
        await reloadPhotosFromDB();

        state.cropQueueIndex += 1;
        if (state.cropQueueIndex < state.cropQueue.length) {
          await openCropStep();
        } else {
          const totalAdded = state.cropQueue.length;
          closeCropModal();
          showToast(totalAdded > 1 ? t().toastBatchSaved(totalAdded) : t().toastPhotoSaved(kb));
        }
      }
    } finally {
      el.confirmCropBtn.disabled = false;
    }
  });

  el.cropAutoAllBtn.addEventListener('click', async () => {
    el.cropAutoAllBtn.disabled = true;
    try {
      let addedCount = 0;
      for (let i = state.cropQueueIndex; i < state.cropQueue.length; i++) {
        const blob = await window.BetweenUsMedia.autoCenterCropToWebP(state.cropQueue[i], 540, 720);
        await window.BetweenUsMedia.savePhotoRecord({
          id: `mem-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          blob,
          sizeBytes: blob.size,
          mime: blob.type,
          addedAt: Date.now() + i
        });
        addedCount += 1;
      }
      await reloadPhotosFromDB();
      const totalBatch = state.cropQueueIndex + addedCount;
      closeCropModal();
      showToast(t().toastBatchSaved(totalBatch));
    } finally {
      el.cropAutoAllBtn.disabled = false;
    }
  });

  el.closeCropModalBtn.addEventListener('click', closeCropModal);
  el.cancelCropBtn.addEventListener('click', closeCropModal);

  // Static Vivid Phone-Screen Wallpaper Handlers
  async function applyStoredWallpaper() {
    const rec = await window.BetweenUsMedia.getWallpaperRecord();
    if (state.wallpaperObjectUrl) {
      URL.revokeObjectURL(state.wallpaperObjectUrl);
      state.wallpaperObjectUrl = null;
    }

    if (rec && rec.blob) {
      state.wallpaperObjectUrl = URL.createObjectURL(rec.blob);
      el.shellWallpaperImg.style.backgroundImage = `url("${state.wallpaperObjectUrl}")`;
      el.shellWallpaperLayer.classList.remove('hidden');
      el.appRoot.classList.add('has-wallpaper');
      state.hasWallpaper = true;
    } else {
      el.shellWallpaperImg.style.backgroundImage = '';
      el.shellWallpaperLayer.classList.add('hidden');
      el.appRoot.classList.remove('has-wallpaper');
      state.hasWallpaper = false;
    }
    syncSettingsControls();
  }

  el.pickWallpaperBtn.addEventListener('click', () => el.wallpaperFileInput.click());

  el.wallpaperFileInput.addEventListener('change', async () => {
    const file = el.wallpaperFileInput.files && el.wallpaperFileInput.files[0];
    el.wallpaperFileInput.value = '';
    if (!file || !file.type.startsWith('image/')) return;

    el.settingsModal.classList.add('hidden');
    state.cropMode = 'wallpaper';
    state.cropQueue = [file];
    state.cropQueueIndex = 0;
    await openCropStep();
  });

  el.resetWallpaperBtn.addEventListener('click', async () => {
    await window.BetweenUsMedia.clearWallpaperRecord();
    await applyStoredWallpaper();
    showToast(t().toastWallpaperReset);
  });

  el.wallpaperDimSlider.addEventListener('input', () => {
    state.veilPercent = Number(el.wallpaperDimSlider.value);
    localStorage.setItem(STORAGE_KEYS.VEIL_PCT, String(state.veilPercent));
    applyVeilOpacity();
  });

  /* ========================================================================
     6. Nightly 5 Shared Question Cards (Covered ONLY ONCE on open!)
     ======================================================================== */

  function loadQuestionDeck() {
    state.questions = window.getDailyFiveQuestions(state.coupleDateKey, state.setIndex);
    renderQuestionDeck();
  }

  function isQuestionAsked(dailyInstanceId) {
    return Boolean(state.askedMap[dailyInstanceId]);
  }

  function spawnFloatingHearts() {
    const offsets = [-22, -8, 10, 24];
    offsets.forEach((dx, idx) => {
      setTimeout(() => {
        const span = document.createElement('span');
        span.className = 'float-heart';
        span.textContent = idx % 2 === 0 ? '♥' : '❤️';
        span.style.setProperty('--dx', `${dx}px`);
        el.floatingHeartsBox.appendChild(span);
        setTimeout(() => span.remove(), 1100);
      }, idx * 75);
    });
  }

  function updateSavedNotesBadge() {
    const count = Object.keys(state.notesMap).length;
    el.savedNotesBadge.textContent = String(count);
    el.savedNotesBadge.classList.toggle('hidden', count === 0);
  }

  function renderQuestionDeck() {
    const dict = t();
    const total = state.questions.length; // 5
    if (total === 0) return;
    const current = state.questions[state.cardIndex];
    const askedCount = state.questions.filter((q) => isQuestionAsked(q.dailyInstanceId)).length;

    if (state.setIndex === 0) {
      el.dailySetSubtitle.textContent = dict.questionsSubtitleMain;
      el.bonusSetLabel.textContent = dict.bonusBtnMain;
    } else {
      el.dailySetSubtitle.textContent = dict.questionsSubtitleBonus(state.setIndex + 1);
      el.bonusSetLabel.textContent = dict.bonusBtnNext;
    }

    el.askedCountText.textContent = `${askedCount} / ${total}`;

    // 5 clean step pills (1..5, no Mg/Ma turn labels!)
    el.cardStepsRow.innerHTML = '';
    state.questions.forEach((q, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const asked = isQuestionAsked(q.dailyInstanceId);
      btn.className = 'step-pill' + (idx === state.cardIndex ? ' active' : '') + (asked ? ' asked' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === state.cardIndex ? 'true' : 'false');
      btn.innerHTML = asked ? `<span>${idx + 1}</span><span>♥</span>` : `<span>${idx + 1}</span>`;
      btn.addEventListener('click', () => goToCard(idx));
      el.cardStepsRow.appendChild(btn);
    });

    el.qSharedPill.textContent = dict.sharedCardBadge;
    el.qNumberPill.textContent = dict.cardCounter(state.cardIndex + 1, total);

    // Single One-Time Cover: once unwrapped, all 5 cards stay open!
    el.coverSharedTitle.textContent = dict.coverSharedTitle;
    el.coverTapHint.textContent = dict.coverHint;

    el.questionCoverVeil.classList.toggle('hidden', state.deckUnwrapped);
    el.questionRevealedWrap.classList.toggle('hidden', !state.deckUnwrapped);
    el.rehideCardBtn.classList.toggle('hidden', !state.deckUnwrapped);

    el.qText.textContent = current.text;

    const savedNote = state.notesMap[current.id];
    if (savedNote && savedNote.answerText) {
      el.savedNotePreviewBtn.classList.remove('hidden');
      el.savedNoteSnippet.textContent = savedNote.answerText;
      el.openNoteModalBtn.classList.add('has-note');
      el.saveNoteBtnLabel.textContent = dict.editNoteBtn;
    } else {
      el.savedNotePreviewBtn.classList.add('hidden');
      el.openNoteModalBtn.classList.remove('has-note');
      el.saveNoteBtnLabel.textContent = dict.saveNoteBtn;
    }

    const currentAsked = isQuestionAsked(current.dailyInstanceId);
    el.activeQuestionCard.classList.toggle('is-asked', currentAsked);
    el.markAskedBtn.classList.toggle('asked', currentAsked);
    el.markAskedBtn.setAttribute('aria-pressed', String(currentAsked));
    el.markAskedIcon.textContent = currentAsked ? '♥' : '♡';
    el.markAskedLabel.textContent = currentAsked ? dict.markAskedDone : dict.markAskedIdle;

    el.prevCardBtn.style.opacity = state.cardIndex === 0 ? '0.45' : '1';
    el.prevCardBtn.disabled = state.cardIndex === 0;

    if (state.cardIndex === total - 1) {
      el.nextBtnLabel.textContent = dict.firstBtn;
      el.nextBtnArrow.textContent = '↺';
    } else {
      el.nextBtnLabel.textContent = dict.nextBtn;
      el.nextBtnArrow.textContent = '→';
    }

    el.allDoneCard.classList.toggle('hidden', askedCount !== total);
    updateSavedNotesBadge();
  }

  // Tap ONCE to unwrap the whole deck!
  el.questionCoverVeil.addEventListener('click', () => {
    state.deckUnwrapped = true;
    renderQuestionDeck();
  });

  el.rehideCardBtn.addEventListener('click', () => {
    state.deckUnwrapped = false;
    renderQuestionDeck();
  });

  let isTransitioning = false;
  function goToCard(targetIndex, direction = 0) {
    if (isTransitioning || targetIndex === state.cardIndex) return;
    const total = state.questions.length;
    const nextIdx = ((targetIndex % total) + total) % total;
    const dir = direction || (nextIdx > state.cardIndex ? 1 : -1);

    isTransitioning = true;
    const outClass = dir > 0 ? 'slide-out-left' : 'slide-out-right';
    el.activeQuestionCard.classList.add(outClass);

    setTimeout(() => {
      state.cardIndex = nextIdx;
      renderQuestionDeck();
      el.activeQuestionCard.classList.remove(outClass);
      isTransitioning = false;
    }, 170);
  }

  el.prevCardBtn.addEventListener('click', () => {
    if (state.cardIndex > 0) goToCard(state.cardIndex - 1, -1);
  });

  el.nextCardBtn.addEventListener('click', () => {
    if (state.cardIndex < state.questions.length - 1) {
      goToCard(state.cardIndex + 1, 1);
    } else {
      goToCard(0, -1);
    }
  });

  el.markAskedBtn.addEventListener('click', () => {
    const current = state.questions[state.cardIndex];
    const nextVal = !isQuestionAsked(current.dailyInstanceId);
    if (nextVal) {
      state.askedMap[current.dailyInstanceId] = true;
      spawnFloatingHearts();
    } else {
      delete state.askedMap[current.dailyInstanceId];
    }
    saveJson(STORAGE_KEYS.ASKED_MAP, state.askedMap);
    renderQuestionDeck();
  });

  el.copyQuestionBtn.addEventListener('click', async () => {
    const dict = t();
    const current = state.questions[state.cardIndex];
    const formatted = `💌 between us (Mg❤️ & Ma❤️)\n“${current.text}”`;
    try {
      await navigator.clipboard.writeText(formatted);
      el.copyBtnLabel.textContent = dict.copiedBtn;
      showToast(dict.toastCopied);
      setTimeout(() => {
        el.copyBtnLabel.textContent = t().copyBtn;
      }, 1500);
    } catch {
      showToast(dict.toastCopyFail);
    }
  });

  // Bonus 5 Questions (24 sets per cycle!)
  el.bonusSetBtn.addEventListener('click', () => {
    state.setIndex = (state.setIndex + 1) % 24;
    state.cardIndex = 0;
    loadQuestionDeck();
    if (state.setIndex === 0) {
      showToast(t().toastBackToMain);
    } else {
      showToast(t().toastBonusLoaded(state.setIndex + 1));
    }
  });

  let touchStartX = 0;
  let touchStartY = 0;
  let touchDeltaX = 0;
  let swipingHorizontally = null;

  el.cardDeckStage.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || isTransitioning) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchDeltaX = 0;
    swipingHorizontally = null;
    el.activeQuestionCard.style.transition = 'none';
  }, { passive: true });

  el.cardDeckStage.addEventListener('touchmove', (e) => {
    if (e.touches.length !== 1 || isTransitioning) return;
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;

    if (swipingHorizontally === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      swipingHorizontally = Math.abs(dx) > Math.abs(dy);
    }

    if (swipingHorizontally) {
      touchDeltaX = dx;
      const rotate = Math.max(-6, Math.min(6, dx * 0.04));
      el.activeQuestionCard.style.transform = `translateX(${dx * 0.55}px) rotate(${rotate}deg)`;
    }
  }, { passive: true });

  el.cardDeckStage.addEventListener('touchend', () => {
    el.activeQuestionCard.style.transition = '';
    el.activeQuestionCard.style.transform = '';
    if (swipingHorizontally) {
      if (touchDeltaX < -46 && state.cardIndex < state.questions.length - 1) {
        goToCard(state.cardIndex + 1, 1);
      } else if (touchDeltaX > 46 && state.cardIndex > 0) {
        goToCard(state.cardIndex - 1, -1);
      }
    }
    touchDeltaX = 0;
    swipingHorizontally = null;
  });

  /* ========================================================================
     7. Save Favorite Answer Notes & Keepsake Journal
     ======================================================================== */

  function setNoteWhoTag(who) {
    state.noteWhoTag = who;
    el.noteWhoMgBtn.classList.toggle('active', who === 'Mg');
    el.noteWhoMaBtn.classList.toggle('active', who === 'Ma');
    el.noteWhoBothBtn.classList.toggle('active', who === 'Both');
  }

  el.noteWhoMgBtn.addEventListener('click', () => setNoteWhoTag('Mg'));
  el.noteWhoMaBtn.addEventListener('click', () => setNoteWhoTag('Ma'));
  el.noteWhoBothBtn.addEventListener('click', () => setNoteWhoTag('Both'));

  function openNoteEditorFor(targetObj) {
    state.editingNoteTarget = targetObj;
    const existing = state.notesMap[targetObj.id];
    setNoteWhoTag(existing?.forPartner || 'Both');
    el.noteModalQuestionQuote.textContent = targetObj.text;
    el.noteTextarea.value = existing ? existing.answerText : '';
    el.deleteNoteBtn.classList.toggle('hidden', !existing);
    el.noteModal.classList.remove('hidden');
    setTimeout(() => el.noteTextarea.focus(), 80);
  }

  function closeNoteModal() {
    el.noteModal.classList.add('hidden');
    state.editingNoteTarget = null;
  }

  el.openNoteModalBtn.addEventListener('click', () => {
    const current = state.questions[state.cardIndex];
    if (current) openNoteEditorFor(current);
  });

  el.savedNotePreviewBtn.addEventListener('click', () => {
    const current = state.questions[state.cardIndex];
    if (current) openNoteEditorFor(current);
  });

  el.closeNoteModalBtn.addEventListener('click', closeNoteModal);
  el.cancelNoteBtn.addEventListener('click', closeNoteModal);
  el.noteModal.addEventListener('click', (e) => {
    if (e.target === el.noteModal) closeNoteModal();
  });

  el.noteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const target = state.editingNoteTarget;
    const val = el.noteTextarea.value.trim();
    if (!target || !val) return;

    const nowStr = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(new Date());

    state.notesMap[target.id] = {
      id: target.id,
      forPartner: state.noteWhoTag,
      text: target.text,
      answerText: val,
      savedDate: state.notesMap[target.id]?.savedDate || nowStr,
      updatedAt: Date.now()
    };

    saveJson(STORAGE_KEYS.NOTES_MAP, state.notesMap);
    closeNoteModal();
    renderQuestionDeck();
    if (!el.journalModal.classList.contains('hidden')) renderJournalList();
    showToast(t().toastNoteSaved);
  });

  el.deleteNoteBtn.addEventListener('click', () => {
    const target = state.editingNoteTarget;
    if (target && state.notesMap[target.id]) {
      delete state.notesMap[target.id];
      saveJson(STORAGE_KEYS.NOTES_MAP, state.notesMap);
    }
    closeNoteModal();
    renderQuestionDeck();
    if (!el.journalModal.classList.contains('hidden')) renderJournalList();
    showToast(t().toastNoteDeleted);
  });

  function formatWhoLabel(forPartner) {
    if (forPartner === 'Mg') return 'Mg❤️';
    if (forPartner === 'Ma') return 'Ma❤️';
    return 'Mg❤️ & Ma❤️';
  }

  function renderJournalList() {
    el.journalListContainer.innerHTML = '';
    const entries = Object.values(state.notesMap).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    if (entries.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'journal-empty';
      empty.textContent = t().journalEmpty;
      el.journalListContainer.appendChild(empty);
      return;
    }

    entries.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'journal-item';

      const top = document.createElement('div');
      top.className = 'journal-item-top';
      const whoPill = document.createElement('span');
      whoPill.className = 'journal-who-pill';
      whoPill.textContent = formatWhoLabel(item.forPartner);
      const dateSpan = document.createElement('span');
      dateSpan.className = 'journal-date';
      dateSpan.textContent = item.savedDate || '';
      top.appendChild(whoPill);
      top.appendChild(dateSpan);

      const qP = document.createElement('p');
      qP.className = 'journal-q';
      qP.textContent = `“${item.text}”`;

      const aP = document.createElement('p');
      aP.className = 'journal-a';
      aP.textContent = item.answerText;

      const actions = document.createElement('div');
      actions.className = 'journal-item-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'journal-mini-btn';
      editBtn.textContent = '✍️ Edit';
      editBtn.addEventListener('click', () => {
        openNoteEditorFor({ id: item.id, text: item.text });
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'journal-mini-btn';
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', () => {
        delete state.notesMap[item.id];
        saveJson(STORAGE_KEYS.NOTES_MAP, state.notesMap);
        renderJournalList();
        renderQuestionDeck();
        showToast(t().toastNoteDeleted);
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      card.appendChild(top);
      card.appendChild(qP);
      card.appendChild(aP);
      card.appendChild(actions);
      el.journalListContainer.appendChild(card);
    });
  }

  el.openJournalBtn.addEventListener('click', () => {
    renderJournalList();
    el.journalModal.classList.remove('hidden');
  });
  el.closeJournalModalBtn.addEventListener('click', () => el.journalModal.classList.add('hidden'));
  el.journalModal.addEventListener('click', (e) => {
    if (e.target === el.journalModal) el.journalModal.classList.add('hidden');
  });

  /* ========================================================================
     8. Settings Modal (Language, Theme, Clock Format, Static Wallpaper)
     ======================================================================== */

  el.openSettingsBtn.addEventListener('click', () => {
    syncSettingsControls();
    el.settingsModal.classList.remove('hidden');
  });

  function closeSettingsModal() {
    el.settingsModal.classList.add('hidden');
  }

  el.closeSettingsModalBtn.addEventListener('click', closeSettingsModal);
  el.settingsDoneBtn.addEventListener('click', closeSettingsModal);
  el.settingsModal.addEventListener('click', (e) => {
    if (e.target === el.settingsModal) closeSettingsModal();
  });

  el.langEnBtn.addEventListener('click', () => applyLanguage('en', true));
  el.langMyBtn.addEventListener('click', () => applyLanguage('my', true));
  el.setLightBtn.addEventListener('click', () => applyTheme('light'));
  el.setDarkBtn.addEventListener('click', () => applyTheme('dark'));
  el.setClock12Btn.addEventListener('click', () => {
    state.use24Hour = false;
    localStorage.setItem(STORAGE_KEYS.TIME_24H, 'false');
    syncSettingsControls();
    updateClocks();
  });
  el.setClock24Btn.addEventListener('click', () => {
    state.use24Hour = true;
    localStorage.setItem(STORAGE_KEYS.TIME_24H, 'true');
    syncSettingsControls();
    updateClocks();
  });

  /* ========================================================================
     9. Initialize Everything
     ======================================================================== */

  applyVeilOpacity();
  applyTheme(state.theme);
  loadQuestionDeck();
  applyLanguage(state.lang, false);
  updateClocks();
  setInterval(updateClocks, 1000);

  renderWeatherUI();
  refreshWeather();
  setInterval(refreshWeather, 15 * 60 * 1000);

  music.init();
  reloadPhotosFromDB();
  applyStoredWallpaper();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
