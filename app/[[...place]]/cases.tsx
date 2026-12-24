// The story and the details behind each designed work. data-i is the number of the work in the engine (ROOM).
export default function Cases() {
  return (
    <>
      <article data-i="3" aria-label="Mail hop" hidden>
        <button className="more">Read the case</button>
        <div className="bar">Mail hop</div>
        <div className="in">
          <p className="state">Built and load-tested in a lab, December 2026</p>
          <div className="story">
            <div>
              <h3>The problem</h3>
              <p data-see="530 24 712 306" data-r="1242 290" data-l="530 290">
                A mail server can filter spam and scan for viruses. The attachment that gets through is still the one
                the sender made. I wanted every message taken apart and rebuilt from known-good parts before anyone
                could open it.
              </p>
            </div>
            <div>
              <h3>What I did</h3>
              <p data-see="300 30 200 312" data-r="490 76" data-l="310 86">
                The first idea was the front door: point the domain’s mail record at a new stop. But mail between two
                colleagues never goes outside, so it would never pass the door.
              </p>
              <p data-see="528 22 716 310, 436 332 822 304" data-t="1.4 13" data-r="1242 529" data-l="720 529">
                I moved the stop inside the mail server, after the queue and before the mailbox. Both kinds of mail have
                to cross it.
              </p>
            </div>
            <div>
              <h3>The hard part</h3>
              <p data-see="720 440 210 178" data-t="3.5 8.7" data-r="930 604" data-l="720 529">
                My first version was correct and too slow. The server ran only a few cleaning jobs at a time, and at the
                busiest rate a message waited over two minutes for its turn. The cleaning itself took about a second. So
                I rebuilt it as a relay, a small service that collects messages by itself, fifteen at a time.
              </p>
            </div>
            <div>
              <h3>The result</h3>
              <p data-see="" data-t="22 26.6">
                At the busiest rate, the time for 95% of mail to land went from 307 seconds to 17.6. The cleaning was
                not the slow part. The queue was.
              </p>
            </div>
            <div className="tech">
              <h3>Tech</h3>
              <p data-see="">Node.js · Mail queue · REST API · HMAC · Windows service</p>
            </div>
          </div>
          <details>
            <summary>Technical details</summary>
            <h4>One message, step by step</h4>
            <ol>
              <li data-see="575 88 255 166" data-t="1.4 3" data-r="600 128 76" data-l="575 160">
                It arrives, from outside or from a colleague. The server’s spam and virus checks run as before.
              </li>
              <li data-see="650 254 112 184, 575 88 255 166" data-t="3 4.8" data-r="767 292" data-l="733 292">
                A filter rule sets it aside in a folder. Nothing reaches the mailbox yet.
              </li>
              <li data-see="720 440 210 178" data-t="4.4 5.4" data-r="930 604" data-l="720 529">
                The relay picks it up. It checks the folder every 0.1 seconds.
              </li>
              <li data-see="992 440 250 178" data-t="5 7.5" data-r="1242 529" data-l="992 604">
                The cleaning engine rebuilds the whole message, body and attachments, over REST.
              </li>
              <li data-see="772 254 170 184, 575 88 255 166" data-t="7.6 10.2" data-r="822 318" data-l="788 318">
                The relay puts the clean version back in the queue, with its key.
              </li>
              <li data-see="838 88 172 166" data-t="10.2 12.7" data-r="980 252 290" data-l="900 252 290">
                A last rule checks the key before delivery.
              </li>
            </ol>
            <h4>Seconds until 95% of mail had landed</h4>
            <div className="scroll" data-see="720 440 210 178" data-r="930 604" data-l="720 529">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Design</th>
                    <th scope="col">Normal hour</th>
                    <th scope="col">Busy hour</th>
                    <th scope="col">Peak hour</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Called once per message</th>
                    <td>15.1</td>
                    <td>11.7</td>
                    <td>307.1</td>
                  </tr>
                  <tr>
                    <th scope="row">Relay over SMTP</th>
                    <td>21.0</td>
                    <td>20.6</td>
                    <td>24.4</td>
                  </tr>
                  <tr>
                    <th scope="row">Relay through a folder</th>
                    <td>14.5</td>
                    <td>13.4</td>
                    <td>17.6</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p data-see="">
              Nine load runs and 64,012 delivered copies across the three designs. Every one had been through the stop.
            </p>
            <h4>Choices, and what they cost</h4>
            <dl>
              <dt data-see="530 24 712 306" data-r="1242 290" data-l="530 290">
                Inside the server, not at the front door
              </dt>
              <dd>
                Mail between colleagues never passes the front door. The price is a connector we have to look after
                ourselves.
              </dd>
              <dt data-see="720 440 210 178" data-r="930 604" data-l="720 529">
                A relay that collects, not a script that is called
              </dt>
              <dd>
                It is not held back by the server’s own limit. The price is a service that has to be up and watched.
              </dd>
              <dt data-see="992 440 250 178" data-r="1242 529" data-l="992 604">
                If the engine is down: hold the mail, or let it through with a mark
              </dt>
              <dd>
                That risk is different for every client, so it is a setting. It has to be agreed before going live.
              </dd>
            </dl>
            <h4>What this does not show</h4>
            <p data-see="">
              The mail was synthetic, not a client’s. Outgoing mail is not covered. “Went through the engine” does not
              mean free of every threat. On an ordinary busy hour the first version was slightly faster.
            </p>
          </details>
        </div>
      </article>
      <article data-i="5" aria-label="Uploads cleaned at the proxy" hidden>
        <button className="more">Read the case</button>
        <div className="bar">Uploads cleaned at the proxy</div>
        <div className="in">
          <p className="state">Proof of concept, three to four weeks of testing</p>
          <div className="story">
            <div>
              <h3>The problem</h3>
              <p data-see="923 38 243 286" data-r="1166 181" data-l="923 285">
                The application was already running, and nobody wanted to open it up. People were uploading files, and
                some of them could carry more than they showed. The brief, as I heard it: clean every upload, change
                nothing in the app.
              </p>
            </div>
            <div>
              <h3>What I did</h3>
              <p data-see="464 24 352 524, 822 374 330 174" data-t="2.8 14.4" data-r="1150 470" data-l="464 500">
                An upload already crosses the network on its way in, so I cleaned it there. A proxy pauses the request
                and hands it to a small service I wrote in Node.js. The service takes the file out, has it rebuilt by a
                cleaning engine, and puts the clean one back.
              </p>
            </div>
            <div>
              <h3>The hard part</h3>
              <p data-see="464 374 702 258" data-t="10.5 12.7" data-r="1150 610" data-l="464 500">
                The file arrives inside a package. Testing turned up a problem with how that package was handled, and I
                fixed it. A cleaned file also looks just like the original, so I built a dashboard that shows what came
                in, what was found, and how each file ended up.
              </p>
            </div>
            <div>
              <h3>The result</h3>
              <p data-see="" data-t="14.4 19.2">
                The client’s use case worked, and the application stayed as it was. My team still uses the same lab when
                another client asks.
              </p>
            </div>
            <div className="tech">
              <h3>Tech</h3>
              <p data-see="">Node.js · ICAP REQMOD · Multipart · REST API · Dashboard</p>
            </div>
          </div>
          <details>
            <summary>Technical details</summary>
            <h4>One upload, step by step</h4>
            <ol>
              <li data-see="350 24 466 266" data-t="1.2 3.2" data-r="640 24 6" data-l="464 120">
                The proxy opens the encrypted connection and holds the request. The application has received nothing
                yet.
              </li>
              <li data-see="464 24 352 524" data-t="4 6" data-r="560 548 642" data-l="464 500">
                It sends the whole request to my service over ICAP.
              </li>
              <li data-see="464 374 352 174" data-t="5.8 6.6" data-r="560 548 642" data-l="464 500">
                The service opens the multipart package and finds the file.
              </li>
              <li data-see="822 374 330 174" data-t="6.6 10.4" data-r="1150 470" data-l="904 395">
                The cleaning engine, a separate system, builds a new file from known-good content.
              </li>
              <li data-see="464 374 352 174" data-t="10.5 12.4" data-r="560 548 642" data-l="464 500">
                The service closes the package around the new file and corrects its length.
              </li>
              <li data-see="822 38 346 288, 464 24 352 266" data-t="12.5 17" data-r="1166 181" data-l="464 120">
                The proxy sends the rewritten request on to the application.
              </li>
            </ol>
            <h4>Choices, and what they cost</h4>
            <dl>
              <dt data-see="464 24 352 266" data-r="640 24 6" data-l="464 120">
                In the network path, not in the application
              </dt>
              <dd>The application’s code could stay as it was. The price is one more thing every upload depends on.</dd>
              <dt data-see="464 24 352 524" data-r="560 548 642" data-l="464 500">
                ICAP between the proxy and the service
              </dt>
              <dd>
                It is an open protocol that many proxies support, so the service is not tied to one brand. The price is
                following its rules on how a request is wrapped.
              </dd>
              <dt data-see="464 24 352 266" data-r="640 24 6" data-l="464 120">
                Three proxy architectures compared
              </dt>
              <dd>I weighed each one against the same brief: clean every upload, change nothing in the app.</dd>
            </dl>
            <h4>How it should fail</h4>
            <p data-see="464 374 352 174" data-r="560 548 642" data-l="464 500">
              This is the design, not a test log. If the service is down, the upload should be refused. ICAP also lets a
              proxy send the original through, so this has to be set on purpose. A blocked file should come back with a
              reason.
            </p>
            <h4>What this does not show</h4>
            <p data-see="">It was a proof of concept, not production. Only uploads are covered, not downloads.</p>
          </details>
        </div>
      </article>
      <article data-i="0" aria-label="Data Journey" hidden>
        <button className="more">Read the case</button>
        <div className="bar">Data Journey</div>
        <div className="in">
          <p className="state">Design. The first two gates ran as web demos</p>
          <div className="story">
            <div>
              <h3>The problem</h3>
              <p data-see="24 134 142 230" data-r="95 134 2" data-l="24 250">
                A file can carry something hidden. A card number can be copied. A credential that one system uses to
                reach another can be read. Each of those has its own protection, usually bought and run on its own.
              </p>
            </div>
            <div>
              <h3>What I did</h3>
              <p data-see="182 20 916 344" data-r="1098 40" data-l="182 200">
                I designed one door for all of it. What the data holds decides which gates it meets. A card number meets
                one. A file that holds all three meets them all.
              </p>
              <p data-see="182 60 320 576, 182 20 916 40" data-t="2.4 6.4" data-r="341 20 2" data-l="216 600">
                <b>Rebuild.</b> Only the parts known to be good are copied into a new file.
              </p>
              <p data-see="480 60 320 576, 182 20 916 40" data-t="7.8 10.4" data-r="640 20 2" data-l="640 636 645">
                <b>Replace.</b> The card number is swapped for a stand-in with the same number of digits, so the systems
                around it keep working.
              </p>
              <p data-see="779 60 319 576, 182 20 916 40" data-t="12.3 15.2" data-r="939 20 2" data-l="939 636 645">
                <b>Seal.</b> The credential is encrypted with a key that never leaves its hardware.
              </p>
            </div>
            <div>
              <h3>The hard part</h3>
              <p data-see="814 452 250 184" data-r="1064 544" data-l="814 544">
                Keys get old. Changing one means opening everything it sealed and sealing it again, without losing
                anything halfway. I designed that rotation to stop safely when a step fails.
              </p>
            </div>
            <div>
              <h3>The result</h3>
              <p data-see="1114 134 142 230" data-t="15.4 17.6" data-r="1256 250" data-l="1114 340">
                The file still opens and the number still fits its field, but neither is the original.
              </p>
            </div>
            <div className="tech">
              <h3>Tech</h3>
              <p data-see="">
                REST API · Content disarm &amp; reconstruction · Tokenization &amp; masking · AES-256 · PKCS#11 · HSM
              </p>
            </div>
          </div>
          <details>
            <summary>Technical details</summary>
            <h4>What the application keeps</h4>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Gate</th>
                    <th scope="col">It sends</th>
                    <th scope="col">It gets back</th>
                    <th scope="col">What stays behind</th>
                  </tr>
                </thead>
                <tbody>
                  <tr data-see="182 60 320 576, 182 20 916 40" data-t="5.4 6.4" data-r="341 20 2" data-l="216 600">
                    <th scope="row">Rebuild</th>
                    <td>a file</td>
                    <td>a new file</td>
                    <td>the original file</td>
                  </tr>
                  <tr data-see="480 60 320 576, 182 20 916 40" data-t="9.4 10.4" data-r="640 20 2" data-l="640 636 645">
                    <th scope="row">Replace</th>
                    <td>a card number</td>
                    <td>a stand-in, or a view with the digits covered</td>
                    <td>the real number, unless it has permission</td>
                  </tr>
                  <tr
                    data-see="779 60 319 576, 182 20 916 40"
                    data-t="14.2 15.2"
                    data-r="939 20 2"
                    data-l="939 636 645"
                  >
                    <th scope="row">Seal</th>
                    <td>a token or an API key</td>
                    <td>the encrypted version</td>
                    <td>the key that locks it</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <h4>Choices, and what they cost</h4>
            <dl>
              <dt data-see="182 20 916 344" data-r="1098 40" data-l="182 200">
                One platform in front of three systems
              </dt>
              <dd>
                An application only has to know one API. The price: if the platform stops, all three gates stop with it.
              </dd>
              <dt data-see="480 60 320 306, 182 20 916 40" data-r="640 20 2" data-l="500 200">
                A stand-in in the same format
              </dt>
              <dd>
                Older databases and applications keep working. The price is that it can be mistaken for a real number,
                so there has to be a way to tell them apart.
              </dd>
              <dt data-see="814 452 250 184" data-r="1064 544" data-l="814 544">
                Keys in hardware, over PKCS#11
              </dt>
              <dd>The key cannot be exported. The price is that every lock and unlock depends on that device.</dd>
              <dt data-see="814 452 250 184" data-r="1064 544" data-l="814 544">
                A key change that stops when a step fails
              </dt>
              <dd>
                Nothing is lost halfway. The price is that the old key has to stay until the last record has moved.
              </dd>
            </dl>
            <h4>What this does not show</h4>
            <p data-see="">
              A rebuilt file can lose parts the engine does not recognise. The key change is a design; I make no claim
              here about live data.
            </p>
          </details>
        </div>
      </article>
      <article data-i="6" aria-label="Trial to decision" hidden>
        <button className="more">Read the case</button>
        <div className="bar">Trial to decision</div>
        <div className="in">
          <p className="state">Interim, 6 of 12 run, October 2026</p>
          <div className="story">
            <div>
              <h3>The problem</h3>
              <p data-see="462 44 456 296" data-t="1.4 8.2" data-r="745 58 10" data-l="466 240">
                A demo shows what a product can do. We wanted to know where it stops. This one opens websites somewhere
                else: the page’s code runs in a remote browser, and your laptop only receives the result.
              </p>
            </div>
            <div>
              <h3>What I did</h3>
              <p data-see="462 44 456 296, 430 566 500 52" data-r="745 58 10" data-l="466 240">
                Before testing anything, I wrote down what a pass looks like: twelve tests, four areas, two paths.
              </p>
              <p data-see="1040 96 190 190, 922 140 116 146" data-t="2.9 5.9" data-r="1230 190" data-l="1040 116">
                Then we asked a web page where it was running. Opened normally, it described my laptop, down to its
                eight cores. Opened through the product, the same page described another machine.
              </p>
            </div>
            <div>
              <h3>The gap</h3>
              <p data-see="535 264 372 50" data-t="10.6 12" data-r="917 300" data-l="535 289">
                Pasting was limited to 32 characters, and the limit only looks at length. The ID numbers we used are 11
                characters long. One of them would fit.
              </p>
            </div>
            <div>
              <h3>Where it stands</h3>
              <p data-see="" data-t="14 16">
                The six tests we ran all passed. Speed still has to be measured, and five tests are waiting on their
                setup, so there is no decision yet. The passes were expected. The gap was worth the trial.
              </p>
            </div>
            <div className="tech">
              <h3>Tech</h3>
              <p data-see="">Remote browser isolation · File sanitisation · Read-only mode · Browser DLP</p>
            </div>
          </div>
          <details>
            <summary>Technical details</summary>
            <h4>The invoice that runs a script</h4>
            <p data-see="535 160 300 50, 846 190 44 50" data-r="868 193 10" data-l="535 185">
              We made a PDF that runs a script the moment it opens. It came back with the same text, and nothing ran.
              The rebuild took 128.6 milliseconds.
            </p>
            <h4>Two files that look alike</h4>
            <p data-see="535 264 372 50" data-r="917 300" data-l="535 289">
              Two Word files, almost the same size, went to the same AI tool. One held made-up ID numbers. That one was
              stopped. The other went through.
            </p>
            <h4>How the trial runs</h4>
            <ol data-see="">
              <li>Pass mark: twelve tests, each with a written condition.</li>
              <li>Run: against a baseline, three or more times if it is timed.</li>
              <li>Evidence: every result gets an ID and is kept.</li>
              <li>One page: what passed, what did not, what it cannot prove. Still to come.</li>
              <li>Go on, or stop with the reasons. Still to come.</li>
            </ol>
            <h4>The twelve tests</h4>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Area</th>
                    <th scope="col">Test</th>
                    <th scope="col">Passes only if</th>
                    <th scope="col">Result</th>
                  </tr>
                </thead>
                <tbody>
                  <tr data-see="664 162 46 46" data-r="687 170 160" data-l="687 200 211">
                    <td>Isolation</td>
                    <td>Open a risky page</td>
                    <td>nothing from it runs on the device</td>
                    <td>Passed</td>
                  </tr>
                  <tr data-see="704 162 46 46" data-r="727 170 160" data-l="727 200 211">
                    <td>Isolation</td>
                    <td>Download a document</td>
                    <td>it opens, and active parts are handled by policy</td>
                    <td>Passed</td>
                  </tr>
                  <tr data-see="744 162 46 46" data-r="767 170 160" data-l="767 200 211">
                    <td>Isolation</td>
                    <td>Browse and watch video</td>
                    <td>key functions work within the agreed load time</td>
                    <td>Not run yet</td>
                  </tr>
                  <tr data-see="784 162 46 46" data-r="807 170 160" data-l="807 200 211">
                    <td>Isolation</td>
                    <td>Read-only mode</td>
                    <td>the page can be read, and typing is restricted</td>
                    <td>Passed</td>
                  </tr>
                  <tr data-see="664 214 46 46" data-r="687 252 258" data-l="687 252 263">
                    <td>Phishing</td>
                    <td>Fake brand page</td>
                    <td>it is caught before the test credentials are sent</td>
                    <td>Deferred</td>
                  </tr>
                  <tr data-see="704 214 46 46" data-r="727 252 258" data-l="727 252 263">
                    <td>Phishing</td>
                    <td>File smuggled inside a page</td>
                    <td>only what policy allows reaches the device</td>
                    <td>Deferred</td>
                  </tr>
                  <tr data-see="664 266 46 46" data-r="687 304 315" data-l="687 304 315">
                    <td>Data loss</td>
                    <td>Paste into an AI tool</td>
                    <td>sensitive samples are blocked or masked, and logged</td>
                    <td>Passed, with a gap</td>
                  </tr>
                  <tr data-see="704 266 46 46" data-r="727 304 315" data-l="727 304 315">
                    <td>Data loss</td>
                    <td>Upload to an outside site</td>
                    <td>the file is stopped and never arrives</td>
                    <td>Passed</td>
                  </tr>
                  <tr data-see="744 266 46 46" data-r="767 304 315" data-l="767 304 315">
                    <td>Data loss</td>
                    <td>Session watermark</td>
                    <td>name and time show on screen and in a screenshot</td>
                    <td>Passed</td>
                  </tr>
                  <tr data-see="566 568 48 48" data-r="590 608 620" data-l="590 608 620">
                    <td>Access</td>
                    <td>Personal device, internal app</td>
                    <td>only the approved person gets in, and the session ends on time</td>
                    <td>Deferred</td>
                  </tr>
                  <tr data-see="614 568 48 48" data-r="638 608 620" data-l="638 608 620">
                    <td>Access</td>
                    <td>Access by role</td>
                    <td>refusals happen before the app is reached</td>
                    <td>Deferred</td>
                  </tr>
                  <tr data-see="662 568 48 48" data-r="686 608 620" data-l="686 608 620">
                    <td>Access</td>
                    <td>Upload to an internal app</td>
                    <td>a bad file is held, and a good one still goes through</td>
                    <td>Deferred</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <h4>Choices, and what they cost</h4>
            <dl>
              <dt data-see="">Pass marks before the first test</dt>
              <dd>Nobody can move the mark after seeing the demo. The price is agreeing on it up front.</dd>
              <dt data-see="535 264 372 50" data-r="917 300" data-l="535 289">
                The limits are written down too
              </dt>
              <dd>It keeps the result honest. The price is that it sounds less impressive.</dd>
            </dl>
            <h4>What this does not show</h4>
            <p data-see="">
              A harmless test file only shows that the scanner is on. It says nothing about an attack nobody has seen
              yet. Two of the passes also need one more piece of evidence: a recording of what ran on the laptop, and a
              check that the stopped file never arrived.
            </p>
          </details>
        </div>
      </article>
    </>
  );
}
