const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const audio = $('#audio');
const isMobileApp = window.arwaveMobileApp === true;
const isWindowsDesktop = !isMobileApp&&window.arwaveWindow?.platform==='win32';
const DEFAULT_SETTINGS = {
  style:'lime', language:'ru', compact:true, cleanFrames:true,
  animations:true, ambient:true, alwaysTop:false, hideSidebar:false, discordPresence:true, discordDucking:true,
  playerSize:'normal', accentHue:86, navPosition:'left', navStyle:'classic',
  font:'system', panelTransparency:92
};
const state = { tracks: [], current: null, queue: [], favorites: new Set(), recent: [], playlists: [], soundcloudPlaylists: [], soundcloudActive: null, shuffle: false, repeat: 0, volume: .72, position: 0, playing: false, tab: 'home', playlistId: null, discordStatus:'connecting', discordAudio:{status:'disabled',active:false,error:''}, settings:{...DEFAULT_SETTINGS}, sound: { speed: 1, bass: 0, treble: 0, space: 0, echo: 0 } };
let activeTrackMenuContext = null;
let pendingRenameTrackId = null;
let pendingDeleteTrackId = null;
let pendingTrackCover = null;
let removePendingTrackCover = false;
let pendingCoverPreviewUrl = null;
const trackCoverUrls = new WeakMap();
const colors = [['#8a57ff','#27203d'],['#ff6579','#442232'],['#40b9ff','#193a55'],['#ffb74b','#4a3522'],['#45db9b','#1d3f35'],['#d867ff','#40244a']];
const tabOrder = ['home','library','favorites','recent','musicEditor','downloads','youtube','soundcloud','settings','playlist'];
const i18n={
  ru:{
    navHome:'Главная',navLibrary:'Моя музыка',navFavorites:'Избранное',navRecent:'Недавние',
    navMusicEditor:'Редактор музыки',navMusicEditorMobile:'Редактор',
    navDownloads:'Скачать музыку',navDownloadsMobile:'Скачать',
    navYoutube:'YouTube',navSoundcloud:'SoundCloud',navSettings:'Настройки',
    downloadsEyebrow:'МУЗЫКАЛЬНЫЕ ИСТОЧНИКИ',downloadsTitle:'Скачать музыку',
    downloadsSubtitle:'Откройте сайт, скачайте разрешённый аудиофайл и добавьте его в библиотеку.',
    sefonTitle:'Музыка на Sefon',
    sefonDescription:'Сайт откроется в браузере. Скачивайте только музыку, которую разрешено сохранять.',
    openSefon:'Открыть Sefon.pro ↗',addToLibraryEyebrow:'ВАША БИБЛИОТЕКА',
    importDownloadedTitle:'Добавить скачанную музыку',
    importDownloadedDescription:'Выберите аудиофайл на устройстве. После импорта он появится во вкладке «Моя музыка».',
    chooseAudioFiles:'Выбрать аудиофайлы',
    echoLabel:'Эхо',
    search:'Поиск по музыке...',settingsEyebrow:'ПЕРСОНАЛИЗАЦИЯ',
    settingsTitle:'Настройки ARWAVE',settingsSubtitle:'Сделайте приложение полностью своим',
    settingsReset:'Сбросить всё',
    styleTitle:'Готовые стили интерфейса',styleDesc:'Мгновенно меняйте цветовую атмосферу',
    accentHue:'Цвет вашего акцента',languageTitle:'Язык',languageDesc:'Выберите язык интерфейса',
    windowTitle:'Окно и интерфейс',windowDesc:'Настройте размер и внешний вид',
    compactMode:'Компактный режим',compactModeDesc:'Меньше отступы и панели',
    cleanFrames:'Без лишних рамок',cleanFramesDesc:'Чистые границы webview и панелей',
    animations:'Плавные анимации',animationsDesc:'Переходы и движение интерфейса',
    ambient:'Фоновое свечение',ambientDesc:'Мягкие световые пятна',
    alwaysTop:'Поверх других окон',alwaysTopDesc:'Оставлять ARWAVE поверх остальных',
    hideSidebar:'Скрыть боковую панель',hideSidebarDesc:'Максимум места для контента',
    discordStatusConnecting:'Подключение к Discord…',
    discordStatusConnected:'Discord подключён. Запусти воспроизведение.',
    discordStatusActive:'Трек отправлен в Discord.',
    discordStatusUnavailable:'Нет соединения с Discord. Открой приложение Discord и проверь показ активности.',
    discordStatusDisabled:'Активность Discord выключена в настройках ARWAVE.',
    navigationTitle:'Навигация и оформление',navigationDesc:'Выберите расположение и вид вкладок',
    navigationPosition:'Положение вкладок',navigationLeft:'Слева',navigationTop:'Сверху',navigationBottom:'Снизу',
    navigationStyle:'Стиль навигации',navigationClassic:'Классический',navigationFloating:'Стеклянный док',navigationSegmented:'Сегменты',
    fontTitle:'Шрифт интерфейса',fontSystem:'Системный',fontRounded:'Мягкий',fontTechnical:'Технический',
    panelTransparency:'Прозрачность панелей',
    discordPresence:'Активность в Discord',discordPresenceDesc:'Показывать трек и время, когда Discord запущен',
    discordDucking:'Приглушать музыку при звуке Discord',
    discordDuckingDesc:'Только Windows · тише, пока Discord воспроизводит звук',
    discordDuckingDisabled:'Автоприглушение выключено',
    discordDuckingStarting:'Подключение к аудиосессии Discord…',
    discordDuckingReady:'Ожидание звука Discord',
    discordDuckingActive:'Звук Discord обнаружен · музыка приглушена',
    discordDuckingUnavailable:'Не удалось запустить монитор звука Discord',
    developerTitle:'Связаться с разработчиком',developerDesc:'Discord: den02110',developerCopy:'Скопировать имя Discord',
    playerSize:'Размер плеера',playerSmall:'Компактный',playerNormal:'Стандартный',playerLarge:'Большой',
    trackActions:'Действия с треком',renameTrack:'Теги и обложка',addToPlaylist:'Добавить в плейлист',removeFromPlaylist:'Убрать из плейлиста',
    addToFavorites:'В избранное',removeFromFavorites:'Убрать из избранного',deleteFromLibrary:'Удалить из библиотеки',
    renameTrackHeading:'Теги и обложка',trackTitleLabel:'Название',trackArtistLabel:'Исполнитель',
    trackAlbumLabel:'Альбом',coverImageLabel:'Обложка альбома',chooseCover:'Выбрать обложку',
    removeCover:'Убрать обложку',coverFileInvalid:'Выберите изображение JPG, PNG или WebP',
    coverFileTooLarge:'Размер обложки не должен превышать 8 МБ',
    tagsStayInLibrary:'Изменения сохраняются в ARWAVE и не меняют исходный аудиофайл.',
    cancelAction:'Отмена',saveAction:'Сохранить',deleteTrackHeading:'Удалить трек?',
    deleteTrackWarning:'Трек будет удалён из библиотеки и всех плейлистов. Исходный файл на компьютере не затронется.',
    deleteAction:'Удалить',trackRenamed:'Изменения сохранены',trackRenameFailed:'Не удалось сохранить изменения',
    trackDeleted:'Трек удалён из библиотеки',trackDeleteFailed:'Не удалось удалить трек',
    trackRemovedFromPlaylist:'Трек удалён из плейлиста',trackPlaylistMissing:'Плейлист больше не найден',
    expandPlayer:'Открыть проигрыватель',collapsePlayer:'Свернуть проигрыватель',
    mobileImportHeading:'Выберите музыку на телефоне',mobileImportHint:'Выберите аудиофайлы в приложении «Файлы» или системном файловом окне'
  },
  en:{
    navHome:'Home',navLibrary:'My music',navFavorites:'Favorites',navRecent:'Recent',
    navMusicEditor:'Music editor',navMusicEditorMobile:'Editor',
    navDownloads:'Download music',navDownloadsMobile:'Downloads',
    navYoutube:'YouTube',navSoundcloud:'SoundCloud',navSettings:'Settings',
    downloadsEyebrow:'MUSIC SOURCES',downloadsTitle:'Download music',
    downloadsSubtitle:'Open the website, download audio you are allowed to save, and add it to your library.',
    sefonTitle:'Music on Sefon',
    sefonDescription:'The website opens in your browser. Only download music you are authorized to save.',
    openSefon:'Open Sefon.pro ↗',addToLibraryEyebrow:'YOUR LIBRARY',
    importDownloadedTitle:'Add downloaded music',
    importDownloadedDescription:'Choose an audio file on your device. After importing, it will appear in My music.',
    chooseAudioFiles:'Choose audio files',
    echoLabel:'Echo',
    search:'Search music...',settingsEyebrow:'PERSONALIZATION',
    settingsTitle:'ARWAVE Settings',settingsSubtitle:'Make the app completely yours',
    settingsReset:'Reset all',
    styleTitle:'Ready interface styles',styleDesc:'Change the visual atmosphere instantly',
    accentHue:'Your accent color',languageTitle:'Language',languageDesc:'Choose interface language',
    windowTitle:'Window and interface',windowDesc:'Customize size and appearance',
    compactMode:'Compact mode',compactModeDesc:'Smaller spacing and panels',
    cleanFrames:'Clean frames',cleanFramesDesc:'Remove extra webview and panel borders',
    animations:'Smooth animations',animationsDesc:'Interface transitions and motion',
    ambient:'Ambient glow',ambientDesc:'Soft background light',
    alwaysTop:'Always on top',alwaysTopDesc:'Keep ARWAVE above other windows',
    hideSidebar:'Hide sidebar',hideSidebarDesc:'Maximum content space',
    discordStatusConnecting:'Connecting to Discord…',
    discordStatusConnected:'Discord connected. Start playback.',
    discordStatusActive:'Track sent to Discord.',
    discordStatusUnavailable:'Discord is not connected. Open the Discord app and check activity sharing.',
    discordStatusDisabled:'Discord activity is disabled in ARWAVE settings.',
    navigationTitle:'Navigation and appearance',navigationDesc:'Choose where tabs appear and how they look',
    navigationPosition:'Tab position',navigationLeft:'Left',navigationTop:'Top',navigationBottom:'Bottom',
    navigationStyle:'Navigation style',navigationClassic:'Classic',navigationFloating:'Glass dock',navigationSegmented:'Segmented',
    fontTitle:'Interface font',fontSystem:'System',fontRounded:'Rounded',fontTechnical:'Technical',
    panelTransparency:'Panel transparency',
    discordPresence:'Discord Rich Presence',discordPresenceDesc:'Show track and playback time while Discord is open',
    discordDucking:'Lower music during Discord audio',
    discordDuckingDesc:'Windows only · lower music while Discord is playing audio',
    discordDuckingDisabled:'Automatic ducking is off',
    discordDuckingStarting:'Connecting to the Discord audio session…',
    discordDuckingReady:'Waiting for Discord audio',
    discordDuckingActive:'Discord audio detected · music lowered',
    discordDuckingUnavailable:'Could not start the Discord audio monitor',
    developerTitle:'Contact the developer',developerDesc:'Discord: den02110',developerCopy:'Copy Discord username',
    playerSize:'Player size',playerSmall:'Compact',playerNormal:'Standard',playerLarge:'Large',
    trackActions:'Track actions',renameTrack:'Edit tags & cover',addToPlaylist:'Add to playlist',removeFromPlaylist:'Remove from playlist',
    addToFavorites:'Add to favorites',removeFromFavorites:'Remove from favorites',deleteFromLibrary:'Delete from library',
    renameTrackHeading:'Edit tags and cover',trackTitleLabel:'Title',trackArtistLabel:'Artist',
    trackAlbumLabel:'Album',coverImageLabel:'Album cover',chooseCover:'Choose cover',
    removeCover:'Remove cover',coverFileInvalid:'Choose a JPG, PNG, or WebP image',
    coverFileTooLarge:'Cover image must be 8 MB or smaller',
    tagsStayInLibrary:'Changes are saved in ARWAVE and do not modify the original audio file.',
    cancelAction:'Cancel',saveAction:'Save',deleteTrackHeading:'Delete track?',
    deleteTrackWarning:'The track will be removed from your library and all playlists. The original file on your computer will not be affected.',
    deleteAction:'Delete',trackRenamed:'Changes saved',trackRenameFailed:'Could not save changes',
    trackDeleted:'Track removed from library',trackDeleteFailed:'Could not delete track',
    trackRemovedFromPlaylist:'Track removed from playlist',trackPlaylistMissing:'Playlist was not found',
    expandPlayer:'Open player',collapsePlayer:'Collapse player',
    mobileImportHeading:'Choose music on your phone',mobileImportHint:'Choose audio files from Files or your device file picker'
  }
};

