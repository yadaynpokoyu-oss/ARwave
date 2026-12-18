(() => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const isMobileApp = window.arwaveMobileApp === true;
  const strings = {
    ru: {
      eyebrow: 'СТУДИЯ ЗВУКА', title: 'Редактор музыки',
      subtitle: 'Соберите свой микс из аудиофайлов и скачайте готовый трек.',
      addAudio: 'Добавить аудио', dropTitle: 'Перетащите аудиофайлы в редактор',
      dropHint: 'MP3, WAV, FLAC, M4A, OGG и другие поддерживаемые форматы',
      chooseFiles: 'Выбрать файлы', project: 'Мультитрековый проект',
      emptyProject: 'Добавьте аудио, чтобы начать', zoom: 'Масштаб',
      splitAtCursor: 'Разделить у курсора', emptyTitle: 'Ваш микс начинается здесь',
      emptyDescription: 'Добавьте несколько аудиофайлов, чтобы разместить их на дорожках и создать собственную композицию.',
      selectedClip: 'ВЫБРАННЫЙ КЛИП', clipVolume: 'Громкость клипа',
      fadeIn: 'Плавное появление', fadeOut: 'Плавное затухание',
      removeClip: 'Удалить клип', exportTitle: 'Готовы сохранить свой микс?',
      exportHint: 'Экспорт создаст MP3-файл для скачивания и не изменит оригиналы.',
      quality: 'Качество', exportMp3: 'Скачать MP3',
      editorFootnote: 'Редактор работает с копиями аудио в памяти приложения. Ваши исходные файлы и библиотека остаются без изменений.',
      addTrack: 'Добавить дорожку', removeTrack: 'Удалить дорожку',
      play: 'Воспроизвести микс', pause: 'Приостановить микс',
      stop: 'Остановить', removeSelected: 'Удалить выбранный клип',
      trimStart: 'Обрезать начало', trimEnd: 'Обрезать конец',
      track: 'Дорожка', file: 'файл', files: 'файла', total: 'Общая длина',
      importing: 'Загружаю и анализирую аудио…',
      importComplete: 'Добавлено: {added}. Не удалось загрузить: {failed}.',
      andMore: 'И ещё {count}.',
      noFiles: 'Выберите аудиофайлы для импорта.',
      unsupported: 'Пропущен неподдерживаемый файл: {name}',
      fileTooLarge: 'Файл слишком большой для обработки: {name}',
      memoryLimit: 'Не хватает доступной памяти для этого аудио: {name}',
      decodeFailed: 'Не удалось прочитать аудиофайл: {name}',
      noAudio: 'Добавьте аудио, прежде чем экспортировать микс.',
      noSelectedClip: 'Сначала выберите клип на таймлайне.',
      splitUnavailable: 'Курсор должен находиться внутри выбранного клипа.',
      exportStarting: 'Подготавливаю микс к экспорту…',
      exportProgress: 'Создание MP3: {percent}%',
      exportDone: 'MP3 создан. Началось скачивание файла.',
      exportFailed: 'Не удалось создать MP3: {message}',
      exportUnsupported: 'Экспорт MP3 недоступен в этом окружении.',
      clipLabel: 'Клип {name}', startLabel: 'Начало {time}',
      endLabel: 'Конец {time}',
      clipCount: '{count} аудиодорожек · {duration}',
      exportLimit: 'Слишком длинный микс для экспорта. Максимальная длина — 30 минут.',
      undo: 'Отменить последнее действие',
      trimHandleStart: 'Изменить начало клипа', trimHandleEnd: 'Изменить конец клипа',
      seconds: 'с', mixName: 'Микс'
    },
    en: {
      eyebrow: 'AUDIO STUDIO', title: 'Music editor',
      subtitle: 'Layer audio files into a mix and download the finished track.',
      addAudio: 'Add audio', dropTitle: 'Drop audio files into the editor',
      dropHint: 'MP3, WAV, FLAC, M4A, OGG and other supported formats',
      chooseFiles: 'Choose files', project: 'Multitrack project',
      emptyProject: 'Add audio to get started', zoom: 'Zoom',
      splitAtCursor: 'Split at cursor', emptyTitle: 'Your mix starts here',
      emptyDescription: 'Add a few audio files, arrange them on tracks, and create your own composition.',
      selectedClip: 'SELECTED CLIP', clipVolume: 'Clip volume',
      fadeIn: 'Fade in', fadeOut: 'Fade out',
      removeClip: 'Remove clip', exportTitle: 'Ready to save your mix?',
      exportHint: 'Export creates an MP3 download and leaves your original files untouched.',
      quality: 'Quality', exportMp3: 'Download MP3',
      editorFootnote: 'The editor works with audio copies in app memory. Your source files and music library stay unchanged.',
      addTrack: 'Add track', removeTrack: 'Remove track',
      play: 'Play mix', pause: 'Pause mix',
      stop: 'Stop', removeSelected: 'Remove selected clip',
      trimStart: 'Trim clip start', trimEnd: 'Trim clip end',
      track: 'Track', file: 'file', files: 'files', total: 'Total length',
      importing: 'Loading and analyzing audio…',
      importComplete: 'Added: {added}. Could not load: {failed}.',
      andMore: 'And {count} more.',
      noFiles: 'Choose audio files to import.',
      unsupported: 'Skipped unsupported file: {name}',
      fileTooLarge: 'File is too large to process: {name}',
      memoryLimit: 'Not enough available memory for this audio: {name}',
      decodeFailed: 'Could not read audio file: {name}',
      noAudio: 'Add audio before exporting your mix.',
      noSelectedClip: 'Select a clip on the timeline first.',
      splitUnavailable: 'The cursor must be inside the selected clip.',
      exportStarting: 'Preparing your mix for export…',
      exportProgress: 'Creating MP3: {percent}%',
      exportDone: 'MP3 created. Your download has started.',
      exportFailed: 'Could not create MP3: {message}',
      exportUnsupported: 'MP3 export is not available in this environment.',
      clipLabel: 'Clip {name}', startLabel: 'Start {time}',
      endLabel: 'End {time}',
      clipCount: '{count} audio tracks · {duration}',
      exportLimit: 'This mix is too long to export. Maximum length is 30 minutes.',
      undo: 'Undo last action',
      trimHandleStart: 'Adjust clip start', trimHandleEnd: 'Adjust clip end',
      seconds: 's', mixName: 'Mix'
    }
  };

  const state = {
    tracks: [],
    selectedId: null,
    playhead: 0,
    zoom: 32,
    audioContext: null,
    previewSources: [],
    previewStartedAt: 0,
    previewStartPosition: 0,
    previewFrame: 0,
    busy: false,
    history: [],
    language: document.documentElement.lang === 'en' ? 'en' : 'ru'
  };

  const acceptedExtensions = /\.(mp3|wav|flac|m4a|ogg|aac|opus|aiff?)$/i;
  const maxFileSize = isMobileApp ? 100 * 1024 * 1024 : 300 * 1024 * 1024;
  const maxDecodedBytes = (isMobileApp ? 192 : 512) * 1024 * 1024;
  const minClipDuration = 0.08;
  const formatTime = seconds => {
    const safeSeconds = Math.max(0, Math.floor(seconds || 0));
    const minutes = Math.floor(safeSeconds / 60);
    const remainder = String(safeSeconds % 60).padStart(2, '0');
    return minutes >= 60
      ? `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:${remainder}`
      : `${String(minutes).padStart(2, '0')}:${remainder}`;
  };
  const t = (key, values = {}) => {
    let value = strings[state.language][key] || key;
    for (const [name, replacement] of Object.entries(values)) {
      value = value.replace(`{${name}}`, String(replacement));
    }
    return value;
  };
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  })[char]);
  const clipDuration = clip => clip.trimEnd - clip.trimStart;
  const projectDuration = () => Math.max(0, ...state.tracks.map(clip => clip.position + clipDuration(clip)));
  const decodedSize = buffer => buffer.length * buffer.numberOfChannels * Float32Array.BYTES_PER_ELEMENT;
  const decodedBytesInUse = () => state.tracks.reduce((total, clip) => total + decodedSize(clip.buffer), 0);

  function setStatus(message, kind = '') {
    const status = $('#editorStatus');
    status.textContent = message;
    status.dataset.kind = kind;
  }

  function applyLanguage(language = document.documentElement.lang) {
    state.language = language === 'en' ? 'en' : 'ru';
    $$('[data-editor-i18n]').forEach(element => {
      const key = element.dataset.editorI18n;
      if (strings[state.language][key]) element.textContent = strings[state.language][key];
    });
    $('#editorDropZone').setAttribute('aria-label', t('addAudio'));
    $('#editorZoom').setAttribute('aria-label', t('zoom'));
    $('#editorBitrate').setAttribute('aria-label', `${t('quality')} MP3`);
    $('#editorPlay').setAttribute('aria-label', t('play'));
    $('#editorStop').setAttribute('aria-label', t('stop'));
    $('#editorDelete').setAttribute('aria-label', t('removeSelected'));
    $('#editorUndo').setAttribute('aria-label', t('undo'));
    renderTracks();
    renderInspector();
    updateControls();
  }

  function ensureAudioContext() {
    if (state.audioContext) return state.audioContext;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) throw new Error(t('exportUnsupported'));
    state.audioContext = new Context();
    return state.audioContext;
  }

  function saveHistory() {
    state.history.push({
      tracks: state.tracks.map(clip => ({ ...clip })),
      selectedId: state.selectedId,
      playhead: state.playhead
    });
    if (state.history.length > 30) state.history.shift();
    updateControls();
  }

  function undo() {
    const previous = state.history.pop();
    if (!previous) return;
    stopPreview(false);
    state.tracks = previous.tracks;
    state.selectedId = previous.selectedId;
    state.playhead = previous.playhead;
    renderTracks();
    renderInspector();
    updateControls();
    setStatus('');
  }

  function getTimelineWidth() {
    return Math.max(760, projectDuration() * state.zoom + 80);
  }

  function buildWaveform(buffer) {
    const channels = Array.from({ length: buffer.numberOfChannels }, (_, index) => buffer.getChannelData(index));
    const bars = 180;
    const stride = Math.max(1, Math.floor(buffer.length / bars));
    const sampleStep = Math.max(1, Math.floor(stride / 100));
    let waveform = '';
    for (let index = 0; index < bars; index++) {
      const start = index * stride;
      const end = Math.min(buffer.length, start + stride);
      let peak = 0;
      for (let sample = start; sample < end; sample += sampleStep) {
        for (const channel of channels) peak = Math.max(peak, Math.abs(channel[sample]));
      }
      const level = Math.max(5, Math.round(peak * 92));
      waveform += `<i style="--level:${level}%"></i>`;
    }
    return waveform;
  }

  function renderTracks() {
    const empty = state.tracks.length === 0;
    $('#editorEmptyState').hidden = !empty;
    $('#editorWorkspace').hidden = empty;
    $('#editorInspector').hidden = empty || !state.selectedId;
    $('#editorTimelineContent').style.width = `${getTimelineWidth()}px`;
    $('#editorProjectMeta').textContent = empty
      ? t('emptyProject')
      : t('clipCount', { count: state.tracks.length, duration: formatTime(projectDuration()) });
    $('#editorPlayheadTime').textContent = formatTime(state.playhead);

    if (empty) {
      $('#editorTrackLabels').replaceChildren();
      $('#editorRuler').replaceChildren();
      $('#editorLanes').replaceChildren();
      updatePlayhead();
      updateControls();
      return;
    }

    $('#editorTrackLabels').innerHTML = `<div class="editor-label-ruler"></div>${state.tracks.map((clip, index) => `
      <div class="editor-track-label${clip.id === state.selectedId ? ' selected' : ''}" data-clip-id="${escapeHtml(clip.id)}">
        <span class="editor-track-number">${String(index + 1).padStart(2, '0')}</span>
        <span class="editor-track-name"><strong>${escapeHtml(clip.name)}</strong><small>${formatTime(clipDuration(clip))}</small></span>
        <button class="editor-track-remove" type="button" data-remove-clip="${escapeHtml(clip.id)}" aria-label="${escapeHtml(t('removeTrack'))}">×</button>
      </div>`).join('')}`;

    const duration = projectDuration();
    const tickInterval = duration > 900 ? 60 : duration > 360 ? 30 : duration > 150 ? 15 : 5;
    const ticks = [];
    for (let second = 0; second <= duration + tickInterval; second += tickInterval) {
      ticks.push(`<span class="editor-ruler-tick" style="left:${second * state.zoom}px">${formatTime(second)}</span>`);
    }
    $('#editorRuler').innerHTML = ticks.join('');

    $('#editorLanes').innerHTML = state.tracks.map(clip => {
      const width = Math.max(minClipDuration * state.zoom, clipDuration(clip) * state.zoom);
      const start = Math.max(0, clip.position * state.zoom);
      const selected = clip.id === state.selectedId;
      return `<div class="editor-lane" data-lane-id="${escapeHtml(clip.id)}">
        <div class="editor-clip${selected ? ' selected' : ''}" data-clip-id="${escapeHtml(clip.id)}"
          style="left:${start}px;width:${width}px;--clip-color:${clip.color}"
          role="group" aria-label="${escapeHtml(t('clipLabel', { name: clip.name }))}">
          <div class="editor-clip-content">
            <div class="editor-clip-title"><strong>${escapeHtml(clip.name)}</strong><small>${formatTime(clipDuration(clip))}</small></div>
            <div class="editor-waveform" aria-hidden="true">${clip.waveform}</div>
          </div>
          <span class="editor-trim-handle editor-trim-start" data-trim="start" role="slider" tabindex="0"
            aria-label="${escapeHtml(t('trimHandleStart'))}" aria-valuemin="0"
            aria-valuemax="${Math.max(0, clip.trimEnd - minClipDuration).toFixed(2)}"
            aria-valuenow="${clip.trimStart.toFixed(2)}"
            aria-valuetext="${escapeHtml(t('startLabel', { time: formatTime(clip.trimStart) }))}"></span>
          <span class="editor-trim-handle editor-trim-end" data-trim="end" role="slider" tabindex="0"
            aria-label="${escapeHtml(t('trimHandleEnd'))}" aria-valuemin="${(clip.trimStart + minClipDuration).toFixed(2)}"
            aria-valuemax="${clip.buffer.duration.toFixed(2)}"
            aria-valuenow="${clip.trimEnd.toFixed(2)}"
            aria-valuetext="${escapeHtml(t('endLabel', { time: formatTime(clip.trimEnd) }))}"></span>
        </div>
      </div>`;
    }).join('');
    updatePlayhead();
    renderInspector();
    updateControls();
  }

  function renderInspector() {
    const clip = state.tracks.find(track => track.id === state.selectedId);
    $('#editorInspector').hidden = !clip;
    if (!clip) return;
    $('#editorSelectedName').textContent = clip.name;
    $('#editorGain').value = Math.round(clip.gain * 100);
    $('#editorGainValue').textContent = `${Math.round(clip.gain * 100)}%`;
    $('#editorFadeIn').max = Math.min(10, clipDuration(clip));
    $('#editorFadeIn').value = clip.fadeIn;
    $('#editorFadeInValue').textContent = `${clip.fadeIn.toFixed(1)} ${t('seconds')}`;
    $('#editorFadeOut').max = Math.min(10, clipDuration(clip));
    $('#editorFadeOut').value = clip.fadeOut;
    $('#editorFadeOutValue').textContent = `${clip.fadeOut.toFixed(1)} ${t('seconds')}`;
  }

  function updateControls() {
    const hasTracks = state.tracks.length > 0;
    const hasSelection = state.tracks.some(clip => clip.id === state.selectedId);
    $('#editorPlay').disabled = !hasTracks || state.busy;
    $('#editorStop').disabled = !state.previewSources.length;
    $('#editorSplit').disabled = !hasSelection || state.busy;
    $('#editorDelete').disabled = !hasSelection || state.busy;
    $('#editorRemoveClip').disabled = !hasSelection || state.busy;
    $('#editorExport').disabled = !hasTracks || state.busy;
    $('#editorImport').disabled = state.busy;
    $('#editorChooseFiles').disabled = state.busy;
    $('#editorUndo').disabled = state.history.length === 0 || state.busy;
    $('#editorZoom').disabled = state.busy;
    $('#editorBitrate').disabled = state.busy;
    $$('#editorInspector input').forEach(input => { input.disabled = state.busy; });
    $('#editorPlay').classList.toggle('is-playing', Boolean(state.previewSources.length));
    const playUse = $('#editorPlay use');
    playUse.setAttribute('href', state.previewSources.length ? '#i-pause' : '#i-play');
    $('#editorPlay').setAttribute('aria-label', t(state.previewSources.length ? 'pause' : 'play'));
  }

  function updatePlayhead() {
    $('#editorPlayhead').style.left = `${state.playhead * state.zoom}px`;
    $('#editorPlayheadTime').textContent = formatTime(state.playhead);
  }

  function selectClip(id) {
    state.selectedId = id;
    renderTracks();
  }

  function removeClip(id) {
    if (!state.tracks.some(clip => clip.id === id)) return;
    saveHistory();
    stopPreview(false);
    stopPreview(false);
    state.tracks = state.tracks.filter(clip => clip.id !== id);
    if (state.selectedId === id) state.selectedId = state.tracks[0]?.id || null;
    state.playhead = Math.min(state.playhead, projectDuration());
    renderTracks();
    renderInspector();
    setStatus('');
  }

  async function importFiles(files) {
    if (state.busy) return;
    const candidates = [...files];
    if (!candidates.length) {
      setStatus(t('noFiles'), 'error');
      return;
    }
    saveHistory();
    state.busy = true;
    updateControls();
    setStatus(t('importing'));
    let added = 0;
    let failed = 0;
    const errors = [];
    const colorSet = ['#b8ff32', '#7fe0a2', '#8cc8ff', '#d2a4ff', '#ffc37c', '#ff8ca3'];
    for (const file of candidates) {
      if (!file.type.startsWith('audio/') && !acceptedExtensions.test(file.name)) {
        failed++;
        errors.push(t('unsupported', { name: file.name }));
        continue;
      }
      if (file.size > maxFileSize) {
        failed++;
        errors.push(t('fileTooLarge', { name: file.name }));
        continue;
      }
      try {
        const context = ensureAudioContext();
        const buffer = await context.decodeAudioData(await file.arrayBuffer());
        const requiredMemory = decodedSize(buffer);
        if (decodedBytesInUse() + requiredMemory > maxDecodedBytes) {
          failed++;
          errors.push(t('memoryLimit', { name: file.name }));
          continue;
        }
        const name = file.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim() || file.name;
        const clip = {
          id: crypto.randomUUID(),
          name,
          buffer,
          waveform: buildWaveform(buffer),
          position: 0,
          trimStart: 0,
          trimEnd: buffer.duration,
          gain: 1,
          fadeIn: 0,
          fadeOut: 0,
          color: colorSet[state.tracks.length % colorSet.length]
        };
        state.tracks.push(clip);
        state.selectedId = clip.id;
        added++;
      } catch {
        failed++;
        errors.push(t('decodeFailed', { name: file.name }));
      }
    }
    state.busy = false;
    renderTracks();
    renderInspector();
    updateControls();
    const result = t('importComplete', { added, failed });
    const details = errors.slice(0, 3).join(' ');
    const more = errors.length > 3 ? ` ${t('andMore', { count: errors.length - 3 })}` : '';
    setStatus(`${result}${details ? ` ${details}` : ''}${more}`, failed ? 'error' : 'success');
  }

  function totalFadeIn(clip) {
    return Math.min(clip.fadeIn, clipDuration(clip));
  }

  function totalFadeOut(clip) {
    return Math.min(clip.fadeOut, clipDuration(clip));
  }

  function normalizeFades(clip) {
    clip.fadeIn = totalFadeIn(clip);
    clip.fadeOut = totalFadeOut(clip);
  }

  function envelopeAt(clip, elapsed) {
    const duration = clipDuration(clip);
    let level = 1;
    const fadeIn = totalFadeIn(clip);
    const fadeOut = totalFadeOut(clip);
    if (fadeIn > 0 && elapsed < fadeIn) level = Math.min(level, elapsed / fadeIn);
    if (fadeOut > 0 && elapsed > duration - fadeOut) level = Math.min(level, (duration - elapsed) / fadeOut);
    return Math.max(0, level);
  }

  function scheduleGain(gain, clip, elapsed, startAt) {
    const duration = clipDuration(clip);
    const fadeIn = totalFadeIn(clip);
    const fadeOut = totalFadeOut(clip);
    gain.setValueAtTime(clip.gain * envelopeAt(clip, elapsed), startAt);
    if (fadeIn > elapsed) {
      gain.linearRampToValueAtTime(clip.gain, startAt + fadeIn - elapsed);
    }
    const fadeOutStarts = duration - fadeOut;
    if (fadeOut > 0 && elapsed < fadeOutStarts) {
      gain.setValueAtTime(clip.gain, startAt + fadeOutStarts - elapsed);
    }
    if (fadeOut > 0) {
      gain.linearRampToValueAtTime(0, startAt + duration - elapsed);
    }
  }

  async function togglePreview() {
    if (state.previewSources.length) {
      stopPreview(true);
      return;
    }
    if (!state.tracks.length) return;
    try {
      const context = ensureAudioContext();
      await context.resume();
      stopPreview(false);
      const startPosition = Math.min(state.playhead, projectDuration());
      const master = context.createDynamicsCompressor();
      master.threshold.value = -3;
      master.knee.value = 6;
      master.ratio.value = 12;
      master.connect(context.destination);
      const sources = [];
      const now = context.currentTime;
      for (const clip of state.tracks) {
        const clipLength = clipDuration(clip);
        const elapsed = Math.max(0, startPosition - clip.position);
        if (startPosition >= clip.position + clipLength) continue;
        const startsIn = Math.max(0, clip.position - startPosition);
        const source = context.createBufferSource();
        const gain = context.createGain();
        source.buffer = clip.buffer;
        source.connect(gain);
        gain.connect(master);
        const startAt = now + startsIn;
        scheduleGain(gain.gain, clip, elapsed, startAt);
        source.start(startAt, clip.trimStart + elapsed, clipLength - elapsed);
        sources.push(source);
      }
      if (!sources.length) {
        master.disconnect();
        state.playhead = 0;
        return togglePreview();
      }
      state.previewSources = sources;
      state.previewStartedAt = now;
      state.previewStartPosition = startPosition;
      updateControls();
      setStatus('');
      const tick = () => {
        if (!state.previewSources.length) return;
        state.playhead = Math.min(projectDuration(), state.previewStartPosition + context.currentTime - state.previewStartedAt);
        updatePlayhead();
        if (state.playhead >= projectDuration()) {
          stopPreview(false);
          state.playhead = 0;
          updatePlayhead();
          return;
        }
        state.previewFrame = requestAnimationFrame(tick);
      };
      state.previewFrame = requestAnimationFrame(tick);
      let endedSources = 0;
      sources.forEach(source => {
        source.onended = () => {
          endedSources++;
          if (state.previewSources.length && endedSources === sources.length) {
            stopPreview(false);
            state.playhead = 0;
            updatePlayhead();
          }
        };
      });
    } catch (error) {
      setStatus(error.message || t('exportUnsupported'), 'error');
    }
  }

  function stopPreview(updatePosition) {
    if (state.previewSources.length && updatePosition && state.audioContext) {
      state.playhead = Math.min(projectDuration(), state.previewStartPosition + state.audioContext.currentTime - state.previewStartedAt);
    }
    if (state.previewFrame) cancelAnimationFrame(state.previewFrame);
    state.previewFrame = 0;
    const sources = state.previewSources;
    state.previewSources = [];
    sources.forEach(source => {
      source.onended = null;
      try { source.stop(); } catch {}
    });
    updatePlayhead();
    updateControls();
  }

  function splitSelectedClip() {
    const clipIndex = state.tracks.findIndex(clip => clip.id === state.selectedId);
    if (clipIndex < 0) {
      setStatus(t('noSelectedClip'), 'error');
      return;
    }
    const clip = state.tracks[clipIndex];
    const cutOffset = clip.trimStart + state.playhead - clip.position;
    if (cutOffset < clip.trimStart + minClipDuration || cutOffset > clip.trimEnd - minClipDuration) {
      setStatus(t('splitUnavailable'), 'error');
      return;
    }
    saveHistory();
    stopPreview(false);
    const second = {
      ...clip,
      id: crypto.randomUUID(),
      position: state.playhead,
      trimStart: cutOffset,
      waveform: clip.waveform
    };
    clip.trimEnd = cutOffset;
    normalizeFades(clip);
    normalizeFades(second);
    state.tracks.splice(clipIndex + 1, 0, second);
    state.selectedId = second.id;
    renderTracks();
    setStatus('');
  }

  function setClipStart(clip, position) {
    clip.position = Math.max(0, position);
    return clip.position;
  }

  function createEncoder() {
    if (typeof Worker === 'undefined') throw new Error(t('exportUnsupported'));
    const worker = new Worker(new URL('./music-editor-encoder.js', document.baseURI));
    const pending = new Map();
    let callId = 0;
    worker.onmessage = event => {
      const message = event.data;
      if (message.type === 'progress') {
        setStatus(t('exportProgress', { percent: message.percent }), 'progress');
        return;
      }
      const task = pending.get(message.id);
      if (!task) return;
      pending.delete(message.id);
      if (message.type === 'error') task.reject(new Error(message.message));
      else task.resolve(message);
    };
    worker.onerror = event => {
      const error = new Error(event.message || t('exportUnsupported'));
      pending.forEach(task => task.reject(error));
      pending.clear();
    };
    return {
      worker,
      call(type, data = {}, transfer = []) {
        const id = ++callId;
        return new Promise((resolve, reject) => {
          pending.set(id, { resolve, reject });
          try {
            worker.postMessage({ type, id, ...data }, transfer);
          } catch (error) {
            pending.delete(id);
            reject(error);
          }
        });
      }
    };
  }

  function addClipToOfflineContext(context, clip, chunkStart, chunkEnd, master) {
    const clipStart = clip.position;
    const clipEnd = clipStart + clipDuration(clip);
    const overlapStart = Math.max(clipStart, chunkStart);
    const overlapEnd = Math.min(clipEnd, chunkEnd);
    if (overlapEnd <= overlapStart) return;
    const elapsed = overlapStart - clipStart;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = clip.buffer;
    source.connect(gain);
    gain.connect(master);
    const localStart = overlapStart - chunkStart;
    scheduleGain(gain.gain, clip, elapsed, localStart);
    source.start(localStart, clip.trimStart + elapsed, overlapEnd - overlapStart);
  }

  async function exportMp3() {
    if (!state.tracks.length) {
      setStatus(t('noAudio'), 'error');
      return;
    }
    const duration = projectDuration();
    if (duration > 1800) {
      setStatus(t('exportLimit'), 'error');
      return;
    }
    let encoder;
    state.busy = true;
    stopPreview(false);
    updateControls();
    $('#editorProgress').hidden = false;
    $('#editorProgress').firstElementChild.style.width = '0%';
    setStatus(t('exportStarting'));
    try {
      const sampleRate = 44100;
      const bitrate = Number($('#editorBitrate').value);
      const totalFrames = Math.ceil(duration * sampleRate);
      encoder = createEncoder();
      await encoder.call('start', { sampleRate, bitrate, totalFrames });
      const chunkFrames = 12 * sampleRate;
      const maxWarmupFrames = Math.round(0.5 * sampleRate);
      for (let frameOffset = 0; frameOffset < totalFrames; frameOffset += chunkFrames) {
        const frames = Math.min(chunkFrames, totalFrames - frameOffset);
        const warmupFrames = Math.min(frameOffset, maxWarmupFrames);
        const renderStart = (frameOffset - warmupFrames) / sampleRate;
        const chunkStart = frameOffset / sampleRate;
        const chunkEnd = (frameOffset + frames) / sampleRate;
        const renderFrames = frames + warmupFrames;
        const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        if (!OfflineContext) throw new Error(t('exportUnsupported'));
        const context = new OfflineContext(2, renderFrames, sampleRate);
        const master = context.createDynamicsCompressor();
        master.threshold.value = -3;
        master.knee.value = 6;
        master.ratio.value = 12;
        master.connect(context.destination);
        state.tracks.forEach(clip => addClipToOfflineContext(context, clip, renderStart, chunkEnd, master));
        const rendered = await context.startRendering();
        const left = rendered.getChannelData(0).slice(warmupFrames, warmupFrames + frames);
        const right = rendered.getChannelData(1).slice(warmupFrames, warmupFrames + frames);
        await encoder.call('encode', {
          left: left.buffer,
          right: right.buffer
        }, [left.buffer, right.buffer]);
        $('#editorProgress').firstElementChild.style.width = `${Math.min(99, Math.round((frameOffset + frames) / totalFrames * 100))}%`;
      }
      const result = await encoder.call('finish');
      const blob = new Blob([result.buffer], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${t('mixName')}-${new Date().toISOString().slice(0, 10)}.mp3`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      $('#editorProgress').firstElementChild.style.width = '100%';
      setStatus(t('exportDone'), 'success');
    } catch (error) {
      setStatus(t('exportFailed', { message: error.message || String(error) }), 'error');
    } finally {
      encoder?.worker.terminate();
      state.busy = false;
      updateControls();
      setTimeout(() => { $('#editorProgress').hidden = true; }, 1200);
    }
  }

  function bindTimeline() {
    const viewport = $('#editorTimelineViewport');
    const lanes = $('#editorLanes');
    const ruler = $('#editorRuler');
    let drag = null;

    $('#editorTrackLabels').addEventListener('click', event => {
      const removeButton = event.target.closest('[data-remove-clip]');
      if (removeButton) {
        event.stopPropagation();
        removeClip(removeButton.dataset.removeClip);
        return;
      }
      const label = event.target.closest('[data-clip-id]');
      if (label) selectClip(label.dataset.clipId);
    });

    lanes.addEventListener('pointerdown', event => {
      const clipElement = event.target.closest('.editor-clip');
      if (!clipElement || event.button !== 0 || state.busy) return;
      const clip = state.tracks.find(item => item.id === clipElement.dataset.clipId);
      if (!clip) return;
      stopPreview(true);
      state.selectedId = clip.id;
      $$('.editor-clip', lanes).forEach(element => element.classList.toggle('selected', element === clipElement));
      $$('.editor-track-label').forEach(element => element.classList.toggle('selected', element.dataset.clipId === clip.id));
      renderInspector();
      updateControls();
      drag = {
        clip,
        element: clipElement,
        mode: event.target.closest('[data-trim]')?.dataset.trim || 'move',
        startX: event.clientX,
        position: clip.position,
        trimStart: clip.trimStart,
        trimEnd: clip.trimEnd,
        changed: false
      };
      lanes.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    lanes.addEventListener('pointermove', event => {
      if (!drag) return;
      const delta = (event.clientX - drag.startX) / state.zoom;
      if (Math.abs(delta) > 0.01 && !drag.changed) {
        saveHistory();
        drag.changed = true;
      }
      if (drag.mode === 'move') {
        setClipStart(drag.clip, drag.position + delta);
      } else if (drag.mode === 'start') {
        const nextStart = Math.max(0, Math.min(drag.trimEnd - minClipDuration, drag.trimStart + delta));
        drag.clip.position = Math.max(0, drag.position + nextStart - drag.trimStart);
        drag.clip.trimStart = nextStart;
      } else {
        drag.clip.trimEnd = Math.max(drag.trimStart + minClipDuration, Math.min(drag.clip.buffer.duration, drag.trimEnd + delta));
      }
      normalizeFades(drag.clip);
      const width = Math.max(minClipDuration * state.zoom, clipDuration(drag.clip) * state.zoom);
      drag.element.style.left = `${drag.clip.position * state.zoom}px`;
      drag.element.style.width = `${width}px`;
      $('#editorProjectMeta').textContent = t('clipCount', {
        count: state.tracks.length,
        duration: formatTime(projectDuration())
      });
      updatePlayhead();
    });

    lanes.addEventListener('pointerup', () => {
      if (!drag) return;
      const changed = drag.changed;
      drag = null;
      if (changed) {
        renderTracks();
        renderInspector();
      }
    });
    lanes.addEventListener('pointercancel', () => { drag = null; });
    lanes.addEventListener('keydown', event => {
      const handle = event.target.closest('.editor-trim-handle');
      if (!handle || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      const clipElement = handle.closest('.editor-clip');
      const clip = state.tracks.find(item => item.id === clipElement?.dataset.clipId);
      if (!clip) return;
      event.preventDefault();
      stopPreview(false);
      saveHistory();
      const mode = handle.dataset.trim;
      const direction = event.key === 'ArrowLeft' ? -1 : 1;
      const delta = event.shiftKey ? 1 : 0.1;
      if (mode === 'start') {
        const nextStart = event.key === 'Home' ? 0
          : event.key === 'End' ? clip.trimEnd - minClipDuration
            : Math.max(0, Math.min(clip.trimEnd - minClipDuration, clip.trimStart + direction * delta));
        clip.position = Math.max(0, clip.position + nextStart - clip.trimStart);
        clip.trimStart = nextStart;
      } else {
        clip.trimEnd = event.key === 'Home' ? clip.trimStart + minClipDuration
          : event.key === 'End' ? clip.buffer.duration
            : Math.max(clip.trimStart + minClipDuration, Math.min(clip.buffer.duration, clip.trimEnd + direction * delta));
      }
      normalizeFades(clip);
      renderTracks();
      const nextHandle = $(`.editor-clip[data-clip-id="${CSS.escape(clip.id)}"] [data-trim="${mode}"]`);
      nextHandle?.focus();
    });

    const movePlayhead = event => {
      if (event.target.closest('.editor-clip')) return;
      const rect = viewport.getBoundingClientRect();
      const time = Math.max(0, (event.clientX - rect.left + viewport.scrollLeft) / state.zoom);
      stopPreview(false);
      state.playhead = Math.min(time, projectDuration());
      updatePlayhead();
    };
    ruler.addEventListener('pointerdown', movePlayhead);
    lanes.addEventListener('pointerdown', event => {
      if (!event.target.closest('.editor-clip')) movePlayhead(event);
    });

    $('#editorZoom').addEventListener('input', event => {
      const oldZoom = state.zoom;
      const center = (viewport.scrollLeft + viewport.clientWidth / 2) / oldZoom;
      state.zoom = Number(event.target.value);
      renderTracks();
      viewport.scrollLeft = Math.max(0, center * state.zoom - viewport.clientWidth / 2);
    });
  }

  function bindInspector() {
    const controls = [
      ['editorGain', clip => { clip.gain = Number($('#editorGain').value) / 100; }],
      ['editorFadeIn', clip => { clip.fadeIn = Number($('#editorFadeIn').value); }],
      ['editorFadeOut', clip => { clip.fadeOut = Number($('#editorFadeOut').value); }]
    ];
    for (const [id, update] of controls) {
      const input = $(`#${id}`);
      let changed = false;
      input.addEventListener('input', () => {
        const clip = state.tracks.find(item => item.id === state.selectedId);
        if (!clip) return;
        if (!changed) {
          saveHistory();
          changed = true;
        }
        stopPreview(false);
        update(clip);
        renderInspector();
      });
      input.addEventListener('change', () => { changed = false; });
    }
  }

  function bind() {
    $('#editorImport').addEventListener('click', () => $('#editorFileInput').click());
    $('#editorChooseFiles').addEventListener('click', () => $('#editorFileInput').click());
    $('#editorDropZone').addEventListener('click', event => {
      if (!state.busy && !event.target.closest('button')) $('#editorFileInput').click();
    });
    $('#editorDropZone').addEventListener('dragover', event => {
      event.preventDefault();
      $('#editorDropZone').classList.add('drag');
    });
    $('#editorDropZone').addEventListener('dragleave', () => $('#editorDropZone').classList.remove('drag'));
    $('#editorDropZone').addEventListener('drop', event => {
      event.preventDefault();
      $('#editorDropZone').classList.remove('drag');
      importFiles(event.dataTransfer.files);
    });
    $('#editorFileInput').addEventListener('change', event => {
      const files = [...event.target.files];
      event.target.value = '';
      importFiles(files);
    });
    $('#editorPlay').addEventListener('click', togglePreview);
    $('#editorStop').addEventListener('click', () => {
      stopPreview(false);
      state.playhead = 0;
      updatePlayhead();
    });
    $('#editorSplit').addEventListener('click', splitSelectedClip);
    $('#editorDelete').addEventListener('click', () => removeClip(state.selectedId));
    $('#editorRemoveClip').addEventListener('click', () => removeClip(state.selectedId));
    $('#editorUndo').addEventListener('click', undo);
    $('#editorExport').addEventListener('click', exportMp3);
    bindTimeline();
    bindInspector();
  }

  window.addEventListener('arwave-language-changed', event => applyLanguage(event.detail?.language));
  bind();
  applyLanguage();
})();
