import styles from "./Footer.module.css";

interface FooterProps {
  instagramUrl?: string;
  linkedinUrl?: string;
  tiktokUrl?: string;
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M3 8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8Zm5-3a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H8Zm7.597 2.214a1 1 0 0 1 1-1h.01a1 1 0 1 1 0 2h-.01a1 1 0 0 1-1-1ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm-5 3a5 5 0 1 1 10 0 5 5 0 0 1-10 0Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M12.51 8.796v1.697a3.738 3.738 0 0 1 3.288-1.684c3.455 0 4.202 2.16 4.202 4.97V19.5h-3.2v-5.072c0-1.21-.244-2.766-2.128-2.766-1.827 0-2.139 1.317-2.139 2.676V19.5h-3.19V8.796h3.168ZM7.2 6.106a1.61 1.61 0 0 1-.988 1.483 1.595 1.595 0 0 1-1.743-.348A1.607 1.607 0 0 1 5.6 4.5a1.601 1.601 0 0 1 1.6 1.606Z"
        clipRule="evenodd"
      />

      <path d="M7.2 8.809H4V19.5h3.2V8.809Z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M16.6 5.82A4.84 4.84 0 0 1 15.54 3h-3.61v13.94a3.03 3.03 0 1 1-2.1-2.89v-3.68a6.64 6.64 0 1 0 5.71 6.57V9.87a8.4 8.4 0 0 0 4.91 1.57V7.85a4.87 4.87 0 0 1-3.85-2.03Z" />
    </svg>
  );
}

function Footer({
  instagramUrl,
  linkedinUrl,
  tiktokUrl,
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="container-app">
        <div className={styles.cta}>
          <div className={styles.ctaCopy}>
            <span className={styles.eyebrow}>
              Ready when you are
            </span>

            <h2>
              Finance starts with
              <br />
              a conversation.
            </h2>

            <p>
              Tell us what you’re thinking about and we’ll help you
              work out the next step.
            </p>
          </div>

          <div className={styles.ctaActions}>
            <a
              href="/book"
              className={styles.primaryAction}
            >
              Book a meeting
              <span aria-hidden="true">→</span>
            </a>

            <a
              href="/contact"
              className={styles.secondaryAction}
            >
              Contact us
            </a>
          </div>
        </div>

        <div className={styles.divider} />

        <div className={styles.footerGrid}>
          <div className={styles.brand}>
            <a
              href="/"
              className={styles.logo}
              aria-label="Secure Finance Group home"
            >
              <span className={styles.logoPrimary}>
                Secure
              </span>

              <span className={styles.logoSecondary}>
                Finance Group
              </span>
            </a>

            <p>
              Personal finance guidance for everyday Australians.
            </p>

            <a
              className={styles.phone}
              href="tel:+61466359333"
            >
              0466 359 333
            </a>
          </div>

          <nav
            className={styles.footerNavigation}
            aria-label="Footer navigation"
          >
            <span className={styles.columnHeading}>
              Explore
            </span>

            <a href="/">Home</a>
            <a href="/services">Services</a>
            <a href="/about">About</a>
            <a href="/contact">Contact</a>
            <a href="/book">Book a meeting</a>
          </nav>

          <div className={styles.socialColumn}>
            <span className={styles.columnHeading}>
              Follow
            </span>

            <p>
              Follow Secure Finance Group for finance tips,
              updates and helpful explanations.
            </p>

            <div className={styles.socialLinks}>
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  className={styles.socialLink}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Secure Finance Group on Instagram"
                >
                  <InstagramIcon />
                </a>
              )}

              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  className={styles.socialLink}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Secure Finance Group on LinkedIn"
                >
                  <LinkedInIcon />
                </a>
              )}

              {tiktokUrl && (
                <a
                  href={tiktokUrl}
                  className={styles.socialLink}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Secure Finance Group on TikTok"
                >
                  <TikTokIcon />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <span>
            © {currentYear} Secure Finance Group
          </span>

          <span>
            Personal finance, personally.
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;