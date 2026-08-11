import { useState } from "react";
import Button from "../../ui/Button/Button";
import styles from "./Navbar.module.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={styles.header}>
      <div className={`container-app ${styles.navbar}`}>
        <a href="/" className={styles.logo} aria-label="Secure Finance Group home">
          <span className={styles.logoPrimary}>Secure</span>
          <span className={styles.logoSecondary}>Finance Group</span>
        </a>

        <button
          className={styles.menuButton}
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((current) => !current)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          className={`${styles.navigation} ${
            menuOpen ? styles.navigationOpen : ""
          }`}
          aria-label="Main navigation"
        >
          <a href="/" className={styles.navLink}>
            Home
          </a>

          <a href="/services" className={styles.navLink}>
            Services
          </a>

          <a href="/about" className={styles.navLink}>
            About
          </a>

          <a href="/contact" className={styles.navLink}>
            Contact
          </a>

          <a href="/book" className={styles.bookingLink}>
            <Button>Book a meeting</Button>
          </a>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;