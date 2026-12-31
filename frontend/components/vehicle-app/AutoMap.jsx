import { Check } from "lucide-react";
import { AUDIT_PHOTOS } from "@/constants/audit";
import { cn } from "@/lib/utils";

// Where each photo is taken: button side, button height, point on the vehicle
const SPOTS = {
  front_indicators: ["L", 0, 134, 62], left_mirror: ["L", 1, 98, 92], previous_dents: ["L", 2, 113, 138], left: ["L", 3, 112, 170],
  battery: ["L", 4, 150, 200], tyres: ["L", 5, 106, 236], stepney: ["L", 6, 146, 262],
  front: ["R", 0, 160, 40], right_mirror: ["R", 1, 222, 92], right: ["R", 2, 208, 150], charging_port: ["R", 3, 206, 196], back_indicators: ["R", 4, 198, 270], back: ["R", 5, 176, 280],
};
const ROW = 44;

export default function AutoMap({ photos, onPick }) {
  return (
    <div className="relative mx-auto h-[308px] w-full max-w-[340px]">
      <svg viewBox="0 0 320 308" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <rect x="153" y="26" width="14" height="30" rx="6" fill="#111214" />
        <rect x="100" y="214" width="14" height="44" rx="6" fill="#111214" />
        <rect x="206" y="214" width="14" height="44" rx="6" fill="#111214" />
        <path d="M118 96l-20-6M202 96l20-6" stroke="#9CA3AF" strokeWidth="3" />
        <rect x="88" y="84" width="12" height="16" rx="4" fill="#9CA3AF" />
        <rect x="220" y="84" width="12" height="16" rx="4" fill="#9CA3AF" />
        <path d="M160 40c26 0 40 26 43 62l6 160c0 12-6 18-18 18h-62c-12 0-18-6-18-18l6-160c3-36 17-62 43-62z" fill="#3F7355" />
        <path d="M126 96c6-20 18-30 34-30s28 10 34 30c-22-8-46-8-68 0z" fill="#93C5FD" />
        <rect x="122" y="112" width="76" height="126" rx="10" fill="#1F4030" />
        <path d="M122 154h76M122 196h76" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
        <path d="M164 160l-14 18h10l-4 14 14-18h-10z" fill="#FDE047" />
        <rect x="126" y="250" width="68" height="16" rx="4" fill="#93C5FD" />
        {AUDIT_PHOTOS.map(({ key }) => {
          const [side, row, x, y] = SPOTS[key];
          const done = photos[key]?.length > 0;
          return (
            <g key={key} stroke={done ? "#15803D" : "#334155"} strokeOpacity={done ? 1 : 0.6}>
              <path d={`M${side === "L" ? 40 : 280} ${22 + row * ROW}L${x} ${y}`} fill="none" strokeWidth="1.5" />
              <circle cx={x} cy={y} r="3.5" fill={done ? "#15803D" : "#fff"} />
            </g>
          );
        })}
      </svg>
      {AUDIT_PHOTOS.map(({ key, label }, i) => {
        const [side, row] = SPOTS[key];
        const done = photos[key]?.length > 0;
        return (
          <button key={key} type="button" onClick={() => onPick(key)} aria-label={`${label}, ${done ? "added" : "not added"}`}
            style={{ top: row * ROW }} className={cn("absolute flex h-11 w-11 items-center justify-center", side === "L" ? "left-0" : "right-0")}>
            <span className={cn("flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-bold", done ? "bg-green-700 text-white" : "bg-white text-slate-900 shadow-md")}>
              {done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
            </span>
          </button>
        );
      })}
    </div>
  );
}
