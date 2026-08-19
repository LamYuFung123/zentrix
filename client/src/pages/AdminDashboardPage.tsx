import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import PublicLayout from "../layouts/PublicLayout";
import Button from "../components/ui/Button/Button";

import { getSession, logout } from "../lib/authApi";

import styles from "./AdminAuth.module.css";

function AdminDashboardPage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState<string | null>(null);
    const [status, setStatus] = useState<"loading" | "ready">("loading");

    useEffect(() => {
        getSession()
            .then(({ email }) => {
                setEmail(email);
                setStatus("ready");
            })
            .catch(() => navigate("/admin/login", { replace: true }));
    }, [navigate]);

    async function handleLogout() {
        await logout();
        navigate("/admin/login", { replace: true });
    }

    if (status === "loading") {
        return (
            <PublicLayout>
                <section className={styles.page}>
                    <div className={styles.card}>
                        <p className={styles.state}>Checking your session…</p>
                    </div>
                </section>
            </PublicLayout>
        );
    }

    return (
        <PublicLayout>
            <section className={styles.page}>
                <div className={styles.card}>
                    <h1>Staff dashboard</h1>
                    <p className={styles.state}>Logged in as {email}.</p>

                    <Button type="button" variant="ghost" onClick={handleLogout}>
                        Log out
                    </Button>
                </div>
            </section>
        </PublicLayout>
    );
}

export default AdminDashboardPage;