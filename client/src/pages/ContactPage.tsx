import { useState, type FormEvent } from "react";
import PublicLayout from "../layouts/PublicLayout";
import Button from "../components/ui/Button/Button";

import { submitContactMessage } from "../lib/contactApi";

import styles from "./ContactPage.module.css";

function ConversationIcon() { //From https://flowbite.com/icons/
  return (
    <svg className="w-8 h-8 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="150" height="150" fill="none" viewBox="0 0 24 24">
      <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17h6l3 3v-3h2V9h-2M4 4h11v8H9l-3 3v-3H4V4Z" />
    </svg>
  );
}

function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    setIsSubmitting(true);
    setError("");
    try {
      await submitContactMessage({
        firstName: String(data.get("firstName") || ""),
        surname: String(data.get("surname") || ""),
        email: String(data.get("email") || ""),
        phone: String(data.get("phone") || ""),
        message: String(data.get("message") || ""),
        referral: String(data.get("referral") || ""),
      });

      form.reset();
      alert(
        "Thanks — we've received your message and will be in touch soon. " +
        "Check your email for a confirmation.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send your message. Please try again or call us directly.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PublicLayout>

      <section className={styles.hero}>
        <div className={`container-app ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>Contact</span>

            <h1>
              Talk to a person,
              <br />
              not a portal.
            </h1>

            <p className={styles.heroText}>
              A simple conversation is often the easiest place to
              start. Ask a question, book a meeting or call directly
              — no long lead form, no finance jargon required.
            </p>

            <div className={styles.phoneDetails}>
              <a href="tel:+61466359333">
                0466 359 333
              </a>

              <p>
                Mon - Fri · 9:00 am - 5:00 pm
                <br />
                After hours by appointment
              </p>
            </div>
          </div>

          <div className={styles.heroSide}>
            <div className={styles.iconCircle}>
              <ConversationIcon />
            </div>

            <div className={styles.heroSideCopy}>
              <h2>
                Start wherever feels
                <br />
                easiest.
              </h2>

              <p>
                Phone, Zoom, email or a quick question below.
                You choose the first step.
              </p>
            </div>

            <div className={styles.availabilityCard}>
              <span>Available to book</span>

              <strong>Mon - Fri · 9:00 am - 5:00 pm</strong>

              <p>Zoom · Phone</p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.contactSection}>
        <div className={`container-app ${styles.contactGrid}`}>
          <div className={styles.contactIntro}>
            <span className={styles.eyebrow}>Get in touch</span>

            <h2>
              Tell me what
              <br />
              you'd like help with.
            </h2>

            <p className={styles.contactDescription}>
              Keep it simple. We only need enough information to
              understand how to contact you and what you'd like to
              discuss.
            </p>

            <div className={styles.contactOptions}>
              <div className={styles.contactOption}>
                <span>Prefer to talk now?</span>

                <a href="tel:+61466359333">
                  Call 0466 359 333
                  <span aria-hidden="true">→</span>
                </a>
              </div>

              <div className={styles.contactOption}>
                <span>Prefer to choose a time?</span>

                <a href="/book">
                  Book a Zoom meeting
                  <span aria-hidden="true">→</span>
                </a>

                <p>Choose a date and time that suits you.</p>
              </div>

              <div className={styles.contactOption}>
                <span>Have something specific in mind?</span>

                <a href="#contact-form">
                  Ask a quick question
                  <span aria-hidden="true">↓</span>
                </a>

                <p>
                  Send a message and we'll get back to you.
                </p>
              </div>
            </div>
          </div>

          {/* PUSH 2 — ENQUIRY EXPERIENCE */}

          <form
            id="contact-form"
            className={styles.formCard}
            onSubmit={handleSubmit}
          >
            <div className={styles.formHeading}>
              <h2>A few details, then we can talk.</h2>

              <p>
                Fields marked <span aria-hidden="true">*</span> are
                required.
              </p>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor="firstName">
                  First name <span aria-hidden="true">*</span>
                </label>

                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  placeholder="First name"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="surname">
                  Surname <span aria-hidden="true">*</span>
                </label>

                <input
                  id="surname"
                  name="surname"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Surname"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="email">
                  Email <span aria-hidden="true">*</span>
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="phone">
                  Phone
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="04xx xxx xxx"
                />
              </div>

              <div
                className={`${styles.field} ${styles.fullWidthField}`}
              >
                <label htmlFor="message">
                  What would you like to know?{" "}
                  <span aria-hidden="true">*</span>
                </label>

                <textarea
                  id="message"
                  name="message"
                  placeholder="Tell us a little about what you need help with..."
                  required
                />
              </div>

              <div
                className={`${styles.field} ${styles.fullWidthField}`}
              >
                <label htmlFor="referral">
                  How did you find us?
                </label>

                <select
                  id="referral"
                  name="referral"
                  defaultValue=""
                >
                  <option value="">
                    Optional
                  </option>

                  <option value="google">
                    Google
                  </option>

                  <option value="referral">
                    Friend or family referral
                  </option>

                  <option value="social">
                    Social media
                  </option>

                  <option value="existing-client">
                    Existing client
                  </option>

                  <option value="other">
                    Other
                  </option>
                </select>
              </div>
            </div>

            <p className={styles.formLegal}>
              By submitting this form, you accept the Terms &
              Conditions and Privacy Policy.
            </p>

            {error && <p className={styles.formError}>{error}</p>}

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Sending…" : "Send message"}
            </Button>
          </form>
        </div>
      </section>

      <section className={styles.closing}>
        <div className={`container-app ${styles.closingGrid}`}>
          <div>
            <h2>
              Not sure what to ask
              <br />
              yet?
            </h2>

            <p>
              That's completely fine. A first meeting can simply be about understanding your options and what the
              next step should be.
            </p>
          </div>

          <div className={styles.quote}>
            <blockquote>
              “You don't need to have the right questions. That's what the first conversation is for.”
            </blockquote>

            <p>- Shelly, Secure Finance Group</p>

            <Button
              variant="secondary"
              onClick={() => {
                window.location.href = "/book";
              }}
            >
              Book a meeting
            </Button>
          </div>
        </div>
      </section>

    </PublicLayout>
  );
}

export default ContactPage;