import { useState } from "react";

export default function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <span className="password">
      <input name="password" type={show ? "text" : "password"} required {...props} />
      <button type="button" className="text-button" onClick={() => setShow(!show)}>
        {show ? "Hide" : "Show"}
      </button>
    </span>
  );
}
