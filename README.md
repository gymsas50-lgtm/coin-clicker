# Third-person player

Текущая версия: **0.3.8**.

Чистая сцена: неподвижный персонаж на пустой серой площадке, вид от третьего лица. ЛКМ с перетаскиванием вращает камеру, колесо меняет дистанцию. Игрок не ходит. Старые кубики, контейнер, физическая система и гравипушка удалены.

Сохранены server.js, server.ps1, START.bat, app-id arena-coin-clicker и обновления через /version.

Запуск: START.bat или `npm start`. Сборка: `npm run build`.

Версии: каждая часть — одна цифра, после 0.3.9 идёт 0.4.0.

## v0.3.9

Серый блочный персонаж в стиле R6 из шести частей: Head, Torso, Left/Right Arm и Left/Right Leg. Без волос, одежды, обуви и цветных деталей. Неподвижность и камера от третьего лица сохранены.

## v0.4.0

Голова персонажа стала объёмной, со скруглёнными углами и простым улыбающимся лицом. Серый цвет, шесть основных частей R6 и неподвижность сохранены.

## v0.4.1

Внизу по центру добавлена полупрозрачная чёрно-белая кнопка ROLL с тонкой светлой рамкой, размытием фона и состояниями наведения/нажатия. Кнопка пока только интерфейсная, без игровой механики.

## v0.4.2

ROLL выдаёт одну ауру по весам таблицы (сумма 96): Default 18, Common 12, Uncommon 11, Normal 10, Basic 9, Plain 8, Simple 7, Standard 6, Regular 5, Ordinary 4, Usual 3, Casual 2, Secret 1. Показываются результат, шанс и добавление в инвентарь. Инвентарь слева по центру, повторы суммируются, полученное сохраняется в localStorage браузера. Все 13 видов видны в списке с шансами и количеством, неполученные отмечены прочерком. Ауры пока без визуальных эффектов и экипировки.

## v0.4.3

Новые независимые шансы проверок по порядку аур: 1 in 2, 4, 6, 8, 10, 12, 15, 21, 26, 32, 45, 52, 64. Каждая проверка использует отдельное случайное число. При нескольких успехах выбирается самый редкий, при отсутствии успехов весь розыгрыш повторяется до результата. За ROLL выдаётся ровно одна аура. В интерфейсе 1 in N явно обозначает шанс проверки, не итоговую вероятность выдачи. Старый инвентарь сохранён.

## v0.4.4

ROLL длится 3 секунды: в центре экрана сменяются названия аур с постепенным замедлением. Полноразмерная заливка внутри кнопки убывает слева направо от 100% к 0%, повторный клик заблокирован. Ровно одна итоговая аура добавляется и сохраняется только после завершения анимации. Декоративная прокрутка не влияет на независимые проверки.

## v0.4.5

У надписей ролла убран фон, рамка, размытие и тень панели; сохранена тень текста для читаемости. Последняя прокручиваемая аура плавно исчезает в конце ролла, итоговая проявляется с мягким приближением и последовательным появлением деталей.

## v0.4.6

Интерфейс полностью на английском, включая подсказки, инвентарь, уведомления и aria-label. Во время прокрутки в центре остаются только названия аур, без заголовка, шанса и статуса. Итоговая аура по-прежнему плавно появляется после 3 с.

## v0.4.7

Итог ролла показывает только название и шанс в формате 1 in N. Заголовок и статус добавления скрыты. Для всех 13 аур назначены индивидуальные цвета названий, применённые в прокрутке, результате и полученных предметах инвентаря.

## v0.4.8

Один точный выбор из 1296 равновероятных билетов. Знаменатели для 13 аур: 2, 12, 12, 16, 18, 18, 27, 27, 36, 48, 81, 81, 81. Сумма вероятностей ровно 1, подписи 1 in N соответствуют итоговому выпадению. Независимые проверки и повторы удалены. Инвентарь хранится только в памяти страницы; прежний ключ localStorage удаляется при запуске, чтение/запись прогресса отключены.

## v0.4.9

По согласованию обозначения 1 in N теперь означают веса редкости, а не точную вероятность. Возвращён список знаменателей 2, 4, 6, 8, 10, 12, 15, 21, 26, 32, 45, 52, 64. Единственный выбор за клик: вес 1/N делится на общую сумму весов. Подсказка инвентаря поясняет нормализацию. Независимых проверок и повторов нет; сохранение остаётся отключённым.

## v0.5.0

Инвентарь по центру с Equip/Unequip для полученных аур; одновременно экипируется одна. Процедурные анимированные эффекты вокруг R6: цветные кольца, восходящие светящиеся частицы, орбитальные кристаллы и спирали у редких аур. Добавлены AUTO ROLL (три секунды ролл, пауза 1,1 с для результата) и счётчик завершённых роллов справа сверху. Отключение auto не отменяет текущий ролл, но останавливает последующие. Сохранения нет, счётчик и экипировка только в текущей сессии.

## v0.5.1

Все 13 аур получили разные формы и анимации: Default — белые искры; Common — листья; Uncommon — изумрудные ростки; Normal — голубые пузыри; Basic — молнии; Plain — туман; Simple — водяные ленты; Standard — рунический круг; Regular — аметистовые кристаллы; Ordinary — розовые крылья; Usual — пламя; Casual — золотой солнечный ореол; Secret — багровое затмение.

## v0.5.2

Для тестирования при запуске выдаётся по одной из всех 13 аур, без изменения счётчика роллов. Инвентарь заменён сеткой ячеек: индивидуальный значок, цветное название, редкость, количество и отметка EQUIPPED. Клик надевает/снимает ауру; показываются только полученные ауры и пустые ячейки. Сохранение по-прежнему выключено, тестовый набор доступен после перезапуска.

