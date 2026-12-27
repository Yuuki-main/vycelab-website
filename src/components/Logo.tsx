/** Vyce Lab wordmark, redrawn as vector from the supplied logo. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="207 240 860 238" className={className} fill="currentColor" role="img" aria-label="Vyce Lab">
      <path d="M207 246h32l84 109 84-109h32L333 382h-21z" />
      <path d="M458 246h35l68 66 69-66h35l-91 86v55h-26v-55z" />
      <path d="M857 252c-22-7-49-12-77-12-65 0-108 28-108 74s43 74 108 74c28 0 55-5 77-12v-22c-22 7-49 12-75 12-52 0-84-20-84-52s32-52 84-52c26 0 53 5 75 12z" />
      <path d="M898 246h169v22H898zM898 303h169v22H898zM898 360h169v22H898z" />
      <path d="M466 430h9v40h41v8h-50z" />
      <path fillRule="evenodd" d="M633 430h11l28 48h-10l-7-12h-34l-7 12h-9zM638 438l-12 20h24z" />
      <path fillRule="evenodd" d="M763 430h37c11 0 16 4 16 12 0 5-2 9-7 10 6 1 9 5 9 11 0 10-6 15-18 15h-37zM772 437v12h27c5 0 8-2 8-6s-3-6-8-6zM772 456v15h28c6 0 9-3 9-8 0-4-3-7-9-7z" />
    </svg>
  );
}