const db = {
  open(){ return new Promise((resolve,reject)=>{ const r=indexedDB.open('sonora-db',1); r.onupgradeneeded=()=>r.result.createObjectStore('tracks',{keyPath:'id'}); r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error); }); },
  async getAll(){ const d=await this.open(); return new Promise((res,rej)=>{const q=d.transaction('tracks').objectStore('tracks').getAll();q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);}); },
  async put(track){ const d=await this.open(); return new Promise((res,rej)=>{const q=d.transaction('tracks','readwrite').objectStore('tracks').put(track);q.onsuccess=()=>res();q.onerror=()=>rej(q.error);}); },
  async delete(id){ const d=await this.open(); return new Promise((res,rej)=>{const q=d.transaction('tracks','readwrite').objectStore('tracks').delete(id);q.onsuccess=()=>res();q.onerror=()=>rej(q.error);}); }
};

function loadPrefs(){
  let removedCustomName=false;
  try{
    const p=JSON.parse(localStorage.getItem('sonora-prefs'));
    if(p){
      state.favorites=new Set(p.favorites||[]);
      state.recent=p.recent||[];
      state.playlists=p.playlists||[];
      state.soundcloudPlaylists=p.soundcloudPlaylists||[];
      state.volume=p.volume??.72;
      state.sound={...state.sound,...(p.sound||{})};
      state.settings={...DEFAULT_SETTINGS,...(p.settings||{})};
      if('appName' in state.settings){
        delete state.settings.appName;
        removedCustomName=true;
      }
    }
  }catch{}
  document.body.classList.toggle('light',localStorage.getItem('sonora-theme')==='light');
  if(removedCustomName)savePrefs();
  updateAudioOutputVolume(); $('#volume').value=state.volume*100;
}
function savePrefs(){localStorage.setItem('sonora-prefs',JSON.stringify({favorites:[...state.favorites],recent:state.recent,playlists:state.playlists,soundcloudPlaylists:state.soundcloudPlaylists,volume:state.volume,sound:state.sound,settings:state.settings}));}
function updateAudioOutputVolume(){
  const ducking=isWindowsDesktop&&state.settings.discordDucking&&state.discordAudio.active;
  audio.volume=state.volume*(ducking?0.35:1);
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));}
function formatTime(n){if(!Number.isFinite(n))return '--:--';return `${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,'0')}`;}
function formatDuration(n){return n>0?formatTime(n):'--:--';}
function parseName(name){name=name.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').trim();const parts=name.split(/\s+-\s+/);return parts.length>1?{artist:parts.shift(),title:parts.join(' - ')}:{artist:'Локальный трек',title:name||'Без названия'};}
function trackColor(id){let h=0;for(const c of id)h=c.charCodeAt(0)+((h<<5)-h);return colors[Math.abs(h)%colors.length];}
function trackCoverUrl(track){
  if(!(track.cover instanceof Blob))return null;
  const cached=trackCoverUrls.get(track);
  if(cached?.blob===track.cover)return cached.url;
  if(cached)URL.revokeObjectURL(cached.url);
  const url=URL.createObjectURL(track.cover);
  trackCoverUrls.set(track,{blob:track.cover,url});
  return url;
}
function releaseTrackCoverUrl(track){
  const cached=trackCoverUrls.get(track);
  if(!cached)return;
  URL.revokeObjectURL(cached.url);
  trackCoverUrls.delete(track);
}
function coverHtml(track){
  const [c1,c2]=trackColor(track.id);
  const image=trackCoverUrl(track);
  return `<div class="cover" style="background:linear-gradient(135deg,${c1},${c2})">${image?`<img src="${image}" alt="">`:'<span>♪</span>'}</div>`;
}
function updateCoverElement(element,track){
  const [c1,c2]=trackColor(track.id);
  const image=trackCoverUrl(track);
  element.style.background=`linear-gradient(135deg,${c1},${c2})`;
  let cover=element.querySelector('img');
  if(image){
    if(!cover){cover=document.createElement('img');cover.alt='';element.append(cover);}
    cover.src=image;
  }else if(cover)cover.remove();
}

async function init(){
  if(isMobileApp)document.body.classList.add('mobile-app');
  loadPrefs();
  applySettings();
  try{state.tracks=await db.getAll();}catch{toast('Не удалось открыть локальную библиотеку');}
  state.tracks.sort((a,b)=>b.added-a.added);
  renderAll();
  bind();
  bindSettings();
  bindMediaViews();
  await hydrateDurations();
  renderAll();
}

function readDuration(file){
  return new Promise(resolve=>{
    const url=URL.createObjectURL(file);
    const probe=new Audio();
    let settled=false;
    const finish=value=>{
      if(settled)return;
      settled=true;
      clearTimeout(timer);
      probe.onloadedmetadata=null;
      probe.onerror=null;
      probe.removeAttribute('src');
      probe.load();
      URL.revokeObjectURL(url);
      resolve(value);
    };
    const timer=setTimeout(()=>finish(null),8000);
    probe.preload='metadata';
    probe.onloadedmetadata=()=>finish(Number.isFinite(probe.duration)&&probe.duration>0?probe.duration:null);
    probe.onerror=()=>finish(null);
    probe.src=url;
  });
}

async function hydrateDurations(){
  const pending=state.tracks.filter(track=>track.file&&!track.duration);
  await Promise.all(pending.map(async track=>{
    const duration=await readDuration(track.file);
    if(!duration)return;
    track.duration=duration;
    await db.put(track).catch(()=>toast('Не удалось сохранить длительность трека'));
  }));
}

function applyLanguage(){
  const lang=state.settings.language==='en'?'en':'ru';
  document.documentElement.lang=lang;
  const dictionary=i18n[lang];
  $$('[data-i18n]').forEach(el=>{
    const key=el.dataset.i18n;
    if(dictionary[key])el.textContent=dictionary[key];
  });
  $$('[data-i18n-aria-label]').forEach(el=>{
    const key=el.dataset.i18nAriaLabel;
    if(dictionary[key])el.setAttribute('aria-label',dictionary[key]);
  });
  const search=$('#searchInput');
  if(search)search.placeholder=dictionary.search;
  if(isMobileApp){
    $('#dropZoneTitle').textContent=dictionary.mobileImportHeading;
    $('#dropZoneHint').textContent=dictionary.mobileImportHint;
    const expanded=document.body.classList.contains('mobile-player-expanded');
    $('#playerExpand').setAttribute('aria-label',dictionary[expanded?'collapsePlayer':'expandPlayer']);
    $('#playerExpand').title=dictionary[expanded?'collapsePlayer':'expandPlayer'];
  }
  renderDiscordStatus();
  renderDiscordDuckingStatus();
  window.dispatchEvent(new CustomEvent('arwave-language-changed',{detail:{language:lang}}));
}

function renderDiscordStatus(status=state.discordStatus){
  const element=$('#discordPresenceStatus');
  if(!element)return;
  state.discordStatus=status;
  const key=!state.settings.discordPresence?'discordStatusDisabled':
    status==='active'?'discordStatusActive':
    status==='connected'?'discordStatusConnected':
    status==='connecting'?'discordStatusConnecting':'discordStatusUnavailable';
  element.textContent=i18n[state.settings.language==='en'?'en':'ru'][key];
  element.dataset.state=state.settings.discordPresence?status:'disabled';
}

function renderDiscordDuckingStatus(){
  const element=$('#discordDuckingStatus');
  if(!element)return;
  const dictionary=i18n[state.settings.language==='en'?'en':'ru'];
  const key=!state.settings.discordDucking?'discordDuckingDisabled':
    state.discordAudio.status==='active'?'discordDuckingActive':
    state.discordAudio.status==='ready'?'discordDuckingReady':
    state.discordAudio.status==='error'?'discordDuckingUnavailable':'discordDuckingStarting';
  element.textContent=state.discordAudio.error&&key==='discordDuckingUnavailable'
    ?`${dictionary[key]}: ${state.discordAudio.error}`
    :dictionary[key];
  element.dataset.state=state.discordAudio.status;
}

function handleDiscordAudioStatus(payload){
  if(!payload||!['disabled','starting','ready','active','error'].includes(payload.status))return;
  state.discordAudio={
    status:payload.status,
    active:payload.status==='active'&&payload.active===true,
    error:typeof payload.error==='string'?payload.error:''
  };
  updateAudioOutputVolume();
  renderDiscordDuckingStatus();
}

function setDiscordAudioMonitorEnabled(enabled){
  if(!isWindowsDesktop)return;
  const request=window.arwaveWindow?.setDiscordAudioMonitorEnabled(enabled);
  if(!request){
    handleDiscordAudioStatus({status:'error',error:'Discord audio monitoring is unavailable'});
    return;
  }
  request.then(handleDiscordAudioStatus).catch(error=>{
    console.error('Failed to control Discord audio monitoring:',error);
    handleDiscordAudioStatus({status:'error',error:error.message||'Unknown error'});
  });
}

function applyBranding(){
  const name='ARWAVE';
  $$('.brand span:last-child').forEach(el=>el.textContent=name);
  $$('.titlebar-brand span').forEach(el=>el.textContent=name);
  document.title=`${name} — музыка без границ`;
  window.arwaveWindow?.setTitle(name);
}

function applySettings(){
  const settings=state.settings;
  settings.discordDucking=Boolean(settings.discordDucking);
  if(!['left','top','bottom'].includes(settings.navPosition))settings.navPosition=DEFAULT_SETTINGS.navPosition;
  if(!['classic','floating','segmented'].includes(settings.navStyle))settings.navStyle=DEFAULT_SETTINGS.navStyle;
  if(!['system','rounded','technical'].includes(settings.font))settings.font=DEFAULT_SETTINGS.font;
  settings.panelTransparency=Math.max(35,Math.min(100,Number(settings.panelTransparency)||DEFAULT_SETTINGS.panelTransparency));
  document.body.dataset.interfaceStyle=settings.style;
  document.body.dataset.navPosition=settings.navPosition;
  document.body.dataset.navStyle=settings.navStyle;
  document.body.dataset.uiFont=settings.font;
  document.body.classList.toggle('compact-ui',settings.compact);
  document.body.classList.toggle('clean-frame',settings.cleanFrames);
  document.body.classList.toggle('no-motion',!settings.animations);
  document.body.classList.toggle('no-ambient',!settings.ambient);
  document.body.classList.toggle('hide-sidebar',settings.hideSidebar);
  document.body.classList.toggle('player-small',settings.playerSize==='small');
  document.body.classList.toggle('player-large',settings.playerSize==='large');
  document.body.style.setProperty('--accent-hue',settings.accentHue);
  document.body.style.setProperty('--panel-opacity',`${settings.panelTransparency}%`);
  applyLanguage();
  applyBranding();
  if($('#settingsLanguage'))$('#settingsLanguage').value=settings.language;
  if($('#settingsAccent'))$('#settingsAccent').value=settings.accentHue;
  if($('#settingsAccentOutput'))$('#settingsAccentOutput').textContent=`${settings.accentHue}°`;
  if($('#settingsCompact'))$('#settingsCompact').checked=settings.compact;
  if($('#settingsCleanFrames'))$('#settingsCleanFrames').checked=settings.cleanFrames;
  if($('#settingsAnimations'))$('#settingsAnimations').checked=settings.animations;
  if($('#settingsAmbient'))$('#settingsAmbient').checked=settings.ambient;
  if($('#settingsAlwaysTop'))$('#settingsAlwaysTop').checked=settings.alwaysTop;
  if($('#settingsHideSidebar'))$('#settingsHideSidebar').checked=settings.hideSidebar;
  if($('#settingsDiscordPresence'))$('#settingsDiscordPresence').checked=settings.discordPresence;
  if($('#settingsDiscordDucking'))$('#settingsDiscordDucking').checked=settings.discordDucking;
  if($('#discordDuckingSetting'))$('#discordDuckingSetting').style.display=isWindowsDesktop?'':'none';
  if($('#discordDuckingStatus'))$('#discordDuckingStatus').style.display=isWindowsDesktop?'':'none';
  if($('#settingsPlayerSize'))$('#settingsPlayerSize').value=settings.playerSize;
  if($('#settingsNavPosition'))$('#settingsNavPosition').value=settings.navPosition;
  if($('#settingsNavStyle'))$('#settingsNavStyle').value=settings.navStyle;
  if($('#settingsFont'))$('#settingsFont').value=settings.font;
  if($('#settingsTransparency'))$('#settingsTransparency').value=settings.panelTransparency;
  if($('#settingsTransparencyOutput'))$('#settingsTransparencyOutput').textContent=`${settings.panelTransparency}%`;
  $$('.settings-style-card').forEach(card=>card.classList.toggle('active',card.dataset.interfaceStyle===settings.style));
  window.arwaveWindow?.setAlwaysTop(settings.alwaysTop);
  updateAudioOutputVolume();
  renderDiscordDuckingStatus();
  syncDiscordPresence();
  requestAnimationFrame(()=>{moveNavIndicator(state.tab,false);resizeMediaViews();});
}

function bindSettings(){
  const updateDiscordStatus=status=>renderDiscordStatus(status);
  window.arwaveWindow?.onDiscordStatus?.(updateDiscordStatus);
  window.arwaveWindow?.getDiscordStatus?.().then(updateDiscordStatus).catch(()=>updateDiscordStatus('unavailable'));
  if(isWindowsDesktop&&window.arwaveWindow){
    window.arwaveWindow.onDiscordAudioStatus(handleDiscordAudioStatus);
    window.arwaveWindow.getDiscordAudioStatus()
      .then(handleDiscordAudioStatus)
      .then(()=>setDiscordAudioMonitorEnabled(state.settings.discordDucking))
      .catch(error=>{
        console.error('Failed to initialize Discord audio monitoring:',error);
        handleDiscordAudioStatus({status:'error',error:error.message||'Unknown error'});
      });
  }
  $('#settingsDiscordDucking').onchange=event=>{
    state.settings.discordDucking=event.target.checked;
    applySettings();savePrefs();
    setDiscordAudioMonitorEnabled(state.settings.discordDucking);
  };
  $$('.settings-style-card').forEach(card=>card.onclick=()=>{
    state.settings.style=card.dataset.interfaceStyle;
    applySettings();savePrefs();
  });
  $('#settingsLanguage').onchange=e=>{state.settings.language=e.target.value;applySettings();savePrefs();};
  $('#settingsAccent').oninput=e=>{state.settings.style='custom';state.settings.accentHue=Number(e.target.value);applySettings();savePrefs();};
  [
    ['settingsCompact','compact'],['settingsCleanFrames','cleanFrames'],
    ['settingsAnimations','animations'],['settingsAmbient','ambient'],
    ['settingsAlwaysTop','alwaysTop'],['settingsHideSidebar','hideSidebar'],
    ['settingsDiscordPresence','discordPresence']
  ].forEach(([id,key])=>{$(`#${id}`).onchange=e=>{state.settings[key]=e.target.checked;if(key==='hideSidebar')setSidebarOpen(false);applySettings();savePrefs();};});
  $('#settingsPlayerSize').onchange=e=>{state.settings.playerSize=e.target.value;applySettings();savePrefs();};
  $('#settingsNavPosition').onchange=e=>{state.settings.navPosition=e.target.value;applySettings();savePrefs();};
  $('#settingsNavStyle').onchange=e=>{state.settings.navStyle=e.target.value;applySettings();savePrefs();};
  $('#settingsFont').onchange=e=>{state.settings.font=e.target.value;applySettings();savePrefs();};
  $('#settingsTransparency').oninput=e=>{state.settings.panelTransparency=Number(e.target.value);applySettings();savePrefs();};
  $('#developerContact').onclick=()=>{
    window.arwaveWindow?.copyDeveloperDiscord()
      .then(()=>toast(state.settings.language==='en'?'Discord username copied: den02110':'Имя Discord скопировано: den02110'))
      .catch(error=>toast(error.message||'Не удалось скопировать имя Discord'));
  };
  $('#settingsReset').onclick=()=>{
    setSidebarOpen(false);
    state.settings={...DEFAULT_SETTINGS};
    applySettings();savePrefs();setDiscordAudioMonitorEnabled(state.settings.discordDucking);toast(state.settings.language==='en'?'Settings reset':'Настройки сброшены');
  };
}

function bind(){
  const windowApi = window.arwaveWindow;
  if (windowApi) {
    $('#windowMinimize').onclick = windowApi.minimize;
    $('#windowMaximize').onclick = windowApi.maximize;
    $('#windowClose').onclick = windowApi.close;
  }
  $$('.nav-item,.brand,.text-button').forEach(b=>b.addEventListener('click',()=>openTab(b.dataset.tab)));
  requestAnimationFrame(()=>moveNavIndicator(state.tab,false));
  window.addEventListener('resize',()=>moveNavIndicator(state.tab,false));
  window.addEventListener('resize',resizeMediaViews);
  const mediaObserver=new ResizeObserver(resizeMediaViews);
  mediaObserver.observe($('.content'));
  $('#uploadSidebar').onclick=$('#uploadTop').onclick=$('#heroUpload').onclick=$('#libraryUpload').onclick=$('#importDownloadedMusic').onclick=()=>$('#fileInput').click();
  $('#fileInput').onchange=e=>{const files=[...e.target.files];e.target.value='';addFiles(files);};
  $('#dropZone').onclick=()=>$('#fileInput').click();
  $('#dropZone').ondragover=e=>{e.preventDefault();$('#dropZone').classList.add('drag');};
  $('#dropZone').ondragleave=()=>$('#dropZone').classList.remove('drag');
  $('#dropZone').ondrop=e=>{e.preventDefault();$('#dropZone').classList.remove('drag');addFiles(e.dataTransfer.files);}
  $('#searchInput').oninput=renderSearch;
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){hideTrackContextMenu();if(isMobileApp)setMobilePlayerExpanded(false);}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#searchInput').focus()}if(e.code==='Space'&&e.target.tagName!=='INPUT'&&!e.target.closest('#musicEditor')){e.preventDefault();togglePlay()}});
  bindMediaSessionActions();
  $('#playButton').onclick=togglePlay;$('#prevButton').onclick=prev;$('#nextButton').onclick=next;
  $('#shuffleButton').onclick=()=>{state.shuffle=!state.shuffle;$('#shuffleButton').classList.toggle('active',state.shuffle);toast(state.shuffle?'Перемешивание включено':'Перемешивание выключено');};
  $('#repeatButton').onclick=()=>{state.repeat=(state.repeat+1)%3;$('#repeatButton').classList.toggle('active',state.repeat>0);$('#repeatBadge').textContent=state.repeat===1?'1':'A';toast(['Повтор выключен','Повтор трека','Повтор списка'][state.repeat]);};
  audio.onended=()=>{
    if(state.repeat===1)audio.play();
    else if(state.queue.findIndex(track=>track.id===state.current?.id)===state.queue.length-1&&state.repeat!==2){
      state.playing=false;updatePlayIcon(false);syncDiscordPresence(false);
    }else next();
  };
  audio.ontimeupdate=()=>{state.position=audio.currentTime;const p=audio.duration?audio.currentTime/audio.duration*100:0;$('#progress').value=p;$('#progress').style.setProperty('--range-progress',`${p}%`);$('#currentTime').textContent=formatTime(audio.currentTime);updateMediaSession();};
  audio.onloadedmetadata=()=>{
    $('#duration').textContent=formatTime(audio.duration);
    if(state.current&&(!state.current.duration||Math.abs(state.current.duration-audio.duration)>1)){
      state.current.duration=audio.duration;
      db.put(state.current).catch(()=>toast('Не удалось сохранить длительность трека'));
      renderAll();
    }
    updateMediaSession();
  };

  audio.onplay=()=>{state.playing=true;updatePlayIcon(true);syncDiscordPresence(true);updateMediaSession();};
  audio.onpause=()=>{state.playing=false;updatePlayIcon(false);if(state.current?.source!=='soundcloud')syncDiscordPresence(false);updateMediaSession();};
  $('#progress').oninput=e=>{
    e.target.style.setProperty('--range-progress',`${e.target.value}%`);
    if(state.current?.source==='soundcloud'){
      state.position=state.current.duration*e.target.value/100;
      ensureSoundCloudWidget().then(widget=>widget.seekTo(state.current.duration*e.target.value*10)).catch(error=>toast(error.message||'SoundCloud недоступен'));
    }else if(audio.duration){audio.currentTime=audio.duration*e.target.value/100;state.position=audio.currentTime;}
  };
  $('#progress').onchange=()=>syncDiscordPresence(state.playing);
  $('#volume').oninput=e=>{state.volume=e.target.value/100;updateAudioOutputVolume();savePrefs();};
  $('#muteButton').onclick=()=>{audio.muted=!audio.muted;$('#muteButton').classList.toggle('active',audio.muted);};
  $('#likeButton').onclick=()=>state.current&&toggleFavorite(state.current.id);
  $('#queueButton').onclick=()=>$('#queuePanel').classList.add('open');$('#closeQueue').onclick=()=>$('#queuePanel').classList.remove('open');
  $('#soundPlusButton').onclick=()=>$('#soundPanel').classList.toggle('open');
  $('#closeSound').onclick=()=>$('#soundPanel').classList.remove('open');
  bindSoundControls();
  $('#newPlaylist').onclick=()=>$('#playlistDialog').showModal();
  $('#playlistCancel').onclick=()=>{$('#playlistDialog').close();$('#playlistName').value='';};
  $('#playlistForm').onsubmit=e=>{e.preventDefault();const name=$('#playlistName').value.trim();if(!name){$('#playlistName').focus();return;}state.playlists.push({id:crypto.randomUUID(),name,tracks:[]});savePrefs();renderPlaylists();$('#playlistDialog').close();$('#playlistName').value='';toast('Плейлист создан');};
  const trackContextMenu=$('#trackContextMenu');
  trackContextMenu.addEventListener('click',e=>{
    const button=e.target.closest('button[data-action]');
    if(!button||!activeTrackMenuContext)return;
    const {trackId,playlistContext}=activeTrackMenuContext;
    hideTrackContextMenu();
    if(button.dataset.action==='rename')openRenameTrackDialog(trackId);
    else if(button.dataset.action==='add-to-playlist')addToPlaylist(trackId);
    else if(button.dataset.action==='remove-from-playlist')removeTrackFromPlaylist(trackId,playlistContext);
    else if(button.dataset.action==='toggle-favorite')toggleFavorite(trackId);
    else if(button.dataset.action==='delete')openDeleteTrackDialog(trackId);
  });
  document.addEventListener('pointerdown',e=>{if(!trackContextMenu.contains(e.target))hideTrackContextMenu();});
  document.addEventListener('scroll',hideTrackContextMenu,true);
  window.addEventListener('resize',hideTrackContextMenu);
  $('#renameTrackCancel').onclick=()=>{pendingRenameTrackId=null;$('#renameTrackDialog').close();};
  $('#renameTrackDialog').addEventListener('close',()=>{
    pendingRenameTrackId=null;
    pendingTrackCover=null;
    removePendingTrackCover=false;
    $('#trackCoverInput').value='';
    if(pendingCoverPreviewUrl)URL.revokeObjectURL(pendingCoverPreviewUrl);
    pendingCoverPreviewUrl=null;
  });
  $('#chooseTrackCover').onclick=()=>$('#trackCoverInput').click();
  $('#trackCoverInput').onchange=event=>{
    const file=event.target.files[0];
    event.target.value='';
    if(!file)return;
    const language=i18n[state.settings.language==='en'?'en':'ru'];
    const supportedTypes=['image/jpeg','image/png','image/webp'];
    if(!supportedTypes.includes(file.type)){
      toast(language.coverFileInvalid);
      return;
    }
    if(file.size>8*1024*1024){
      toast(language.coverFileTooLarge);
      return;
    }
    pendingTrackCover=file;
    removePendingTrackCover=false;
    const track=state.tracks.find(item=>item.id===pendingRenameTrackId);
    if(track)renderTrackCoverPreview(track,file);
  };
  $('#removeTrackCover').onclick=()=>{
    const track=state.tracks.find(item=>item.id===pendingRenameTrackId);
    if(!track)return;
    pendingTrackCover=null;
    removePendingTrackCover=true;
    renderTrackCoverPreview(track,null);
  };
  $('#renameTrackForm').onsubmit=async e=>{
    e.preventDefault();
    const track=state.tracks.find(item=>item.id===pendingRenameTrackId);
    if(!track){toast(i18n[state.settings.language==='en'?'en':'ru'].trackRenameFailed);return;}
    const title=$('#renameTrackTitle').value.trim();
    if(!title){$('#renameTrackTitle').focus();return;}
    const updated={
      ...track,
      title,
      artist:$('#renameTrackArtist').value.trim(),
      album:$('#renameTrackAlbum').value.trim(),
      cover:removePendingTrackCover?null:pendingTrackCover||track.cover||null
    };
    try{await db.put(updated);}catch(error){console.error('Failed to rename track:',error);toast(i18n[state.settings.language==='en'?'en':'ru'].trackRenameFailed);return;}
    releaseTrackCoverUrl(track);
    Object.assign(track,updated);
    if(state.current?.id===track.id){
      $('#playerTitle').textContent=track.title;
      $('#playerArtist').textContent=track.artist;
      $('#progressTitle').textContent=track.title;
      updateCoverElement($('#playerCover'),track);
      syncDiscordPresence(state.playing);
      updateMediaSession();
    }
    renderAll();
    if(state.tab==='playlist')renderPlaylist();
    renderQueue();
    pendingRenameTrackId=null;
    $('#renameTrackDialog').close();
    toast(i18n[state.settings.language==='en'?'en':'ru'].trackRenamed);
  };
  $('#deleteTrackCancel').onclick=()=>{pendingDeleteTrackId=null;$('#deleteTrackDialog').close();};
  $('#deleteTrackDialog').addEventListener('close',()=>{pendingDeleteTrackId=null;});
  $('#deleteTrackForm').onsubmit=async e=>{
    e.preventDefault();
    if(!pendingDeleteTrackId)return;
    if(!await deleteTrackFromLibrary(pendingDeleteTrackId))return;
    pendingDeleteTrackId=null;
    $('#deleteTrackDialog').close();
  };
  $('#themeButton').onclick=()=>{document.body.classList.toggle('light');localStorage.setItem('sonora-theme',document.body.classList.contains('light')?'light':'dark');};
  $('#menuButton').onclick=()=>setSidebarOpen(!$('.sidebar').classList.contains('open'));
  $('#closeSidebar').onclick=()=>setSidebarOpen(false);
  if(isMobileApp){
    $('#playerExpand').onclick=()=>setMobilePlayerExpanded(!document.body.classList.contains('mobile-player-expanded'));
    $('.now-playing').addEventListener('click',event=>{
      if(!event.target.closest('button'))setMobilePlayerExpanded(true);
    });
    document.addEventListener('click',event=>{
      if($('.sidebar').classList.contains('open')&&!event.target.closest('.sidebar')&&!event.target.closest('#menuButton'))setSidebarOpen(false);
    });
  }
  $('#playAll').onclick=()=>playList(state.tracks);
  $$('.mood-card').forEach(b=>b.onclick=()=>{const m=b.dataset.mood;playList(m==='favorites'?state.tracks.filter(t=>state.favorites.has(t.id)):m==='recent'?state.tracks.filter(t=>state.recent.includes(t.id)):state.tracks);});
}

