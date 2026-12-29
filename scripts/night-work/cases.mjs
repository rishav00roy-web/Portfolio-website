/*
 * Every case study on the night pages. Run `node scripts/night-work/build.mjs` after editing.
 *
 * Rules: plain words, only what the code or the live site shows, no invented results,
 * clients or quotes. Say so when something is a showcase, a concept or a demo.
 */

export const groups = [
  {
    id: 'client',
    title: 'Sites on their own domains',
    note: 'From booking a pickup to publishing the news.',
  },
  {
    id: 'preview',
    title: 'Working previews',
    note: 'Explore the builds. Public previews can change.',
  },
  {
    id: 'tool',
    title: 'Apps and tools',
    note: 'Software that takes a job off somebody’s hands.',
  },
  {
    id: 'show',
    title: 'Showcases and concepts',
    note: 'Built to try something out. Not client work.',
  },
];

const next = 'Next.js';
const ts = 'TypeScript';

export const cases = [
  {
    page: '../case-abondhu.html', // has its own model and demo, written by hand
    group: 'client',
    name: 'Abondhu',
    kind: 'Scrap pickup platform',
    light: '#ffdf9e',
    image: 'abondhu',
  },
  {
    page: '../case-arcaven.html', // has its own model and demo, written by hand
    group: 'client',
    name: 'Arcaven Solutions',
    kind: 'Customer support company',
    light: '#86c5ff',
    image: 'arcaven',
  },
  {
    slug: 'lios-lab',
    learned: 'A film is useful here because it shows the gap between clicking something and seeing the result. A visitor can judge the pacing before leaving the gallery.',
    group: 'client',
    name: 'LIOS Lab',
    kind: 'Design and engineering studio',
    light: '#e4e6ee',
    live: 'https://lioslab.org',
    image: 'lios',
    phone: true,
    stack: ['HTML', 'CSS', 'JavaScript', 'GSAP', 'Lenis'],
    lead: 'The studio’s own portfolio: a short film for every project, its services and how it works.',
    problem: [
      'A row of screenshots makes every studio look the same. These sites move, so a still picture leaves out most of what was made.',
    ],
    built: [
      'One long page that opens on the work. Each project plays as a short silent film of the real site being used. Services, process and contact follow.',
    ],
    choices: [
      [
        'One file, no build step',
        'The whole page is a single HTML file with its films and images beside it. It can be moved to any host in a minute.',
      ],
      [
        'Films instead of embeds',
        'Showing eight live sites inside a page would crawl. Short compressed clips show the same movement and load like pictures.',
      ],
    ],
  },
  {
    page: '../case-sj24.html', // has its own model and demo, written by hand
    group: 'client',
    name: 'Satyamev Jayate 24',
    kind: 'News site and newsroom',
    light: '#ff5a48',
    image: 'sj24',
  },
  {
    slug: 'spects',
    learned: 'A transaction number gives the organiser something to look up. The team’s entry can only be marked paid once a person has checked the bank record.',
    flow: ['Team entry', 'UPI reference', 'Bank check', 'Fee confirmed'],
    demo: 'fees',
    group: 'client',
    name: 'SPECTS',
    kind: 'Events and talent platform',
    light: '#5c86ff',
    live: 'https://spects.in',
    image: 'spects',
    phone: true,
    stack: ['PHP 8', 'MySQL', 'JavaScript', 'GSAP', 'Hostinger'],
    lead: 'Sardar Patel Events cum Talent Search in Patna: a Hindi and English site with team entries, fee payments and live scores.',
    problem: [
      'A tournament is run from the ground, by people holding phones. Entries, fees, fixtures and scores all change on the day, and visitors want them in Hindi as well as English.',
    ],
    built: [
      'Public pages for the league, rules, gallery, sponsors, talent search and volunteers, with forms for each. Behind them is an admin made for a phone: entries, fees, live score, fixtures, teams, news, gallery, a fan vote and QR codes.',
    ],
    choices: [
      [
        'Plain PHP, on purpose',
        'It runs on ordinary shared hosting. A push to the main branch is live in about a minute, with nothing to build and no second server to look after.',
      ],
      [
        'Payments without a gateway',
        'A team pays by UPI and enters the transaction number with its entry number. The organisers get a message, check their bank app and mark it as paid.',
      ],
      [
        'Counting visitors without following them',
        'The visitor count uses no cookies. A visitor is a code that changes every day, so nobody can be traced from one day to the next.',
      ],
      [
        'Quietly turning bots away',
        'A hidden field, a check on how fast a form was filled in, and limits on repeat tries keep junk out without a puzzle for real people.',
      ],
    ],
  },
  {
    slug: 'radha-krishna-prem-mandir',
    group: 'client',
    name: 'Shri Shri Radha Krishna Prem Mandir',
    kind: 'Temple project site',
    light: '#ffc06a',
    live: 'https://rkpm.org',
    image: 'rkpm',
    phone: true,
    stack: ['Next.js 15', ts, 'Tailwind CSS', 'GSAP', 'Lenis'],
    lead: 'The site for a proposed temple at Dorikamari Gaon near Jorhat, in English, Assamese and Hindi.',
    problem: [
      'The temple has not been built yet. The site has to make people care about it and invite them to give, without ever suggesting that something exists when it is still a plan.',
    ],
    built: [
      'Pages for the temple, its architecture, the master plan, the journey so far, the environment around it, founding members and donations, each in three languages. Light moves through the opening painting as you scroll.',
    ],
    choices: [
      [
        'Honesty as a feature',
        'Every facility carries a “proposed” label until that changes. A milestone cannot be marked complete in the content without a verified flag and a date. Stock photos say that they are not of this temple.',
      ],
      [
        'Donations without taking money',
        'The form collects the amount, purpose and contact details and hands them to the foundation by email or WhatsApp. They finish it in person. No card details ever pass through the site.',
      ],
      [
        'Three languages, one structure',
        'All page text lives in three matching dictionaries, so a missing line shows up while building, not in front of a visitor.',
      ],
    ],
  },
  {
    slug: 'iskul-india',
    learned: 'The most useful place to explain a mistake is beside the answer that needs changing. That matters even more on a phone, where the rest of the form may be several screens away.',
    group: 'client',
    name: 'Iskul India',
    kind: 'Education showcase',
    light: '#7fa6ff',
    live: 'https://iskulindia.org',
    image: 'iskul',
    phone: true,
    stack: [next, 'React', ts, 'Static export'],
    lead: 'Schools, skills labs and smart farming in one place, with registration for institutions, teachers and students.',
    problem: [
      'Iskul India speaks to school heads, teachers, parents and students at once. The site had to explain a broad programme calmly and get each person to the right form.',
    ],
    built: [
      'Seventeen pages as plain, fast files: what Iskul does, its projects, news, a gallery and an enrol menu that splits into institution, teacher and student.',
    ],
    choices: [
      [
        'Accessibility checked on every page',
        'All 17 pages were run through an automated WCAG 2.2 AA audit at phone and desktop sizes until nothing was left to fix.',
      ],
      [
        'Forms that help you finish',
        'If something is missing, a summary at the top links straight to each field. Touch targets are large, and the keyboard never gets lost inside the menu.',
      ],
      [
        'Almost no motion',
        'Only the opening moves. Nothing else on these pages needed it, so no animation library is loaded.',
      ],
    ],
  },
  {
    slug: 'vamshaa',
    learned: 'A repeated page structure lets the differences between the programmes stand out. The icon and the first paragraph do that work before anyone starts reading the details.',
    group: 'client',
    name: 'Vamshaa',
    kind: 'Agrotech foundation',
    light: '#6fdc7c',
    live: 'https://vamshaa.org',
    image: 'vamshaa',
    phone: true,
    stack: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'GSAP', 'Lenis'],
    lead: 'Ten pages for a foundation whose bamboo and waste work gives villages a living.',
    problem: [
      'The foundation’s story was in one long written profile. Partners and officials needed to find one part of it quickly: the bamboo work, the waste work, the research or the way to join in.',
    ],
    built: [
      'A ten-page site with a film at the top and a page for each strand of the work, written from the foundation’s own profile.',
    ],
    choices: [
      [
        'A site generator small enough to read',
        'All the words sit in one file and the templates in another. One command writes ten finished pages. There is no framework to keep updated.',
      ],
      [
        'Built to be found',
        'Each page gets its own title, description, sharing card and structured data from one table. The sitemap is written in the same step, so it is never out of date.',
      ],
      ['Icons that belong', 'No icon set had the right bamboo, so three were drawn to match the rest.'],
    ],
  },
  {
    slug: 'gramya-sarvodaya',
    learned: 'A quiet programme page needs to say what’s missing. Otherwise someone looking for an update has no way to tell whether the page finished loading.',
    group: 'client',
    name: 'Gramya Sarvodaya',
    kind: 'Rural development foundation',
    light: '#7bd48e',
    live: 'https://gramyasarvodaya.org',
    image: 'gramya',
    phone: true,
    stack: [next, ts, 'Convex', 'GSAP', 'Lenis'],
    lead: 'Strong villages, a prosperous nation: the foundation’s twelve programmes, its approach and the ways to get involved.',
    problem: [
      'A young foundation has plenty of plans and not many photographs or results yet. The site had to look established without pretending, and let the team add news as it happens.',
    ],
    built: [
      'A page for each of the twelve programmes, plus the foundation’s approach, impact, resources and ways to help. Visitors can make an account. The foundation’s admins publish news, photos and documents from their own page and see who has joined.',
    ],
    choices: [
      [
        'Fast pages, live accounts',
        'The site itself is a set of static files. Only sign-in and publishing talk to a server, so a visitor on a slow connection is never waiting for a database.',
      ],
      [
        'No passwords',
        'Members sign in with a six-digit code sent by email. There is nothing to forget and no password to leak.',
      ],
      [
        'Empty pages that say so',
        'Where there is nothing to report yet, the page says that. It does not fill the gap with made-up numbers.',
      ],
    ],
  },
  {
    slug: 'jdu-assam',
    learned: 'The map and the figures have different jobs. A reader can locate their district at a glance, then follow a source to check a number.',
    group: 'client',
    name: 'JD(U) Assam',
    kind: 'Political party site',
    light: '#59c98c',
    live: 'https://jduassam.org',
    image: 'jdu',
    phone: true,
    stack: ['HTML', 'CSS', 'JavaScript'],
    lead: 'The Assam unit of Janata Dal (United): its history, sourced figures, a district map and a membership form.',
    problem: [
      'A party site is read closely by people who would like to find a mistake. It also has to work in three languages and be easy for the office to correct.',
    ],
    built: [
      'One page in English, Hindi and Assamese. It covers the party’s history and vision, a district map of Assam to explore, press releases, a form to join, and a searchable list of the party’s 85 members of the Bihar assembly.',
    ],
    choices: [
      [
        'No number without a source',
        'Every figure is stored with its date and a link to where it came from, and both are shown on the page.',
      ],
      [
        'Three languages in one place',
        'Each line of text has its three versions under one name. The visitor’s choice is remembered.',
      ],
      ['Nothing to install', 'It is a single page with no build step, so an update is one edit to one file.'],
    ],
  },
  {
    slug: 'pheonix',
    group: 'client',
    name: 'Pheonix',
    kind: 'Streetwear shop, design ready',
    light: '#ff8a5c',
    live: 'https://pheonix-ashy.vercel.app',
    image: 'pheonix',
    phone: true,
    stack: ['React 19', ts, 'Vite', 'Tailwind CSS', 'GSAP', 'Lenis'],
    lead: 'A streetwear shop for rapper AJ Shield. The design is ready and the shop itself is still in progress.',
    problem: [
      'People find the shop through the artist, not through a search for shirts. The site had to feel like her world first and still make buying simple.',
    ],
    built: [
      'A dark, phone-first shop with a page for each piece and a bag that slides in from the side. Each piece is numbered, like a print: No. 1 of 60.',
      'Then there’s AJ’s own page. Her story, ten looks that bend past like a strip of film, and six songs on a tape you can play.',
    ],
    choices: [
      [
        'A working tape deck',
        'The player is a cassette with real controls: play, back, volume, a track list and captions printed under the deck. Each song starts at the part worth hearing.',
      ],
      [
        'Checkout by WhatsApp',
        'The bag writes the full order as a message with a reference and a total, and the customer sends it. For a small label it is simpler to run than a payment system, and it opens a conversation.',
      ],
      ['Made for a thumb', 'The menu sits in a dock at the bottom of the screen, where a hand already is.'],
    ],
  },
  {
    page: '../case-tea.html', // has its own model and demo, written by hand
    group: 'client',
    name: 'Tea Country Holidays',
    kind: 'Travel site and admin',
    light: '#35c9cf',
    image: 'tea',
  },
  {
    page: '../case-iq.html', // has its own model and demo, written by hand
    group: 'client',
    name: 'IQ Iron Fitness',
    kind: 'Gym register that works offline',
    light: '#c9a45c',
    image: 'iq',
  },
  {
    slug: 'ggf-studios',
    group: 'client',
    name: 'GGF Studios',
    kind: 'Rural cinema network',
    light: '#ffb052',
    live: 'https://ggfsite.vercel.app',
    image: 'ggf',
    phone: true,
    stack: ['Next.js 16', ts, 'Tailwind CSS', 'GSAP'],
    lead: 'Licensed films, shown in village halls across Assam by local partners.',
    problem: [
      'The network was only starting, so there were no halls to photograph and no season to announce. The site needed to win over local partners and film producers with an idea.',
    ],
    built: [
      'A home page that tells the story from projector to village hall, with separate pages for cinema partners, producers and screenings. Each has its own enquiry form.',
    ],
    choices: [
      [
        'Drawings that paint themselves',
        'Each ink drawing is split into its lines and its wash. The lines arrive first and the grey follows, the way a brush would do it.',
      ],
      [
        'A storyboard you walk through',
        'On a computer the four steps slide past as one strip. On a phone they become a simple stack.',
      ],
      [
        'No borrowed glamour',
        'There are no film posters they do not own, no invented venues and no made-up audience numbers. The schedule says that the first season is coming.',
      ],
    ],
  },
  {
    slug: 'agrikul',
    group: 'client',
    name: 'Agrikul',
    kind: 'Farm training platform',
    light: '#8fd06a',
    live: 'https://iskul-agri-innovation.vercel.app',
    image: 'agrikul',
    phone: true,
    stack: [next, ts, 'MySQL', 'GSAP', 'Groq'],
    lead: 'The farming arm of Iskul India: students learn to grow, tend a kitchen garden at home and earn while they study.',
    problem: [
      'The idea has several parts and several kinds of partner: schools, students, trainers, farmers and investors. Each one needs a different explanation, and some of it involves money or children under 18, so the wording has to be careful.',
    ],
    built: [
      'Pages for the three programmes, the ten-step kitchen garden, the buy-back scheme and each kind of partner, with a registration form for each. Behind them is an admin area for schools, teachers and students, and an assistant that answers questions about the programme.',
    ],
    choices: [
      [
        'Personal details locked away',
        'Answers and uploaded documents are encrypted before they are stored. The key exists only on the server.',
      ],
      [
        'Promises kept in check',
        'The buy-back and investment pages say plainly that no purchase or return is guaranteed. That notice is one shared block, so no page can forget it.',
      ],
      [
        'Consent by age',
        'The student form asks whether the student is under 18, and asks for a guardian’s consent when they are.',
      ],
      [
        'An assistant with limits',
        'It answers from the site’s own facts, and has caps on length and on questions per visitor, so nobody can run up a bill.',
      ],
    ],
  },
  {
    slug: 'infinity-greens',
    group: 'client',
    name: 'Infinity Greens',
    kind: 'Microgreens farm',
    light: '#5fd46a',
    live: 'https://microgreens-site.vercel.app',
    image: 'greens',
    phone: true,
    stack: [next, ts, 'Tailwind CSS', 'Motion', 'Lenis'],
    lead: 'A family-founded vertical farm in Surrey, BC: its products, recipes and story.',
    problem: [
      'The farm’s old site sat on a landscaping template. Its testimonials were placeholder text, its counters were made up and its team photos were stock. The real business was hidden underneath.',
    ],
    built: [
      'A new site with the products, mixes, recipes, a blog and the people behind the farm. Everything on it comes from the business. The template’s filler was left out, and the content file notes what was dropped and why.',
    ],
    choices: [
      [
        'One idea for the produce',
        'Every product was photographed on white. Instead of hiding that, each one sits on a white card with a green bar of light along the top, like a seed tray under a grow lamp.',
      ],
      [
        'Colours taken from the logo',
        'The greens are sampled from the farm’s own mark, and the dark text carries a little of the same green.',
      ],
      [
        'No stock faces',
        'The team page shows names set large. A stranger’s photo beside a real person’s name is worse than no photo.',
      ],
    ],
  },
  {
    slug: 'truwest-mortgage',
    group: 'client',
    name: 'TruWest Mortgage',
    kind: 'Mortgage broker',
    light: '#ffe3b8',
    live: 'https://truwest-company-page.vercel.app',
    image: 'truwest',
    phone: true,
    stack: ['Next.js 16', ts, 'Tailwind CSS'],
    lead: 'A lead site for a broker in British Columbia and Alberta who works with people the banks find complicated.',
    problem: [
      'Self-employed borrowers and investors often get turned down because their tax returns do not tell the whole story. They search for help in their own city, usually with a number in mind.',
    ],
    built: [
      'Guides for each kind of borrower, a set of mortgage calculators, pages for 30 cities and a three-step form that asks just enough to start a useful call.',
    ],
    choices: [
      [
        'Calculators that follow the real rules',
        'The affordability tool uses the ratios Canadian lenders use and tests the borrower at a higher rate, as they do. When the numbers do not work, it says so.',
      ],
      [
        'City pages that differ',
        'Five main cities have hand-written pages. The others share a template that knows its province, down to whether a property transfer tax applies.',
      ],
      [
        'Links that survive a phone keyboard',
        'Phones like to capitalise the first letter of an address, which used to end on an error page. Those links now go where they should.',
      ],
    ],
  },
  {
    slug: 'green-tech-academy',
    learned: 'A course enquiry is easier to answer when the first message already names the course. That also saves a student from retyping it on a phone.',
    group: 'client',
    name: 'Green Tech Academy',
    kind: 'Skills institute',
    light: '#58c46b',
    live: 'https://greenac.vercel.app',
    image: 'green-tech',
    phone: true,
    stack: ['HTML', 'CSS', 'JavaScript'],
    lead: 'A site for a skill development institute in Jorhat, with its courses and a quick way to ask about them.',
    problem: [
      'Someone choosing a course wants to know what is taught, how long it takes and who to ask. The institute wanted those questions to land where it already answers them.',
    ],
    built: [
      'One page with a course list you can filter, the institute’s details and an enquiry form. The course list on the page is a sample and is labelled as one until the institute sends the final version.',
    ],
    choices: [
      [
        'Enquiries go to WhatsApp',
        'The form writes the message and the visitor presses send. There is no server to maintain and no inbox to forget.',
      ],
      [
        'Courses anyone can edit',
        'Each course is one short line in the file: name, subject, what you learn, how long. Adding one takes a minute.',
      ],
    ],
  },
  {
    slug: 'record-book-of-india',
    group: 'client',
    name: 'Record Book of India',
    kind: 'Records and registration',
    light: '#ffc43d',
    live: 'https://record-book-event-site.vercel.app',
    image: 'record-book',
    phone: true,
    stack: ['HTML', 'CSS', 'JavaScript', 'GSAP'],
    lead: 'A site where people register a sports, fitness or skill record.',
    problem: [
      'Someone with a record to claim wants to know if it counts and how to apply. Most of them will be on a phone, and most will feel more at home on WhatsApp than in a web form.',
    ],
    built: [
      'Three pages: the home page, the record categories and a registration page with answers to common questions. A board on the home page flips through the categories like a railway departures sign.',
    ],
    choices: [
      [
        'Each category starts its own conversation',
        'The button beside a category opens WhatsApp with that category already filled in, so the first message is a useful one.',
      ],
      [
        'Nothing to maintain',
        'Three plain pages and no server. The registration form checks what was typed, writes it out as a message and leaves the sending to the visitor.',
      ],
    ],
  },
  {
    slug: 'dr-laaraa-dutta',
    group: 'client',
    name: 'Dr. Laaraa Dutta',
    kind: 'Veterinarian and marketer',
    light: '#d98a5b',
    live: 'https://dr-laaraa-dutta-portfolio.vercel.app',
    image: 'laaraa',
    phone: true,
    stack: ['Next.js 16', 'React 19', 'Motion', 'CSS'],
    lead: 'A site for a vet who markets animal-health products, aimed at buyers in the United States.',
    problem: [
      'She is both a practising vet and a marketer, and that is the point of hiring her. A normal CV page buries it. A buyer needs to see her specialism, probiotics and alternatives to antibiotic growth promoters, in the first few seconds.',
    ],
    built: [
      'One page that leads with the specialism, then the species she works with, her services, her record and her own brand, and ends on a single request: book a call.',
    ],
    choices: [
      [
        'The strongest thing first',
        'An earlier version opened on a junior role from 2011. Now her practice and company lead, and the rest is sorted into two short groups.',
      ],
      [
        'Set like a data sheet',
        'Her buyers read product specifications all day. Thin column rules and tidy rows make the page feel familiar to them.',
      ],
      [
        'Easy to tap',
        'On a touch screen every link is at least 44 pixels tall, even the small ones inside a sentence.',
      ],
    ],
  },
  {
    slug: 'clash-bazar',
    learned: 'The part to verify before taking payments is what happens if a confirmation arrives late or twice. The shop is still in progress.',
    group: 'client',
    name: 'Clash Bazar',
    kind: 'Gaming store, work in progress',
    light: '#ffc94a',
    live: 'https://clash-bazar.vercel.app',
    liveLabel: 'See it so far',
    image: 'clash',
    phone: true,
    stack: [next, 'React', 'Tailwind CSS', 'Motion'],
    lead: 'A store I’m still building for the V7 CLASH gaming channel, where a buyer’s money will wait until the order has been checked.',
    problem: [
      'Trading game accounts is full of scams. Buyers reverse payments. Sellers take an account back after being paid. The channel wants a safe way for its community to trade.',
    ],
    builtTitle: 'What’s there so far',
    built: [
      'The shop front, the service pages, and the first version of the dashboards for buyers and for the owner. You can walk through all of it. Nothing on it takes real money yet.',
    ],
    choicesTitle: 'How it will work',
    choices: [
      [
        'Seven days before anyone is paid',
        'Long enough for an account to be handed over and locked, which stops a seller from recovering it after the sale.',
      ],
      [
        'Never trust one message',
        'Payment companies sometimes fail to send their “paid” notice. The store will ask them directly as well, so an order can’t get stuck.',
      ],
      [
        'Design first, money last',
        'The part that holds other people’s money comes after everything around it has settled.',
      ],
    ],
  },
  {
    page: '../case-jobs.html', // has its own model and demo, written by hand
    group: 'tool',
    name: 'Agentic Job Tracker',
    kind: 'Job search on one board',
    light: '#4fe0a8',
    image: 'jobs',
  },
  {
    slug: 'sj24-desk',
    learned: 'The same story can matter to a district reporter and a section editor. Keeping the two labels together means either person can find the original link.',
    flow: ['55 feeds', 'One record per story', 'District and section', 'Newsroom draft'],
    group: 'tool',
    name: 'SJ24 Desk',
    kind: 'Morning leads for reporters',
    light: '#ff7a5c',
    live: 'https://news-feed-for-reporters.vercel.app',
    image: 'reporters',
    stack: ['Next.js 15', 'Supabase', 'PostgreSQL', 'pg_cron'],
    lead: 'Every morning, the day’s news leads for each section and district of Assam, gathered before the working day starts.',
    problem: [
      'A reporter covering Assam has to watch many papers and dozens of districts. Checking them one by one every morning is slow, and it is easy to miss the small places.',
    ],
    built: [
      'A page that gathers headlines from 55 feeds and sorts them by section and district, with search and the past week kept. One button opens a new story in the SJ24 newsroom with the source filled in.',
    ],
    choices: [
      [
        'The database does the work',
        'There is no server to run. The database wakes at 5:30 in the morning, fetches the feeds and reads the results a few minutes later. It all fits in a free plan.',
      ],
      [
        'One story, listed once',
        'An article found by several feeds is kept once, and remembers every section and district it belongs to.',
      ],
      ['Headlines and links only', 'Nothing is copied. Each item opens on the publisher’s own page.'],
    ],
  },
  {
    slug: 'arcaven-crm',
    learned: 'The most valuable field on a lead can be the one someone corrected by hand. Keeping that correction takes priority over completing every row.',
    flow: ['Team spreadsheet', 'Column matching', 'Fill empty fields', 'Review follow-ups'],
    group: 'tool',
    name: 'Arcaven CRM',
    kind: 'Client records for a small team',
    light: '#7fb4ff',
    stack: [next, ts, 'Convex', 'Cloudflare'],
    lead: 'A private tool for a team of four: leads, clients, notes and invoice files, and nothing they do not use.',
    problem: [
      'The team’s leads were spread over several spreadsheets with different columns. Big sales software would have been mostly buttons they never press.',
    ],
    built: [
      'Lists of leads with owner, status, score and follow-up date, a page for each client with a timeline of notes, and a place for invoice files. Late follow-ups turn red and have their own filter.',
    ],
    choices: [
      [
        'An importer that knows their sheets',
        'Paste cells from a spreadsheet and it recognises the columns, reads three date styles, finds duplicates and shows a preview first. Emails marked as guesses are never brought in.',
      ],
      [
        'Finding the address gets you nothing',
        'Every request checks that the person is signed in and on the team list before it answers.',
      ],
      [
        'Filling gaps, never overwriting',
        'A lookup can add a missing phone number or website to a lead. It only touches empty fields.',
      ],
    ],
  },
  {
    slug: 'invoice-reader',
    learned: 'For an accountant, the original slip is part of the answer. A questionable amount can be checked against the image that produced it.',
    flow: ['Original bill', 'Selected AI service', 'Local database', 'Filtered export'],
    group: 'tool',
    name: 'Invoice Reader',
    kind: 'Receipts into a spreadsheet',
    light: '#ffd27a',
    code: 'https://github.com/rishav00roy-web/Invoice-maker-app',
    stack: [next, ts, 'PostgreSQL', 'Prisma', 'Docker', 'Gemini, OpenAI or Mistral'],
    lead: 'Take a photo of a bill. It reads the date, vendor, tax and items, and files them in a table your accountant can use.',
    problem: [
      'Small businesses keep their year in a drawer of paper. Someone types it all in at the end, usually late and in a hurry.',
    ],
    built: [
      'My edition of TaxHacker, an open-source project by Vasily Zubarev, set up for the small businesses I work with. It reads shop receipts, GST invoices, statements and handwritten slips. It sorts them, converts the currency at that day’s rate and exports a filtered table with the originals attached.',
    ],
    choices: [
      [
        'Start from something good',
        'The original already solved the hard part. It made more sense to build on it, credit it and keep its licence than to write a weaker copy.',
      ],
      [
        'It runs on your own machine',
        'One command starts it with its own database. The files stay there, and only the page being read goes to the AI service you choose.',
      ],
      [
        'Your choice of AI',
        'It works with several providers, including any that speak the same language as OpenAI’s, so a business is not tied to one.',
      ],
    ],
  },
  {
    slug: 'support-chatbot',
    learned: 'I’d judge a handover by how quickly the customer can find a person when the written information runs out.',
    group: 'tool',
    name: 'Support Chatbot',
    kind: 'Answers from your own facts',
    light: '#b9a4ff',
    code: 'https://github.com/rishav00roy-web/support-chatbot',
    stack: [next, ts, 'Claude', 'Groq', 'Zod'],
    lead: 'A support assistant for small businesses that answers from their own information and calls a person when it should.',
    problem: [
      'A shop gets the same ten questions every day. A chatbot that makes up the eleventh answer is worse than none.',
    ],
    built: [
      'Based on Anthropic’s open customer support example and reworked for small clients. The business writes its services, prices, hours and policies in plain text files. The bot answers from those, suggests what to ask next and notices when somebody is upset.',
    ],
    choices: [
      [
        'Handing over is a normal answer',
        'If the facts are not in the files, or the visitor asks for a person, it passes the conversation on.',
      ],
      [
        'Setup is a text file',
        'The original expected a cloud knowledge base. This one needs a folder of notes, which any owner can edit.',
      ],
      [
        'Safer in public',
        'The server chooses the AI model, so a visitor cannot switch to an expensive one. A debug line that showed part of a key was removed.',
      ],
    ],
  },
  {
    slug: 'assamese-to-english',
    learned: 'The three translations can agree and still get a family name wrong. That’s why the correction belongs to the person using the app.',
    flow: ['Speech or typing', 'Assamese text', 'Compare translations', 'Flag disagreement'],
    group: 'tool',
    name: 'Assamese to English',
    kind: 'Made for my mother',
    light: '#5fc79b',
    live: 'https://assamese-to-english.vercel.app',
    code: 'https://github.com/rishav00roy-web/assamese-to-english',
    image: 'assamese',
    phone: true,
    stack: ['JavaScript', 'Bhashini speech', 'Vercel Functions', 'Installable web app'],
    lead: 'Press the button, speak Assamese, read it in English. Built for one person: my mother.',
    problem: [
      'Assamese is poorly served by the usual translators, and speech is the weakest part. She needed something she could use alone, with one big button, that would not hand her a confident mistake.',
    ],
    built: [
      'A small app that sits on her phone’s home screen. It listens through Bhashini, India’s public language service, falls back to the browser’s own recogniser and shows the English. She can type instead, and earlier translations are kept on the phone.',
    ],
    choices: [
      [
        'It checks itself',
        'The sentence is translated again by way of Hindi and Bengali. When the three disagree, it warns her to be careful with the result.',
      ],
      [
        'It learns her words',
        'Names and family words go wrong in every translator. A “fix a word” button saves the correction to her own list.',
      ],
      ['Labels in Assamese first', 'The whole screen is written for her, with the English underneath in small type.'],
      ['Tested on real sentences', 'It is checked against 25 sentences taken from Assamese news stories.'],
    ],
  },
  {
    slug: 'daily-notes',
    learned: 'The test for a new feature is simple. Would it get a thought onto the list faster than typing a line?',
    group: 'tool',
    name: 'Daily Notes',
    kind: 'A private task app',
    light: '#e39ad0',
    stack: ['React', 'Vite', 'Convex', 'Web Speech'],
    lead: 'A small daily task list made for one person, a vet, with a voice button beside the text box.',
    problem: [
      'Most task apps are built for teams. They ask for a project, a due date and a priority before they will take a sentence. For one person’s day that is more work than the task.',
    ],
    built: [
      'One screen for the day. Say a task or type it, add a photo if that is quicker, and tick it off. It greets her by the time of day, and there are paw prints.',
    ],
    choices: [
      [
        'One list, no settings',
        'It has no projects, tags or priorities. It shows everything, what is pending or what is done.',
      ],
      [
        'Voice goes straight in',
        'It uses the speech recognition already in the browser, so there is nothing to install or pay for.',
      ],
    ],
  },
  {
    slug: 'byrishav',
    group: 'tool',
    name: 'byrishav.online',
    kind: 'The site you’re on',
    light: '#ff8375',
    live: 'https://byrishav.online',
    code: 'https://github.com/rishav00roy-web/Portfolio-website',
    image: 'byrishav',
    phone: true,
    stack: ['JavaScript', 'three.js', 'Rust', 'Blood', 'Next.js', 'Groq'],
    lead: 'A room built in blocks, with me in it. You scroll, and the camera does the rest.',
    problem: [
      'A portfolio is a list of links with a photo on top. I wanted people to remember who they had visited, and still find the work in ten seconds.',
    ],
    built: [
      'My desk, in 3D. The camera dives into the monitor to show the work, comes round to meet me, and the walls fly off when it’s your turn to talk. The studio has its own page: a selection of sites, with the team walking it beside you.',
      'Psunk, the small robot by the monitor, is a real AI. Tap it and ask about anything here.',
    ],
    choices: [
      [
        'Rust for the wall and the vault',
        'Rust writes the tumbling blocks into one buffer for Three.js. It also plots my jump over the desk. Both read the scroll position, so if you scroll back, I land right back in my chair.',
      ],
      [
        'Blood for motion',
        'Blip, Psunk and the case study turntables share a spring written in Blood. Each has its own velocity. Both native modules run as WebAssembly, with the same equations in JavaScript if the browser can’t load them.',
      ],
      [
        'One clock for the room',
      'GSAP keeps the camera and the character in step with Lenis on desktop. ScrollTrigger draws the career line. Next.js serves the pages and routes questions to Psunk.',
    ],
    [
      'Smooth before sharp',
        'The site watches its own frames. On a slower computer it gives up a little sharpness, never the movement.',
      ],
      [
        'It works without the show',
        'No 3D, less motion or a keyboard instead of a mouse: every word and link is still there.',
      ],
    ],
    learned: 'Every animation has to earn its place, and every claim has to be true.',
  },
  {
    slug: 'roy-group',
    group: 'show',
    name: 'Roy Group & Co',
    kind: 'Weddings, fashion and film',
    light: '#ff3048',
    live: 'https://roy-and-co-website.vercel.app',
    code: 'https://github.com/rishav00roy-web/Roy-and-co-website',
    image: 'roy',
    stack: ['Next.js 16', 'React 19', 'CSS scroll animations', 'Lenis'],
    status: 'Showcase build',
    lead: 'A site for three houses under one name: events, a fashion studio and wedding films.',
    problem: [
      'The three houses do different work and share a taste. The photographs are rich and crowded, so the page around them had to stay quiet and move slowly.',
    ],
    built: [
      'A home page that opens on the group, passes the three houses sideways and closes on one number to call. A second page takes enquiries for a date and writes them out as a WhatsApp message.',
    ],
    choices: [
      [
        'Scroll effects without JavaScript',
        'Everything tied to scrolling is done in CSS and only moves or fades things, so the browser can run it smoothly on its own. A browser that cannot do it gets a normal, still page.',
      ],
      ['A header that reads the room', 'It turns cream over dark pictures and ink over light ones.'],
      ['Only their own pictures', 'Every photograph is the houses’ own work. There is no stock and nothing generated.'],
      [
        'Measured, not guessed',
        'One script scrolls the whole page on a slowed-down processor and reports every late frame.',
      ],
    ],
  },
  {
    slug: 'willchris-kennels',
    group: 'show',
    name: 'Willchris Kennels',
    kind: 'Dog boarding and daycare',
    light: '#ffd58c',
    live: 'https://chriskennel-ruddy.vercel.app',
    code: 'https://github.com/rishav00roy-web/Chriskennelsite',
    image: 'willchris',
    phone: true,
    stack: ['Next.js 14', ts, 'Tailwind CSS'],
    status: 'Showcase build',
    lead: 'Boarding, daycare, grooming and trail walks in Surrey, BC, with a page for each.',
    problem: [
      'Leaving a dog with strangers is a worry. Owners look for the practical answers first: what happens at mealtimes, how medicine is handled, what the day looks like.',
    ],
    built: [
      'A warm site with a page per service and separate pages for food and medication, extras, terms and reviews. The contact form prepares an email with everything filled in.',
    ],
    choices: [
      [
        'The dull questions get real pages',
        'Food, medicine and extra time each have a clear page of their own, because those are what an owner worries about.',
      ],
      ['Torn-paper edges', 'Sections meet along a ripped edge, which keeps a tidy layout from feeling clinical.'],
    ],
  },
  {
    slug: 'whispering-woods',
    group: 'show',
    name: 'Whispering Woods',
    kind: 'Nature resort',
    light: '#d8b27c',
    live: 'https://whispering-woods-site.vercel.app',
    code: 'https://github.com/rishav00roy-web/whispering-woods-site',
    image: 'woods',
    phone: true,
    stack: ['Next.js 16', 'React 19', 'CSS scroll animations', 'Lenis'],
    status: 'Showcase build',
    lead: 'A resort of wooden villas outside Mumbai, told slowly.',
    problem: [
      'A resort sells a feeling, but a guest still needs to know the rooms, the way there and whether the dog can come.',
    ],
    built: [
      'A long page that opens through an arch into the villas, then covers the things to do, pet-friendly stays, eight backdrops for photo shoots, directions and policies. A reservation bar sits just under the opening.',
    ],
    choices: [
      [
        'A system, used twice',
        'It takes the scroll and header techniques from the Roy Group build and gives them another voice. That is how I found out which parts were worth keeping. Arcaven’s first version grew from this one.',
      ],
      [
        'Mood first, then facts',
        'The top of the page is almost wordless. Directions, policies and practical details sit together further down, where people look for them.',
      ],
    ],
  },
  {
    slug: 'gharchi-bhakar',
    group: 'show',
    name: 'Gharchi Bhakar',
    kind: 'Bhakri brand and packaging',
    light: '#ffb347',
    live: 'https://bhakri.vercel.app',
    code: 'https://github.com/rishav00roy-web/Bhakri',
    image: 'bhakar',
    phone: true,
    stack: [next, ts, 'Blender', 'Python', 'CSS'],
    status: 'Design proposal',
    lead: 'A brand for Maharashtra’s everyday bread, from the label on the pack to the site that sells it.',
    problem: [
      'Bhakri is made from jowar, bajri or nachni, three grains many buyers cannot tell apart. The packs and the site had to teach the difference without a lecture.',
    ],
    built: [
      'Three pack designs and a site around them. Each grain can be seen as a pack, as grain or as finished bread. Further down you pat out the dough yourself and cook it until it puffs.',
    ],
    choices: [
      [
        'The food was modelled, not photographed',
        'The packs do not exist yet, so the breads, the grain and the labels were built in 3D with scripts. A change to a label re-renders the whole set.',
      ],
      [
        'Play that never traps you',
        'You can drag the opening around or use its buttons, but scrolling the page always just scrolls the page.',
      ],
    ],
  },
  {
    slug: 'kitab',
    learned: 'A drawn fallback cover keeps a title visible even when the publisher’s image is missing. The shelf still needs to work as a list of books.',
    group: 'show',
    name: 'Kitab',
    kind: 'Bookshop for Assam’s writers',
    light: '#f4f0e6',
    live: 'https://ekitab.vercel.app',
    code: 'https://github.com/rishav00roy-web/ekitab',
    image: 'kitab',
    phone: true,
    stack: ['HTML', 'CSS', 'JavaScript', 'GSAP'],
    status: 'Demo store',
    lead: 'An ebook store for writers from Assam, in Assamese and English. The books are real. The checkout is a demo.',
    problem: [
      'Books from Assam are scattered across big stores where nobody would come across them by chance. I wanted to see what a shop would feel like if they were the whole shelf.',
    ],
    built: [
      'Shelves to browse, a page of details for each book, a cart, a practice checkout and a library that keeps what you picked. Each book links to where it can really be bought.',
    ],
    choices: [
      [
        'Clear about being a demo',
        'The prices are set for the demo and no money is taken. The shop says so, and carries none of the books’ text.',
      ],
      [
        'Covers do the colouring',
        'Each shelf tile takes its colour from its book. A second version goes further: the whole page is grey, and the covers are the only colour on it.',
      ],
      [
        'A cover for every book',
        'If a publisher’s cover cannot load, a drawn one takes its place, so there is never a hole in the shelf.',
      ],
    ],
  },
];

// One reading order for the archive, both generators and every next/previous link.
const priority = ['abondhu','arcaven','sj24','rkpm','spects','lios','iskul','vamshaa','gramya','jdu','byrishav'];
for (const item of cases) {
  if (item.image === 'byrishav') item.group = 'client';
  if (item.image === 'iq') item.group = 'tool';
  if (item.group === 'client' && (item.live?.includes('vercel.app') || item.image === 'tea')) item.group = 'preview';
}
const rank = item => priority.includes(item.image) ? priority.indexOf(item.image) : 100;
cases.sort((a,b) => groups.findIndex(g=>g.id === a.group) - groups.findIndex(g=>g.id === b.group) || rank(a)-rank(b));
