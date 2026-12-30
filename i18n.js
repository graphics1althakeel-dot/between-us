/* ==========================================================================
   between us — Cute, Conversational Bilingual UI Dictionary (English & မြန်မာ)
   ========================================================================== */

window.BETWEEN_US_I18N = {
  en: {
    savedNotesTitle: 'Saved favorite answers',
    settingsTitle: 'Settings',

    // Hero Counter Card
    togetherCaption: 'loving each other for',
    daySingular: 'day',
    dayPlural: 'days',
    yrSingular: 'yr',
    yrPlural: 'yrs',
    moSingular: 'mo',
    moPlural: 'mos',
    sinceLabel: 'since 7.7.2025',
    happyYearAnniv: (yrs) => `🎉 Happy ${yrs} ${yrs === 1 ? 'Year' : 'Years'} together!`,
    happyDaysMilestone: (m) => `🎉 Yay, ${m} days together today!`,
    daysToYears: (left, yrs) => `✨ ${left} ${left === 1 ? 'day' : 'days'} till ${yrs} years`,
    daysToMilestone: (left, m) => `✨ ${left} ${left === 1 ? 'day' : 'days'} till day ${m}`,

    // Weather
    weatherLoading: 'loading...',
    weatherOffline: 'offline',
    weatherCodes: {
      clearDay: 'Sunny',
      clearNight: 'Clear sky',
      mainlyClearDay: 'Mostly sunny',
      mainlyClearNight: 'Starry sky',
      partlyCloudy: 'Soft clouds',
      overcast: 'Cloudy',
      fog: 'Misty',
      drizzle: 'Drizzle',
      rain: 'Rainy',
      heavyRain: 'Heavy rain',
      snow: 'Snowy',
      thunder: 'Stormy'
    },

    // Mini Music Player
    musicEmptyTitle: 'Our Little Playlist',
    musicEmptySub: 'Upload a song to listen together ♪',
    musicUploadBtn: 'Add Song',
    musicPlaylistTitle: 'Our Songs 🎵',
    musicAddMoreBtn: '+ Upload Song',
    musicNoTracks: 'No songs uploaded yet — add your favorite song together!',
    musicLoopOn: 'Looping song',
    musicLoopAll: 'Looping playlist',

    // Our Memories 3:4 Photo Gallery Card
    memoriesTitle: 'Our Memories',
    memoriesCount: (n) => `${n} ${n === 1 ? 'photo' : 'photos'}`,
    memoriesAddBtn: '+ Add',
    memoriesSlotHint: 'Add photo',

    // Centered Crop Modal (Memories 3:4 & Phone-Screen Wallpaper)
    cropMemoryTitle: (idx, total) => total > 1 ? `Crop Memory (${idx}/${total}) ✂️` : 'Crop Memory (3:4) ✂️',
    cropWallpaperTitle: 'Adjust Wallpaper 🖼️',
    cropHint: 'Drag & pinch (or use slider) to frame it just right ✨',
    cropZoomLabel: 'Zoom',
    cropAutoAllBtn: (rem) => `Auto-fit (${rem})`,
    cropCancelBtn: 'Cancel',
    cropSaveBtn: 'Save ♥',
    cropNextBtn: 'Next →',

    // Photo Lightbox Viewer
    photoViewerTitle: 'Sweet Memory 📸',
    photoDeleteBtn: 'Remove Photo',
    photoCloseBtn: 'Close',

    // Daily 5 Shared Questions Section (Single Initial Cover!)
    questionsTitle: 'Pillow Talk Cards',
    questionsSubtitleMain: '5 surprise cards • for both of us tonight',
    questionsSubtitleBonus: (n) => `Bonus Round #${n} • 5 more cards together`,

    sharedCardBadge: '💕 Mg❤️ & Ma❤️',
    coverSharedTitle: "Tonight's 5 Questions",
    coverHint: 'Tap once to open all cards ✨',
    cardCounter: (cur, total) => `Card ${cur} of ${total}`,
    hideCardTip: 'Cover cards again',

    // Card Actions & Notes
    copyBtn: 'Copy',
    copiedBtn: 'Copied ✓',
    saveNoteBtn: 'Save Answer',
    editNoteBtn: 'Saved ♥',
    savedNotePrefix: 'Saved answer:',
    markAskedIdle: 'Done?',
    markAskedDone: 'Answered!',

    // Deck Navigation
    prevBtn: 'Back',
    bonusBtnMain: 'Bonus 5',
    bonusBtnNext: '5 More',
    nextBtn: 'Next',
    firstBtn: 'Start',

    // All 5 Done Banner
    allDoneTitle: 'Yay! All 5 questions done for tonight!',
    allDoneSub: 'Sweetest dreams, Mg❤️ & Ma❤️',

    // Save Answer Note Modal
    noteModalTitle: 'Save Favorite Answer 💝',
    noteWhoLabel: 'Whose sweet answer is this?',
    noteWhoBoth: 'Mg❤️ & Ma❤️',
    noteInputLabel: 'Write down the answer you want to keep forever',
    noteInputPlaceholder: 'Type what you want to remember...',
    noteCancelBtn: 'Cancel',
    noteSaveBtn: 'Keep Forever ♥',
    noteDeleteBtn: 'Delete',

    // Saved Keepsakes Journal Modal
    journalModalTitle: 'Our Saved Answers 💝',
    journalEmpty: "No saved answers yet! Tap 'Save Answer' on any card when one of you says something worth remembering forever.",

    // Settings Modal (+ Static Wallpaper & Brightness/Filter control)
    settingsModalTitle: 'Little Settings ✨',
    langSectionLabel: 'App Language',
    themeSectionLabel: 'Vibe & Theme',
    themeLightBtn: '☀️ Soft Blush',
    themeDarkBtn: '🌙 Night Call',
    clockSectionLabel: 'Time Style',
    clock12Btn: '12-Hour (AM/PM)',
    clock24Btn: '24-Hour',
    wallpaperSectionLabel: 'App Wallpaper (Static Screen)',
    wallpaperPickBtn: '🖼️ Choose Photo',
    wallpaperResetBtn: '↺ Reset Default',
    wallpaperFilterLabel: 'Filter Veil Strength',
    settingsDoneBtn: 'All Good ♥',

    // Footer & Toasts
    footerText: 'made with ♥ just for Mg❤️ & Ma❤️',
    toastLight: '☀️ Switched to Soft Blush',
    toastDark: '🌙 Switched to Night Call vibe',
    toastCopied: 'Copied question to send in chat ♥',
    toastCopyFail: 'Could not copy right now',
    toastBonusLoaded: (n) => `✨ Loaded Bonus Set #${n} (5 new cards!)`,
    toastBackToMain: "Back to tonight's main 5 cards ♥",
    toastNoteSaved: 'Saved to your keepsake notes 💝',
    toastNoteDeleted: 'Removed saved note',
    toastSongAdded: 'Added song to your playlist 🎵',
    toastLangChanged: 'Switched to English ✨',
    toastPhotoSaved: (kb) => `📸 Saved memory as WebP (${kb} KB) ♥`,
    toastBatchSaved: (n) => `📸 Added ${n} memories as compact WebP ♥`,
    toastPhotoDeleted: 'Removed photo from memories',
    toastWallpaperSaved: '🖼️ Set static screen wallpaper ♥',
    toastWallpaperReset: 'Restored default background ✨'
  },

  my: {
    savedNotesTitle: 'သိမ်းထားတဲ့ အဖြေလေးတွေ',
    settingsTitle: 'ပြင်ဆင်ချက်လေးတွေ',

    // Hero Counter Card
    togetherCaption: 'ချစ်လာခဲ့ကြတာ အခုဆို',
    daySingular: 'ရက်ရှိပြီ',
    dayPlural: 'ရက်ရှိပြီ',
    yrSingular: 'နှစ်',
    yrPlural: 'နှစ်',
    moSingular: 'လ',
    moPlural: 'လ',
    sinceLabel: '7.7.2025 ကတည်းက',
    happyYearAnniv: (yrs) => `🎉 ဒီနေ့ ချစ်သူသက်တမ်း ${yrs} နှစ်ပြည့်ပြီနော်!`,
    happyDaysMilestone: (m) => `🎉 ဒီနေ့ ရက်ပေါင်း ${m} တိတိ ပြည့်တဲ့နေ့လေး!`,
    daysToYears: (left, yrs) => `✨ ${yrs} နှစ်ပြည့်ဖို့ ${left} ရက်ပဲ လိုတော့တယ်`,
    daysToMilestone: (left, m) => `✨ ရက် ${m} ပြည့်ဖို့ ${left} ရက်ပဲ လိုတော့တယ်`,

    // Weather
    weatherLoading: 'ကြည့်နေတယ်...',
    weatherOffline: 'လိုင်းမမိသေးပါ',
    weatherCodes: {
      clearDay: 'နေသာတယ်',
      clearNight: 'ကြည်လင်တယ်',
      mainlyClearDay: 'နေသာတယ်',
      mainlyClearNight: 'လေအေးအေး',
      partlyCloudy: 'တိမ်အနည်းငယ်',
      overcast: 'မိုးအုံ့တယ်',
      fog: 'မြူဆိုင်းတယ်',
      drizzle: 'မိုးဖွဲလေး',
      rain: 'မိုးရွာတယ်',
      heavyRain: 'မိုးသည်းတယ်',
      snow: 'နှင်းကျတယ်',
      thunder: 'မိုးချုန်းတယ်'
    },

    // Mini Music Player
    musicEmptyTitle: 'တို့နှစ်ယောက်ရဲ့ သီချင်းလေး',
    musicEmptySub: 'သီချင်းလေး upload တင်ပြီး နားထောင်ကြမယ် ♪',
    musicUploadBtn: 'သီချင်းထည့်မယ်',
    musicPlaylistTitle: 'သီချင်းစာရင်းလေး 🎵',
    musicAddMoreBtn: '+ သီချင်းအသစ်ထည့်မယ်',
    musicNoTracks: 'သီချင်း မထည့်ရသေးဘူးနော် — ကြိုက်တဲ့သီချင်းလေး ရွေးထည့်လိုက်ပါဦး!',
    musicLoopOn: 'ဒီတစ်ပုဒ်ပဲ ပြန်ဖွင့်မယ်',
    musicLoopAll: 'အကုန်အလှည့်ကျ ဖွင့်မယ်',

    // Our Memories 3:4 Photo Gallery Card
    memoriesTitle: 'Our Memories',
    memoriesCount: (n) => `${n} ပုံ`,
    memoriesAddBtn: '+ ပုံထည့်မယ်',
    memoriesSlotHint: 'ပုံထည့်မယ်',

    // Centered Crop Modal (Memories 3:4 & Phone-Screen Wallpaper)
    cropMemoryTitle: (idx, total) => total > 1 ? `ပုံလေး ချိန်ညှိမယ် (${idx}/${total}) ✂️` : 'ပုံလေး ချိန်ညှိမယ် (3:4) ✂️',
    cropWallpaperTitle: 'နောက်ခံ Wallpaper ချိန်ညှိမယ် 🖼️',
    cropHint: 'ပုံကို လက်နဲ့ရွှေ့ပြီး လိုချင်တဲ့နေရာလေး ချိန်ညှိလိုက်နော် ✨',
    cropZoomLabel: 'အနီး/အဝေး',
    cropAutoAllBtn: (rem) => `ကျန် ${rem} ပုံ Auto`,
    cropCancelBtn: 'မထည့်တော့ဘူး',
    cropSaveBtn: 'ထည့်မယ် ♥',
    cropNextBtn: 'နောက်တစ်ပုံ →',

    // Photo Lightbox Viewer
    photoViewerTitle: 'အမှတ်တရ ပုံလေး 📸',
    photoDeleteBtn: 'ဒီပုံဖျက်မယ်',
    photoCloseBtn: 'ပိတ်မယ်',

    // Daily 5 Shared Questions Section (Single Initial Cover!)
    questionsTitle: 'ညဘက် စကားဝိုင်းကတ်လေးတွေ',
    questionsSubtitleMain: 'ဒီနေ့ည မေးခွန်း ၅ ခု • အတူတူဖြေကြမယ်နော်',
    questionsSubtitleBonus: (n) => `အပိုမေးခွန်း Set #${n} • နောက်ထပ် ၅ ခု`,

    sharedCardBadge: '💕 Mg❤️ & Ma❤️',
    coverSharedTitle: 'ဒီနေ့ည မေးခွန်း ၅ ခု',
    coverHint: 'တစ်ချက်နှိပ်ပြီး မေးခွန်းတွေ ဖွင့်ကြည့်မယ် ✨',
    cardCounter: (cur, total) => `${cur} / ${total} ကတ်မြောက်`,
    hideCardTip: 'ပြန်အုပ်ထားမယ်',

    // Card Actions & Notes
    copyBtn: 'Copy',
    copiedBtn: 'ကူးပြီး ✓',
    saveNoteBtn: 'အဖြေသိမ်းမယ်',
    editNoteBtn: 'သိမ်းထားပြီး ♥',
    savedNotePrefix: 'မှတ်ထားတဲ့အဖြေ -',
    markAskedIdle: 'ဖြေပြီးပြီလား',
    markAskedDone: 'မေးပြီးပြီ!',

    // Deck Navigation
    prevBtn: 'ရှေ့သို့',
    bonusBtnMain: 'အပို ၅ ခု',
    bonusBtnNext: 'နောက် ၅ ခု',
    nextBtn: 'နောက်တစ်ခု',
    firstBtn: 'အစသို့',

    // All 5 Done Banner
    allDoneTitle: 'ဒီနေ့ည မေးခွန်း ၅ ခုလုံး မေးပြီးသွားပြီ!',
    allDoneSub: 'Mg❤️ နဲ့ Ma❤️ အိပ်မက်လှလှမက်ပါစေနော်',

    // Save Answer Note Modal
    noteModalTitle: 'သဘောကျတဲ့ အဖြေလေး သိမ်းထားမယ် 💝',
    noteWhoLabel: 'ဘယ်သူ့အဖြေလေးလဲ ရွေးထားလို့ရတယ်',
    noteWhoBoth: 'Mg❤️ & Ma❤️',
    noteInputLabel: 'အမြဲမှတ်ထားချင်တဲ့ အဖြေလေး ရေးထားပါ',
    noteInputPlaceholder: 'ပြောခဲ့တဲ့ အဖြေလေးကို ဒီမှာမှတ်ထားမယ်...',
    noteCancelBtn: 'မသိမ်းတော့ဘူး',
    noteSaveBtn: 'သိမ်းထားမယ် ♥',
    noteDeleteBtn: 'ဖျက်မယ်',

    // Saved Keepsakes Journal Modal
    journalModalTitle: 'သိမ်းထားတဲ့ အဖြေလေးတွေ 💝',
    journalEmpty: 'သိမ်းထားတဲ့ အဖြေမရှိသေးဘူးနော် — သဘောကျတဲ့ အဖြေလေးကြားရရင် "အဖြေသိမ်းမယ်" ကိုနှိပ်ပြီး မှတ်ထားလို့ရတယ်!',

    // Settings Modal
    settingsModalTitle: 'ပြင်ဆင်ချက်လေးတွေ ✨',
    langSectionLabel: 'ဘာသာစကား (Language)',
    themeSectionLabel: 'အရောင်အပြင်အဆင်',
    themeLightBtn: '☀️ အလင်း (Blush)',
    themeDarkBtn: '🌙 ညဘက် (Night)',
    clockSectionLabel: 'နာရီပုံစံ',
    clock12Btn: '12 နာရီ (AM/PM)',
    clock24Btn: '24 နာရီ',
    wallpaperSectionLabel: 'နောက်ခံ Wallpaper (ဖုန်း Screen အပြည့် Static)',
    wallpaperPickBtn: '🖼️ ပုံရွေးမယ်',
    wallpaperResetBtn: '↺ မူရင်းအတိုင်း',
    wallpaperFilterLabel: 'အလင်း/အမှောင် Filter အနည်းအများ',
    settingsDoneBtn: 'ပြီးပြီ ♥',

    // Footer & Toasts
    footerText: 'Mg❤️ နဲ့ Ma❤️ နှစ်ယောက်တည်းအတွက် ♥',
    toastLight: '☀️ Light Mode ပြောင်းလိုက်ပြီနော်',
    toastDark: '🌙 ညဘက်ဖုန်းပြောဖို့ Night Mode ပြောင်းလိုက်ပြီ',
    toastCopied: 'မေးခွန်းလေး ကူးပြီးပြီနော် ♥',
    toastCopyFail: 'Copy ကူးလို့ မရသေးပါ',
    toastBonusLoaded: (n) => `✨ အပိုမေးခွန်း ၅ ခု (Set #${n}) အသစ်ရပြီနော်!`,
    toastBackToMain: 'ဒီနေ့ည မူရင်းမေးခွန်း ၅ ခုကို ပြန်ရောက်ပြီ ♥',
    toastNoteSaved: 'အဖြေလေးကို အမှတ်တရ သိမ်းထားပြီးပြီ 💝',
    toastNoteDeleted: 'မှတ်စုလေး ဖျက်လိုက်ပါပြီ',
    toastSongAdded: 'သီချင်းအသစ်လေး ထည့်ပြီးပြီနော် 🎵',
    toastLangChanged: 'မြန်မာဘာသာသို့ ပြောင်းလိုက်ပါပြီ ✨',
    toastPhotoSaved: (kb) => `📸 ပုံလေးကို WebP (${kb} KB) နဲ့ သိမ်းပြီးပြီ ♥`,
    toastBatchSaved: (n) => `📸 အမှတ်တရပုံ ${n} ပုံလုံး သိမ်းပြီးပြီနော် ♥`,
    toastPhotoDeleted: 'ပုံလေး ဖျက်လိုက်ပါပြီ',
    toastWallpaperSaved: '🖼️ နောက်ခံ Wallpaper လေး ပြောင်းပြီးပြီ ♥',
    toastWallpaperReset: 'မူရင်းနောက်ခံအတိုင်း ပြန်ထားလိုက်ပြီ ✨'
  }
};
