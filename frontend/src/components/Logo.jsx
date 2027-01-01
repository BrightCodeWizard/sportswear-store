// TTJ's logo: a black square with a green corner, then the name
export default function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <rect width="32" height="32" fill="#111" />
        <path d="M32 12V32H12Z" fill="#157f3b" />
        <path d="M6 7H22V11H16V24H12V11H6Z" fill="#fff" />
      </svg>
      TTJ
    </span>
  );
}
