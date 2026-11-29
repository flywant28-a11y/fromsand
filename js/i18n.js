// One page, two languages. Russian is written in the HTML; English comes from
// this table, keyed by the Russian text. The language is picked from ?lang=,
// then the last choice, then the browser. The RU / EN switch in the nav saves
// the choice and reloads, so every animated text starts in the new language.

const EN = {
  // meta and labels
  'Экономическая стратегия: с нуля проектируй процессоры и видеочипы, собирай видеокарты, ноутбуки и телефоны и строй компанию.': 'A tycoon game: design your own CPUs and GPUs from scratch, build graphics cards, laptops and phones, and grow your company.',
  'Бесплатная экономическая стратегия: от гаража в 1971 году до своих процессоров, видеокарт и телефонов.': 'A free tycoon game: from a garage in 1971 to your own processors, graphics cards and phones.',
  'fromsand, на главную': 'fromsand, home',
  'Разделы': 'Sections',
  'Язык': 'Language',
  // hero
  'Теперь на английском. Бесплатно для macOS и Windows': 'Now in English. Free for macOS and Windows',
  'Экономическая стратегия, где ты начинаешь с гаража и паяльника, а дальше сам проектируешь процессоры и видеочипы, рисуешь им корпуса, собираешь из них видеокарты, ноутбуки и телефоны и обгоняешь гигантов.': 'A tycoon game where you start with a garage and a soldering iron, then design your own processors and GPUs, draw their packages, build graphics cards, laptops and phones from them, and beat the giants.',
  'Чипы из игры': 'Chips from the game',
  'Выбрать чип': 'Pick a chip',
  'Первый чип из гаража, 10 мкм': 'The first chip from the garage, 10 µm',
  'Процессор, 4 ядра, 45 нм': 'Processor, 4 cores, 45 nm',
  'Чип для телефона, 5 нм': 'Phone chip, 5 nm',
  'Видеокарта, 3 нм': 'Graphics card, 3 nm',
  'ИИ-ускоритель, 3 нм': 'AI accelerator, 3 nm',
  // how it's made
  'Как делают чип': 'How a chip is made',
  'Песок': 'Sand',
  'Всё начинается с обычного кварцевого песка.': 'It all starts with ordinary quartz sand.',
  'Слиток': 'Ingot',
  'Из расплава вытягивают кристалл чистого кремния.': 'A crystal of pure silicon is pulled from the melt.',
  'Пластина': 'Wafer',
  'Слиток режут на тонкие зеркальные пластины.': 'The ingot is sliced into thin mirror-like wafers.',
  'Литография': 'Lithography',
  'Светом через маску на пластину переносят схему.': 'Light through a mask prints the circuit onto the wafer.',
  'Нарезка': 'Dicing',
  'Пластину разрезают на сотни отдельных кристаллов.': 'The wafer is cut into hundreds of separate dies.',
  'Корпус': 'Package',
  'Кристалл ставят в корпус. Чип готов.': 'The die goes into a package. The chip is ready.',
  'Пауза': 'Pause',
  'Смотреть': 'Play',
  'Перемотка': 'Seek',
  // chapters
  'Что есть в игре': 'What is in the game',
  'Чипы': 'Chips',
  'Устройства': 'Devices',
  'Компания': 'Company',
  'Возьми комплектацию Base, Pro или Max и докрути сам: ядра, кэш, частота, техпроцесс от 10 мкм до 3 нм. Потом на тестовый стенд: тепловизор покажет, где чип греется и где он сбросит частоту.': 'Take the Base, Pro or Max preset and tune it yourself: cores, cache, clock, process nodes from 10 µm down to 3 nm. Then onto the test bench: a thermal camera shows where the chip runs hot and where it throttles.',
  'Скриншот: тестовый стенд с тепловизором': 'Screenshot: the test bench with a thermal camera',
  'Тестовый стенд': 'Test bench',
  'Тепловизор показывает нагрев ядер, справа частота и сравнение с чипами конкурентов': 'A thermal camera shows the cores heating up; clock speed and a comparison with rival chips on the right',
  'Крышка с ушами, «осьминог» с вырезами под конденсаторы, голый кристалл или чиплеты под стеклом. Металл, цвет текстолита, гравировка с твоим именем. С одной пластины выходит целая линейка 9, 7 и 5.': 'A lid with ears, an “octopus” with cut-outs for capacitors, a bare die or chiplets under glass. The metal, the PCB colour, an engraving with your name. One wafer yields a whole 9, 7 and 5 lineup.',
  'Скриншот: дизайн корпуса чипа': 'Screenshot: designing the chip package',
  'Конструктор, вкладка «Корпус»': 'Constructor, Package tab',
  'Процессор с крышкой-осьминогом, справа выбор крышки и металла': 'A processor with an octopus lid; lid and metal options on the right',
  'Видеокарты, ноутбуки, телефоны, планшеты и экраны для электрокаров. Ставь свой чип или купи чужой, собери кожух, вентиляторы и подсветку, покрась и выпусти партию. Десять готовых версий дизайна, от белого «Токио» до карбонового «Мумбаи», и восемь мировых рынков, у каждого свой вкус.': 'Graphics cards, laptops, phones, tablets and EV screens. Put in your own chip or buy a rival’s, build the shroud, fans and lighting, paint it and ship a batch. Ten ready-made design editions, from a white “Tokyo” to a carbon “Mumbai”, and eight world markets, each with its own taste.',
  'Скриншот: конструктор видеокарты': 'Screenshot: the graphics card constructor',
  'Устройства — видеокарта Volt 2, версия «Токио»': 'Devices: Volt 2 graphics card, Tokyo edition',
  'Белая видеокарта с тремя вентиляторами в ледяной подсветке, справа детали, версии дизайна и рынки': 'A white graphics card with three ice-lit fans; parts, design editions and markets on the right',
  'Нанимай людей и решай, кто чем занят. Бери контракты, держи цены против живых конкурентов, открывай новые направления и покупай свою фабрику. Три уровня сложности: на лёгкой больше денег и дешевле производство, сложная осталась экономикой версии 1.0.': 'Hire people and decide who does what. Take contracts, hold your prices against living rivals, open new lines and buy your own fab. Three difficulty levels: easy gives more cash and cheaper production, hard keeps the 1.0 economy.',
  'Скриншот: офис компании': 'Screenshot: the company office',
  'Офис — 2021 год': 'Office, 2021',
  'Офис компании в 3D посреди города, слева тёмный сайдбар': 'The company office in 3D in the middle of the city, a dark sidebar on the left',
  // numbers
  'Игра в цифрах': 'The game in numbers',
  'Год, с которого начинается история': 'The year the story begins',
  'Видов устройств: от видеокарты до экрана электрокара': 'Device types, from a graphics card to an EV screen',
  ' нм': ' nm',
  'Самый тонкий техпроцесс, до которого можно дойти': 'The finest process node you can reach',
  // download
  'Платформа': 'Platform',
  'Версия 1.2: история с 1971 года, конструктор процессоров и видеочипов, тестовый стенд, устройства в десяти версиях дизайна для восьми мировых рынков, три уровня сложности, русский и английский язык. Бесплатно.': 'Version 1.2: a story from 1971, a CPU and GPU constructor, a test bench, devices in ten design editions for eight world markets, three difficulty levels, English and Russian. Free.',
  'версия 1.2.1, 45 МБ, Windows 10 или 11, 64 бит': 'version 1.2.1, 45 MB, Windows 10 or 11, 64-bit',
  'версия 1.2.1, 64 МБ, macOS 11 и новее, Apple Silicon и Intel': 'version 1.2.1, 64 MB, macOS 11 or later, Apple Silicon and Intel',
  'Скачивание началось. Если не пошло, открой страницу релизов на GitHub.': 'The download has started. If it didn’t, open the releases page on GitHub.',
  'Скопировать': 'Copy',
  'Скопировано': 'Copied',
  'Выдели и скопируй': 'Select and copy',
  // install guide
  'Скачай fromsand-windows.zip': 'Download fromsand-windows.zip',
  'кнопкой слева. Файл весит 45 МБ.': 'with the button on the left. The file is 45 MB.',
  'Распакуй архив.': 'Unzip it.',
  'Правый клик → «Извлечь всё». Внутри один файл fromsand-windows.exe.': 'Right-click → Extract All. Inside is a single file, fromsand-windows.exe.',
  'Запусти fromsand-windows.exe.': 'Run fromsand-windows.exe.',
  'Windows покажет синее окно «Система Windows защитила ваш компьютер»: так бывает со всеми новыми играми без платной подписи.': 'Windows will show a blue “Windows protected your PC” window: this happens with every new game that has no paid signature.',
  'Система Windows защитила ваш компьютер': 'Windows protected your PC',
  'Подробнее': 'More info',
  'Выполнить в любом случае': 'Run anyway',
  'Нажми «Подробнее», затем «Выполнить в любом случае».': 'Click More info, then Run anyway.',
  'Играй.': 'Play.',
  'Обучение встретит тебя прямо в игре. Ярлык можно закрепить на панели задач.': 'The tutorial meets you right in the game. You can pin it to the taskbar.',
  'Дальше игра обновляется сама.': 'From then on the game updates itself.',
  'Когда выйдет новая версия, она предложит обновиться и заменит себя, сохранения останутся.': 'When a new version is out, it offers to update and replaces itself; your saves stay.',
  'Обновления и копии «fromsand 2», «fromsand 3»': 'Updates and copies like “fromsand 2”, “fromsand 3”',
  'С версии 1.2.1 игра обновляется сама и заменяет старую версию. Если копии уже накопились, запусти самую новую: она найдёт старые и предложит убрать их в Корзину. Сохранения при этом не пропадут.': 'Since 1.2.1 the game updates itself and replaces the old version. If copies have already piled up, open the newest one: it finds the old ones and offers to move them to the Trash. Your saves are kept.',
  'Скачай fromsand-mac.zip': 'Download fromsand-mac.zip',
  'кнопкой слева. Файл весит 64 МБ, Safari распакует его сам.': 'with the button on the left. The file is 64 MB; Safari unzips it for you.',
  'Перетащи fromsand': 'Drag fromsand',
  'в папку «Программы». Если там уже есть старая версия, нажми «Заменить», а не «Оставить обе».': 'into Applications. If an older version is already there, click Replace, not Keep Both.',
  'Открой fromsand.': 'Open fromsand.',
  'macOS покажет окно «Файл не был открыт»: игра пока не заверена Apple, это нормально. Нажми «Готово», не «В Корзину».': 'macOS will say the app was not opened: the game isn’t notarised by Apple yet, that’s normal. Click Done, not Move to Trash.',
  'Файл «fromsand» не был открыт': '“fromsand” Not Opened',
  'Переместить в Корзину': 'Move to Trash',
  'Готово': 'Done',
  'Разреши запуск один раз.': 'Allow it once.',
  '«Системные настройки» → «Конфиденциальность и безопасность», пролистай вниз до строки про fromsand и нажми «Всё равно открыть», затем введи пароль.': 'System Settings → Privacy & Security, scroll down to the line about fromsand, click Open Anyway and enter your password.',
  'Программа «fromsand» заблокирована…': '“fromsand” was blocked…',
  'Всё равно открыть': 'Open Anyway',
  'Или одной командой.': 'Or with one command.',
  'Открой Терминал и вставь:': 'Open Terminal and paste:',
  'Пишет, что приложение повреждено': 'It says the app is damaged',
  'Это та же защита macOS. Выполни команду из последнего шага: она снимает пометку «скачано из интернета».': 'That’s the same macOS protection. Run the command from the last step: it removes the “downloaded from the internet” flag.',
  'Игра не запускается или чёрный экран': 'The game won’t start or shows a black screen',
  'Нужна видеокарта с Metal (любой Mac с 2016 года) или Vulkan на Windows. Обнови драйвер видеокарты и запусти снова.': 'You need a GPU with Metal (any Mac from 2016 on) or Vulkan on Windows. Update your graphics driver and try again.',
  'Где мои сохранения': 'Where are my saves',
  'Игра сохраняется сама каждые 20 секунд и при выходе. macOS: ~/Library/Application Support/Godot/app_userdata/fromsand. Windows: %APPDATA%\\Godot\\app_userdata\\fromsand.': 'The game saves by itself every 20 seconds and on exit. macOS: ~/Library/Application Support/Godot/app_userdata/fromsand. Windows: %APPDATA%\\Godot\\app_userdata\\fromsand.',
  'Нужно: macOS 11 и новее или Windows 10/11 64 бит, 4 ГБ памяти, 200 МБ на диске.': 'Requires macOS 11 or later, or 64-bit Windows 10/11, 4 GB of RAM and 200 MB of disk space.',
  'Игра в разработке. Все компании и люди в игре вымышлены.': 'The game is in development. All companies and people in it are fictional.',
};

