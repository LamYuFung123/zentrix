import { useEffect, useState } from "react";
import { Link } from "react-router";
import PublicLayout from "../layouts/PublicLayout";

type Meeting = {
  _id: string;
  title: string;

  transcript: {
    status: string;
  };

  summary: {
    status: string;
  };

  createdAt: string;
};

function MeetingNotesPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMeetings() {
      try {
        const response = await fetch(
          "http://localhost:5050/api/meetings"
        );

        if (!response.ok) {
          throw new Error("Unable to load meetings");
        }

        const data: Meeting[] = await response.json();

        setMeetings(data);
      } catch (error) {
        console.error("Unable to load meetings:", error);

        setError("Unable to load meeting transcripts.");
      } finally {
        setLoading(false);
      }
    }

    loadMeetings();
  }, []);

  if (loading) {
    return (
      <PublicLayout>
        <section className="container-app py-5">
          <p>Loading meetings...</p>
        </section>
      </PublicLayout>
    );
  }

  if (error) {
    return (
      <PublicLayout>
        <section className="container-app py-5">
          <p>{error}</p>
        </section>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <section className="container-app py-5">
        <h1 className="mb-4">
          Meeting Transcripts & Summaries
        </h1>

        {meetings.length === 0 && (
          <p>No meeting transcripts available yet.</p>
        )}

        <div className="row g-4">
          {meetings.map((meeting) => (
            <div
              className="col-12 col-md-6"
              key={meeting._id}
            >
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">
                    {meeting.title}
                  </h5>

                  <p className="card-text text-muted">
                    {new Date(
                      meeting.createdAt
                    ).toLocaleDateString()}
                  </p>

                  <p className="mb-2">
                    <strong>Transcript:</strong>{" "}
                    {meeting.transcript.status}
                  </p>

                  <p className="mb-3">
                    <strong>AI Summary:</strong>{" "}
                    {meeting.summary.status}
                  </p>

                  <Link
                    to={`/meeting-notes/${meeting._id}`}
                    className="btn btn-primary"
                  >
                    View Meeting
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}

export default MeetingNotesPage;