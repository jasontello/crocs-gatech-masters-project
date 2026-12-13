import "./landing.css";

const prototypeUrl = `${import.meta.env.BASE_URL}?prototype`;
const repositoryUrl = "https://github.com/jasontello/crocs-gatech-masters-project";
const evaluationPlanUrl = `${repositoryUrl}/blob/main/04_Development/app/docs/evaluation-plan.md`;

const prototypeFeatures = [
  "View refrigerator inventory",
  "Add items manually",
  "Use a simulated camera-assisted intake flow",
  "Review uncertain items",
  "Track date urgency",
  "Edit, use, discard, or remove items",
  "Use a wider desktop layout on a laptop",
];

const prototypeScreens = [
  {
    file: "home",
    title: "Home overview",
    alt: "Prototype home screen with three tracked groceries and two items to use soon.",
    caption: "A summary of the demo inventory highlights food to use first and provides an entry point for scanning groceries.",
  },
  {
    file: "inventory",
    title: "Refrigerator inventory",
    alt: "My Fridge screen with search and sample milk, chicken, and yogurt grouped by date urgency.",
    caption: "Users can search their inventory and open individual items to review or update their details.",
  },
  {
    file: "recognition-review",
    title: "Review a suggested item",
    alt: "Simulated camera recognition screen suggesting Whole Milk with options to confirm or edit it.",
    caption: "The simulated recognition flow asks users to confirm or correct a suggested item before adding it to a batch.",
  },
];

