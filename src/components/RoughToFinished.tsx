import type { CSSProperties } from "react";

/** One layout drawn twice: as a wireframe, and as the finished page. */
function Mock({ finished }: { finished: boolean }) {
  const box = finished ? "" : "border-2 border-dashed border-[#aab3bd]";
  return (
    <div className={`flex h-full w-full flex-col p-[4%] ${finished ? "bg-graphite text-white" : "bg-white text-[#8b95a0]"}`}>
      <div className="flex items-center justify-between text-[clamp(10px,1.1vw,15px)] font-medium">
        <span className={finished ? "wide text-[1.35em] font-semibold" : ""}>{finished ? "Harbourline" : "[ logo ]"}</span>
        <span className="flex gap-[1.6em]">
          {(finished ? ["Air", "Sea", "Track"] : ["link", "link", "link"]).map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </span>
      </div>

      <div className="mt-[4%] grid min-h-0 flex-1 grid-cols-[1.15fr_1fr] gap-[4%]">
        <div className="flex flex-col justify-center">
          <p className={`text-[clamp(20px,3.7vw,54px)] leading-[1.02] ${finished ? "wide font-semibold" : "font-mono tracking-tight"}`}>
            {finished ? "Your freight, priced today." : "Headline goes here somewhere"}
          </p>
          <div className="mt-[6%] text-[clamp(10px,1.15vw,16px)] leading-normal">
            {finished ? (
              <p className="max-w-[34ch] text-mist">Send your route and cargo. Get a clear quote and one person to call.</p>
            ) : (
              <div className="grid gap-[0.7em] py-[0.35em]">
                <span className="h-[0.6em] w-4/5 bg-[#d3d9df]" />
                <span className="h-[0.6em] w-3/5 bg-[#d3d9df]" />
              </div>
            )}
          </div>
          <span
            className={`mt-[7%] w-fit px-[1.5em] py-[0.8em] text-[clamp(10px,1.1vw,15px)] font-medium ${
              finished ? "rounded-full bg-blue text-white" : box
            }`}
          >
            {finished ? "Get a quote" : "button?"}
          </span>
        </div>
        <div className={`relative overflow-hidden ${finished ? "rounded-[clamp(8px,1.4vw,20px)] bg-blue" : box}`}>
          {finished ? (
            <svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
              <circle cx="300" cy="92" r="46" fill="#8fa0ff" />
              <path d="M0 236h400v84H0z" fill="#0e1216" />
              <path d="M44 196h300l-34 62H86z" fill="#f4f6f8" />
              <path d="M96 150h44v44H96zM146 150h44v44h-44zM196 150h44v44h-44zM146 102h44v44h-44z" fill="#8fa0ff" />
              <path d="M96 102h44v44H96zM196 102h44v44h-44z" fill="#0e1216" />
              <path d="M266 134h40v60h-40z" fill="#f4f6f8" />
              <path d="M274 144h24v10h-24z" fill="#1f3dff" />
            </svg>
          ) : (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" stroke="#c3cad2" strokeWidth="1" vectorEffect="non-scaling-stroke">
              <path d="M0 0l100 100M100 0L0 100" vectorEffect="non-scaling-stroke" />
            </svg>
          )}
        </div>
      </div>

      <div className="mt-[4%] grid grid-cols-3 gap-[2.5%] text-[clamp(9px,1.05vw,15px)] font-medium">
        {(finished ? ["Book online", "Live tracking", "Customs help"] : ["box", "box", "box"]).map((t, i) => (
          <span key={i} className={`px-[1.2em] py-[1em] ${finished ? "rounded-[0.8em] bg-steel" : box}`}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export function RoughToFinished() {
  // Hold a moment at both ends, wipe in between.
  const wipe = { "--w": "clamp(0, (var(--p, 1) - 0.14) / 0.66, 1)" } as CSSProperties;
  return (
    <div className="sticky top-0 z-20 flex h-svh flex-col justify-center gap-7 px-5 py-8 sm:px-8 lg:gap-9" style={wipe}>
      <h2 className="wide mx-auto max-w-[22ch] text-center text-[clamp(1.9rem,4vw,3.6rem)] leading-[1.05] font-semibold">
        You bring the rough idea. We bring it to life.
      </h2>
      <div className="mx-auto w-full" style={{ maxWidth: "min(1040px, 98svh)" }}>
        <div
          role="img"
          aria-label="An example web page changing from a rough wireframe into a finished design"
          className="relative aspect-[4/5] max-h-[62svh] w-full overflow-hidden rounded-[clamp(10px,1.4vw,20px)] shadow-[0_30px_80px_-30px_rgba(14,18,22,.45)] sm:aspect-[16/10]"
        >
          <div className="absolute inset-0"><Mock finished={false} /></div>
          <div className="absolute inset-0" style={{ clipPath: "inset(0 calc((1 - var(--w)) * 100%) 0 0)" }}><Mock finished /></div>
          <div className="absolute inset-y-0 w-1 -translate-x-1/2 bg-blue" style={{ left: "calc(var(--w) * 100%)", opacity: "calc((1 - var(--w)) * 40)" }} />
        </div>
        <p className="mt-4 text-center text-[15px] text-[#46505a]">Example design, not a client project.</p>
      </div>
    </div>
  );
}
