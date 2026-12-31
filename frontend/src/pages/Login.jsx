import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    try {
      await login(form.get("email"), form.get("password"));
      navigate("/");
    } catch {
      setError("Login failed. Check your email and password.");
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>Log in</h2>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" required />
      {error && <p className="error">{error}</p>}
      <button>Log in</button>
    </form>
  );
}