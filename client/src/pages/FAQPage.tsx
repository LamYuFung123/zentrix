import { useState } from "react";

import PublicLayout from "../layouts/PublicLayout";
import Button from "../components/ui/Button/Button";
import Reveal from "../components/ui/Reveal/Reveal";


import { faqData } from "../data/faqData";

import styles from "./FAQPage.module.css";

function FAQPage() {
  const [openId, setOpenId] = useState<number | null>(null);

  const toggleFAQ = (id: number) => {
    setOpenId((currentId) =>
      currentId === id ? null : id
    );
  };

  const goToBooking = () => {
    window.location.href = "/book";
  };
  const [searchTerm, setSearchTerm] = useState("");

  const searchResults = searchTerm.trim()
  ? faqData.filter((faq) => {
      const search = searchTerm.toLowerCase();

      return (
        faq.question.toLowerCase().includes(search) ||
        faq.answer.toLowerCase().includes(search)
      );
    })
  : [];

  const selectSearchResult = (id: number) => {
    setOpenId(id);
    setSearchTerm("");

    setTimeout(() => {
      document
        .getElementById(`faq-${id}`)
        ?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
    }, 100);
  };

  return (
    <PublicLayout>
      <section className={styles.hero}>
        <div className="container-app">
          <Reveal>
            <div className={styles.heroContent}>

              <h1>
                FAQs
              </h1>

              <div className={styles.searchWrapper}>
                <input
                  type="text"
                  maxLength={80}
                  placeholder="Search FAQs..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  className={styles.searchInput}
                />

                <span className={styles.searchIcon} aria-hidden="true">🔎</span>

                {searchTerm.trim() !== "" && (
                  <div className={styles.searchResults}>
                    {searchResults.length > 0 ? (
                      searchResults.map((faq) => (
                        <button
                          key={faq.id}
                          type="button"
                          className={styles.searchResultItem}
                          onClick={() => selectSearchResult(faq.id)}
                        >
                          <span>{faq.question}</span>
                          <span>→</span>
                        </button>
                      ))
                    ) : (
                      <div className={styles.noSearchResults}>
                        No matching FAQs found.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={styles.faqSection}>
        <div className="container-app">
          <div className={styles.faqList}>
            {faqData.map((faq, index) => {
              const isOpen = openId === faq.id;

              return (
                <Reveal
                  key={faq.id}
                  delay={index * 70}
                >
                  <div
                    id={`faq-${faq.id}`}
                    className={`${styles.faqItem} ${
                      isOpen ? styles.open : ""
                    }`}
                  >
                    <button
                      type="button"
                      className={styles.faqQuestion}
                      onClick={() => toggleFAQ(faq.id)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${faq.id}`}
                    >
                      <span className={styles.number}>
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className={styles.questionText}>
                        {faq.question}
                      </span>

                      <span
                        className={styles.toggle}
                        aria-hidden="true"
                      >
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>

                    <div
                      id={`faq-answer-${faq.id}`}
                      className={styles.answerWrapper}
                    >
                      {isOpen && (
                        <div className={styles.answer}>
                          <div className={styles.answerSpacer} />

                          <p>{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className={styles.cta}>
        <div className="container-app">
          <Reveal>
            <div className={styles.ctaContent}>
              <div>
                <p className={styles.ctaLabel}>
                  Still have a question?
                </p>

                <h2>
                  Some things are easier
                  <br />
                  <span>to work through together.</span>
                </h2>

                <p className={styles.ctaText}>
                  Book a conversation with Shelly to talk through
                  your circumstances and what you would like help
                  understanding.
                </p>
              </div>

              <div className={styles.bookingButton}>
                <Button onClick={goToBooking}>
                  Book a meeting
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </PublicLayout>
  );
}

export default FAQPage;