function pick() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'ru') return q;
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'en' || saved === 'ru') return saved;
  } catch { /* storage blocked */ }
  return /^(ru|uk|be|kk)\b/i.test(navigator.language || '') ? 'ru' : 'en';
}

export const lang = pick();

export function t(s) {
  return lang === 'en' ? (EN[s] ?? s) : s;
}

const ATTRS = ['aria-label', 'alt', 'title', 'data-suffix'];

function translatePage() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest('script, style, code') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const raw = n.nodeValue;
    const key = raw.replace(/\s+/g, ' ').trim();
    if (key && EN[key]) {
      const lead = raw.match(/^\s*/)[0] ? ' ' : '';
      const tail = raw.match(/\s*$/)[0] ? ' ' : '';
      n.nodeValue = lead + EN[key] + tail;
    }
  }
  for (const el of document.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(','))) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v && EN[v]) el.setAttribute(a, EN[v]);
    }
  }
  for (const m of document.querySelectorAll('meta[name="description"], meta[property="og:description"]')) {
    const v = m.getAttribute('content');
    if (EN[v]) m.setAttribute('content', EN[v]);
  }
}

export function initI18n() {
  document.documentElement.lang = lang;
  if (lang === 'en') translatePage();
  for (const b of document.querySelectorAll('.lang button')) {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    b.addEventListener('click', () => {
      if (b.dataset.lang === lang) return;
      try { localStorage.setItem('lang', b.dataset.lang); } catch { /* storage blocked */ }
      const url = new URL(location.href);
      url.searchParams.set('lang', b.dataset.lang);
      location.replace(url.toString());
    });
  }
}
