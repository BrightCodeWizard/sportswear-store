import { useState } from "react";

// Shows public/photos/<name>.jpg. Until you add that file, a plain design is shown.
export default function Photo({ name, alt = "" }) {
  const [missing, setMissing] = useState(false);
  if (missing) {
    return (
      <div className="photo-empty" aria-hidden="true">
        <span>Add photos/{name}.jpg</span>
      </div>
    );
  }
  return <img className="photo-fill" src={`/photos/${name}.jpg`} alt={alt} onError={() => setMissing(true)} />;
}
