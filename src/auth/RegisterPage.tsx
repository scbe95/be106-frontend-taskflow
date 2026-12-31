import { useState } from "react";
import { apiFetch } from "../api/apiFetch";

function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        if (isSubmitting) return;

        setError("");
        setIsSubmitting(true);

        try {
            await apiFetch("/auth/register", {
                method: "POST",
                body: JSON.stringify({ email, password }),
            });

            // for now wel'll just show a simple message; redirect comes next
            alert("Account created. You can now log in.");
        } catch (err) {
            if (err.status == 400) {
                setError(err.message || "Invalid registration data.");
            } else {
                setError(err.message || "Registration failed.");
            }
        } finally {
            setIsSubmitting(false);
        }
    }
    
    return (
        <main>
            <h1>Register</h1>
            <form onSubmit={handleSubmit}>
                <p>
                    <label>
                        Email:
                        <input
                          type="email"
                          value={email}
                          autoComplete="email"
                          onChange={(event) => setEmail(event.target.value)}
                          />
                    </label>
                </p>
                <p>
                    <label>
                        Password:
                        <input
                          type="password"
                          value={password}
                          autoComplete="new-password"
                          onChange={(event) => setPassword(event.target.value)}
                        />
                    </label>
                </p>

                {error && <p style={{ color: "red" }}>{error} </p>}

                <button type="submit" disabled={isSubmitting}> {isSubmitting ? "Creating account..." : "Create account"}
                    </button>
            </form>
        </main>
    );
}

export default RegisterPage;

