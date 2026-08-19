import { useState, FormEvent } from "react";

import PublicLayout from "../layouts/PublicLayout";
import Input from "../components/ui/Input/Input";
import Button from "../components/ui/Button/Button";

import { requestLoginLink } from "../lib/authApi";

import styles from "./AdminAuth.module.css";

function AdminLoginPage() {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
    const [error, setError] = useState("");

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();

        setStatus("sending");
        setError("");

        try {
            await requestLoginLink(email);
            setStatus("sent");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to send login link",
            );
            setStatus("idle");
        }
    }

    return (
        <PublicLayout>
            <section className={styles.page}>
                <div className={styles.card}>
                    <h1>Staff login</h1>

                    {status === "sent" ? (
                        <p className={styles.state}>
                            If that email is on our staff list, we've sent a login link.
                            Check your inbox - it expires in 15 minutes.
                        </p>
                    ) : (
                        <form onSubmit={handleSubmit} className={styles.form}>
                            <Input
                                label="Work email"
                                name="email"
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="you@example.com"
                                autoComplete="email"
                                required
                            />

                            <Button type="submit" fullWidth disabled={status === "sending"}>
                                {status === "sending" ? "Sending…" : "Send login link"}
                            </Button>

                            {error && <p className={styles.errorText}>{error}</p>}
                        </form>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}

export default AdminLoginPage;