## v0.5.3

Ауры полностью переделаны на GPU-спрайты частиц: без объёмных колец, конусов, крыльев-мешей и кристаллов. Все 13 сохраняют уникальные траектории: светлячки, фонтан, морозные созвездия, электрические разряды, туман, водяные потоки, руны, вихрь, розовые крылья, пламя, солнечные лучи и затмение. Лицо игрока удалено, скруглённая голова оставлена. Пол получил процедурную текстуру травы.

## v0.5.4

Частиц каждой ауры стало ровно втрое больше (390–2100). Индивидуальный размер каждой частицы задаётся GPU-атрибутом: от 0,4 до 2,1 базового размера, с преобладанием мелких искр. Для каждого эффекта добавлена отдельная палитра из трёх сочетающихся цветов с промежуточными оттенками.

## v0.5.5

Интенсивность аур зависит от редкости 1 in N: обычные спокойнее, у редких больше частиц, выше яркость и диапазон размеров. Улучшены многопоточный аметистовый вихрь, огненные языки и корона затмения. Над персонажем появляется цветное название экипированной ауры и её редкость, надпись поворачивается к камере и исчезает при снятии.

## v0.5.6

В каждую ауру добавлен отдельный слой частиц, испускаемых поверхностями головы, туловища, рук и ног. У частиц индивидуальный срок жизни, плавное появление и затухание, отлёт по нормали тела, подъём и завихрение. Внешние узоры сохранены; всем частицам добавлено мягкое мерцание и изменение размера. Количество и разлёт эмиссии усиливаются с редкостью.

## v0.5.7

Изменена только Ordinary: розово-жемчужные крылья из девяти изогнутых потоков-перьев с плавным взмахом, опадающие лепестки и тонкий вихрь у ног. Больше частиц, более тонкий размер и обновлённая палитра исключительно для Ordinary. Шансы, прочие ауры и механика не изменены.

## v0.5.8

Плотность всех аур и эмиссии от тела увеличена втрое относительно 0.5.7. Добавлена оранжевая In-Dev с редкостью 1 in 16 (нормализованный вес 1/16), эффектом вращающегося каркаса из частиц и сканирующей полосой. In-Dev включена в случайный ролл и тестовую выдачу; теперь 14 аур.

## v0.5.9

Инвентарь без стаков: каждый экземпляр ауры имеет отдельный ID и собственную ячейку, повторы накапливаются отдельно. Счётчики ×N убраны. Экипируется конкретный экземпляр; выбор другой копии переводит экипировку на неё. Сетка расширяется по мере получения предметов.

## v0.6.0

Инвентарь стал широким прямоугольником (до 850×450), ячейки уменьшены до 118 пикселей по высоте, на компьютере семь колонок. Компактнее значки и подписи; адаптивно пять/четыре колонки на небольших экранах. Содержимое прокручивается внутри панели.

## v0.6.1

Инвентарь автоматически сортирует отдельные экземпляры от самых редких к обычным по знаменателю 1 in N. Новые выпадения сразу занимают нужное место. Копии сохраняют порядок получения и индивидуальную экипировку.

## v0.6.2

Переделана только In-Dev: два встречных янтарных потока, гексагональная печать из частиц, парящие голографические скобки и восходящие искры. Пока In-Dev надета, все шесть частей игрока получают пульсирующий оранжевый контур с лёгкой заливкой. При смене/снятии ауры highlight исчезает. Остальные ауры и шансы не изменены.

## v0.6.3

Добавлена ходьба WASD/стрелками относительно камеры со скоростью 3,4 м/с без ускорения по диагонали, плавный поворот и анимация рук/ног. Камера, тени и экипированная аура следуют за игроком. При открытии инвентаря, потере фокуса и скрытии вкладки ввод сбрасывается.

## v0.6.4

Солнечный ореол Casual и корона затмения Secret перенесены со стороны лица (локальная -Z) за спину (+Z). Эффекты остаются привязаны к направлению персонажа при ходьбе и поворотах. Остальные части аур не изменены.

## v0.6.5

Добавлена Lucky — 1 in 24 (нормализованный вес 1/24), зелёно-золотая аура с четырёхлистным клевером из частиц за спиной, восходящими искрами и круговоротом удачи у ног. Есть в случайном пуле, тестовой выдаче, отдельных ячейках инвентаря и сортировке редкости. Теперь 15 аур.

## v0.6.6

Тестовая выдача всех аур удалена: стартовый инвентарь пуст, получение только через ROLL. Ячейки уменьшены до 88 пикселей (9 колонок на компьютере); всегда отображаются минимум 36 ячеек, включая пустые. При заполнении добавляются новые пустые слоты. Сохранения нет.

## v0.6.7

Клик по ячейке выбирает экземпляр без экипировки и открывает правую панель информации внутри инвентаря: название, редкость и номер ролла получения. Отдельные кнопки Equip/Unequip и Delete. Удаление надетой копии снимает эффект; другие копии не затрагиваются, счётчик роллов не уменьшается.

## v0.6.8

Выделение текста интерфейса отключено. Панель информации об ауре перенесена налево внутри инвентаря. Добавлен прыжок на Space с гравитацией 17 м/с², начальной скоростью 5,8 м/с и приземлением на землю без двойного прыжка. При открытом инвентаре прыжок не запускается.

## v0.6.9

