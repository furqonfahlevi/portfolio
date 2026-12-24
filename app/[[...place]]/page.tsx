import Cases from './cases';
import Engine from './engine';

// One page with four addresses: /, /about, /works and /contact. The engine moves between them without loading a new page.
export const dynamicParams = false;
export const generateStaticParams = () => [[], ['about'], ['works'], ['contact']].map(place => ({ place }));

export default function Page() {
  return (
    <>
      <div id="sheet"></div>
      <main>
        <h1>Levi, security solution architect and full-stack developer</h1>
        <div className="stage">
          <canvas id="view" aria-hidden="true"></canvas>
          <div id="reel" aria-hidden="true"></div>
          <svg id="pen" aria-hidden="true">
            <path />
            <g id="phones">
              <path pathLength={1} />
              <path pathLength={1} />
              <path pathLength={1} />
              <path pathLength={1} />
              <path pathLength={1} />
            </g>
          </svg>
          <div id="pct" role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100}></div>
          <p id="lead">
            <span className="d">One person,</span>
            <span className="b">two roles.</span>
          </p>
          <p className="t d" id="arch">
            <small>Architect by trade</small>I design how
            <br />
            security systems
            <br />
            connect.
          </p>
          <p className="t b" id="dev">
            <small>Developer by habit</small>I write the code,
            <br />
            from the database
            <br />
            to the shader.
          </p>
          <p className="t d" id="one">
            First,
            <br />I design it.
          </p>
          <p className="t b" id="two">
            Then it
            <br />
            gets built.
          </p>
          <p className="t w d" id="w0">
            <small>Designed</small>Data Journey
            <span>
              A file, a card number and a credential each need their own protection. I designed one platform in front of
              all three.
            </span>
          </p>
          <p className="t w b" id="w1">
            <small>Built</small>Pipeline+
            <span>One board for every sales opportunity, so follow-ups stop disappearing.</span>
            <small className="st">Tech stack</small>
            <span className="st">Next.js 16, React 19, TypeScript, Tailwind 4, Supabase</span>
          </p>
          <p className="t w b" id="w2">
            <small>Built</small>Pulse
            <span>Where a project lives: its tasks, its updates and the people on it, in one place.</span>
            <small className="st">Tech stack</small>
            <span className="st">
              Next.js 16, React 19, TypeScript, Tailwind 4, Supabase (Auth, RLS, Realtime), Vercel cron
            </span>
          </p>
          <p className="t w d" id="w3">
            <small>Designed</small>Mail hop
            <span>
              Email is rebuilt before it reaches the inbox. The hard part was finding the right place to do it.
            </span>
          </p>
          <p className="t w b" id="w4">
            <small>Built</small>
            <a
              href="https://teukuafra.vercel.app"
              target="_blank"
              rel="noopener"
              aria-label="Teuku Afra, open the site in a new tab"
            >
              Teuku Afra
            </a>
            <span>A portfolio site I built and deploy for a friend.</span>
            <small className="st">Tech stack</small>
            <span className="st">Next.js, WebGL, Vercel</span>
          </p>
          <p className="t w d" id="w5">
            <small>Designed</small>Uploads cleaned at the proxy
            <span>Files are rebuilt on their way in. The application behind doesn’t have to change.</span>
          </p>
          <p className="t w d" id="w6">
            <small>Designed</small>Trial to decision
            <span>Twelve tests planned, six run, six passed. The useful part was the gap we found.</span>
          </p>
          <p className="t d" id="design">
            That’s what I<br />
            design <span className="b">and build.</span>
          </p>
          <div className="t b" id="email">
            Email me if you want
            <br />
            to talk about any of it.<small>Levi</small>
            <button data-go="contact">Contact</button>
          </div>
          <div id="ruler" aria-hidden="true">
            <i></i>
            <b></b>
          </div>
          <p id="hint">
            <small>Scroll</small>
          </p>
          <button className="t" id="end" aria-label="End of scroll, back to the top">
            <small>End of scroll ↑</small>
          </button>
          <p className="t d" id="set">
            One statue, two lamps.
            <br />
            <span className="b">The rest is design and code.</span>
          </p>
          <div id="plot">
            <svg aria-hidden="true">
              <path />
            </svg>
            <button className="lamp" aria-label="First lamp, drag it or use the arrow keys">
              <i></i>
              <small>Drag this lamp</small>
            </button>
            <button className="lamp" aria-label="Second lamp, drag it or use the arrow keys">
              <i></i>
              <small>Or this one</small>
            </button>
            <button id="spike" aria-label="You started here, back to the top">
              <small>You started here ↑</small>
            </button>
          </div>
          <div id="lost">
            <canvas aria-hidden="true"></canvas>
            <div aria-hidden="true">
              <b>Designed</b>
              <b>Built</b>
            </div>
            <div className="cap">
              <p>
                <small>Error 404, page not found</small>Every work starts as an empty frame.
              </p>
              <a href="/" data-go="home">
                Home
              </a>
            </div>
          </div>
        </div>
      </main>
      <button id="nib" aria-label="Menu" aria-expanded="false" aria-controls="menu"></button>
      <div id="ell" aria-hidden="true">
        <b>Menu</b>
      </div>
      <nav id="menu" aria-label="Site" inert></nav>
      <section id="about" className="lay" aria-label="About" inert>
        <h2 tabIndex={-1}>I’m Levi, a security solution architect and full-stack developer in Jakarta.</h2>
        <div id="bio">
          <p className="d">
            <small>What I design</small>File, data and endpoint security for enterprise clients, at an IT company in
            Jakarta. I stay with it from the first workshop to installation.
          </p>
          <p className="b">
            <small>What I build</small>Web apps, and the integrations that connect security products to the systems a
            company already uses. Before security, I spent a year as a frontend developer on healthcare and travel apps.
          </p>
          <p className="b e">
            <small>What I studied</small>Bachelor of Informatics and Master of Business Administration, both completed
            at Telkom University. One taught me how systems are built, the other how companies choose them.
          </p>
        </div>
      </section>
      <section id="works" className="lay" aria-label="Works" inert>
        <h2 tabIndex={-1}>Works</h2>
        <div id="case" tabIndex={0} role="region" aria-label="The case">
          <Cases />
        </div>
        <svg id="tie" aria-hidden="true">
          <path pathLength={1} />
          <circle r="4" />
        </svg>
        <div id="ctl">
          <button id="all">All works</button>
          <button id="next">Next</button>
        </div>
        <div id="hang"></div>
      </section>
      <section id="contact" className="lay" aria-label="Contact" inert>
        <h2 tabIndex={-1}>
          See where I’ve worked, write to me, or read my code.<small id="hour"></small>
        </h2>
        <div id="ways"></div>
      </section>
      <div id="was" aria-hidden="true" inert>
        <div>
          <canvas id="last"></canvas>
        </div>
      </div>
      <div id="enter"></div>
      <button id="bgm" aria-pressed="false">
        <svg viewBox="0 0 80 12" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 6Q24 6 30 9.4M50 9.4Q56 6 80 6" />
        </svg>
        <span>Music</span>
      </button>
      <div id="ask" hidden>
        <button id="loud">Enter with music</button>
        <button id="mute">Enter without music</button>
      </div>
      <div id="k" aria-hidden="true">
        <i></i>
        <i></i>
        <i></i>
        <i></i>
      </div>
      <Engine />
    </>
  );
}