export function LandingPage() {
  return (
    <div className="landing-page">
      <a className="landing-skip-link" href="#landing-main">Skip to content</a>

      <header className="landing-header">
        <div className="landing-container landing-header-inner">
          <span className="landing-brand">
            <span className="landing-brand-mark" aria-hidden="true">
              <span className="fridge-mark">
                <span className="fridge-divider" />
                <span className="fridge-handle fridge-handle-top" />
                <span className="fridge-handle fridge-handle-bottom" />
                <span className="fridge-shelf fridge-shelf-one" />
                <span className="fridge-shelf fridge-shelf-two" />
              </span>
            </span>
            <span className="landing-wordmark">Fridge Inventory</span>
          </span>
          <span className="landing-header-context">Research prototype</span>
        </div>
      </header>

      <main id="landing-main" tabIndex={-1}>
        <section className="landing-hero landing-container" aria-labelledby="landing-title">
          <div className="landing-hero-copy">
            <p className="landing-kicker">Refrigerator inventory research</p>
            <h1 id="landing-title">Refrigerator Inventory</h1>
            <p className="landing-lead">
              A camera-assisted refrigerator inventory research prototype exploring ways to make
              household food tracking easier and help reduce avoidable food waste.
            </p>
            <div className="landing-actions">
              <a className="landing-button landing-button-primary" href={`${prototypeUrl}&guest`}>
                Try as guest
              </a>
              <a className="landing-button landing-button-secondary" href={prototypeUrl}>
                Launch Prototype
              </a>
            </div>
            <p className="guest-hint">Guest mode opens a sample fridge without an account. Changes reset on reload.</p>
          </div>
          <img
            className="landing-hero-image"
            src={`${import.meta.env.BASE_URL}assets/editorial/imperfect-orange.webp`}
            width={640}
            height={640}
            alt=""
            aria-hidden="true"
          />
        </section>

        <div className="landing-content landing-container">
          <section className="landing-section landing-section-split" aria-labelledby="problem-heading">
            <h2 id="problem-heading">The Problem</h2>
            <p>
              Household food can be forgotten, expire, or be discarded because people may not have
              an easy way to keep track of what is already in their refrigerator.
            </p>
          </section>

          <section className="landing-section landing-section-split" aria-labelledby="goal-heading">
            <h2 id="goal-heading">Research Goal</h2>
            <div className="landing-copy">
              <p>
                This project explores whether a camera-assisted refrigerator inventory interface can
                reduce the effort required to record and manage food compared with manual inventory entry.
              </p>
              <h3>Research Question</h3>
              <p>
                To what extent can camera-assisted food logging reduce the time and effort required
                to maintain a refrigerator inventory compared with manual entry?
              </p>
              <p>
                Planned evaluation will compare task-completion time, recognition corrections, and
                perceived effort across the two entry methods. Reduced food waste is a longer-term
                motivation; it has not been demonstrated by this prototype.
              </p>
            </div>
          </section>

          <section className="landing-section landing-section-split" aria-labelledby="evaluation-heading">
            <div>
              <h2 id="evaluation-heading">Evaluation Plan</h2>
              <p className="landing-status-date">
                Drafted <time dateTime="2026-10-03">October 3, 2026</time>
              </p>
            </div>
            <div className="landing-copy">
              <p>
                A proposed pilot compares adding the same grocery through manual entry and the
                simulated camera flow. It defines a consistent starting point, task completion,
                timing, corrections, recovery notes, and perceived effort.
              </p>
              <p>
                The plan also checks whether users understand that recognition and some dates are
                simulated. No participant sessions or study results are reported yet.
              </p>
              <p><a className="landing-text-link" href={evaluationPlanUrl}>Read the proposed evaluation plan</a></p>
            </div>
          </section>

          <section className="landing-section landing-prototype" aria-labelledby="prototype-heading">
            <div>
              <h2 id="prototype-heading">Prototype</h2>
              <p>In the current prototype, users can:</p>
            </div>
            <div>
              <ul className="landing-feature-list">
                {prototypeFeatures.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
              <p className="landing-prototype-note">
                Product recognition and some camera behaviors are currently simulated for research
                prototyping. Live AI recognition is not implemented.
              </p>
              <a className="landing-text-link" href={prototypeUrl}>Launch Prototype</a>
            </div>
          </section>

          <section id="prototype-screens" className="landing-section" aria-labelledby="screens-heading">
            <h2 id="screens-heading">Prototype Screens</h2>
            <p className="landing-status-date">
              Captured <time dateTime="2026-09-26">September 26, 2026</time> · Sample groceries and simulated recognition.
              Select an image to view the full screenshot.
            </p>
            <div className="landing-screen-gallery">
              {prototypeScreens.map((screen) => (
                <figure className="landing-screen" key={screen.file}>
                  <a
                    href={`${import.meta.env.BASE_URL}assets/prototype/${screen.file}.webp`}
                    aria-label={`View full screenshot: ${screen.title}`}
                  >
                    <img
                      src={`${import.meta.env.BASE_URL}assets/prototype/${screen.file}.webp`}
                      width={780}
                      height={1688}
                      loading="lazy"
                      decoding="async"
                      alt={screen.alt}
                    />
                  </a>
                  <figcaption>
                    <h3>{screen.title}</h3>
                    <p>{screen.caption}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          <section className="landing-section landing-workflow" aria-labelledby="workflow-heading">
            <h2 id="workflow-heading">How the System Works</h2>
            <p className="landing-workflow-intro">
              The mobile-first concept follows the sequence below. The current prototype lets users
              explore the intake and review interactions with simulated recognition results.
            </p>
            <ol className="landing-workflow-list">
              <li>
                <h3>Scan on phone</h3>
                <p>
                  Start camera-assisted intake or select a food photo. The prototype simulates
                  scanning and supports local photo selection and preview, with manual entry as a fallback.
                </p>
              </li>
              <li>
                <h3>Review recognition results</h3>
                <p>
                  Confirm or correct the suggested item and review uncertain matches before adding
                  a batch. Current suggestions come from scripted demo scenarios.
                </p>
              </li>
              <li>
                <h3>Maintain refrigerator inventory</h3>
                <p>
                  View items and date urgency, edit details, and mark food used or discarded.
                  Signed-in users can select Save to account in Settings to keep changes across devices.
                </p>
              </li>
              <li>
                <h3>Account storage pilot</h3>
                <p>
                  Sign in with a fridge account to open your inventory.
                  Use Save to account in Settings after editing and refresh to load those changes on another device.
                </p>
              </li>
            </ol>
          </section>

          <section className="landing-section landing-section-split" aria-labelledby="stage-heading">
            <div>
              <h2 id="stage-heading">Current Stage</h2>
              <p className="landing-status-date">
                Updated <time dateTime="2026-12-13">December 13, 2026</time>
              </p>
            </div>
            <div className="landing-copy">
              <p>
                This project is an interaction prototype for exploring the food
                logging workflow. Inventory management, local photo preview, and browser storage
                work; recognition is simulated so the review and recovery paths can be explored.
                In Scan groceries, take or choose a barcode photo. Check the decoded digits or type a package barcode to look up its name in Open Food Facts. Try 3017620422003, review the suggestion, and add the date from your package.
                A wider laptop layout now provides side navigation and desktop views for inventory
                and scanning while retaining the phone layout on smaller screens.
                Users can create named fridges, switch between their inventories, choose a destination
                for grocery batches, and move items between fridges. Existing items stay in Main fridge. An account storage pilot now provides private saves, explicit browser inventory import, and conflict detection. Guests can try the same inventory tools without signing in.
              </p>
              <p>
                A draft evaluation plan now defines comparison tasks and measures. The next steps
                are mentor review and a pilot before evaluating the intake paths. No completed participant studies or
                measured reductions in logging effort or food waste are reported here.
              </p>
            </div>
          </section>

          <section className="landing-section landing-section-split" aria-labelledby="privacy-heading">
            <h2 id="privacy-heading">Privacy and security</h2>
            <div className="landing-copy">
              <p>Guest mode uses sample groceries in memory and never loads or saves account inventory. Sign in to keep a personal fridge. If you used the earlier browser inventory, you can import those groceries into an empty account and review them before saving.</p>
              <p>Your barcode photo stays on your device. When you select Look up product, Open Food Facts receives the barcode digits and can see your device's internet address. You can enter the product name manually to skip the lookup.</p>
              <p>In the account pilot, Supabase handles sign-in. Save to account sends your fridge names and grocery records to Supabase. Database access rules limit each signed-in user to their own inventory. Sign out after using a shared device.</p>
            </div>
          </section>

          <section className="landing-section landing-section-split" aria-labelledby="limitations-heading">
            <div>
              <h2 id="limitations-heading">Current Limitations</h2>
              <p className="landing-status-date">
                Updated <time dateTime="2026-12-13">December 13, 2026</time>
              </p>
            </div>
            <ul className="landing-detail-list">
              <li>
                Camera permission, the scanner preview, live camera detection, food recognition, and
                printed-date reading use deterministic simulations. Typed barcode lookup requires an internet connection and catalog coverage.
              </li>
              <li>
                The guest fridge resets on reload. Account mode requires an internet connection and explicit Save and Refresh actions.
                Signup email delivery is currently restricted to the project team. Shared households, automatic synchronization,
                offline account editing, and a recovery history are not implemented. Clearing browser data removes local inventory.
              </li>
              <li>
                Estimated use-first dates are illustrative guidance, not verified package-specific
                expiration dates or a guarantee of food safety.
              </li>
              <li>
                Marking food used or discarded removes it from the active inventory; a persistent
                outcome history and study measurements are not implemented.
              </li>
            </ul>
          </section>

          <section className="landing-section landing-section-split" aria-labelledby="vision-heading">
            <h2 id="vision-heading">System Vision</h2>
            <div className="landing-copy">
              <p>
                The intended direction is phone-based capture, user-reviewed recognition, and a
                shared refrigerator inventory that can also be accessed from desktop or web.
                Mobile and desktop clients would use the same backend rather than separate device inventories.
              </p>
              <p>
                Future development would require real camera and recognition integration, household sharing
                and automatic synchronization, and a way to measure logging
                effort and inventory outcomes. These are planned capabilities, not features of the current prototype.
              </p>
            </div>
          </section>

          <section className="landing-section landing-section-split" aria-labelledby="information-heading">
            <h2 id="information-heading">Project Information</h2>
            <div className="landing-project-information">
              <p><strong>Researcher:</strong> Jason Tello</p>
              <p><a className="landing-text-link" href={repositoryUrl}>View GitHub</a></p>
            </div>
          </section>
        </div>
      </main>

      <footer className="landing-footer">
        <div className="landing-container">Refrigerator Inventory</div>
      </footer>
    </div>
  );
}