Травяная карта 100×100 м, от -50 до +50 по X/Z. Границы движения учитывают ширину персонажа; масштаб текстуры травы сохранён.

## v0.7.0

Вращение камеры с зажатой ЛКМ использует Pointer Lock: курсор фиксируется и не упирается в края экрана; отпускание/ESC возвращает мышь. Инвентарь разделён на Auras и Special. In-Dev отмечена как специальная, её копии объединены в стек с количеством; прочие ауры по-прежнему отдельные. Удаление из стека убирает один экземпляр. Добавлена цветная обводка всех занятых ячеек в соответствии с аурой/редкостью.

## v0.7.1

Системный курсор скрыт во всём интерфейсе и заменён белым игровым указателем с тёмной обводкой. При захвате мыши для камеры указатель заменяется маленьким прицелом в центре экрана. Обработаны уход мыши за окно, потеря фокуса и сенсорный ввод.

## v0.7.2

При зажатии мыши курсор остаётся в точке нажатия вместо центра экрана. Во время вращения камеры сохраняет форму стрелки и становится чёрным, при отпускании возвращается белый цвет. Системный курсор по-прежнему скрыт.

## v0.7.3

Отключены перебор кнопок через Tab/Shift+Tab, стандартные рамки focus/focus-visible и мобильная подсветка нажатия. Подсветка выбранного предмета, экипировки, вкладок и наведения мышью сохранена.

## v0.7.4

Проверка места нажатия курсора: фиксация и чёрный цвет включаются только по ЛКМ на игровом canvas, а не на кнопках, вкладках или панели инвентаря. При удержании кнопки интерфейса курсор свободно перемещается.

## v0.7.5

Реворк только Basic, Standard и Casual. Basic: ветвящиеся разряды из рук, заряд вокруг ладоней и импульсы вдоль тела. Standard: вращающаяся магическая печать за спиной, пересекающиеся треугольники и десять парящих рун. Casual: тройной солнечный нимб за спиной, 24 луча, корональные вспышки и золотой восходящий шлейф. Все элементы из частиц.

## v0.7.6

Частицы получили шесть GPU-форм: мягкая точка, пятиконечная звезда, ромб, крестообразный блик, вытянутая искра и квадрат. Свои смеси форм для каждой из 15 аур; размеры фигур увеличены для читаемости, ориентация индивидуальна. Количество, траектории и шанс выпадения сохранены.

## v0.7.7

Реворк только Basic и Secret. Basic: двойные ионные спирали от рук, разрывающиеся искровые шлейфы, импульсные волны у ног и вертикальные разряды. Secret: рваный багровый горизонт событий за спиной, наклонённый аккреционный поток и три кометы с хвостами. Обновлены палитры/смеси форм этих двух аур, больше частиц. Редкости и остальные ауры сохранены.

## v0.7.8

Временно включена тестовая выдача: при запуске по одной копии всех 15 аур, включая In-Dev во вкладке Special. Выдача не увеличивает число роллов, в информации отмечается Test grant. Сохранение отключено.

## v0.7.9

Реворк Regular: аметистовые ленты от рук, четыре огранённых созвездия у плеч, узор-цветок у ног и восходящие вихри. Дополнительные мотивы для спинных аур: Standard — печати у кистей, Ordinary — лепестки над землёй, Casual — нимб над головой, Secret — багровая энергия у ладоней, Lucky — клеверные искры вокруг рук. Всё из частиц, шансы не изменены.

## v0.8.0

Частицы у рук Basic, Regular, Standard, Secret и Lucky теперь используют реальные локальные трансформации рук, включая поворот и смещение во время анимации ходьбы. Эмиссия от поверхности рук у всех аур также привязана к текущей позе. Остальные частицы и спинные/напольные узоры не переносятся.

## v0.8.1

У Secret удалены эффекты у кистей и эмиссия с поверхности рук. Остальные части Secret и другие ауры не изменены.

## v0.8.2

Полный визуальный реворк только Secret: космическая корона с семью вершинами над головой, пять восходящих звёздных потоков, диагональные метеоры, трёхрукавная галактика у ног и спутники над плечами. Новая фиолетово-розово-ледяная палитра. Старый разлом, аккреционный диск и круговые кометы убраны. Частиц на руках нет; редкость 1 in 64 сохранена.

## v0.8.3

Добавлена Monster — 1 in 96 (нормализованный вес 1/96). Ядовито-зелёные и алые частицы без смешивания в грязный цвет: рога над головой, когтеобразные потоки от рук с привязкой к анимации, восходящие завихрения и вспышки у плеч. В пуле роллов и временной выдаче всех аур; сортируется как самая редкая. Всего 16 аур.

## v0.8.4

Каждый 10-й завершённый ролл (10,20,30...) получает удачу ×2: два нормализованных выбора, выдаётся один с большим знаменателем редкости. Индикатор прогресса/следующего бонуса у счётчика, подсветка бонусного ролла. На карте поставлена крафт-станция (-4,-5): верстак, наковальня, молоток, сундуки, светящаяся площадка и вывеска. Добавлена коллизия с верстаком. Рецепты и крафт пока не заданы.

## v0.8.5

Индикатор прогресса до бонуса ×2 перенесён из счётчика справа сверху непосредственно над кнопкой ROLL, с адаптивным выравниванием на мобильных экранах.

## v0.8.6

При подходе к станции в радиусе 3 м открывается GUI крафта. Рецепт Swift Glove: 3 Default + 2 Common + 1 Normal; проверка и расход атомарные. Если расходуется надетая копия, аура снимается. Перчатки добавляются в отдельный Equipment (кнопка под инвентарём), их можно надеть/снять; носится одна, бонусы копий не суммируются. +25% к скорости даёт длительность ролла 3000/1,25 = 2400 мс, работает в auto. Перчатка отображается на правой руке. GUI использует английский язык; сохранение по-прежнему выключено.

