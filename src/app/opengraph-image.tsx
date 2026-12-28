import { ImageResponse } from "next/og";

export const alt = "Vyce Lab: websites people remember, systems that run the business";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0e1216", color: "#f4f6f8", position: "relative" }}>
        <svg width="560" height="560" viewBox="207 240 260 146" style={{ position: "absolute", right: -40, top: 90 }}>
          <path d="M207 246h32l84 109 84-109h32L333 382h-21z" fill="#2798f5" />
        </svg>
        <svg width="250" height="70" viewBox="207 240 860 238" fill="#f4f6f8">
          <path d="M207 246h32l84 109 84-109h32L333 382h-21z" />
          <path d="M458 246h35l68 66 69-66h35l-91 86v55h-26v-55z" />
          <path d="M857 252c-22-7-49-12-77-12-65 0-108 28-108 74s43 74 108 74c28 0 55-5 77-12v-22c-22 7-49 12-75 12-52 0-84-20-84-52s32-52 84-52c26 0 53 5 75 12z" />
          <path d="M898 246h169v22H898zM898 303h169v22H898zM898 360h169v22H898z" />
          <path d="M466 430h9v40h41v8h-50z" />
          <path fillRule="evenodd" d="M633 430h11l28 48h-10l-7-12h-34l-7 12h-9zM638 438l-12 20h24z" />
          <path fillRule="evenodd" d="M763 430h37c11 0 16 4 16 12 0 5-2 9-7 10 6 1 9 5 9 11 0 10-6 15-18 15h-37zM772 437v12h27c5 0 8-2 8-6s-3-6-8-6zM772 456v15h28c6 0 9-3 9-8 0-4-3-7-9-7z" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 72, lineHeight: 1.05, letterSpacing: -2, width: 760 }}>
          <span>Websites people remember.</span>
          <span style={{ color: "#8cc8fb" }}>Systems that run the business.</span>
        </div>
      </div>
    ),
    size,
  );
}
