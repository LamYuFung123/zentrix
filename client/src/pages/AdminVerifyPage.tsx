import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

import PublicLayout from "../layouts/PublicLayout";

import { verifyLoginToken } from "../lib/authApi";

import styles from "./AdminAuth.module.css";

function AdminVerifyPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get("token") || "";

    const [status, setStatus] = useState<"verifying" | "error">("verifying");
    const [error, setError] = useState("");

    useEffect(() => {
        if (!token) {
            setStatus("error");
            setError("This login link is missing its token.");
            return;
        }

        verifyLoginToken(token)
            .then(() => navigate("/admin", { replace: true }))
            .catch((err) => {
                setStatus("error");
                setError(
                    err instanceof Error ? err.message : "Unable to verify login link",
                );
            });
    }, [token, navigate]);

    return (
        <PublicLayout>
            <section className={styles.page}>
                <div className={styles.card}>
                    <h1>Staff login</h1>

                    {status === "verifying" && (
                        <p className={styles.state}>Verifying your login link…</p>
                    )}

                    {status === "error" && (
                        <>
                            <p className={styles.errorText}>{error}</p>
                            <p className={styles.state}>
                                <a href="/admin/login">Request a new login link</a>
                            </p>
                        </>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}

export default AdminVerifyPage;