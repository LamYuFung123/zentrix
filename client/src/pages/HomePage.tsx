import PublicLayout from "../layouts/PublicLayout";
import Button from "../components/ui/Button/Button";
import Reveal from "../components/ui/Reveal/Reveal";

import styles from "./HomePage.module.css";

import shellyHero from "../assets/images/shelly-hero.png";
import shellyWorking from "../assets/images/shelly-working.png";
import homeLifestyle from "../assets/images/home-lifestyle.png";

function HomePage() {
  const goToBooking = () => {
    window.location.href = "/book";
  };

  return (
    <PublicLayout>
      <section className={styles.hero}>
        <div className={`container-app ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={styles.heroIntro}>
              Finance that starts with a conversation
            </p>

            <h1>
              Finance,
              <br />
              made <span>personal.</span>
            </h1>

            <p className={styles.heroText}>
              Clear mortgage guidance built around your goals, with a
              broker you can actually talk to.
            </p>

            <div className={styles.heroActions}>
              <Button 
                className={styles.heroBookingButton}
                onClick={goToBooking}>
                Book a meeting
              </Button>

              <a href="#approach" className={styles.secondaryLink}>
                See how it works
                <span aria-hidden="true">↘</span>
              </a>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.photoFrame}>
              <img
                src={shellyHero}
                alt="Shelly from Secure Finance Group"
                loading="eager"
              />

              <div className={styles.photoCaption}>
                <strong>Shelly</strong>
                <span>Mortgage Broker</span>
              </div>
            </div>

            <div className={styles.heroMessage}>
              <span className={styles.messageLine} />

              <p>
                You do not need to have everything figured out
                before we talk.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.introduction} id="approach">
        <div className="container-app">
          <Reveal>
            <div className={styles.introStatement}>
              <h2>
                The numbers matter.
                <br />
                <span>So does everything around them.</span>
              </h2>

              <p>
                Your plans, priorities and circumstances shape the
                right lending strategy. We start there.
              </p>
            </div>
          </Reveal>

          <div className={styles.introGrid}>
            <Reveal>
              <div className={styles.introImage}>
                <img
                  src={shellyWorking}
                  alt="Shelly speaking with a client"
                  loading="lazy"
                />
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className={styles.introContent}>
                <h3>There is no need to speak finance.</h3>

                <p>
                  Ask questions in your own words. Tell us what you
                  are considering, what is confusing, and what you
                  want life to look like next.
                </p>

                <p>
                  From there, we can work through the finance side
                  together.
                </p>

                <a href="/about" className={styles.inlineLink}>
                  Meet Shelly
                  <span>→</span>
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className={styles.services}>
        <div className="container-app">
          <Reveal>
            <div className={styles.servicesHeading}>
              <h2>
                What can we help
                <br />
                you work through?
              </h2>

              <p>
                You do not need to know which product you need.
                Start with what you are trying to achieve.
              </p>
            </div>
          </Reveal>

          <div className={styles.serviceMosaic}>
            <Reveal className={styles.primaryServiceReveal}>
              <a href="/services" className={styles.primaryService}>
                <img
                  src={homeLifestyle}
                  alt=""
                  loading="lazy"
                />

                <div className={styles.primaryOverlay} />

                <div className={styles.primaryServiceContent}>
                  <span>Buying a home</span>

                  <h3>
                    Make your next move with a clearer picture.
                  </h3>

                  <div className={styles.serviceAction}>
                    Explore home lending
                    <span>↗</span>
                  </div>
                </div>
              </a>
            </Reveal>

            <div className={styles.secondaryServices}>
              <Reveal delay={100}>
                <a
                  href="/services"
                  className={styles.secondaryService}
                >
                  <div>
                    <span className={styles.serviceLabel}>
                      Refinancing
                    </span>

                    <h3>
                      Does your current loan still fit?
                    </h3>

                    <p>
                      Review where you are now and whether there is
                      a better structure for what comes next.
                    </p>
                  </div>

                  <span className={styles.roundArrow}>↗</span>
                </a>
              </Reveal>

              <Reveal delay={180}>
                <a
                  href="/services"
                  className={`${styles.secondaryService} ${styles.blueService}`}
                >
                  <div>
                    <span className={styles.serviceLabel}>
                      Property investment
                    </span>

                    <h3>
                      Think beyond the next purchase.
                    </h3>

                    <p>
                      Consider lending as part of your broader
                      investment direction.
                    </p>
                  </div>

                  <span className={styles.roundArrow}>↗</span>
                </a>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.process}>
        <div className={`container-app ${styles.processGrid}`}>
          <Reveal>
            <div className={styles.processIntro}>
              <h2>
                A simpler way
                <br />
                through the process.
              </h2>

              <p>
                The goal is not to make you learn the mortgage
                process. It is to make sure you always understand
                your next step.
              </p>

              <Button
                variant="secondary"
                onClick={goToBooking}
              >
                Book a meeting
              </Button>
            </div>
          </Reveal>

          <div className={styles.steps}>
            <Reveal delay={0}>
              <div className={styles.step}>
                <span className={styles.stepNumber}>01</span>

                <div>
                  <h3>Start with a chat</h3>

                  <p>
                    Tell Shelly what you are thinking about and what
                    you want help understanding.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className={styles.step}>
                <span className={styles.stepNumber}>02</span>

                <div>
                  <h3>Understand your options</h3>

                  <p>
                    Work through suitable directions without getting
                    lost in lender language and fine print.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={200}>
              <div className={styles.step}>
                <span className={styles.stepNumber}>03</span>

                <div>
                  <h3>Know what happens next</h3>

                  <p>
                    Move forward with a clear plan, required
                    documents and the next action understood.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className={styles.personal}>
        <div className="container-app">
          <Reveal>
            <div className={styles.personalStatement}>
              <p>
                Good finance advice should feel less like dealing
                with a system
              </p>

              <h2>
                and more like having someone in your corner.
              </h2>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className={styles.personalFooter}>
              <div>
                <strong>Talk directly with Shelly.</strong>

                <p>
                  Start with a 30 minute Zoom or phone conversation.
                </p>
              </div>

              <Button onClick={goToBooking}>
                Book a meeting
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </PublicLayout>
  );
}

export default HomePage;