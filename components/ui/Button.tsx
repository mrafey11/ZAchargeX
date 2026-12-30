import Link from "next/link";
import Magnetic from "@/components/motion/Magnetic";

type Variant = "primary" | "dark" | "outline";

const base: Record<Variant, string> = {
  primary: "bg-lime text-ink",
  dark: "bg-ink text-white",
  outline: "border border-ink/15 bg-white/70 text-ink lg:backdrop-blur",
};
const fill: Record<Variant, string> = {
  primary: "bg-ink",
  dark: "bg-lime",
  outline: "bg-lime",
};
const hoverText: Record<Variant, string> = {
  primary: "group-hover:text-white",
  dark: "group-hover:text-ink",
  outline: "",
};

/** Magnetic pill link. On hover a colour fill rises from below and the label rolls. */
export default function Button({
  href,
  children,
  icon,
  variant = "primary",
  external = false,
  className = "",
  size = "md",
  block = false,
}: {
  /** Full width on phones, natural width from the `sm` breakpoint up. */
  block?: boolean;
  href: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  variant?: Variant;
  external?: boolean;
  className?: string;
  size?: "md" | "lg";
}) {
  const classes = `group relative inline-flex items-center overflow-hidden rounded-full font-semibold transition-shadow duration-500 hover:shadow-lg hover:shadow-lime/25 ${
    size === "lg" ? "px-8 py-4 text-base" : "px-6 py-3.5 text-sm"
  } ${block ? "w-full justify-center sm:w-auto" : ""} ${base[variant]} ${className}`;
  const inner = (
    <>
      <span
          aria-hidden
          className={`absolute inset-x-0 -bottom-1 top-full rounded-[50%] transition-[top,border-radius] duration-700 ease-expo group-hover:top-0 group-hover:rounded-none ${fill[variant]}`}
        />
        <span className={`relative z-10 flex items-center gap-2.5 transition-colors duration-500 ${hoverText[variant]}`}>
          <RollText>{children}</RollText>
          {icon}
        </span>
    </>
  );

  return (
    <Magnetic className={block ? "w-full sm:w-auto" : ""}>
      {external || !href.startsWith("/") ? (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={classes}>
          {inner}
        </a>
      ) : (
        <Link href={href} className={classes}>
          {inner}
        </Link>
      )}
    </Magnetic>
  );
}

/** Two stacked copies of a label; the top one rolls up on hover of the nearest `.group`. */
export function RollText({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-flex overflow-hidden">
      <span className="block transition-transform duration-500 ease-expo group-hover:-translate-y-full">{children}</span>
      <span aria-hidden className="absolute left-0 top-full block transition-transform duration-500 ease-expo group-hover:-translate-y-full">
        {children}
      </span>
    </span>
  );
}
