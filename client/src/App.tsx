import { Route, Routes } from "react-router";

import HomePage from "./pages/HomePage";
import BookingPage from "./pages/BookingPage";
import ManageBookingPage from "./pages/ManageBookingPage";
import FAQPage from "./pages/FAQPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/book" element={<BookingPage />} />
      <Route path="/manage-booking" element={<ManageBookingPage />} />
      <Route path="/faq" element={<FAQPage />} />
    </Routes>
  );
}

export default App;