function bindMediaViews(){
  if(isMobileApp)return;
  bindWebviewControls('youtube');
  bindWebviewControls('soundcloud');
  $('#importSoundcloud').onclick=importCurrentSoundCloud;
  renderSoundCloud();
}

let soundCloudWidget;
let soundCloudWidgetReady;

function ensureSoundCloudWidget(){
  if(soundCloudWidgetReady)return soundCloudWidgetReady;
  let iframe;
  let timeout;
  let ready;
  const pending=new Promise((resolve,reject)=>{
    if(!window.SC?.Widget){reject(new Error('SoundCloud Widget API недоступен'));return;}
    iframe=document.createElement('iframe');
    iframe.id='soundcloudWidget';
    iframe.src='https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false';
    iframe.style.cssText='position:fixed;width:1px;height:1px;left:-20px;top:-20px;opacity:0;pointer-events:none';
    document.body.appendChild(iframe);
    soundCloudWidget=window.SC.Widget(iframe);
    const events=window.SC.Widget.Events;
    ready=()=>{
      clearTimeout(timeout);
      bindSoundCloudEvents();
      resolve(soundCloudWidget);
    };
    timeout=setTimeout(()=>reject(new Error('SoundCloud не ответил')),12000);
    soundCloudWidget.bind(events.READY,ready);
  });
  soundCloudWidgetReady=pending.catch(error=>{
    clearTimeout(timeout);
    if(ready&&window.SC?.Widget?.Events)soundCloudWidget?.unbind(window.SC.Widget.Events.READY,ready);
    iframe?.remove();
    soundCloudWidget=null;
    soundCloudWidgetReady=null;
    throw error;
  });
  return soundCloudWidgetReady;
}

