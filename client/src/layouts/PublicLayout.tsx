import type { ReactNode } from "react";
import Navbar from "../components/layout/Navbar/Navbar";
import styles from "./PublicLayout.module.css";
import Footer from "../components/layout/Footer/Footer";

interface PublicLayoutProps {
  children: ReactNode;
}

function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className={styles.layout}>
      <Navbar />

      <main className={styles.main}>{children}</main>

      <Footer
        instagramUrl="https://www.instagram.com/"
        linkedinUrl="https://www.linkedin.com/in/shelly-baniwal-249174158"
        tiktokUrl="https://www.tiktok.com/"
      />
    </div>
  );
}

export default PublicLayout;