## v0.8.7

Вход по нику (3–20 букв/цифр/_/-), уникальному среди активных игроков сервера, без пароля и без регистрации. Ник отображается над головой. Мультиплеер через один общий Node.js сервер: сессии с приватными случайными токенами, синхронизация позиций/поворотов/позы рук и ног, прыжков, аур, перчаток и числа роллов. HTTP JSON snapshots примерно 8 раз/с с интерполяцией удалённых аватаров. До 32 игроков, отключившиеся удаляются по таймауту, при закрытии страницы — beacon. Попытки переподключения после сетевого сбоя/перезапуска.

Для совместной игры все открывают один и тот же адрес запущенного сервера (в локальной сети — IP хоста:3000). Отдельные локальные серверы не объединяются автоматически. Нужны обновлённые server.js и index.html; штатный server.ps1 продолжает обновлять оба. /version, app-id и START.bat сохранены. Ник — это отображаемое имя, не защищённая учётная запись. Инвентарь/крафт/роллы пока клиентские и не являются серверно-авторитетными; защиты от подмены игрового состояния нет. Сохранение прогресса отключено. Сохраняется только предпочтительный ник.

## v0.8.8

Removed temporary test aura grants: all players start with empty inventories and zero rolls. Nickname sprites now sit directly above the head at local Y=2.17 for both local and remote avatars, without aura-dependent upward offsets.

## v0.8.9

Smaller unoutlined nicknames with a second line showing completed Rolls. Local count updates on roll completion; remote counts use multiplayer snapshots. Tag textures redraw only when counts change.

## v0.9.0

Roll completion uses an independent timer as well as visual animation frames, with an exactly-once completion guard. Auto rolls continue when rendering pauses in background tabs. Browser throttling may slow timers; discarded/frozen tabs and closed browsers cannot run client-side rolls.

## v0.9.1

Auto Roll starts automatically on successful nickname login (can be disabled manually). All 16 auras now combine particles with distinct physical mesh ornaments: crystals, leaves, orbiting gems, hand gyros, coils, rune seal, shoulder shards, petal wings, crescents, sun rays, astral crown, developer cubes, clover and monster horns/claws. Hand objects follow animated arms. Secret retains no hand ornaments. Geometry/material cleanup on equip changes and multiplayer peer disposal.

## v0.9.2

Removed solid aura ornaments; particle effects retained. Camera orbits the head position. Aura name/chance is fixed immediately above nickname. Saved nicknames log in automatically; private per-tab sessions resume across reloads, disconnected players expire via heartbeat timeout. Inventory progress remains unsaved.

## v0.9.3

Camera orbit and pressed cursor now use held right mouse button instead of left. Suppress context menu on game canvas; left clicks remain available for UI.

## v0.9.4

Smooth frame-rate-independent damped camera zoom, normalized wheel units, unchanged 2.5–8 distance limits. HUD version now reads exactly in-dev v0.9.4; orbit hint corrected to RMB.

## v0.9.5

Local per-nickname progress saves: aura copies, roll count, equipped aura, gloves and equipped glove. Restored on login before auto roll starts; local browser storage only, not cross-device accounts. Craft station moved to (-22,0,-24). Grass replaced with green baseplate and 15,625 instanced raised circular studs.

## v0.9.6

Replaced raised stud geometry with a repeating painted stud texture on a single flat ground plane. No physical studs or displacement.

## v0.9.7

Movement increased to 4.5, darker flat stud texture. Added ogru (74) with black/navy full-body shroud, dense blue/black body-following particles and blue eyes. Append-only aura index 16, normalized pool and multiplayer support.

## v0.9.8

Rolled auras auto-equip if first discovered, rarer than the currently equipped aura, or no aura is worn. First discoveries equip even if less rare. Discovery history persists after deleting/crafting copies and is saved per nickname; legacy saves seed discoveries from existing items.

## v0.9.9

Removed auto-equip solely because no aura is worn. Only first discoveries or a drop rarer than a currently worn aura auto-equip; known drops leave an empty equipment slot empty.

## v1.0.0

White nicknames with a red [in-dev] suffix for acediadelay and sleeplesspossession (case-insensitive). Shared local/remote label rendering; other names unchanged. Cosmetic only, nickname login is not authenticated.

## v1.0.1

Lucky Glove recipe: 2 Lucky, 2 Standard, 5 Simple, 1 Common. Left-hand slot independent from Swift Glove; saves and remote visuals supported. +5% luck means a 5% chance per roll for one extra normalized draw, keeping rarer outcome, including tenth-roll bonuses. Copies do not stack.

## v1.0.2

Block duplicate glove crafts before consuming materials, show Already crafted. Append sleep (124): beveled extruded crescent above player and lavender full-body particles including animated limbs. Append time (199): large back clock and five orbiting miniature clocks with animated hands; blue-pink gradient particles emitted only from the head. Both included in normalized roll pool, saves and multiplayer.

## v1.0.3

Global progress reset: switch to save epoch v2 and remove all prior v1 nickname progress on client load. Aura inventory, equipment and rolls reset for everyone when the updated page loads. Nickname retained; new progress continues saving normally.

## v1.0.4

Standing visual rule: particle-only auras. Time clocks (rims, ticks, animated hands) and sleep crescent reconstructed as particle silhouettes. Removed solid celestial module and ogru body shells; ogru eyes now blue points.

