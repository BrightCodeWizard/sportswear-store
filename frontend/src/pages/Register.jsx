import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [errors, setErrors] = useState([]);

  async function handleSubmit(event) {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.target));
    try {
      await register(details);
      navigate("/");
    } catch (error) {
      const data = error.response?.data;
      setErrors(data ? Object.values(data).flat() : ["Could not reach the server."]);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>Create an account</h2>
      <input name="name" placeholder="Full name" required />
      <input name="email" type="email" placeholder="Email" required />
      <input name="phone" placeholder="Phone" />
      <input name="password" type="password" placeholder="Password" required />
      {errors.map((message) => (
        <p className="error" key={message}>{message}</p>
      ))}
      <button>Register</button>
    </form>
  );
}