function bindSoundCloudEvents(){
  const events=window.SC.Widget.Events;
  soundCloudWidget.bind(events.PLAY,()=>{if(state.current?.source==='soundcloud'){state.playing=true;updatePlayIcon(true);syncDiscordPresence(true);}});
  soundCloudWidget.bind(events.PAUSE,()=>{if(state.current?.source==='soundcloud'){state.playing=false;updatePlayIcon(false);syncDiscordPresence(false);}});
  soundCloudWidget.bind(events.FINISH,()=>{if(state.current?.source==='soundcloud'){state.playing=false;updatePlayIcon(false);syncDiscordPresence(false);next();}});
  soundCloudWidget.bind(events.PLAY_PROGRESS,data=>{
    if(state.current?.source!=='soundcloud')return;
    const duration=state.current.duration||0;
    const current=data.currentPosition/1000;
    state.position=current;
    const progress=duration?current/duration*100:0;
    $('#currentTime').textContent=formatTime(current);
    $('#duration').textContent=formatTime(duration);
    $('#progress').value=progress;
    $('#progress').style.setProperty('--range-progress',`${progress}%`);
  });
  soundCloudWidget.bind(events.READY,()=>{
    if(state.current?.source==='soundcloud'){
      soundCloudWidget.getDuration(duration=>{
        state.current.duration=duration/1000;
        $('#duration').textContent=formatTime(state.current.duration);
      });
    }
  });
}

