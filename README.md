# ARWAVE — музыка без границ | Music without boundaries

[Русский](#русский) · [English](#english)

## Русский

ARWAVE — музыкальный плеер для Windows и Android, который объединяет локальную музыку,
плейлисты и любимые треки в одном удобном приложении. Добавляй свою коллекцию,
настраивай звучание и внешний вид под себя. Android-версия доступна в виде APK;
версия для iOS находится в разработке.

> **Альфа-версия v1.0.0 Alpha.** Возможны ошибки и нестабильная работа.
> Если найдёшь баг или понадобится помощь, напиши разработчику в Discord:
> **den02110**.

### Скачать

Открой [последний релиз ARWAVE](https://github.com/yadaynpokoyu-oss/ARwave/releases/latest)
и скачай `ARWAVE.Setup.1.0.0-alpha.exe` для Windows или `ARWAVE-optimized.apk`
для Android. На Android открой APK и подтверди установку. Для Windows запусти
установщик и открой ARWAVE через ярлык. Node.js или дополнительные команды не нужны.
Если релиз ещё не опубликован, установщик появится здесь после его добавления.

### Бесплатный сайт проекта

Исходники лендинга находятся в `docs/`. Чтобы опубликовать его на GitHub Pages,
открой **Settings → Pages**, выбери **Deploy from a branch**, ветку `main` и папку
`/docs`, затем нажми **Save**. Адрес сайта будет
`https://yadaynpokoyu-oss.github.io/ARwave/`.

### Мобильная версия

Готовый APK для Android доступен в релизах. Для самостоятельной сборки Android
нужен Android Studio с Android SDK. Для сборки и запуска iOS-версии нужен Mac с
Xcode. Проекты Android и iOS входят в репозиторий. Для Android:

```sh
npm ci
npm run mobile:sync:android
npm run android:open
```

Для iOS на Mac выполни `npm run mobile:sync:ios`, затем `npm run ios:open`.

### Возможности

- Импорт локальных MP3, WAV, FLAC, M4A, OGG и AAC.
- Плейлисты, избранное, недавние треки и очередь воспроизведения.
- Перемотка, случайный порядок, повтор трека и повтор списка.
- Контекстное меню для переименования, избранного и управления плейлистом.
- Удаление трека из библиотеки без удаления исходного файла с компьютера.
- Sound+ с настройками скорости, баса, высоких частот и пространства.
- Темы и настройки интерфейса, включая положение и стиль навигации.
- Встроенные вкладки YouTube и SoundCloud.
- Discord Rich Presence показывает текущий трек, когда запущен Discord.

### Быстрый старт

1. Скачай и запусти установщик `ARWAVE Setup 1.0.0-alpha.exe`.
2. Заверши установку и открой ARWAVE через ярлык.
3. Нажми **Добавить музыку** и выбери аудиофайлы.
4. Нажми на трек, чтобы начать воспроизведение. Для дополнительных действий
   щёлкни по нему правой кнопкой мыши.
5. Создавай плейлисты и настраивай плеер во вкладке **Настройки**.

Локальная музыка хранится в библиотеке приложения. Удаление трека из библиотеки
не удаляет исходный файл с диска.

### Автор и связь

- Автор: **Fl1ntyyy1337**
- GitHub: [yadaynpokoyu-oss](https://github.com/yadaynpokoyu-oss)
- Discord для вопросов и сообщений об ошибках: **den02110**

### Лицензия

Условия использования материалов проекта указаны в [LICENSE](./LICENSE).

## English

ARWAVE is a Windows and Android music player that brings your local music, playlists, and
favorite tracks together in one convenient app. Add your collection and tailor
the sound and interface to your taste. The Android app is available as an APK;
the iOS version is in development.

> **Alpha release: v1.0.0 Alpha.** Bugs and instability are possible.
> For bug reports or help, contact the developer on Discord: **den02110**.

### Download

Visit the [latest ARWAVE release](https://github.com/yadaynpokoyu-oss/ARwave/releases/latest)
and download `ARWAVE.Setup.1.0.0-alpha.exe` for Windows or `ARWAVE-optimized.apk`
for Android. On Android, open the APK and confirm installation. On Windows, run
the installer and launch ARWAVE from its shortcut. No Node.js or command-line steps are needed.
If no release has been published yet, the installer will appear there once it is available.

### Free project website

The landing page source is in `docs/`. To publish it with GitHub Pages, open
**Settings → Pages**, choose **Deploy from a branch**, select branch `main` and
folder `/docs`, then click **Save**. The site URL will be
`https://yadaynpokoyu-oss.github.io/ARwave/`.

### Mobile app

The Android APK is available in the releases. Building Android requires Android
Studio and the Android SDK. Building and running the iOS app requires a Mac with
Xcode. Android and iOS project files are included in the repository. For Android:

```sh
npm ci
npm run mobile:sync:android
npm run android:open
```

For iOS on a Mac, run `npm run mobile:sync:ios`, then `npm run ios:open`.

### Features

- Import local MP3, WAV, FLAC, M4A, OGG, and AAC files.
- Playlists, favorites, recently played tracks, and a playback queue.
- Seek, shuffle, repeat a track, or repeat the playlist.
- A track context menu for renaming, favorites, and playlist management.
- Remove tracks from the library without deleting the original files from disk.
- Sound+ controls for playback speed, bass, treble, and spatial audio.
- Themes and interface settings, including navigation position and style.
- Built-in YouTube and SoundCloud tabs.
- Discord Rich Presence displays the current track while Discord is running.

### Getting started

1. Download and run `ARWAVE Setup 1.0.0-alpha.exe`.
2. Complete setup and launch ARWAVE from its shortcut.
3. Click **Add music** and select audio files to add them to your library.
4. Click a track to play it. Right-click a track for more actions.
5. Create playlists and customize the player in **Settings**.

Local music is stored in the app's library. Removing a track from the library
does not delete its original file from your computer.

### Author and contact

- Author: **Fl1ntyyy1337**
- GitHub: [yadaynpokoyu-oss](https://github.com/yadaynpokoyu-oss)
- Discord for questions and bug reports: **den02110**

### License

See [LICENSE](./LICENSE) for the project's license terms.
