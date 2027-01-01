import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    setSending(true);
    try {
      await login(form.get("email"), form.get("password"));
      navigate("/home");
    } catch {
      setError("Login failed. Check your email and password.");
      setSending(false);
    }
  }

  return (
    <AuthLayout>
      <form className="form" onSubmit={handleSubmit}>
        <h1>Sign in</h1>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<PasswordInput autoComplete="current-password" /></label>
        {error && <p className="error">{error}</p>}
        <button disabled={sending}>{sending ? "Signing in..." : "Sign in"}</button>
        <p>New here? <Link to="/register">Create an account</Link></p>
      </form>
    </AuthLayout>
  );
}