## v1.0.5

All aura types now stack visually in inventory, including ordinary auras. One slot per type with quantity, equipped copy used as representative. Existing copies/saves and crafting counts retained; Delete ×1 removes only one copy and retains stack selection.

## v1.0.6

Sleep rework: filled particle crescent with rising lunar dust and curved orbit trail; moon orbits in world space and follows player with damped positional lag. Body particle allocation no longer selects only torso/one arm by modulo overlap; all six animated parts remain covered. Particle-only visuals.

## v1.0.7

Sleep moon is now a full particle sphere with animated purple/lavender colour shimmer. Preserves orbit, damped following, lunar dust and trail. No solid geometry.

## v1.0.8

Increased sleep particle budget (base 570 → 1140), densifying moon sphere, lunar trail and body effects; other auras unchanged.

## v1.0.9

Sleep moon orbit now rises and falls smoothly: center height 0.9–3.0 instead of hovering just overhead. Retains delayed follow, shimmer and particle trail.

## v1.1.0

Sleep lunar trail now samples actual historical moon world positions (2.6 seconds), including player motion, delayed following and vertical orbit. Interpolated path with widening dust and fading tail; no rigid attachment.

## v1.1.1

Sleep sphere now mixes volumetric interior particles with surface shell. Trail uses tangent-aligned layers: bright narrow core, lavender dust ribbon and wider purple twinkling sparks, softly twisted along the actual historical world trajectory with tapered fading.

## v1.1.2

Sleep moon restored to surface-only particle shell (no interior fill). Lunar plume widened approximately twofold, with thicker core and larger dust/spark particles.

## v1.1.3

Usual reworked as Crimson ember tempest: ember ground sigil, rising fire spirals, arm-following flames, shoulder arcs and drifting sparks. Every aura adds softly pulsing rarity-scaled coloured point lighting, lighting the avatar and ground; diffuse particle ground radiance except head-only time. No solid aura meshes.

## v1.1.4

Lucky visual rework: Emerald fortune. Particle-only heart-leaf clover ground seal, horseshoe crown, three orbiting coin charms, arm-following gold/emerald streams, rising sparks and a delicate floor ring. Richer particle budget. Rarity remains 24; no change to roll odds or glove bonuses.

## v1.1.5

Replaced controls hint above version with HH:MM world clock and DAY/DAWN/DUSK/NIGHT status. Smooth 20-minute day-night cycle changes sky, fog, ambient, directional lighting and exposure; night remains navigable and aura lights stand out. Absolute shared server time via multiplayer snapshots, no reset on reload.

## v1.1.6

Daytime (06:00–18:00) lasts 180 real seconds; nighttime (18:00–06:00) lasts 90 seconds. Full synchronized cycle 270 seconds, smooth lighting transitions retained.

## v1.1.7

Monster rework: Venom maw. Green/red particle-only breathing toothed maw behind shoulders, four rippling side tendrils, animated-arm claws, toxic ground veins, drifting venom and thorn crown. Keeps rarity 96, coloured lighting and full-body emissions.

## v1.1.8

Normalized R6 locomotion: distance-driven stride synchronized with 4.5 movement speed, actual displacement blending (no walking in place at blocked walls), stronger leg stride and softer arms, smoothed limb transitions, dedicated airborne pose and smooth landing recovery. Existing pose replication and arm particle attachments retained.

## v1.1.9

Corrected jump arm rotation sign: arms now reach forward toward avatar facing direction (-Z), not behind.

## v1.2.0

Shift toggles shoulder-camera pointer lock with centered dot and camera-facing avatar/strafe movement. Normal held RMB orbit retained. Escape, focus loss or UI opening releases shift lock; typing nicknames does not toggle it.

## v1.2.1

Crafting UI redesigned as wide translucent Workshop with side-by-side Swift/Lucky recipe cards (single column on mobile), bonuses, ingredient counts and craft buttons. Shared semi-transparent glass styling across inventory, equipment, login and HUD controls; readable opaque text and preserved selected/disabled states.

## v1.2.2

Multiplayer smoothing/performance: ~14Hz RTT-adjusted sequential sync, timestamped snapshot interpolation with 140ms buffer and capped 100ms extrapolation; interpolated limb poses. Remote auras use 24% particle budget, 30/15Hz effects updates by distance, 25m aura visibility and 10m light range. Remote mesh shadows disabled; own aura unchanged.

## v1.2.3

Restore full-quality remote auras, per-frame effects, original visibility range, coloured lights and avatar shadows. Keep network snapshot interpolation improvements; no remote visual quality reduction.

## v1.2.4

Shift Lock avatar rotation now instantly matches camera yaw, including mouse events, without angular damping. Normal non-lock turning remains smooth.

## v1.2.5

In-Dev visual rework: orange diagnostic scanning bands, drifting particle code rows, animated-arm wrist gyros, floor circuitry, glitched head brackets and rising sparks. Particle-only, retains Special stacking, rarity 16 and orange lighting.

## v1.2.6

Removed In-Dev angular four-track floor pattern entirely. Replaced with a soft circular particle band without spokes, corners or hooked paths.

## v1.2.7

In-Dev replaced with Azure genesis: blue/icy palette, tilted particle orbital streams, shoulder constellations, rising aurora, soft floor nebula, animated-arm pulses and head wisps. Removed diagnostic brackets/code/circuits. Blue inventory outline, label and emitted light. Existing In-Dev identity, saves, Special and rarity 16 retained. Particle-only.

## v1.2.8