function loadSoundCloudSounds(widget,url){
  return new Promise((resolve,reject)=>{
    const events=window.SC.Widget.Events;
    let settled=false;
    let timeout;
    const finish=(error,sounds)=>{
      if(settled)return;
      settled=true;
      clearTimeout(timeout);
      widget.unbind(events.READY,ready);
      if(error)reject(error);
      else resolve(sounds||[]);
    };
    const ready=()=>{
      try{widget.getSounds(sounds=>finish(null,sounds));}
      catch(error){finish(error);}
    };
    timeout=setTimeout(()=>finish(new Error('Не удалось прочитать плейлист')),12000);
    widget.bind(events.READY,ready);
    try{widget.load(url,{auto_play:false});}
    catch(error){finish(error);}
  });
}

async function importCurrentSoundCloud(){
  const webview=$('#soundcloudWebview');
  const status=$('#soundcloudStatus');
  let url;
  try{url=webview.getURL();}catch{return toast('Встроенный SoundCloud ещё загружается');}
  let playlistUrl;
  try{playlistUrl=new URL(url);}catch{}
  const isSoundCloud=playlistUrl?.protocol==='https:'&&
    (playlistUrl.hostname==='soundcloud.com'||playlistUrl.hostname.endsWith('.soundcloud.com'));
  if(!isSoundCloud){
    status.textContent='Откройте плейлист на SoundCloud';
    toast('Сначала откройте плейлист SoundCloud');
    return;
  }
  status.textContent='Читаем плейлист...';
  try{
    const widget=await ensureSoundCloudWidget();
    const sounds=await loadSoundCloudSounds(widget,url);
    if(!sounds.length)throw new Error('В плейлисте нет доступных треков');
    const trackIds=[];
    for(const sound of sounds){
      const id=`soundcloud:${sound.id}`;
      const existing=state.tracks.find(track=>track.id===id);
      const track=existing||{
        id,
        title:sound.title||'Без названия',
        artist:sound.user?.username||'SoundCloud',
        duration:(sound.duration||0)/1000,
        url:sound.permalink_url,
        artwork:sound.artwork_url,
        source:'soundcloud',
        added:Date.now()
      };
      await db.put(track);
      if(!existing)state.tracks.unshift(track);
      trackIds.push(id);
    }
    const path=playlistUrl.pathname.split('/').filter(Boolean);
    const rawName=path[path.length-1]||'SoundCloud плейлист';
    const name=decodeURIComponent(rawName).replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
    const playlist={id:crypto.randomUUID(),name,url:playlistUrl.href,trackIds};
    state.soundcloudPlaylists.unshift(playlist);
    state.soundcloudActive=playlist.id;
    savePrefs();
    renderAll();
    renderSoundCloud();
    status.textContent=`Импортировано треков: ${trackIds.length}`;
    toast(`Плейлист «${name}» импортирован`);
  }catch(error){
    status.textContent='Не удалось импортировать';
    toast(error.message||'Не удалось импортировать плейлист');
  }
}

