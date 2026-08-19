import { useState } from "react";

import { faqData } from "../../data/faqData";

import styles from "./ChatBlock.module.css";

function ChatBlock() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const selectedFAQ = faqData.find(
    (faq) => faq.id === selectedId
  );

  const toggleChat = () => {
    setIsOpen((current) => !current);
  };

  const closeChat = () => {
    setIsOpen(false);
    setSelectedId(null);
  };

  const backToQuestions = () => {
    setSelectedId(null);
  };

  return (
    <>
      {isOpen && (
        <div className={styles.chatWindow}>

          <div className={styles.chatHeader}>
            <div>
              <span className={styles.status}>
                <span className={styles.statusDot} />
                Here to help
              </span>

              <h2>How can we help?</h2>
            </div>

            <button
              type="button"
              className={styles.closeButton}
              onClick={closeChat}
              aria-label="Close chat"
            >
              
            </button>
          </div>

          <div className={styles.chatContent}>

            {selectedFAQ ? (
            <>
                <div className={styles.userMessage}>
                {selectedFAQ.question}
                </div>

                <div className={styles.botMessage}>
                <span className={styles.botLabel}>
                    Secure Finance Group
                </span>

                <p>
                    {selectedFAQ.answer}
                </p>
                </div>

                <a
                href="/book"
                className={styles.answerBookButton}
                >
                Book a meeting
                </a>

                <button
                type="button"
                className={styles.backButton}
                onClick={backToQuestions}
                >
                ← Ask another question
                </button>
            </>
            ) : (
              <>
                <div className={styles.botMessage}>
                  <span className={styles.botLabel}>
                    Secure Finance Group
                  </span>

                  <p>
                    Hi! Select a question below and we will
                    point you in the right direction.
                  </p>
                </div>

                <div className={styles.questions}>
                  {faqData.slice(0, 4).map((faq) => (
                    <button
                      type="button"
                      key={faq.id}
                      className={styles.questionButton}
                      onClick={() => setSelectedId(faq.id)}
                    >
                      <span>{faq.question}</span>

                      <span
                        className={styles.arrow}
                        aria-hidden="true"
                      >
                        →
                      </span>
                    </button>
                  ))}
                </div>

                <div className={styles.chatActions}>
                  <a href="/faq">
                    View all FAQs
                  </a>
                </div>
              </>
            )}

          </div>
        </div>
      )}

      <button
        type="button"
        className={styles.chatButton}
        onClick={toggleChat}
        aria-label={isOpen ? "Close help" : "Open help"}
      >
        {isOpen ? "" : (
          <span className={styles.chatIcon}>
            <span />
            <span />
            <span />
          </span>
        )}
      </button>
    </>
  );
}

export default ChatBlock;