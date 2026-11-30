ЛОКАЛЬНЫЙ САЙТ С АВТООБНОВЛЕНИЕМ

1. Распакуй ВСЮ папку архива в обычную доступную для записи папку.
2. Запусти SERVER.bat. Не запускай прямо внутри ZIP.
3. Откроется http://localhost:8080. Окно сервера оставь открытым.
4. GitHub проверяется раз в 5 секунд. Страница проверяет версию каждую секунду.

Нужны Windows PowerShell5.1 (обычно уже есть), интернет для обновлений и свободный порт8080. Node/Python не нужны. При недоступном GitHub работает последняя загруженная копия. Запрос обновления может кратковременно задержать ответы сайта. Публичный API GitHub имеет ограничения частоты: при их превышении сервер повторит попытку позже.

Источник: публичный репозиторий gymsas50-lgtm/coin-clicker, ветка main.
Для публикации: положить содержимое ЭТОЙ папки в корень репозитория. Сайт обязательно в site/index.html, остальные игровые ресурсы внутри site/. Пока эти файлы не опубликованы, загрузчик оставит встроенную стартовую страницу и покажет предупреждение.

Автоматически обновляется содержимое site/, а НЕ server.ps1 или SERVER.bat. Это позволяет не исполнять удалённо загружаемые скрипты Windows. Обновление самого загрузчика — отдельной загрузкой новой версии архива. Доверяй владельцу репозитория: его HTML/JS будет исполняться в браузере.

Страница перезагружается целиком: несохранённый прогресс игры пропадёт. Игры нужно проектировать с сохранением в localStorage. Сервер не сохраняет игру за неё. Все вкладки этого сайта с запущенным скриптом обновляются независимо.

Проверка на настоящем Windows здесь не выполнена. Если не стартует, пришли текст окна, включая ошибку порта/прав. Ключ доступа к GitHub был удалён при очистке, поэтому публикация из рабочего пространства ещё не настроена.

FAST UPDATES: public GitHub Atom feed is checked every5 seconds, browser every1 second. GitHub caching, throttling, network and download size can delay delivery. Not a guaranteed real-time push service. Replace server.ps1 and restart SERVER.bat once to enable this version.

SERVER SELF-UPDATE
Install the new SERVER.bat and server.ps1 together once. The fixed GitHub repository supplies server updates over HTTPS. A changed server.ps1 is staged as server.next.ps1; exit code42 tells SERVER.bat to save server.previous.ps1, replace the script and restart. The BAT file itself is not auto-updated. Close the server window to stop. Updates execute repository code with the launcher's Windows permissions (currently administrator); protect repository write access. A hash comparison detects changes but is not an independent code signature. Existing network sessions reconnect after a restart; in-memory presence is reset. Windows end-to-end testing is still required.

CROUCH / PRESENCE
Hold C to crouch. Movement slows, camera and collision height lower. Standing is blocked by a ceiling. Avatar uses smooth vertical compression (rig has no articulated knees).
Hidden tabs send an away marker and can remain present for up to24 hours without heartbeats; active disconnected sessions expire after60 seconds. Page exit sends a best-effort departure notice. Browser crashes, OS suspension, dropped requests or power loss cannot always be distinguished from a minimized tab. Stale away avatars may remain until expiry or server restart. This is not a guaranteed persistent account system.
