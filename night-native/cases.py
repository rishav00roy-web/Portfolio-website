"""Writes the case study pages (case-*.html). Edit the words here, then run: python3 cases.py <site folder>"""
import html, sys, json, subprocess
from pathlib import Path

ARROW = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 14 14 4M6 4h8v8" /></svg>'
EDITION = 4  # the same number as in public/night/scripts/util.js: raise both when films or pictures change

CASES = [
    {
        'id': 'abondhu', 'name': 'Abondhu', 'light': '#ffdf9e',
        'line': 'Doorstep scrap pickup, starting in Jorhat.',
        'meta': 'How I built Abondhu, a scrap pickup service for Jorhat: booking, dealer sign-up in two languages, and a rule that gives each pickup to exactly one dealer.',
        'facts': [('My part', 'Design and build'), ('When', 'Nov 2026, still going'), ('Built with', 'Next.js, TypeScript, Supabase')],
        'visit': ('https://abondhu.com', 'Visit abondhu.com'),
        'problem': ('Selling scrap means waiting for a shout in the street',
            ['You sell old paper and metal to whichever collector happens to pass. You don’t know when he’ll come, what he’ll pay, or if his scale is right.',
             'It’s no better for him. He walks all day without knowing which house has anything worth the stop.']),
        'built': ('A booking for one side, a job list for the other',
            ['Customers add photos, a rough weight, a map pin and a time slot.',
             'Dealers sign up in English or Assamese, one tap to switch, with big buttons and short words.',
             'An admin checks every dealer’s papers before they can see a single address.',
             'Each booking goes to every approved dealer who covers that pincode.']),
        'hard': ('One pickup, three dealers, no double booking',
            ['If three dealers press Accept in the same second, two of them must lose, and nobody should drive across town for nothing.',
             'So the button doesn’t decide. The database does, in a single step: give this pickup to this dealer only if it is still open and they’re allowed to see it. Everyone else is told it’s gone.',
             'Regular customers can also ask for the dealer who came last time. That dealer gets a 30 minute head start before the others can see it.'],
            'This is the real rule, with made-up dealers. Press Accept twice.'),
        'more': [('How people find a pickup',
            ['A pickup service nobody can find is a hobby. I did the search work myself: a page for rates, one for housing societies, a waste guide, and the facts laid out in the form Google and AI assistants read.',
             'Someone looking up the price of old newspapers can start with the rates, estimate what their pile is worth and book a pickup from there.']),
           ('The most private number on the site',
            ['Dealers prove who they are with their Aadhaar number. I didn’t want it sitting in a normal table.',
             'It’s encrypted before it’s saved, in a separate vault that no browser can read. Each time an admin opens one, that gets logged. A second, one-way code stops the same number from signing up twice without anyone having to look at it.']),
           ('What I built and then took out',
            ['I made dealer payouts, with bank and UPI details. Then I deleted all of it. Dealers pay the customer at the door, so there was no reason to hold anyone’s bank account.',
             'I also greyed out phone login until text messages really work, and marked it “Coming soon”. A button that half works is worse than one that waits.'])],
        'numbers': [('88', 'automated tests on its rules and sums'), ('30', 'minutes for a returning dealer to accept first'), ('2', 'languages, down to the error messages'), ('7', 'weeks from the first mockup to here')],
        'now': ('Where it stands', ['It’s live and has customers. Pickups are open in Jorhat only for now. Next is more dealers in each area, then phone login by text message.']),
        'try': 'Accept a pickup',
    },
    {
        'id': 'arcaven', 'name': 'Arcaven', 'light': '#86c5ff',
        'line': 'A support company’s site that answers you before you call.',
        'meta': 'How I built the Arcaven Solutions site: a price picker, a chat that really answers, a pond of koi made of text, and the CRM the team works from.',
        'facts': [('For', 'Arcaven Solutions'), ('My part', 'Design and build'), ('When', 'Nov to Dec 2026'), ('Built with', 'Next.js, Convex, Groq')],
        'visit': ('https://arcaven.solutions', 'Visit arcaven.solutions'),
        'problem': ('Every support company says the same three things',
            ['Fast. Friendly. Round the clock. Arcaven answers customers for companies in any English-speaking country, with people, with AI, or with both, and nobody can picture the difference from a paragraph.',
             'So the site had to let you feel it.']),
        'built': ('Less to read, more to press',
            ['Choose who answers and how many messages you get, and the monthly price rolls to match.',
             'Ask the chat anything about the company and it answers, there and then.',
             'The contact form asks one question at a time instead of showing you a wall of boxes.',
             'Behind it all swims a pond of koi drawn entirely in text characters. The fish come from an open-source library, ASCII Koi, which I recoloured and tuned.']),
        'hard': ('A moving pond on a cheap laptop',
            ['Glass, water and fish look lovely on a good computer. On a tired one they turn the page to treacle.',
             'I didn’t want to guess who has what. So the site watches how long each frame takes. If they start arriving late, it quietly drops to a lighter version: a calmer pond, plain panels, the same words. It remembers that for the rest of your visit.'],
            'The price picker from the site. The AI prices are the listed ones. People and Both are examples until the team sets them.'),
        'more': [('Written to be searched for',
            ['Nobody types a company’s name before they’ve heard of it. They type the job they need done. So each service has a page of its own, eight in all, titled the way a customer would ask for it.',
             'I also told Google in plain data who Arcaven is, because other companies share the name.']),
           ('Then the team needed somewhere to keep its leads',
            ['They were in spreadsheets, so I built them a small CRM: a board to drag leads across, a list of who is due a follow-up, and an importer that reads their sheets and spots duplicates by email or website.',
             'It checks who you are on every single request. If you’re not on the team list, there is nothing to see.'])],
        'numbers': [('5', 'steps on the price slider, from 300 messages to 10,000 and up'), ('8', 'service pages, each for one real search'), ('47', 'automated tests in the CRM'), ('6', 'weeks for both')],
        'now': ('Where it stands', ['The site is live. Next, the team sets the prices that are still examples.']),
        'try': 'Find your price',
    },
    {
        'id': 'sj24', 'name': 'SJ24', 'full': 'Satyamev Jayate 24', 'light': '#ff8f80',
        'line': 'A news site in two languages, and the newsroom behind it.',
        'meta': 'How I built Satyamev Jayate 24: a public news site in English and Assamese, and a newsroom where nothing goes live without an editor.',
        'facts': [('For', 'Gousamuh Gramaya Foundation'), ('My part', 'Design and build'), ('When', 'Nov to Dec 2026'), ('Built with', 'Next.js, Supabase')],
        'visit': ('https://sj24.in', 'Visit sj24.in'),
        'problem': ('Reporters in the field, editors at a desk, one site',
            ['A reporter needs to file a story from a phone, in Assamese, and get on with the day. An editor needs to be sure nothing goes out unread.',
             'And a reader needs none of that to show.']),
        'built': ('Two sites that share one set of stories',
            ['The public site: 18 sections, a page for each of Assam’s 35 districts, and every page in English and Assamese.',
             'The stories desk: write on a phone, translate with one button, add photos with their credits, send for review.',
             'Editors publish now, schedule for later, send back with a note, or pick the story that leads the homepage.',
             'Every story shows its sources underneath.']),
        'hard': ('A story can’t skip the queue',
            ['Hiding a button is not a rule. Anyone who knows how can send the request without the button.',
             'So the stages live in the database. It knows which moves are allowed and who may make them, and refuses the rest, whatever the screen says.',
             'It even covers two editors choosing a different lead story at the same moment. There can only ever be one.'],
            'Same stages, same refusals. Try to publish as a reporter.'),
        'more': [('Ten stories that said “Updated” and weren’t',
            ['The first ten stories all showed an “Updated” label. Nobody had touched them. Loading them into the database had counted as an edit.',
             'The fix was to ask a better question. Not “did this row change?” but “would a reader see a difference?” Moving a story to the top no longer makes it look corrected.']),
           ('The horoscope form that got smaller',
            ['The daily horoscope is typed by staff every morning. My version for them had day buttons, time presets and a progress bar.',
             'What they use now is one box. Paste the whole day’s text in, and the site splits it into the twelve signs and translates it.'])],
        'numbers': [('35', 'districts, each with its own page'), ('18', 'sections'), ('22', 'database updates, each one written down'), ('2', 'free stories before we ask for a free account')],
        'now': ('Where it stands', ['The site is live. Reporters and editors have their own desk to work from, so publishing never has to wait for me.']),
        'try': 'Move a story',
    },
    {
        'id': 'tea', 'name': 'Tea Country', 'full': 'Tea Country Holidays', 'long': True, 'light': '#6fe0d8',
        'line': 'A travel site its owner runs without calling me.',
        'meta': 'How I built Tea Country Holidays: a travel site for an agency owner who isn’t technical, with an admin she runs herself.',
        'facts': [('For', 'A travel agency owner'), ('My part', 'Design and build'), ('When', 'Jun to Aug 2026'), ('Built with', 'Next.js, Supabase')],
        'visit': ('https://tea-country-holidays.vercel.app', 'Open preview'),
        'problem': ('Changing one price meant paying a developer',
            ['She ran her travel business from Excel sheets and Word files. An earlier website had cost her a lot and done little, because she couldn’t change anything on it.',
             'She didn’t need a better website. She needed one she could run.']),
        'built': ('An admin that matches how she already works',
            ['She adds packages, changes prices, swaps photos and edits hotels, all in plain forms.',
             'Blog posts, questions, reviews and her phone number are hers to change too.',
             'Offers go up as a banner and come down by themselves on the day she picks.',
             'Visitors can ask a chat for ideas, or go straight to her on WhatsApp.']),
        'hard': ('Building for one person, not for everyone',
            ['Ready-made systems could do all this, and a hundred things she would never touch. Every extra button is one more way to feel lost.',
             'I shaped the database around the way she talks about her business: packages, places, prices, offers. Then the forms came out short by themselves.'],
            'A tiny version of her admin. Change the price and save it.'),
        'more': [('A locked front door is not enough',
            ['The admin pages checked who you were. But in a web app, saving is its own way in. It can be reached without ever opening the page.',
             'I found that while going back over my own work. Now every save asks again, on the server, before it touches anything. Two locks, not one.']),
           ('The early bird offer that never ended',
            ['She set a last day for an offer. The day passed. The banner stayed up, cheerfully promising a discount that was over.',
             'It had the date. It just never looked at it. Now it does.'])],
        'numbers': [('34', 'packages'), ('24', 'destinations'), ('85', 'browser tests written'), ('6', 'weeks')],
        'now': ('Where it stands', ['She updates it herself. Next on the list are live flight search and paying online.']),
        'try': 'Run her admin',
    },
    {
        'id': 'iq', 'name': 'IQ Iron', 'full': 'IQ Iron Fitness', 'light': '#ffc152',
        'line': 'A gym’s whole register in one file. No internet needed.',
        'meta': 'How I built IQ Iron Fitness: a gym’s member register that is one HTML file, runs offline on an old laptop and has no monthly fee.',
        'facts': [('For', 'A local gym owner'), ('My part', 'Design and build'), ('When', 'Jun 2026'), ('Built with', 'HTML, CSS and JavaScript, nothing else')],
        'visit': ('https://github.com/rishav00roy-web/gym-crm', 'Read the code'),
        'problem': ('About ninety members and a paper register',
            ['Who has paid, whose membership is about to run out, whose birthday it is. All of it lived on paper.',
             'It had to run on his old laptop, and there was no budget for a monthly fee.']),
        'built': ('Double-click it and it runs',
            ['One HTML file, 440 KB. Nothing to install, no account, no server.',
             'Members, plans, trainers and part-payments, all kept on the laptop itself.',
             'A row of numbers on top: active, about to expire, expired, money owed, birthdays today.',
             'The old list came in from a spreadsheet, and goes back out to one as a backup.',
             'WhatsApp reminders already written, with the name, the date and the amount filled in.']),
        'caption': 'The real file, running on made-up members.',
        'hard': ('Who do I call first?',
            ['A list of ninety names in alphabetical order is just the paper register again.',
             'So it puts them in the order that matters. First anyone about to run out, then anyone who already has, then birthdays, then people who owe. The top of the list is always the next call to make.'],
            'The file’s own rule, with made-up members. Move the days along and watch the order change.'),
        'more': [('No server means nobody to blame but the laptop',
            ['If the data lives on one machine, losing the machine loses the gym. I couldn’t fix that without the internet, so I made it hard to forget.',
             'It counts every change since the last backup and starts asking once there are enough of them. One click saves the whole register to a file.']),
           ('February is short',
            ['A one-month plan that starts on 31 January ends when? Add a month in the obvious way and the computer says 3 March, and somebody trains three days for free.',
             'It ends on the last day of February. Small, but it’s the kind of thing owners notice before programmers do.'])],
        'numbers': [('1', 'file'), ('440', 'KB, smaller than one phone photo'), ('90', 'members or so, all on one laptop'), ('0', 'monthly fees')],
        'counted': 'Counted from the file itself.',
        'now': ('Where it stands', ['Sold to the gym as a finished product, and used there. The code is open, so another small gym can take it.']),
        'try': 'Run the morning list',
    },
    {
        'id': 'jobs', 'name': 'Job Tracker', 'full': 'Agentic Job Tracker', 'long': True, 'light': '#4fe0a8',
        'line': 'It reads the job adverts so I only read the good ones.',
        'meta': 'How I built the Agentic Job Tracker: it collects openings, scores each one with plain sums, moves cards when a reply arrives and never lets an AI edit a CV on its own.',
        'facts': [('For', 'Me'), ('My part', 'All of it'), ('When', 'Aug to Sep 2026'), ('Built with', 'Next.js, Supabase, n8n')],
        'visit': ('https://github.com/rishav00roy-web/JOB-TRACKER-AND-EMAIL-TRACKER', 'Read the code'),
        'problem': ('Looking for work is mostly copying and pasting',
            ['The same opening turns up on five sites. The good ones are buried. A “remote” job turns out to be in an office, in the last paragraph.',
             'And a week later you can’t remember who you wrote to.']),
        'built': ('One board, from first sight to final answer',
            ['Openings are gathered from job boards and company career pages on a schedule, and anything older than two days is left out.',
             'Each one gets a score and a plain reason for it. The best sit at the top.',
             'It reads the inbox. When a company writes back, its card moves to interview, offer or rejected.',
             'For a job worth having, it suggests edits to the CV and makes the PDF or Word file.',
             'It can fill in the boring half of an application form, then leaves the window open. Pressing Send is still my job.']),
        'caption': 'The real board, running on made-up openings.',
        'hard': ('A score you can argue with',
            ['I could have asked an AI to mark every advert. It would cost money each time, and give a different answer on Tuesday.',
             'So the score is a sum. Every skill has a weight, and an advert is measured against six good matches, not the whole list. AI work and office work are scored apart, because no advert asks for both.',
             'Then it reads the small print. A security clearance or a hidden office takes most of the score away.'],
            'The app’s own sums, with made-up adverts and a shorter list of skills.'),
        'more': [('“Are all 158 of these for me?”',
            ['One day I looked at a very full board and asked exactly that. So I counted. 114 of them matched nothing I can do.',
             'Worse, an advertising manager’s job was filed under AI. Every company now says “AI tools” and “automation” somewhere in its advert, and my list gave those words top marks. I cut them to one point each, and an advert that matches nothing no longer gets in at all.']),
           ('The AI may suggest. It may not touch.',
            ['Ask an AI to improve a CV and sooner or later it improves the truth. Telling it not to is only a request.',
             'So every suggestion has to name the line it wants to change and quote it word for word. If the quote doesn’t match the real CV, the code throws the suggestion away before I see it. What’s left waits for a yes or a no, one line at a time.']),
           ('Three bad adverts walked straight in',
            ['Some adverts fool a sum, so I added a second reader: a free AI model that looks for engineering jobs in disguise. To test it, I planted three obvious bad ones. All three landed on the board.',
             'The day’s free allowance had run out, and I had told the app to let adverts through when that happens. I kept that rule. A few bad cards are a nuisance. An empty board that looks fine is worse.'])],
        'numbers': [('114', 'of 158 openings that turned out to match nothing'), ('8', 'adverts read in one request, to make a free allowance last'), ('6', 'good matches for full marks'), ('0', 'applications sent without me')],
        'counted': 'From the project’s own code and my working notes, September 2026.',
        'now': ('Where it stands', ['It was built for one person’s search, and it did that. The live board is switched off for now. The code is open, so you can run your own.']),
        'try': 'Score an advert',
    },
]