Enlarged In-Dev outer effects: 1.6x horizontal spread, 1.3x vertical spread around torso. Hand pulses expand around arm anchors rather than drifting off the animated hands. Body emissions, name label and other auras unchanged.

## v1.2.9

Scale the entire In-Dev particle field, not only secondary motifs: additional 1.65x horizontal and 1.5x vertical scale, 1.3x particle size. Avatar and overhead label remain original size.

## v1.3.0

In-Dev: remove hand/wrist motifs and arm body emissions, replace wrist details with distant broad wisps; reduce body-attached particle alpha to 18%. Large external aura retained.

## v1.3.1

Time aura now follows a damped world-space positional and rotational anchor, so all clocks and particles smoothly catch up after player movement/turns. Increased Time particle base from 470 to 1550 (~3x total). No solid geometry; retains head-origin particles and gradient.

## v1.3.2

Time head emissions remain anchored to the head without positional/rotational follow lag; only clock details retain lag. Doubled In-Dev outer particle budget (850 to 1700).

## v1.3.3

Time: thicker particle clock rims (radial band + larger rim particles), body emissions distributed across torso, animated arms and legs, reduced head allocation and head opacity/size. Body follows player directly, only clocks lag.

## v1.3.4

Time miniature orbiting clocks now also spin independently around their own centers and turn in 3D, including rims/ticks/hands. Large rear clock stays stable; orbit and follow lag retained.

## v1.3.5

Halved visible particles in small orbiting Time clocks using a stable thinning mask. Large rear clock and body effects unchanged; small clock axial rotation retained.

## v1.3.6

Time hour-strike burst: each full revolution of the rear clock fast hand (2π/0.8 seconds) triggers a blue/pink radial particle explosion from the player. World-space origin, expanding sparks, gravity and 1.1s fade; uses previously thinned clock particles without increasing buffers.

## v1.3.7

Time strike burst: quarter of prior visible sparks, 0.32s duration (was 1.1s), outward speeds 8–16 instead of 1.5–4. Other aura elements unchanged.

## v1.3.8

Visibility optimization without reducing visual quality: enable frustum culling for particle clouds with conservative 12-unit bounds (including clocks, moon trails and burst); skip expensive per-particle CPU simulation outside camera frustum or hidden tabs while preserving clocks/follow anchors. Standard Three.js mesh frustum culling retained; network, avatar interpolation and auto roll stay active. Not occlusion culling through walls; nearby lights and shadow casters retained to avoid incorrect lighting.

## v1.3.9

Optimization pass without particle-count reductions: single RAF render instead of extra mouse-event renders; up-to-date camera frustum before effects; closed inventory skips DOM rebuilding; recipe refresh is event-driven rather than per-frame JSON counts; save writes debounced/deduplicated with pagehide/hidden flush; cached limb references and aura metadata; lazy offscreen remote aura construction; dynamic GPU buffer hints; early skip for invisible Time burst particles; static floor/station local matrices frozen. Preserves full visible aura quality, save epoch and existing gameplay.

## v1.4.0

In-Dev Prismatic genesis: continuous animated blue→cyan→pink gradient across particle field, matching evolving light. Keeps large scale, reduced body clutter, no hand motifs, Special status and rarity 16. Dynamic colour buffers only updated when visible.

## v1.4.1

Complete In-Dev redesign as Prismatic aurora: broad wavy curtains, floating faceted particle shards, diagonal comet streams and diffuse stardust. No rings or hand ornaments. External details use delayed world-space position and rotation; subtle body emissions stay attached. Animated blue/cyan/pink gradient, large scale and full particle budget retained.

## v1.4.2

In-Dev Crimson reverie: red droplet-shaped particles attached to torso/head/both animated arms and legs, no body inertia. New wide curved petal-blade forms, scarlet/white star-rain and low cloud with red-white animated gradient; external forms retain delayed follow. Particle-only, no solid geometry. Red HUD rarity colour/light, same Special identity and 16 rarity.

## v1.4.3

In-Dev external gradient changed from red/white to red/black, using normal alpha blending so dark particles remain visible. Red body droplets and external inertia unchanged; illumination remains red.

## v1.4.4

In-Dev external effects now translate rather than orbit: crossing curved wavefronts, launching comet wedges, falling rain, rolling ground mist and upward fanned jets. Each fades in/out over its travel lifecycle. Red-black palette, inertial external anchor and non-lagged red body droplets preserved. Removed rotating floor accents for this aura.

## v1.4.5

Monster Ravager rework: breathing shoulder spines, torn climbing venom sheets, animated-arm claw slashes, outward poison bursts and crawling ground fissures. Green/red, rarity 96. Secret Veil of the unknown rework: three jagged star-rifts, rising shards, diagonal meteor shower and folded stardust mist; violet/pink/ice palette, no hand effects, rarity 64. Both particle-only, saved aura identities unchanged.

## v1.4.6

In-Dev Crimson metamorphosis: travelling silk fans unfold and collapse, accelerating comet ribbons branch and flex, falling meteor flecks spread, rolling fog swells and fountain plumes open outward. Lifecycle-driven particle size/opacity with soft per-layer pulses. Keeps red-black gradient, external positional/rotational inertia, attached red body droplets, no rings and no solid objects.

## v1.4.7

In-Dev rebuilt as Scarlet thunder: branching particle lightning, pulsing suspended diamond fragments, ballistic discharge sparks, asymmetric broken ground fractures and a dark overhead storm cloud. Removes silk fans/comets/fountains. Red-black palette, particle-only geometry, external follow inertia and red attached body droplets retained.

## v1.4.8