function renderSoundCloud(){
  const list=$('#soundcloudPlaylists');
  const tracks=$('#soundcloudTracks');
  if(!list||!tracks)return;
  list.innerHTML=state.soundcloudPlaylists.length?
    state.soundcloudPlaylists.map(p=>`<button class="soundcloud-playlist ${state.soundcloudActive===p.id?'active':''}" data-id="${p.id}"><span>☁</span><div><strong>${esc(p.name)}</strong><small>${p.trackIds.length} треков</small></div></button>`).join('')
    :'<div class="soundcloud-empty">Импортированных плейлистов пока нет</div>';
  $$('.soundcloud-playlist',list).forEach(button=>button.onclick=()=>{
    state.soundcloudActive=button.dataset.id;
    renderSoundCloud();
  });
  const playlist=state.soundcloudPlaylists.find(p=>p.id===state.soundcloudActive);
  renderRows(tracks,playlist?state.tracks.filter(t=>playlist.trackIds.includes(t.id)):[],playlist?{type:'soundcloud',playlistId:playlist.id}:null);
}

function bindWebviewControls(name){
  const webview=$(`#${name}Webview`);
  const url=$(`#${name}Url`);
  if(!webview||!url)return;
  const navigate=()=>{
    let value=url.value.trim();
    if(!/^https?:\/\//i.test(value))value=`https://${value}`;
    webview.src=value;
  };
  $(`#${name}Go`).onclick=navigate;
  url.onkeydown=e=>{if(e.key==='Enter')navigate();};
  $(`#${name}Back`).onclick=()=>webview.canGoBack()&&webview.goBack();
  $(`#${name}Forward`).onclick=()=>webview.canGoForward()&&webview.goForward();
  $(`#${name}Reload`).onclick=()=>webview.reload();
  $(`#${name}Home`).onclick=()=>{webview.src=name==='youtube'?'https://www.youtube.com':'https://soundcloud.com';};
  webview.addEventListener('did-navigate',e=>{url.value=e.url;});
  webview.addEventListener('did-navigate-in-page',e=>{url.value=e.url;});
  webview.addEventListener('new-window',e=>{e.preventDefault();webview.src=e.url;});
  webview.addEventListener('dom-ready',()=>{url.value=webview.getURL();});
  webview.addEventListener('dom-ready',()=>{
    webview.executeJavaScript(`window.dispatchEvent(new Event('resize')); true`).catch(()=>{});
  });
  if(name==='youtube'){
    $('#youtubeMini').onclick=async()=>{
      try{
        const id=webview.getWebContentsId();
        await window.arwaveWindow?.openYouTubeMiniPlayer(id);
      }catch(error){
        toast(error.message||'Не удалось открыть мини-проигрыватель');
      }
    };
  }
}

let audioContext;
let mediaSource;
let bassNode;
let trebleNode;
let spaceNode;
let spaceGain;
let echoDelay;
let echoFeedback;
let echoWetGain;

function initSoundGraph(){
  if(audioContext)return;
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtx)return;
  audioContext=new AudioCtx();
  mediaSource=audioContext.createMediaElementSource(audio);
  bassNode=audioContext.createBiquadFilter();
  trebleNode=audioContext.createBiquadFilter();
  spaceNode=audioContext.createDelay(1);
  spaceGain=audioContext.createGain();
  echoDelay=audioContext.createDelay(1.5);
  echoFeedback=audioContext.createGain();
  echoWetGain=audioContext.createGain();
  bassNode.type='lowshelf';bassNode.frequency.value=110;
  trebleNode.type='highshelf';trebleNode.frequency.value=3500;
  spaceNode.delayTime.value=.018;
  spaceGain.gain.value=0;
  echoDelay.delayTime.value=.32;
  echoFeedback.gain.value=0;
  echoWetGain.gain.value=0;
  mediaSource.connect(bassNode).connect(trebleNode).connect(audioContext.destination);
  mediaSource.connect(spaceNode).connect(spaceGain).connect(audioContext.destination);
  mediaSource.connect(echoDelay);
  echoDelay.connect(echoWetGain).connect(audioContext.destination);
  echoDelay.connect(echoFeedback).connect(echoDelay);
}

function applySound(){
  audio.playbackRate=state.sound.speed;
  audio.preservesPitch=true;
  initSoundGraph();
  if(!audioContext)return;
  bassNode.gain.value=state.sound.bass;
  trebleNode.gain.value=state.sound.treble;
  spaceGain.gain.value=state.sound.space/100*.32;
  spaceNode.delayTime.value=.006+state.sound.space/100*.035;
  const echoLevel=state.sound.echo/100;
  echoWetGain.gain.value=.45*echoLevel;
  echoFeedback.gain.value=.58*echoLevel;
  if(audioContext.state==='suspended')audioContext.resume();
}

function bindSoundControls(){
  const controls=[
    ['speedControl','speed','speedOutput',v=>`${(v/100).toFixed(2)}×`,100],
    ['bassControl','bass','bassOutput',v=>`${v>0?'+':''}${v} dB`,0],
    ['trebleControl','treble','trebleOutput',v=>`${v>0?'+':''}${v} dB`,0],
    ['spaceControl','space','spaceOutput',v=>`${v}%`,0],
    ['echoControl','echo','echoOutput',v=>`${v}%`,0]
  ];
  controls.forEach(([id,key,out,format,scale])=>{
    const input=$(`#${id}`);
    input.value=key==='speed'?state.sound[key]*100:state.sound[key];
    $(`#${out}`).textContent=format(input.value);
    input.oninput=()=>{
      state.sound[key]=key==='speed'?input.value/100:Number(input.value);
      $(`#${out}`).textContent=format(input.value);
      input.style.setProperty('--range-progress',`${(input.value-input.min)/(input.max-input.min)*100}%`);
      applySound();savePrefs();
      $$('.sound-preset').forEach(b=>b.classList.remove('active'));
    };
    input.style.setProperty('--range-progress',`${(input.value-input.min)/(input.max-input.min)*100}%`);
  });
  $$('.sound-preset').forEach(button=>button.onclick=()=>{
    const presets={
      natural:{speed:1,bass:0,treble:0,space:0,echo:0},
      bass:{speed:1,bass:8,treble:-2,space:18,echo:0},
      vocal:{speed:1,bass:-3,treble:5,space:8,echo:0}
    };
    state.sound={...presets[button.dataset.preset]};
    $$('.sound-preset').forEach(b=>b.classList.toggle('active',b===button));
    bindSoundControls();applySound();savePrefs();
  });
  $('#resetSound').onclick=()=>{
    state.sound={speed:1,bass:0,treble:0,space:0,echo:0};
    bindSoundControls();applySound();savePrefs();toast('Настройки звука сброшены');
  };
  applySound();
}

async function addFiles(files){
  const valid=[...files].filter(f=>f.type.startsWith('audio/')||/\.(mp3|wav|flac|m4a|ogg|aac)$/i.test(f.name));
  if(!valid.length)return toast('Выберите аудиофайлы');
  let count=0;
  for(const file of valid){const parsed=parseName(file.name);const duration=await readDuration(file);const track={id:crypto.randomUUID(),title:parsed.title,artist:parsed.artist,file,added:Date.now(),duration:duration||0};await db.put(track);state.tracks.unshift(track);count++;}
  renderAll();toast(`Добавлено треков: ${count}`);
}

function openTab(tab){
  if(!tab||tab===state.tab)return;
  if(isMobileApp&&(tab==='youtube'||tab==='soundcloud'))return;
  const current=$('.tab-panel.active');
  const next=$(`#${tab}`);
  if(!next)return;
  const currentIndex=tabOrder.indexOf(state.tab);
  const nextIndex=tabOrder.indexOf(tab);
  const direction=nextIndex>=currentIndex?'forward':'back';
  state.tab=tab;
  $$('.tab-panel.leaving').forEach(panel=>panel.classList.remove('leaving','leaving-forward','leaving-back'));
  if(current){
    current.classList.remove('active','enter-forward','enter-back');
    current.classList.add('leaving',`leaving-${direction}`);
    const finishOut=e=>{
      if(e.target!==current)return;
      current.classList.remove('leaving',`leaving-${direction}`);
      current.removeEventListener('animationend',finishOut);
    };
    current.addEventListener('animationend',finishOut);
  }
  next.classList.remove('leaving','leaving-forward','leaving-back','enter-forward','enter-back');
  next.classList.add('active',`enter-${direction}`);
  const finishIn=e=>{
    if(e.target!==next)return;
    next.classList.remove(`enter-${direction}`);
    next.removeEventListener('animationend',finishIn);
  };
  next.addEventListener('animationend',finishIn);
  $$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  moveNavIndicator(tab,true);
  requestAnimationFrame(()=>$('.content').scrollTo({top:0,behavior:'smooth'}));
  if(tab==='youtube'||tab==='soundcloud'){
    requestAnimationFrame(()=>{
      const webview=$(`#${tab}Webview`);
      if(!webview)return;
      resizeMediaViews();
    });
  }
  if(tab==='playlist')renderPlaylist();
}

function setSidebarOpen(open){
  $('.sidebar').classList.toggle('open',open);
  document.body.classList.toggle('sidebar-open',open);
}

