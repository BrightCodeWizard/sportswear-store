import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [errors, setErrors] = useState([]);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.target));
    setSending(true);
    try {
      await register(details);
      navigate("/home");
    } catch (error) {
      const data = error.response?.data;
      setErrors(data ? Object.values(data).flat() : ["Could not reach the server."]);
      setSending(false);
    }
  }

  return (
    <AuthLayout>
      <form className="form" onSubmit={handleSubmit}>
        <h1>Join TTJ</h1>
        <label>Full name<input name="name" autoComplete="name" required /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" /></label>
        <label>Password<PasswordInput autoComplete="new-password" minLength={8} /></label>
        <p className="muted">At least 8 characters, not only numbers.</p>
        {errors.map((message) => (
          <p className="error" key={message}>{message}</p>
        ))}
        <button disabled={sending}>{sending ? "Creating..." : "Create account"}</button>
        <p>Already a member? <Link to="/login">Sign in</Link></p>
      </form>
    </AuthLayout>
  );
}