In-Dev enlarged 1.55x horizontally / 1.3x vertically externally; body anchors unchanged. Expanded storm from 8 to 12 motifs with fast spark rain, travelling discharge slashes, rising lightning and floating ash. Particle base increased 1700→2400. Red-black colours/inertia retained, particle-only.

## v1.4.9

Round In-Dev outer storm into a filled ellipsoidal envelope: square-to-disc horizontal mapping and smoothly tapered top/bottom. Preserves red-black palette, particle budget, moving motifs, external inertia and attached body droplets.

## v1.5.0

In-Dev Crimson reactor redesign: a rotating red-black particle cube encloses the player; six independently moving/spinning smaller particle cubes sit inside, exchanging bright red branching lightning discharges and sparks. Soft synchronized discharge pulses every 2.4 seconds; red light responds. No solid aura meshes. Removed storm and oval-envelope designs; cube enclosure stays centered on player, attached red droplets retained.

## v1.5.1

Removed In-Dev outer cube entirely. Twelve independently spinning small particle cubes now float 2.05–2.45 units horizontally from player, connected by red discharges. Reassigned former outer-shell particles to miniature cube edges; body droplets unchanged.

## v1.5.2

In-Dev cubes discharge into random air targets every 0.6s, not into other cubes. Per-cube targets are picked once per strike, not jittered each frame; 0.24s soft discharge envelope and impact sparks. Added triangle shards, crescent flecks and hollow sparks to impact particle mix; attached red droplets unchanged.

## v1.5.3

In-Dev cubes now have independent staggered strike phases (slightly randomized offsets), each retaining 0.6s interval. Per-cube target refresh, lightning pulse, cube flash and impact sparks no longer synchronize; aura light uses averaged pulses.

## v1.5.4

Auto-equip correction: only genuinely undiscovered aura types auto-equip. Known drops never replace equipped aura, even if rarer than the currently worn one. Uses persisted discovery history plus current ownership check; legacy saves seed history from owned copies.

## v1.5.5

In-Dev cube field follows a damped world position and rotation, visibly trailing movement/turns and catching up. Cube discharges keep independent 0.6s cadence; red body droplets stay directly attached without inertia.

## v1.5.6

In-Dev lightning now uses continuous transparent energy ribbon VFX rather than discrete point dots: bright scarlet cores, feathered red halos, flowing shader pulses, crossed strips for visibility from any angle. One batched draw call for all twelve independently phased bolts. Cubes and spark shapes retained, random air targets every 0.6s and shared inertial anchor preserved. Energy strips are transparent effects, not solid props. Old lightning point calculations skipped.

## v1.5.7

In-Dev recoloured to animated orange-yellow gradients across cubes, body droplets, sparks, continuous energy bolts and lighting. Inventory/name colour updated. Geometry, inertia and independent 0.6s discharges unchanged.

## v1.5.8

Animated orange-yellow In-Dev overhead name via GPU sprite shader, keeping chance white. Inventory In-Dev cell has animated gradient fill/border/glow and gradient title; details title matches. Selection remains distinct. No per-frame canvas redraws.

## v1.5.9

acediadelay nickname suffix changed to [Developer] with an animated cyan/blue GPU gradient, nickname stays white and rolls remain unchanged. Shared local/remote label code. sleeplesspossession retains red [in-dev]. Cosmetic nickname badge only, no new permissions.

## v1.6.0

Exclusive Developer aura for acediadelay only: cyan/blue gradient energy wings, stellar crown, floating crystal silhouettes, comets and ground light waves, with external inertia and one batched continuous ribbon layer. Special tab, automatically granted once if absent, no roll count cost, saved and equippable. Zero RNG weight; ordinary pool and chances unchanged. Server rejects Developer aura replication for other session nicknames; client filters it from other players' saves. Current login remains nickname-only, so this is not secure account authentication. Gradient label and inventory cell.

## v1.6.1

Global player progress reset to epoch v3. Remove previous v1/v2 nickname saves on client startup; reset inventory, equipment, rolls and discovery history. Nickname retained and new progress continues saving. Developer entitlement still grants exclusive aura on login.

## v1.6.2

Top-right rolls counter replaced with live translucent server player list: nicknames, total rolls, descending ranking, self highlight, Developer/in-dev badges, online count, scrolling and collapse. Updates only when roster/counts change; local rolls update immediately and remote values come from sync. Existing internal roll-count DOM anchor retained hidden for compatibility.

## v1.6.3

Special auras cannot be deleted or consumed as crafting ingredients. Protected detail button and handler guard. RNG weights unchanged.

## v1.6.4

Minimal player board: only PLAYERS / ROLLS headers, nicknames and roll counts. Remove badges, YOU labels, ranks, player count and footer. RNG unchanged.

## v1.6.5

Rapid Glove: consume one Swift Glove, 3 Usual, 12 Simple and 3 Standard. Right-hand +45% roll speed (3/1.45 seconds), not additive with Swift. Equipped Swift upgrades in place. Compatible with Lucky Glove; saved/restored as Rapid. Duplicate crafting blocked.

## v1.6.6

New random auras: Speed (50), doll (159), ERROR (404). Speed monochrome full-body world-history afterimage; doll particle butterflies, flowers and pink-white hat; ERROR red glitch particles, transient ERROR 404 billboards and small reversible per-part positional jitter, never alters player movement. Multiplayer whitelist extended. Exclusive Developer excluded from roll previews regardless of array index. Normalized rarity-weight model retained.

## v1.6.7