function setMobilePlayerExpanded(expanded){
  if(!isMobileApp)return;
  document.body.classList.toggle('mobile-player-expanded',expanded);
  const key=expanded?'collapsePlayer':'expandPlayer';
  const dictionary=i18n[state.settings.language==='en'?'en':'ru'];
  $('#playerExpand').setAttribute('aria-label',dictionary[key]);
  $('#playerExpand').title=dictionary[key];
}

function resizeMediaViews(){
  if(isMobileApp)return;
  requestAnimationFrame(()=>{
    $$('.media-tab webview').forEach(webview=>{
      const rect=webview.getBoundingClientRect();
      if(rect.width<=0||rect.height<=0)return;
      webview.style.width=`${rect.width}px`;
      webview.style.height=`${rect.height}px`;
      webview.executeJavaScript(`window.dispatchEvent(new Event('resize')); true`).catch(()=>{});
    });
  });
}

function moveNavIndicator(tab,animate=true){
  const nav=$('.nav');
  const indicator=$('.nav-indicator');
  const active=$(`.nav-item[data-tab="${tab}"]`);
  if(!nav||!indicator||!active)return;
  const horizontal=state.settings.navPosition!=='left';
  indicator.style.transition=animate
    ?`transform .52s cubic-bezier(.22,.95,.35,1),${horizontal?'width':'height'} .32s ease`
    :'none';
  if(horizontal){
    indicator.style.transform=`translateX(${active.offsetLeft}px)`;
    indicator.style.width=`${active.offsetWidth}px`;
    indicator.style.height='3px';
  }else{
    indicator.style.transform=`translateY(${active.offsetTop}px)`;
    indicator.style.width='3px';
    indicator.style.height=`${active.offsetHeight}px`;
  }
  indicator.style.opacity='1';
}
function renderAll(){renderRecent();renderLibrary();renderFavorites();renderRecentList();renderPlaylists();renderSoundCloud();if(state.tab==='playlist')renderPlaylist();$('#libraryCount').textContent=state.tracks.length;$('#librarySubtitle').textContent=state.tracks.length?`${state.tracks.length} треков в вашей библиотеке`:'Добавьте треки, чтобы начать слушать';}
function renderRecent(){const el=$('#recentGrid');el.innerHTML=state.tracks.slice(0,4).map(trackCard).join('');bindCards(el);}
function trackCard(t){const [c1,c2]=trackColor(t.id);const image=trackCoverUrl(t);return `<article class="track-card ${state.current?.id===t.id?'playing':''}" data-id="${t.id}" style="--c1:${c1};--c2:${c2}"><div class="track-card-cover">${image?`<img src="${image}" alt="">`:'<span>♪</span>'}<button class="play-mini" title="Играть"><svg><use href="#i-play"/></svg></button></div><div class="track-card-body"><strong>${esc(t.title)}</strong><small>${esc(t.artist)}</small></div></article>`;}
function bindCards(el){$$('.track-card',el).forEach(c=>{c.onclick=()=>playTrack(c.dataset.id);c.oncontextmenu=e=>{e.preventDefault();showTrackContextMenu(c.dataset.id,null,e.clientX,e.clientY);};});}
function showTrackContextMenu(trackId,playlistContext,x,y){
  const menu=$('#trackContextMenu');
  activeTrackMenuContext={trackId,playlistContext};
  menu.querySelector('[data-action="remove-from-playlist"]').hidden=!playlistContext;
  const language=i18n[state.settings.language==='en'?'en':'ru'];
  $('#trackFavoriteAction').textContent=language[state.favorites.has(trackId)?'removeFromFavorites':'addToFavorites'];
  menu.hidden=false;
  const margin=8;
  menu.style.left=`${Math.max(margin,Math.min(x,window.innerWidth-menu.offsetWidth-margin))}px`;
  menu.style.top=`${Math.max(margin,Math.min(y,window.innerHeight-menu.offsetHeight-margin))}px`;
  menu.querySelector('button:not([hidden])')?.focus();
}

function hideTrackContextMenu(){
  const menu=$('#trackContextMenu');
  if(menu)menu.hidden=true;
  activeTrackMenuContext=null;
}

function renderTrackCoverPreview(track,cover=track.cover){
  const [c1,c2]=trackColor(track.id);
  const preview=$('#trackCoverPreview');
  preview.style.background=`linear-gradient(135deg,${c1},${c2})`;
  preview.replaceChildren();
  if(pendingCoverPreviewUrl)URL.revokeObjectURL(pendingCoverPreviewUrl);
  pendingCoverPreviewUrl=null;
  if(cover instanceof Blob){
    const image=document.createElement('img');
    image.alt='';
    if(cover===track.cover)image.src=trackCoverUrl(track);
    else{
      pendingCoverPreviewUrl=URL.createObjectURL(cover);
      image.src=pendingCoverPreviewUrl;
    }
    preview.append(image);
  }else{
    const fallback=document.createElement('span');
    fallback.textContent='♪';
    preview.append(fallback);
  }
  $('#removeTrackCover').hidden=!(cover instanceof Blob);
}

function openRenameTrackDialog(id){
  const track=state.tracks.find(item=>item.id===id);
  if(!track)return toast(i18n[state.settings.language==='en'?'en':'ru'].trackRenameFailed);
  pendingRenameTrackId=id;
  pendingTrackCover=null;
  removePendingTrackCover=false;
  $('#renameTrackTitle').value=track.title;
  $('#renameTrackArtist').value=track.artist;
  $('#renameTrackAlbum').value=track.album||'';
  renderTrackCoverPreview(track);
  $('#renameTrackDialog').showModal();
  $('#renameTrackTitle').focus();
  $('#renameTrackTitle').select();
}

function openDeleteTrackDialog(id){
  const track=state.tracks.find(item=>item.id===id);
  if(!track)return toast(i18n[state.settings.language==='en'?'en':'ru'].trackDeleteFailed);
  pendingDeleteTrackId=id;
  $('#deleteTrackName').textContent=track.title;
  $('#deleteTrackDialog').showModal();
}

function removeTrackFromPlaylist(trackId,context){
  const language=i18n[state.settings.language==='en'?'en':'ru'];
  if(context?.type==='playlist'){
    const playlist=state.playlists.find(item=>item.id===context.playlistId);
    if(!playlist)return toast(language.trackPlaylistMissing);
    playlist.tracks=playlist.tracks.filter(id=>id!==trackId);
    savePrefs();
    renderPlaylists();
    if(state.tab==='playlist'&&state.playlistId===playlist.id)renderPlaylist();
  }else if(context?.type==='soundcloud'){
    const playlist=state.soundcloudPlaylists.find(item=>item.id===context.playlistId);
    if(!playlist)return toast(language.trackPlaylistMissing);
    playlist.trackIds=playlist.trackIds.filter(id=>id!==trackId);
    savePrefs();
    renderSoundCloud();
  }else return;
  toast(language.trackRemovedFromPlaylist);
}

async function deleteTrackFromLibrary(id){
  const language=i18n[state.settings.language==='en'?'en':'ru'];
  const track=state.tracks.find(item=>item.id===id);
  if(!track){toast(language.trackDeleteFailed);return false;}
  try{await db.delete(id);}catch(error){console.error('Failed to delete track:',error);toast(language.trackDeleteFailed);return false;}
  state.tracks=state.tracks.filter(item=>item.id!==id);
  releaseTrackCoverUrl(track);
  state.favorites.delete(id);
  state.recent=state.recent.filter(recentId=>recentId!==id);
  state.playlists.forEach(playlist=>{playlist.tracks=playlist.tracks.filter(trackId=>trackId!==id);});
  state.soundcloudPlaylists.forEach(playlist=>{playlist.trackIds=playlist.trackIds.filter(trackId=>trackId!==id);});
  state.queue=state.queue.filter(item=>item.id!==id);
  if(state.current?.id===id){
    const audioSource=audio.src;
    state.current=null;
    state.playing=false;
    state.position=0;
    audio.pause();
    if(track.source==='soundcloud')soundCloudWidget?.pause();
    audio.removeAttribute('src');
    audio.load();
    if(audioSource.startsWith('blob:'))URL.revokeObjectURL(audioSource);
    updatePlayIcon(false);
    $('#playerTitle').textContent='Выберите трек';
    $('#playerArtist').textContent='Ваша музыка';
    $('#progressTitle').textContent='Выберите трек';
    $('#currentTime').textContent='0:00';
    $('#duration').textContent='0:00';
    $('#progress').value=0;
    $('#progress').style.setProperty('--range-progress','0%');
    $('#playerCover').style.background='';
    $('#playerCover img')?.remove();
    $('#likeButton').classList.remove('active');
    syncDiscordPresence(false);
    updateMediaSession();
  }
  savePrefs();
  renderAll();
  if(state.tab==='playlist')renderPlaylist();
  renderQueue();
  if(state.tab==='library'&&$('#searchInput').value.trim())renderSearch();
  toast(language.trackDeleted);
  return true;
}

