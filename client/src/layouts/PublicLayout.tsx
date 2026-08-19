import type { ReactNode } from "react";
import Navbar from "../components/layout/Navbar/Navbar";
import styles from "./PublicLayout.module.css";
import ChatBlock from "../components/chat/ChatBlock";

interface PublicLayoutProps {
  children: ReactNode;
}

function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className={styles.layout}>
      <Navbar />

      <main className={styles.main}>{children}</main>

      <ChatBlock/>
    </div>
  );
}

export default PublicLayout;