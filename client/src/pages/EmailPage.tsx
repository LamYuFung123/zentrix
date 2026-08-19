import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import PublicLayout from "../layouts/PublicLayout";
import { getSession, logout } from "../lib/authApi";

type Client = {
    _id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    isActive: boolean;
    createdAt: string;
}

function ClientList() {
    const navigate = useNavigate();

  const [authStatus, setAuthStatus] = useState<"loading" | "ready">(
    "loading",
  );
  const [email, setEmail] = useState<string | null>(null);

  const [clients, setClients] = useState([]);

  const availableDocuments = [
    'Proof of Income (last 2 pay stubs)',
    'Recent Bank Statements',
    'Government-issued ID',
    'Tax Return',
    'Employment Verification Letter'
  ];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState(1);
  const [currentClient, setCurrentClient] = useState(null);
  const [emailSubject, setEmailSubject] = useState('Missing Documents for the Application');
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [emailContent, setEmailContent] = useState('');

  useEffect(() => {
    getSession()
      .then(({ email }) => {
        setEmail(email);
        setAuthStatus("ready");
      })
      .catch(() => navigate("/admin/login", { replace: true }));
  }, [navigate]);

  useEffect(() => {
    if (authStatus !== "ready") return;

    async function loadClients() {
      try {
        const response = await fetch(
          "http://localhost:5050/api/clients",
          { credentials: "include" },
        );

        if (!response.ok) {
          throw new Error("Unable to load meetings");
        }

        const data: Client[] = await response.json();

        setClients(data);
      } catch (error) {
        console.error("Unable to load meetings:", error);

        setError("Unable to load meeting transcripts.");
      } finally {
        setLoading(false);
      }
    }

    loadMeetings();
  }, [authStatus]);

  const handleOpenEmailModal = (client) => {
    setCurrentClient(client);
    setSelectedDocs(availableDocuments);
    setModalStep(1);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentClient(null);
    setSelectedDocs([]);
    setEmailContent('');
    setModalStep(1);
  };

  const handleDocToggle = (doc) => {
    if (selectedDocs.includes(doc)) {
      setSelectedDocs(selectedDocs.filter((d) => d !== doc));
    } else {
      setSelectedDocs([...selectedDocs, doc]);
    }
  };
  const handleProceedToEmailDraft = (e) => {
    e.preventDefault();

    const docString = selectedDocs.length > 0 
      ? selectedDocs.map((d) => `- ${d}`).join('\n')
      : '- (No documents selected)';

    const generatedTemplate =
      `Dear ${currentClient.first_name},\n\n` +
      `You are one step closer to finishing your application.\n\n` +
      `To get your application accepted by the bank, please submit these documents as soon as possible:\n\n` +
      `${docString}`;

    setEmailContent(generatedTemplate);
    setModalStep(2);
  };

  const handleSendEmail = (e) => {
    e.preventDefault();
    
    const mailPayload = {
      to: currentClient.email,
      subject: emailSubject,
      text: emailContent,
    };
    handleCloseModal();
  };

  const renderClientItem = (client) => (
    <li key={client._id} style={styles.clientItem}>
      <span>
        <strong>{client.first_name} {client.last_name}</strong> - {client.email}
      </span>
      <div style={styles.clientActions}>
        <button style={{ ...styles.btn, ...styles.btnPrimary }} onClick={() => handleOpenEmailModal(client)}>
          Ask for missing docs
        </button>
        <button style={{ ...styles.btn, ...styles.btnDanger }} onClick={() => handleDelete(client._id)}>
          Delete
        </button>
      </div>
    </li>
  );

  return (
    <div style={styles.clientContainer}>
      <h2>Client Application Status List</h2>
      {clients.length === 0 ? (
        <p>No clients found.</p>
      ) : (
        <ul style={styles.clientList}>
          {clients.map((client) => renderClientItem(client))}
        </ul>
      )}

      {isModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalBox}>
            
            {modalStep === 1 && (
              <div>
                <h3>Select Missing Documents</h3>
                <p style={{ fontSize: '13px', color: '#666' }}>
                  Client: <strong>{currentClient?.first_name} {currentClient?.last_name}</strong>
                </p>
                <form onSubmit={handleProceedToEmailDraft}>
                  <div style={styles.formGroup}>
                    <div style={styles.checkboxContainer}>
                      {availableDocuments.map((doc, index) => (
                        <div key={index} style={styles.checkboxItem}>
                          <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                            <input
                              type="checkbox"
                              style={styles.smallCheckbox}
                              checked={selectedDocs.includes(doc)}
                              onChange={() => handleDocToggle(doc)}
                            />
                            <span>{doc}</span>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={styles.modalFooter}>
                    <button
                      type="button"
                      style={{ ...styles.btn, ...styles.btnSecondary }}
                      onClick={handleCloseModal}
                    >
                      Cancel
                    </button>
                    <button type="submit" style={{ ...styles.btn, ...styles.btnPrimary }}>
                      Generate Email &rarr;
                    </button>
                  </div>
                </form>
              </div>
            )}

            {modalStep === 2 && (
              <div>
                <h3>Review and Edit Email Draft</h3>
                <form onSubmit={handleSendEmail}>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>
                      <strong>To:</strong> {currentClient?.email}
                    </label>
                  </div>
                  
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>
                      <strong>Subject:</strong>
                    </label>
                    <input
                      type="text"
                      style={styles.formInput}
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      required
                    />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>
                      <strong>Email Content (Editable):</strong>
                    </label>
                    <textarea
                      style={styles.formTextarea}
                      value={emailContent}
                      onChange={(e) => setEmailContent(e.target.value)}
                      rows={8}
                      required
                    />
                  </div>

                  <div style={styles.modalFooter}>
                    <button
                      type="button"
                      style={{ ...styles.btn, ...styles.btnSecondary }}
                      onClick={() => setModalStep(1)} // Back to Step 1
                    >
                      &larr; Back
                    </button>
                    <button type="submit" style={{ ...styles.btn, ...styles.btnSuccess }}>
                      Send Mail
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  clientContainer: {
    padding: '20px',
    position: 'relative',
    fontFamily: 'Arial, sans-serif',
  },
  clientList: {
    listStyleType: 'none',
    padding: 0,
  },
  clientItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px',
    borderBottom: '1px solid #ddd',
  },
  clientActions: {
    display: 'flex',
    gap: '5px',
  },
  btn: {
    border: 'none',
    padding: '6px 12px',
    cursor: 'pointer',
    borderRadius: '4px',
    color: 'white',
    fontSize: '14px',
  },
  btnPrimary: {
    backgroundColor: '#007BFF',
  },
  btnDanger: {
    backgroundColor: '#ff4d4d',
  },
  btnSuccess: {
    backgroundColor: '#28a745',
  },
  btnSecondary: {
    backgroundColor: '#6c757d',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    width: '480px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
  },
  formGroup: {
    marginBottom: '15px',
  },
  formLabel: {
    display: 'block',
    marginBottom: '5px',
    fontSize: '14px',
  },
  formInput: {
    width: '100%',
    padding: '6px',
    boxSizing: 'border-box',
  },
  formTextarea: {
    width: '100%',
    padding: '8px',
    boxSizing: 'border-box',
    fontFamily: 'monospace',
    fontSize: '13px',
    resize: 'vertical',
  },
  checkboxContainer: {
    margin: '10px 0',
    padding: '10px',
    backgroundColor: '#f9f9f9',
    border: '1px solid #eee',
    borderRadius: '4px',
  },
  checkboxItem: {
    marginBottom: '6px',
  },
  smallCheckbox: {
    transform: 'scale(0.8)',
    marginRight: '8px',
    cursor: 'pointer',
  },
  modalFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '15px',
  },
};

export default ClientList;