def paras(lines, first='lead'):
    return '\n'.join(f'            <p{" class=" + chr(34) + first + chr(34) if i == 0 and first else ""}>{l}</p>' for i, l in enumerate(lines))


def page(c, nxt, prev, position, url):
    full = c.get('full', c['name'])
    e = lambda s: html.escape(s, quote=True)
    facts = '\n'.join(f'            <div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in c['facts'])
    visit = f'\n            <a class="key dark" href="{c["visit"][0]}">{c["visit"][1]}</a>' if c['visit'] else ''
    still = f'img/{c["id"]}.webp?v={EDITION}'
    media = f'<video src="films/{c["id"]}.mp4?v={EDITION}" poster="{still}" width="1440" height="810" muted loop playsinline preload="none" aria-label="The {e(full)} site, scrolling"></video>'
    caption = f'<figcaption>{c["caption"]}</figcaption>' if c.get('caption') else ''
    more = '\n'.join(f'''      <section class="chapter">
        <div class="copy">
          <h2>{h}</h2>
{paras(ps)}
        </div>
      </section>''' for h, ps in c['more'])
    numbers = '\n'.join(f'            <div><dt>{t}</dt><dd>{n}</dd></div>' for n, t in c['numbers'])
    built = '\n'.join(f'            <li>{l}</li>' for l in c['built'][1])
    nfull = nxt.get('full', nxt['name'])
    return f'''<!doctype html>
<!-- Written by night-native/cases.py. Change the words there, not here. -->
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>{full}, a case study by Rishav Roy</title>
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="description" content="{e(c['meta'])}" />
    <meta name="theme-color" content="#0d1022" />
    <link rel="canonical" href="https://byrishav.online{url}" />
    <link rel="icon" href="img/desk-icon.svg" />
    <meta property="og:title" content="{e(full)}, a case study" />
    <meta property="og:description" content="{e(c['line'])}" />
    <meta property="og:type" content="article" />
    <meta property="og:image" content="https://byrishav.online/{still}" />
    <meta property="og:url" content="https://byrishav.online{url}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="{e(full)}, a case study" />
    <meta name="twitter:description" content="{e(c['meta'])}" />
    <script type="application/ld+json">{json.dumps({'@context':'https://schema.org','@type':'CreativeWork','name':full,'description':c['meta'],'author':{'@type':'Person','name':'Rishav Roy'},'url':'https://byrishav.online'+url})}</script>
    <script src="/scripts/boot.js"></script>
    <link rel="preload" href="fonts/moonscape-demo.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="fonts/supreme.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="styles/fonts.css" />
    <link rel="stylesheet" href="styles/style.css" />
    <link rel="stylesheet" href="styles/case.css" />
    <link rel="stylesheet" href="styles/psunk.css" />
    <script defer src="/_vercel/insights/script.js"></script>
  </head>
  <body class="case" data-model="{c['id']}" data-light="{c['light']}" style="--light: {c['light']}">
    <a class="skip" href="#story">Skip to the story</a>
    <canvas id="view" aria-hidden="true"></canvas>
    <div id="shade" aria-hidden="true"></div>
    <div id="cover" aria-hidden="true"></div>
    <header class="bar">
      <a class="mark" href="./">Rishav Roy</a>
      <button class="menu-key" type="button" aria-expanded="false" aria-controls="menu">
        <span class="menu-word">Menu</span>
        <span class="dots" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
      </button>
      <nav id="menu" aria-label="Main">
        <a href="./#work">Work</a><a href="atelier.html">Atelier</a><a href="./#contact">Contact</a>
      </nav>
    </header>
    <main>
      <section class="hero" id="top">
        <p class="sequence">{position} · <a href="/work/index.html">All studies</a></p>
        <h1{' class="long"' if c.get('long') else ''}>{c['name']}</h1>
        <label class="rotate">Rotate model <input type="range" min="-180" max="180" value="0" step="5" id="rotate" /></label>
        <div class="hero-foot">
          <p class="intro">{c['line']}</p>
          <dl class="facts">
{facts}
          </dl>
          <p class="acts">
            <a class="key" href="#try">{c['try']}<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 3v12M4 10l5 5 5-5" /></svg></a>{visit}
          </p>
        </div>
      </section>
      <section class="chapter" id="story">
        <div class="copy">
          <h2>{c['problem'][0]}</h2>
{paras(c['problem'][1])}
        </div>
      </section>
      <section class="chapter">
        <div class="copy">
          <h2>{c['built'][0]}</h2>
          <figure class="screen">{media}{caption}</figure>
          <ul class="plain">
{built}
          </ul>
        </div>
      </section>
      <section class="chapter" id="try">
        <div class="copy">
          <h2>{c['hard'][0]}</h2>
{paras(c['hard'][1])}
          <div class="demo" id="demo" data-demo="{c['id']}"><p>Enable JavaScript to try the example. The steps are described above.</p></div>
          <p class="note">{c['hard'][2]}</p>
        </div>
      </section>
{more}
      <section class="chapter">
        <div class="copy">
          <h2>{c['now'][0]}</h2>
{paras(c['now'][1])}
          <dl class="numbers">
{numbers}
          </dl>
          <p class="note">{c.get('counted', 'Counted from the project’s own code in December 2026.')}</p>
        </div>
      </section>
      <section class="chapter next">
        <div class="copy">
          <p>Next on the desk</p>
          <a class="on" href="{nxt['url']}" data-light="{nxt['light']}" data-name="{nxt['name']}">{nxt['name']}<span class="sr">, the {nfull} case study</span></a>
          <p>{e(nxt['kind'])}</p>
          <p><a href="{prev['url']}">Previous · {e(prev['name'])}</a></p>
          <p class="acts"><a class="key dark" href="./#contact">Start something with me</a></p>
        </div>
      </section>
    </main>
    <footer>
      <ul>
        <li><a href="./">Back to the desk</a></li>
        <li><a href="work/index.html">All case studies</a></li>
      </ul>
      <a href="#top">Back to the top</a>
    </footer>
    <script src="vendor/lenis.min.js"></script>
    <script src="vendor/gsap.min.js"></script>
    <script src="vendor/ScrollTrigger.min.js"></script>
    <script src="vendor/three.min.js"></script>
    <script
      type="module"
      src="scripts/case.js"
      onerror="document.documentElement.classList.add('flat3', 'lit')"
    ></script>
  </body>
</html>
'''


def new_study(one):
    shop = one['image'] == 'pheonix'
    return {
        'id': one['image'], 'name': one['name'], 'light': one['light'], 'long': not shop,
        'line': one['lead'], 'meta': one['lead'],
        'facts': [('Format', 'Store preview' if shop else 'Proposed temple'), ('Built with', ', '.join(one['stack']))],
        'visit': (one['live'], 'Open preview' if shop else 'Visit rkpm.org'),
        'problem': ('A shop with AJ Shield’s sound' if shop else 'How do you show a place that’s still a plan?', one['problem']),
        'built': ('From the tape deck to the bag' if shop else 'One plan in three languages', one['built']),
        'hard': (('Try the order' if shop else 'Explore the proposal'),
                 (['A size belongs to a particular piece. Add two sizes of the same garment and the bag needs two lines. Add the same size twice and the quantity changes.'] if shop else
                  ['Choose a place, then change languages. The selected area stays put. Its name and the notice about the proposal change together.']),
                 'Sample bag and silent tape deck. Nothing is sent or ordered.' if shop else 'An illustrative miniature. All facilities are proposed. The layout is conceptual.'),
        'more': [(k,[v]) for k,v in one['choices']],
        'numbers': ([('₹7,599','Night Shift Hoodie'), ('₹3,799','Gold Fury Tee')] if shop else [('EN','English'),('<span lang="as">অসমীয়া</span>', 'Assamese'), ('<span lang="hi">हिन्दी</span>', 'Hindi')]),
        'counted': 'Sample prices from the preview catalogue.' if shop else 'Languages in the project dictionaries.',
        'now': (('Where the shop hands over' if shop else 'Keeping the plan honest'),
                (['The last screen is an order draft. Opening it can’t tell me whether the customer sent it, or whether the label accepted it.'] if shop else
                 ['For each new milestone I need two things before changing its status. The foundation has to confirm what happened and when. Until then the page describes the plan.'])),
        'try': 'Pack a bag' if shop else 'Explore the plan',
    }


if __name__ == '__main__':
    if '--archive' not in sys.argv:
        subprocess.run(['node', 'scripts/night-work/build.mjs'], cwd=Path(__file__).resolve().parents[1], check=True)
        sys.exit()
    archive = json.load(sys.stdin)
    stories = {c['id']:c for c in CASES}
    for i, item in enumerate(archive):
        key = item.get('image')
        if key in ('rkpm','pheonix'):
            stories[key] = new_study(item)
        if key not in stories:
            continue
        url = item['url']
        output = page(stories[key], archive[(i+1)%len(archive)], archive[i-1], f"{i+1:02} / {len(archive)}", url)
        if url.startswith('/work/'):
            for folder in ['img','styles','films','scripts','fonts','vendor']:
                output = output.replace('="'+folder+'/', '="/'+folder+'/')
            output = output.replace('href="./','href="/').replace('href="atelier.html"', 'href="/atelier"').replace('href="work/', 'href="/work/')
            output = output.replace('<figure class="screen">', f'<img src="/work/img/{item["slug"]}-object.svg" width="92" alt="" /><figure class="screen">')
        Path(sys.argv[1], url.lstrip('/')).write_text(output, encoding='utf-8')
