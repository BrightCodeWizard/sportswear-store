import { Link } from "react-router-dom";

// One button for the whole shop. Give it "to" to make it a link.
export default function Button({ to, variant = "outline", full, className = "", ...rest }) {
  const classes = `button ${variant === "primary" ? "primary" : ""} ${full ? "full" : ""} ${className}`;
  if (to) return <Link to={to} className={classes} {...rest} />;
  return <button type="button" className={classes} {...rest} />;
}
