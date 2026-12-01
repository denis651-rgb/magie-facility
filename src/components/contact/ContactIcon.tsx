export default function ContactIcon({ name }: { name: string }) {
  const key = name.toLowerCase().replace(/[^a-z]/g, "");
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {key.includes("facebook") ? (
        <path d="M14 22V13h3l.5-4H14V6.5c0-1 .3-1.5 1.8-1.5H18V1.5c-.6-.1-1.8-.2-3-.2-3 0-5 1.9-5 5.3V9H7v4h3v9Z" />
      ) : key.includes("instagram") ? (
        <>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
        </>
      ) : key.includes("tiktok") ? (
        <path d="M14 3v12a4 4 0 1 1-4-4v3a1.5 1.5 0 1 0 1.5 1.5V3H14c.5 3 2 4 5 4v3c-2 0-3.5-.7-5-2" />
      ) : key.includes("linkedin") ? (
        <>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M7 10v7m0-10h.01M11 17v-7m0 3c0-4 6-4 6 0v4" />
        </>
      ) : key.includes("youtube") ? (
        <>
          <rect x="2" y="5" width="20" height="14" rx="4" />
          <path d="m10 9 5 3-5 3Z" />
        </>
      ) : key === "whatsapp" ? (
        <>
          <path d="M21 11.5a9 9 0 0 1-13 8.1L3 21l1.4-5A9 9 0 1 1 21 11.5Z" />
          <path d="M8 7c0 5 4 8 8 8l1-2-3-1-1 1c-2-1-3-2-4-4l1-1-1-2Z" />
        </>
      ) : key === "phone" ? (
        <path d="m4 3 4-1 3 6-3 2c1 3 3 5 6 6l2-3 6 3-1 4c-1 5-10 0-14-4S-1 4 4 3Z" />
      ) : key === "email" ? (
        <>
          <rect x="2" y="4" width="20" height="16" rx="3" />
          <path d="m3 6 9 7 9-7" />
        </>
      ) : (
        <>
          <path d="m10 13 4-4M9 15l-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m0 12a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1 1" />
        </>
      )}
    </svg>
  );
}