function row(t,i){const language=i18n[state.settings.language==='en'?'en':'ru'];const favoriteLabel=language[state.favorites.has(t.id)?'removeFromFavorites':'addToFavorites'];return `<div class="track-row ${state.current?.id===t.id?'playing':''}" data-id="${t.id}"><span class="track-index">${i+1}</span>${coverHtml(t)}<div class="track-name"><strong>${esc(t.title)}</strong><small>${esc(t.artist)}</small></div><span class="artist">${esc(t.artist)}</span><span class="duration">${formatDuration(t.duration)}</span><button class="row-like ${state.favorites.has(t.id)?'liked':''}" title="${favoriteLabel}" aria-label="${favoriteLabel}">♥</button><button class="row-menu" title="${language.trackActions}" aria-label="${language.trackActions}">•••</button></div>`;}
function renderRows(el,list,playlistContext=null){
  el.innerHTML=list.length?list.map(row).join(''):`<div class="track-list-empty">Пока здесь пусто</div>`;
  $$('.track-row',el).forEach(r=>{
    r.oncontextmenu=e=>{e.preventDefault();showTrackContextMenu(r.dataset.id,playlistContext,e.clientX,e.clientY);};
    r.onclick=e=>{
      if(e.target.closest('.row-like'))toggleFavorite(r.dataset.id);
      else if(e.target.closest('.row-menu')){
        e.stopPropagation();
        const bounds=e.target.closest('.row-menu').getBoundingClientRect();
        showTrackContextMenu(r.dataset.id,playlistContext,bounds.left,bounds.bottom);
      }else{
        state.queue=[...list];
        playTrack(r.dataset.id);
      }
    };
  });
}
function renderLibrary(){renderRows($('#libraryList'),state.tracks);}
function renderFavorites(){renderRows($('#favoritesList'),state.tracks.filter(t=>state.favorites.has(t.id)));}function renderRecentList(){renderRows($('#recentList'),state.tracks.filter(t=>state.recent.includes(t.id)).sort((a,b)=>state.recent.indexOf(a.id)-state.recent.indexOf(b.id)));}
function renderSearch(){const q=$('#searchInput').value.trim().toLowerCase();if(!q){renderAll();return;}const found=state.tracks.filter(t=>`${t.title} ${t.artist}`.toLowerCase().includes(q));renderRows($('#libraryList'),found);openTab('library');}
function renderPlaylists(){const el=$('#playlistNav');el.innerHTML=state.playlists.map(p=>`<button class="playlist-link" data-id="${p.id}">${esc(p.name)}</button>`).join('');$$('.playlist-link',el).forEach(b=>b.onclick=()=>{state.playlistId=b.dataset.id;setSidebarOpen(false);openTab('playlist');});}
function renderPlaylist(){const p=state.playlists.find(x=>x.id===state.playlistId);if(!p)return;$('#playlistTitle').textContent=p.name;$('#playlistSubtitle').textContent=`${p.tracks.length} треков`;renderRows($('#playlistList'),state.tracks.filter(t=>p.tracks.includes(t.id)),{type:'playlist',playlistId:p.id});}
function addToPlaylist(id){if(!state.playlists.length){toast('Сначала создайте плейлист');$('#playlistDialog').showModal();return;}const p=state.playlists[0];if(!p.tracks.includes(id)){p.tracks.push(id);savePrefs();toast(`Добавлено в «${p.name}»`);}else toast('Трек уже в плейлисте');}
function toggleFavorite(id){state.favorites.has(id)?state.favorites.delete(id):state.favorites.add(id);savePrefs();renderAll();$('#likeButton').classList.toggle('active',state.favorites.has(id));toast(state.favorites.has(id)?'Добавлено в избранное':'Удалено из избранного');}
function playList(list){if(!list.length)return toast('Нет треков для воспроизведения');state.queue=[...list];playTrack(list[0].id);}
function playTrack(id){
  const t=state.tracks.find(x=>x.id===id);if(!t)return;
  state.position=0;
  state.playing=false;
  if(t.source==='soundcloud'){
    audio.pause();
    ensureSoundCloudWidget().then(widget=>widget.load(t.url,{auto_play:true})).catch(error=>toast(error.message||'SoundCloud недоступен'));
  }else{
    if(soundCloudWidget)soundCloudWidget.pause();
    if(state.current?.id!==id||!audio.src){if(audio.src)URL.revokeObjectURL(audio.src);audio.src=URL.createObjectURL(t.file);audio.load();}
  }
  state.current=t;if(!state.queue.length)state.queue=[...state.tracks];state.recent=[id,...state.recent.filter(x=>x!==id)].slice(0,30);savePrefs();
  $('#playerTitle').textContent=t.title;$('#progressTitle').textContent=t.title;$('#playerArtist').textContent=t.artist;updateCoverElement($('#playerCover'),t);$('#likeButton').classList.toggle('active',state.favorites.has(t.id));renderAll();renderQueue();applySound();updateMediaSession();
  if(t.source!=='soundcloud')audio.play().catch(()=>toast('Нажмите ещё раз для запуска'));
}
function togglePlay(){
  if(!state.current){if(state.tracks.length)playTrack(state.tracks[0].id);return;}
  if(state.current.source==='soundcloud'){
    ensureSoundCloudWidget().then(widget=>widget.isPaused(paused=>paused?widget.play():widget.pause())).catch(error=>toast(error.message||'SoundCloud недоступен'));
  }else audio.paused?audio.play():audio.pause();
}
function updatePlayIcon(playing){$('#playButton').innerHTML=`<svg><use href="#i-${playing?'pause':'play'}"/></svg>`;}
function bindMediaSessionActions(){
  const mediaSession=navigator.mediaSession;
  if(!mediaSession?.setActionHandler)return;
  const handlers={
    play:()=>togglePlay(),
    pause:()=>audio.pause(),
    previoustrack:()=>prev(),
    nexttrack:()=>next(),
    seekto:details=>{
      if(Number.isFinite(details.seekTime)&&Number.isFinite(audio.duration))audio.currentTime=Math.max(0,Math.min(details.seekTime,audio.duration));
    },
    seekbackward:details=>{
      if(Number.isFinite(audio.duration))audio.currentTime=Math.max(0,audio.currentTime-(details.seekOffset||10));
    },
    seekforward:details=>{
      if(Number.isFinite(audio.duration))audio.currentTime=Math.min(audio.duration,audio.currentTime+(details.seekOffset||10));
    }
  };
  for(const [action,handler] of Object.entries(handlers)){
    try{mediaSession.setActionHandler(action,handler);}
    catch(error){console.info(`Media session action unavailable (${action}):`,error.message);}
  }
}

function updateMediaSession(){
  const mediaSession=navigator.mediaSession;
  if(!mediaSession)return;
  if(!state.current){
    mediaSession.metadata=null;
    mediaSession.playbackState='none';
    return;
  }
  if(typeof window.MediaMetadata==='function'){
    mediaSession.metadata=new window.MediaMetadata({
      title:state.current.title,
      artist:state.current.artist,
      album:state.current.album||'ARWAVE',
      artwork:state.current.cover instanceof Blob
        ?[{src:trackCoverUrl(state.current),sizes:'512x512',type:state.current.cover.type}]
        :[{src:new URL('assets/icon.png',document.baseURI).href,sizes:'512x512',type:'image/png'}]
    });
  }
  mediaSession.playbackState=state.playing?'playing':'paused';
  if(state.current.source!=='soundcloud'&&Number.isFinite(audio.duration)&&audio.duration>0){
    try{
      mediaSession.setPositionState({
        duration:audio.duration,
        playbackRate:audio.playbackRate||1,
        position:Math.min(audio.currentTime,audio.duration)
      });
    }catch(error){console.info('Media session position unavailable:',error.message);}
  }
}

function syncDiscordPresence(playing){
  if(!state.settings.discordPresence||!state.current){
    window.arwaveWindow?.clearDiscordActivity();
    return;
  }
  window.arwaveWindow?.setDiscordActivity({
    title:state.current.title,
    artist:state.current.artist,
    duration:Number(state.current.duration)||0,
    position:state.position,
    playing:playing??state.playing
  });
}
function next(){if(!state.queue.length)return;let i=state.queue.findIndex(t=>t.id===state.current?.id);if(state.shuffle)i=Math.floor(Math.random()*state.queue.length);else{if(i===state.queue.length-1&&state.repeat!==2)return;i=(i+1)%state.queue.length;}playTrack(state.queue[i].id);}
function prev(){
  const step=()=>{
    let i=state.queue.findIndex(t=>t.id===state.current?.id);
    if(i===0&&state.repeat!==2)return;
    playTrack(state.queue[(i-1+state.queue.length)%state.queue.length].id);
  };
  if(state.current?.source==='soundcloud'){
    ensureSoundCloudWidget().then(widget=>widget.getPosition(position=>position>3000?widget.seekTo(0):step())).catch(error=>toast(error.message||'SoundCloud недоступен'));
  }else{
    if(audio.currentTime>3){audio.currentTime=0;return;}
    step();
  }
}
function renderQueue(){$('#queueList').innerHTML=state.queue.slice(0,30).map(t=>`<div class="queue-item" data-id="${t.id}">${coverHtml(t)}<div><strong>${esc(t.title)}</strong><small>${esc(t.artist)}</small></div></div>`).join('');$$('.queue-item',$('#queueList')).forEach(x=>{x.onclick=()=>playTrack(x.dataset.id);x.oncontextmenu=e=>{e.preventDefault();showTrackContextMenu(x.dataset.id,null,e.clientX,e.clientY);};});}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(el.timer);el.timer=setTimeout(()=>el.classList.remove('show'),2200);}

init();
