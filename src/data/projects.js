// Every project on the page comes from this list. To add one, copy a block, then put
// <id>-16.png and <id>-32.png in public/icons and a 4:3 screenshot in public/img/shots.
// Projects with a `hosted` block also get a column at the top of the page.

export const GITHUB = 'https://github.com/ToWXP'

export const projects = [
  {
    id: 'quiz-calc',
    name: 'USO Quiz',
    type: 'Exam training',
    address: 'uso.tovv.me',
    url: 'https://uso.tovv.me',
    source: `${GITHUB}/quiz-calc`,
    updated: '2026-12-24',
    language: 'Romanian',
    builtWith: 'React, Vite',
    screenshot: '/img/shots/quiz-calc.webp',
    summary:
      "Practice site for the operating systems section of AcadNet, Romania's applied informatics olympiad. Students in grades 11 and 12 answer Linux questions, sit timed mock tests and solve missions in a simulated terminal.",
    details: [
      '579 questions, by level, topic and type',
      'Nine Linux games, seven of them played in the browser',
      'A 16 chapter course with a quiz after each chapter',
    ],
    hosted: {
      heading: 'USO',
      tagline: 'Linux and operating systems',
      image: '/img/uso.webp',
    },
  },
  {
    id: 'retele-quiz',
    name: 'Rețele Quiz',
    type: 'Exam training',
    address: 'cisco.tovv.me',
    url: 'https://cisco.tovv.me',
    source: `${GITHUB}/retele-quiz`,
    updated: '2026-12-24',
    language: 'Romanian',
    builtWith: 'React, Vite, IOS simulator in JavaScript',
    screenshot: '/img/shots/retele-quiz.webp',
    summary:
      'Practice site for the networking section of AcadNet. Students take past papers against the clock and configure routers and switches in a Cisco IOS simulator that runs in the browser and grades the resulting network.',
    details: [
      '934 questions, 390 of them from past papers',
      '20 labs, graded on the state of the network',
      'Generated exercises for subnetting, VLSM and wildcards',
    ],
    hosted: {
      heading: 'Cisco',
      tagline: 'Networks, routing and switching',
      image: '/img/cisco.webp',
    },
  },
  {
    id: 'info-recap',
    name: 'BAC Informatică',
    type: 'Exam archive',
    address: 'info.tovv.me',
    url: 'https://info.tovv.me',
    source: `${GITHUB}/info-recap`,
    updated: '2026-12-24',
    language: 'Romanian',
    builtWith: 'React, Vite, Python',
    screenshot: '/img/shots/info-recap.webp',
    summary:
      "Past papers for the computer science exam of the BAC, Romania's high school leaving exam, in the C/C++ version. Students open a paper beside its marking scheme, tick off what they have solved and review by chapter.",
    details: [
      '78 exams from 2010 to 2026, with marking schemes',
      '16 review chapters with C++ code',
      'A table of how often each chapter comes up',
    ],
    hosted: {
      heading: 'Info',
      tagline: 'Computer science for the BAC',
      image: '/img/info.webp',
    },
  },
  {
    id: 'bacinfo',
    name: 'BAC Antrenament',
    type: 'Exam training',
    address: 'towxp.github.io/bacinfo',
    url: 'https://towxp.github.io/bacinfo/',
    source: `${GITHUB}/bacinfo`,
    updated: '2026-09-14',
    language: 'Romanian',
    builtWith: 'React, Vite',
    screenshot: '/img/shots/bacinfo.webp',
    summary:
      '52 official BAC computer science papers from 2021 to 2026, answered on the page. Multiple choice answers are marked as you go, with a running score out of 100.',
  },
  {
    id: 'calc-platform',
    name: 'USO Notes',
    type: 'Study notes',
    address: 'towxp.github.io/calc-platform',
    url: 'https://towxp.github.io/calc-platform/',
    source: `${GITHUB}/calc-platform`,
    updated: '2026-03-17',
    language: 'Romanian',
    builtWith: 'React, Vite',
    screenshot: '/img/shots/calc-platform.webp',
    summary:
      'Course notes on using operating systems, in 16 chapters from the Linux file system to embedded systems. Searchable by chapter or key term.',
  },
  {
    id: 'game-backlog',
    name: 'The Backlog',
    type: 'Web app',
    address: 'towxp.github.io/game-backlog',
    url: 'https://towxp.github.io/game-backlog/',
    source: `${GITHUB}/game-backlog`,
    updated: '2026-09-13',
    language: 'English',
    builtWith: 'React, Vite, RAWG API',
    screenshot: '/img/shots/game-backlog.webp',
    summary:
      'A bookshelf for a video game backlog. Each game is a book, shelved by status, with its cover and Metacritic score. Adding games needs a free RAWG API key.',
  },
  {
    id: 'pico8-games',
    name: 'PICO-8 Games',
    type: 'Games',
    address: 'towxp.github.io/pico8-games',
    url: 'https://towxp.github.io/pico8-games/',
    source: `${GITHUB}/pico8-games`,
    updated: '2026-09-09',
    language: 'English',
    builtWith: 'PICO-8',
    screenshot: '/img/shots/pico8-games.webp',
    summary:
      'Games made in PICO-8 that run in the browser. Currently one: a first person maze shooter with a minimap, locked doors and limited ammunition.',
  },
  {
    id: 'musictype',
    name: 'musictype',
    type: 'Web app',
    address: 'towxp.github.io/musictype',
    url: 'https://towxp.github.io/musictype/',
    source: `${GITHUB}/musictype`,
    updated: '2026-07-17',
    language: 'English',
    builtWith: 'HTML and JavaScript, one file',
    screenshot: '/img/shots/musictype.webp',
    summary:
      'A typing trainer that uses song lyrics you paste in yourself. It shows speed and accuracy as you type and charts your last 20 results for each song.',
  },
  {
    id: 'rk68-custom-software',
    name: 'RK68 Custom Control',
    type: 'Desktop utility',
    address: 'Source code only',
    url: null,
    source: `${GITHUB}/rk68-custom-software`,
    updated: '2026-04-15',
    language: 'English',
    builtWith: 'Electron, Node.js',
    screenshot: null,
    summary:
      'A Windows app that sets the colour of each key on an RK68 keyboard over USB. Unofficial, and only for the variant with USB ID 0c45:8008. Read the warning in the README first.',
  },
]
