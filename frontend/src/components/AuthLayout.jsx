import Photo from "./Photo";

// Picture on one side, form on the other
export default function AuthLayout({ children }) {
  return (
    <div className="auth">
      <div className="auth-photo">
        <Photo name="auth" />
        <h2>Your game.<br />Your kit.</h2>
      </div>
      <div className="auth-form">{children}</div>
    </div>
  );
}
