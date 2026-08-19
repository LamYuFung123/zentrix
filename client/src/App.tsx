import { Route, Routes } from "react-router";

import HomePage from "./pages/HomePage";
import BookingPage from "./pages/BookingPage";
import MeetingNotesPage from "./pages/MeetingNotesPage";
import MeetingNoteDetailPage from "./pages/MeetingNoteDetailPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/book" element={<BookingPage />} />
      <Route path="/meeting-notes" element={<MeetingNotesPage />}/>
      <Route path="/meeting-notes/:id" element={<MeetingNoteDetailPage />}
      />
    </Routes>
  );
}

export default App;