const copy = {
  ru: {
    title: 'ARWAVE — музыка без границ',
    description: 'ARWAVE — музыка без границ. Скачай музыкальный плеер для Windows или Android; версия для iPhone готовится.',
    brandLabel: 'ARWAVE — на главную',
    heroArtLabel: 'Иллюстрация музыкального плеера',
    navLabel: 'Основная навигация',
    navFeatures: 'Возможности',
    navDownloads: 'Скачать',
    downloadCta: 'Скачать',
    heroEyebrow: 'ТВОЯ МУЗЫКА. ТВОИ ПРАВИЛА.',
    heroTitle: 'Почувствуй<br>свой <span>ритм.</span>',
    heroDescription: 'Вся любимая музыка — в одном месте. Создавай настроение, собирай свою коллекцию и слушай так, как нравится тебе.',
    chooseVersion: 'Выбрать версию',
    viewProject: 'Посмотреть проект',
    heroNote: 'Бесплатно · Локальная музыка · Без подписки',
    nowPlaying: 'СЕЙЧАС ИГРАЕТ',
    sampleTrack: 'Твой любимый трек',
    sampleLibrary: 'Твоя музыкальная библиотека',
    collectionTag: 'ТВОЯ КОЛЛЕКЦИЯ',
    scrollHint: 'ЛИСТАЙ ВНИЗ',
    featuresEyebrow: 'СОЗДАН ДЛЯ ТВОЕЙ МУЗЫКИ',
    featuresTitle: 'Всё нужное.<br><span>Ничего лишнего.</span>',
    featuresDescription: 'Плеер, который не мешает музыке звучать.',
    featureCollectionTitle: 'Твоя коллекция',
    featureCollectionDescription: 'Добавляй свои аудиофайлы и слушай их в одном удобном месте.',
    featureControlTitle: 'Твой порядок',
    featureControlDescription: 'Плейлисты, избранное, перемотка, shuffle и повтор — всё под рукой.',
    featureStyleTitle: 'Твой стиль',
    featureStyleDescription: 'Настраивай оформление и звук под себя — от лаймовой темы до эквалайзера.',
    downloadsEyebrow: 'НАЧНИ СЛУШАТЬ',
    downloadsTitle: 'Выбери своё<br><span>устройство.</span>',
    downloadsDescription: 'Скачивание откроет страницу релизов ARWAVE на GitHub.',
    windowsLabel: 'ДЛЯ КОМПЬЮТЕРА',
    windowsDescription: 'Установщик · Windows 10 и новее',
    windowsDownload: 'Скачать для ПК',
    androidLabel: 'ДЛЯ ТЕЛЕФОНА',
    androidDescription: 'APK · установка вручную',
    androidDownload: 'Скачать для телефона',
    iosLabel: 'ДЛЯ IPHONE',
    iosDescription: 'Нативное приложение · готовится',
    comingSoon: 'Скоро',
    downloadFootnote: 'На странице GitHub выбери файл для своего устройства. Для Android может потребоваться разрешить установку из браузера. Версию для iPhone готовим; её сборка требует Mac с Xcode.',
    closingEyebrow: 'ARWAVE · МУЗЫКА БЕЗ ГРАНИЦ',
    closingTitle: 'Нажми play.<br><span>Остальное — музыка.</span>',
    closingCta: 'Скачать ARWAVE',
    footerTagline: 'Музыка без границ.',
    footerGithub: 'Исходный код на GitHub',
    switchLanguage: 'Switch language to English'
  },
  en: {
    title: 'ARWAVE — Music without boundaries',
    description: 'ARWAVE is a music player for Windows and Android. Download it for free; the iPhone version is in development.',
    brandLabel: 'ARWAVE — home',
    heroArtLabel: 'Music player illustration',
    navLabel: 'Main navigation',
    navFeatures: 'Features',
    navDownloads: 'Download',
    downloadCta: 'Download',
    heroEyebrow: 'YOUR MUSIC. YOUR RULES.',
    heroTitle: 'Feel your<br>own <span>rhythm.</span>',
    heroDescription: 'All your favorite music in one place. Set the mood, build your collection, and listen your way.',
    chooseVersion: 'Choose your version',
    viewProject: 'Explore the project',
    heroNote: 'Free · Local music · No subscription',
    nowPlaying: 'NOW PLAYING',
    sampleTrack: 'Your favorite track',
    sampleLibrary: 'Your music library',
    collectionTag: 'YOUR COLLECTION',
    scrollHint: 'SCROLL DOWN',
    featuresEyebrow: 'MADE FOR YOUR MUSIC',
    featuresTitle: 'Everything you need.<br><span>Nothing you don’t.</span>',
    featuresDescription: 'A player that lets the music take the lead.',
    featureCollectionTitle: 'Your collection',
    featureCollectionDescription: 'Add your audio files and listen to them all in one convenient place.',
    featureControlTitle: 'Your way',
    featureControlDescription: 'Playlists, favorites, seek, shuffle, and repeat — all close at hand.',
    featureStyleTitle: 'Your style',
    featureStyleDescription: 'Make the look and sound your own — from a lime theme to the equalizer.',
    downloadsEyebrow: 'START LISTENING',
    downloadsTitle: 'Choose your<br><span>device.</span>',
    downloadsDescription: 'Download buttons open the ARWAVE releases on GitHub.',
    windowsLabel: 'FOR DESKTOP',
    windowsDescription: 'Installer · Windows 10 and later',
    windowsDownload: 'Download for PC',
    androidLabel: 'FOR PHONE',
    androidDescription: 'APK · manual installation',
    androidDownload: 'Download for phone',
    iosLabel: 'FOR IPHONE',
    iosDescription: 'Native app · in development',
    comingSoon: 'Coming soon',
    downloadFootnote: 'Choose the file for your device on GitHub. On Android, you may need to allow installs from your browser. The iPhone version is in development and requires a Mac with Xcode to build.',
    closingEyebrow: 'ARWAVE · MUSIC WITHOUT BOUNDARIES',
    closingTitle: 'Press play.<br><span>Let the music take over.</span>',
    closingCta: 'Download ARWAVE',
    footerTagline: 'Music without boundaries.',
    footerGithub: 'Source code on GitHub',
    switchLanguage: 'Переключить язык на русский'
  }
};

const languageToggle = document.querySelector('#languageToggle');
const descriptionMeta = document.querySelector('meta[name="description"]');

function setLanguage(language) {
  const lang = language === 'en' ? 'en' : 'ru';
  const strings = copy[lang];
  document.documentElement.lang = lang;
  document.title = strings.title;
  descriptionMeta.content = strings.description;
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.dataset.i18n;
    if (strings[key] !== undefined) element.innerHTML = strings[key];
  });
  document.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
    const key = element.dataset.i18nAriaLabel;
    if (strings[key] !== undefined) element.setAttribute('aria-label', strings[key]);
  });
  languageToggle.textContent = lang === 'ru' ? 'EN' : 'RU';
  languageToggle.setAttribute('aria-label', strings.switchLanguage);
  try {
    localStorage.setItem('arwave-site-language', lang);
  } catch {
    // Keep language switching available when browser storage is disabled.
  }
}

languageToggle.addEventListener('click', () => {
  setLanguage(document.documentElement.lang === 'ru' ? 'en' : 'ru');
});

let initialLanguage;
try {
  initialLanguage = localStorage.getItem('arwave-site-language');
} catch {
  initialLanguage = null;
}
setLanguage(initialLanguage || (navigator.language.toLowerCase().startsWith('en') ? 'en' : 'ru'));
