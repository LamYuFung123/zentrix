import PublicLayout from "../layouts/PublicLayout";
import styles from "./BookingPage.module.css";

function BookingPage() {
  return (
    <PublicLayout>
      <section className={styles.page}>
        <div className="container-app">
          <div className={styles.header}>
            <p className={styles.eyebrow}>BOOK AN APPOINTMENT</p>

            <h1>Let’s find a time that works for you.</h1>

            <p className={styles.intro}>
              Choose a convenient time for a Zoom meeting or phone call with
              Shelly.
            </p>
          </div>

          <div className={styles.bookingCard}>
            <p>Booking form goes here.</p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export default BookingPage;