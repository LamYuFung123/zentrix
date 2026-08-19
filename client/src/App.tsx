import { Route, Routes } from "react-router";

import HomePage from "./pages/HomePage";
import BookingPage from "./pages/BookingPage";
import MeetingNotesPage from "./pages/MeetingNotesPage";
import MeetingNoteDetailPage from "./pages/MeetingNoteDetailPage";
import ContactPage from "./pages/ContactPage";
import ManageBookingPage from "./pages/ManageBookingPage";
import FAQPage from "./pages/FAQPage";

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<HomePage />}
      />

      <Route
        path="/book"
        element={<BookingPage />}
      />

      <Route
        path="/meeting-notes"
        element={<MeetingNotesPage />}
      />

      <Route
        path="/meeting-notes/:id"
        element={<MeetingNoteDetailPage />}
      />

      <Route
        path="/contact-us"
        element={<ContactPage />}
      />

      <Route
        path="/manage-booking"
        element={<ManageBookingPage />}
      />

      <Route
        path="/faq"
        element={<FAQPage />}
      />

      <Route
        path="*"
        element={<HomePage />}
      />
    </Routes>
  );
}

export default App;