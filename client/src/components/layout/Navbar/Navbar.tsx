import { useState } from "react";
import { Link, NavLink } from "react-router";

import styles from "./Navbar.module.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header className={styles.header}>
      <div className={`container-app ${styles.navbar}`}>
        <Link
          to="/"
          className={styles.brand}
          aria-label="Secure Finance Group home"
          onClick={closeMenu}
        >
          <span className={styles.brandMark}>S</span>

          <span className={styles.brandText}>
            <strong>Secure Finance Group</strong>
            <small>Mortgage & lending guidance</small>
          </span>
        </Link>

        <button
          className={`${styles.menuButton} ${
            menuOpen ? styles.menuButtonOpen : ""
          }`}
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() =>
            setMenuOpen((current) => !current)
          }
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
          <NavLink
            to="/"
            end
            onClick={closeMenu}
            className={({ isActive }) =>
              `${styles.navLink} ${
                isActive ? styles.active : ""
              }`
            }
          >
            Home
          </NavLink>
          {/* 
          <a
            href=""
            className={styles.navLink}
            onClick={closeMenu}
          >
            Home Loans
          </a>

          <a
            href=""
            className={styles.navLink}
            onClick={closeMenu}
          >
            Other Loans
          </a>

          <a
            href=""
            className={styles.navLink}
            onClick={closeMenu}
          >
            About
          </a>
          */}
          <NavLink
            to="/meeting-notes"
            onClick={closeMenu}
            className={({ isActive }) =>
              `${styles.navLink} ${
                isActive ? styles.active : ""
              }`
            }
          >
            Meeting Notes
          </NavLink>

          <NavLink
            to="/contact-us"
            onClick={closeMenu}
            className={({ isActive }) =>
              `${styles.navLink} ${
                isActive ? styles.active : ""
              }`
            }
          >
            Contact Us
          </NavLink>

          <NavLink
            to="/faq"
            onClick={closeMenu}
            className={({ isActive }) =>
              `${styles.navLink} ${
                isActive ? styles.active : ""
              }`
            }
          >
            FAQ
          </NavLink>

          <a
            href="/admin/login"
            className={styles.navLink}
            onClick={closeMenu}
          >
            Staff Login
          </a>

          <Link
            to="/book"
            className={styles.bookingLink}
            onClick={closeMenu}
          >
            <span>Book a meeting</span>
            <span className={styles.bookingArrow}>
              →
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;