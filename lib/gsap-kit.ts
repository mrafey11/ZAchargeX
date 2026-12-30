import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

/** Everything the desktop animations need, in one file that phones never download. */
gsap.registerPlugin(ScrollTrigger, SplitText);

export const kit = { gsap, ScrollTrigger, SplitText, Lenis };
export type Kit = typeof kit;