Movement and jumping allowed while inventory, equipment or crafting is open. ERROR splits visual body meshes into offset glitch halves without moving Head camera anchor or actual body transforms. ERROR texts spawn stationary, flicker, stretch and distort; particles step at 12 Hz. Visual meshes and original materials restored on unequip.

## v1.6.8

ERROR overhead aura name/rarity label glitches in stepped position, rotation, opacity, scale and UV offset, without moving camera anchor.

## v1.6.9

ERROR nickname glitch locally and remotely with reset when removed. Red/black particles respawn across randomized positions at staggered 30 Hz; normal transparency ensures black remains visible.

## v1.7.0

ERROR particles now form an irregular soft ellipsoidal cloud with radial density falloff, uneven lobes and ground fade. Removed flat vertical spawn bounds and horizontal quantized slices; retained rapid red-black glitches.

## v1.7.1

ERROR and 404 spawn as separate text sprites, with independent lifetimes, positions and per-word glitch clocks.

## v1.7.2

ERROR black particles removed. Particle budget capped at 4200 at full quality; unchanged ticks skip resampling. New aura samplers bypass legacy body/switch calculations, reusing output object to avoid per-particle garbage allocations. Split body, independent ERROR/404 text and nickname glitches retained.

## v1.7.3

Faster ERROR glitch timing: overhead aura label and split body at 32 Hz; nickname at 34 Hz. Particle budget and camera anchor unchanged.

## v1.7.4

doll butterflies emit fading pink/blue sparkle trails sampled along their prior flight paths, reusing existing particles. Particle hat lowered onto head and tilted sideways with a subtle forward pitch.

## v1.7.5

doll butterflies: filled upper/lower wings with pale outlines, body/antennae details, smooth phased wing folding, banked flight and matching curved trails. Hat centered, reduced tilt and adjusted seating height.

## v1.7.6

doll butterfly effects strengthened: denser, larger, longer-lived pink/blue trails with white twinkles and gentle spiral spread. Particle budget unchanged.

## v1.7.7

doll: body-emitted five-petal flower particles without positional lag; butterflies and star trails have smoothed world-position and rotation inertia. Hat remains directly attached. Existing particle budget retained.

## v1.7.8

doll orbiting flowers now share butterfly inertia. Body flower particles enlarged and rendered with five rounded petals and golden centers, not pointed stars. Body emitters and hat still have no anchor lag.

## v1.7.9

doll butterflies gain 6500 dedicated wing particles at full quality; no increase to trails, flowers or hat. Dedicated particles follow original phased wing animation and butterfly inertia, in the same particle batch.

## v1.8.0

Optimize doll without particle reduction: per-butterfly animation frames shared by all wing particles, seed trigonometry cached, immutable hat samples cached, reusable flight helper and color palette cache. Full 28802-particle budget preserved. Deterministic old/new sample comparison matches exactly; headless CPU benchmark improved from approximately 16–19ms to 7ms per update (not an overall FPS claim).

## v1.8.1 — Aura Tree foundations

Shared-map personal gardens, one unique server-assigned slot per active session (32 slots, reused after departure). Tree in plot center displays equipped aura and original overhead name/rarity. Effects moved off avatars to stationary tree anchors, locally and remotely. Automatic rolling only; manual result UI hidden, inventory/crafting/progress retained. Session-based plots; inventory saves remain per nickname. Tree trunk collision; shared workshop retained. Body-shaped motifs in existing aura designs are not yet redrawn to match tree geometry.

## v1.8.2

Separate circular gardens distributed on two rings (radii 30/63) on an expanded 180×180 map. Branching trees with exposed roots and layered shaded crowns; curved stepping-stone paths, flower beds, shrubs, lanterns and stone rim. Repeated decorations instanced. All player progress reset to nickname save epoch v4 (v1–v3 removed on load); Developer entitlement retained. Server/client bounds and spawn locations updated together.

## v1.8.3 — tree-native aura redesign

All 23 auras now have dedicated tree-native VFX: root patterns, sap/trunk effects, canopy blossoms, orbiting motifs and distinct rare themes. No humanoid shell, clothes, gloves or doll hat in tree effects. Tree canopy tint follows selected aura. doll butterflies/flowering canopy, ERROR corruption/tree jitter, time clocks, sleep moon/history trail, In-Dev independent cubes/energy, Developer world-tree crown/crystals/ascending blue energy. Dedicated particle renderer uses one points batch (1200–6800 full-quality particles), capped 40 Hz and skips offscreen uploads. Names/odds, economy and saves unchanged.

## v1.8.4

Tree aura density increased to 2.1x prior budgets: 1.65x main motifs plus dedicated root veins, branch motes, canopy detail and falling accents. Tree-style-specific flowers/crystals/snow/glitch details. Login always places player 2.8 units in front of own tree, including session resumption; background reconnect preserves movement. Progress unchanged.

## v1.8.5

Tree particle projection scale increased 3x, minimum point footprint 2.5px, opacity boosted 15% with clamping. Particle count unchanged.

## v1.8.6 — ordinary aura full visual rework

All 21 non-Special auras receive new independently designed compositions and motion while retaining original themes: wishing leaves, firefly clusters, sap helix/fountains, frost branch fans, ion belts/forked strikes, inclined nebula arms, tidal root waves, runic tablets, faceted amethyst buds, rose petals, ember seams, solar halo, rift portals/meteors, luck fruits/clovers, venom hooks, midnight sigils, lunar dream threads, three orbital clocks, monochrome comet tracks, detailed butterfly orchard, broken data scans/brackets. In-Dev and Developer bypass the new sampler entirely; their visuals and budgets remain unchanged. Odds, economy, progress and Special protections unchanged.
