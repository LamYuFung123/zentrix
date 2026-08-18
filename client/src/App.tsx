import { Route, Routes } from "react-router";

import HomePage from "./pages/HomePage";
import BookingPage from "./pages/BookingPage";
import ContactPage from "./pages/ContactPage";
import { R } from "@angular/cdk/keycodes";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/book" element={<BookingPage />} />
      <Route path="/contact-us" element={<ContactPage />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  );
}

export default App;