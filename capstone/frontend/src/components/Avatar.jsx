import { useState } from "react";

export const DEFAULT_AVATAR = "/default-avatar.svg";
// the backend's built-in default URL does not exist (404), so skip it
const BROKEN_DEFAULT = "res.cloudinary.com/demo/image/upload/v1/default-avatar.png";

export default function Avatar({ profile, className = "h-10 w-10" }) {
  const url = profile?.avatar?.url;
  const [failed, setFailed] = useState(false);
  const src = !url || failed || url.includes(BROKEN_DEFAULT) ? DEFAULT_AVATAR : url;
  return (
    <img
      src={src}
      alt={profile?.username ? `${profile.username}'s avatar` : "avatar"}
      onError={() => setFailed(true)}
      className={`rounded-full bg-brand-100 object-cover ${className}`}
    />
  );
}
