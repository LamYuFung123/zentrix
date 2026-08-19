import { Route, Routes } from "react-router";

import HomePage from "./pages/HomePage";
import BookingPage from "./pages/BookingPage";
import MeetingNotesPage from "./pages/MeetingNotesPage";
import MeetingNoteDetailPage from "./pages/MeetingNoteDetailPage";
import ContactPage from "./pages/ContactPage";
import ManageBookingPage from "./pages/ManageBookingPage";
import FAQPage from "./pages/FAQPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminVerifyPage from "./pages/AdminVerifyPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";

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
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/verify" element={<AdminVerifyPage />} />
      <Route path="/admin" element={<AdminDashboardPage />} />
    </Routes>
  );
}

export default App;