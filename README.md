# OneRoom — WebRTC Interview (Electron + NSIS)

**Автор:** Байзырахманов Искак  
**Версия:** 1.0.0  
**Название приложения:** OneRoom

Десктопное приложение для видеособеседований один на один. Сделано на Electron, React, TypeScript и WebRTC из предыдущего учебного задания.

## Реализовано

- WebRTC (`RTCPeerConnection`) — аудио и видео между двумя участниками.
- Signaling: `wss://inai-col3.fishrungames.com/signaling/`.
- Обмен `offer`, `answer`, ICE-кандидатами; обработка `peer-left`.
- Включение и отключение камеры/микрофона, завершение звонка.
- Запрос разрешения на камеру и микрофон в Electron.
- NSIS-установщик для Windows x64 с собственным значком OneRoom.
- Автоматическая сборка и публикация установщика в **GitHub Releases**.
- Старый вариант для **GitHub Pages** сохранён в `.github/workflows/deploy.yml`.

## 1. Запуск локально

Нужны Node.js 22+ и npm. В терминале VS Code (Windows PowerShell):

```powershell
npm.cmd install
npm.cmd run desktop:dev
```

Команда запускает Vite, затем окно Electron. Нажмите **«Начать встречу»**, разрешите камеру и микрофон. На втором компьютере или в другом окне откройте сайт или приложение и тоже начните встречу.

Чтобы запускать прежнюю веб-версию без Electron:

```powershell
npm.cmd run dev
```

## 2. Собрать Windows NSIS установщик на своём компьютере

```powershell
npm.cmd run dist:win
```

После успешной сборки: `release/OneRoom-Setup-1.0.0-x64.exe`.

**Важно:** без сертификата кодовой подписи установщик может вызывать предупреждение Windows SmartScreen. Не обходите настройки безопасности; для официального распространения нужна подпись.

## 3. Загрузить проект в GitHub

Создайте репозиторий **webrtc-interview**, если его ещё нет, или используйте существующий репозиторий этого WebRTC-проекта.

Перед коммитом проверьте авторство (вместо примера укажите свои реальные имя и email, привязанный к GitHub):

```powershell
git config user.name "Байзырахманов Искак"
git config user.email "iskakbaizyrahmanov@gmail.com"
git config --get user.name
git config --get user.email
```

Если репозиторий новый:

```powershell
git init
git branch -M main
git remote add origin https://github.com/iskakbaizyrahmanov-ui/webrtc-interview.git
```

Если `origin` уже настроен, не добавляйте его повторно. Потом:

```powershell
git add -A
git commit -m "Package OneRoom WebRTC app with Electron and NSIS"
git push -u origin main
```

Если вы обновили уже существующий репозиторий с веткой main, достаточно `git push origin main`.

## 4. Выпустить .exe в GitHub Releases

В GitHub откройте репозиторий → **Settings → Actions → General → Workflow permissions** и проверьте, что workflow может записывать release assets. Workflow использует `permissions: contents: write`.

В терминале после успешного push:

```powershell
git tag v1.0.0
git push origin v1.0.0
```

Появится workflow **Build Windows NSIS and publish GitHub Release**. GitHub Actions запустится на Windows и разместит `OneRoom-Setup-1.0.0-x64.exe` в **Releases** автоматически.

Адрес раздела: https://github.com/iskakbaizyrahmanov-ui/webrtc-interview/releases

Также `.exe` появляется в **Actions → Artifacts** даже если workflow запущен вручную без тега (в этом случае Release не создаётся).

**Проверка авторства коммитов:**

```powershell
git log -5 --format="%h %an <%ae>"
```

Метаданные приложения `author` и `productName` находятся в `package.json` и `build`.

## 5. Проверка выполнения задания

1. Открыть `npm.cmd run desktop:dev` на Windows и проверить доступ камеры/микрофона.
2. Открыть два окна или второй компьютер, нажать «Начать встречу» в обоих, проверить двустороннюю связь.
3. Завершить звонок у одного участника и проверить реакцию другого.
4. Собрать NSIS через `npm.cmd run dist:win`, установить `.exe` и проверить звонок ещё раз.
5. Запушить `v1.0.0`, дождаться успешного Actions и убедиться, что `.exe` прикреплён к GitHub Release.

**Ограничения:** signaling-сервер допускает максимум двух подключённых; третий вытесняет первого. Прямой WebRTC может не установиться за некоторыми NAT/firewall без TURN-сервера (в задании TURN не указан). Сервер должен быть доступен онлайн.

## Технические замечания

- `electron/main.cjs` запускает Electron, блокирует произвольную навигацию и выдаёт разрешение на медиа только доверенному локальному окну приложения после подтверждения пользователя.
- `vite.config.ts` использует `base: './'`, чтобы ресурсы загружались и из `file://`, и с GitHub Pages.
- В Electron кнопка приглашения копирует ссылку на Releases, в браузере — текущую ссылку сайта.
- `node_modules/`, `dist/`, `release/` исключены из Git.
- Файлы `.exe` в этом архиве не включены: они создаются при сборке на Windows или GitHub Actions.
