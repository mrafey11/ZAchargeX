import { STEPS } from "@/lib/content";
import { STEP_ICONS } from "@/lib/icons";

// Node positions along the path, in % of the card (matches the SVG path below).
const points = [
  { x: 14, y: 74 },
  { x: 32, y: 40 },
  { x: 52, y: 62 },
  { x: 70, y: 28 },
  { x: 86, y: 52 },
];

/** Hero visual: the five steps as stations on a winding route that draws itself. */
export default function JourneyVisual() {
  return (
    <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_100px_-40px_rgba(11,26,13,0.3)] max-lg:shadow-lift">
      <div className="dot-grid absolute inset-0 opacity-70" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <path d="M14 74 C 21 58, 25 40, 32 40 S 45 62, 52 62 S 63 28, 70 28 S 82 46, 86 52" fill="none" stroke="rgba(11,26,13,0.12)" strokeWidth="0.6" strokeDasharray="1.5 1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="wipe-in on-ready absolute inset-0 h-full w-full" aria-hidden>
        <path
          d="M14 74 C 21 58, 25 40, 32 40 S 45 62, 52 62 S 63 28, 70 28 S 82 46, 86 52"
          fill="none"
          stroke="#3ddc2a"
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {points.map((p, i) => {
        const Icon = STEP_ICONS[i];
        return (
          <div
            key={i}
            className="pop-in on-ready absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${0.3 + i * 0.3}s` }}
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg md:h-14 md:w-14 ${
                i === points.length - 1 ? "bg-lime text-ink" : "bg-ink text-lime"
              }`}
            >
              <Icon className="h-5 w-5 md:h-6 md:w-6" />
            </span>
            <span
              className={`absolute left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-semibold shadow sm:block ${
                p.y > 50 ? "top-full mt-2" : "bottom-full mb-2"
              }`}
            >
              {STEPS[i].title}
            </span>
          </div>
        );
      })}
    </div>
  );
}
