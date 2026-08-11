import type { ReactNode } from "react";
import styles from "./BookingLayout.module.css";

interface BookingLayoutProps {
  children: ReactNode;
}

function BookingLayout({ children }: BookingLayoutProps) {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={`container-app ${styles.headerInner}`}>
          <a href="/" className={styles.brand}>
            <div className={styles.logo}>S</div>

            <div>
              <div className={styles.brandName}>
                SECURE FINANCE GROUP
              </div>

              <div className={styles.brandSubtext}>
                Appointment booking
              </div>
            </div>
          </a>

        </div>
      </header>

      <main className={styles.main}>{children}</main>

      <footer className={styles.footer}>
        <div className={`container-app ${styles.footerInner}`}>
          <span>SECURE FINANCE GROUP</span>

          <div className={styles.footerLinks}>
            <a href="#">Privacy</a>
            <a href="#">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default BookingLayout;