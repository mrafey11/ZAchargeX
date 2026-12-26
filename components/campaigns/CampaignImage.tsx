/** Uploaded in the CRM and served by the storage host, so it skips Next's image optimiser. */
export default function CampaignImage({ src, className = "" }: { src: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- the storage host is only known at runtime
  return <img src={src} alt="" decoding="async" className={`h-full w-full object-cover ${className}`} />;
}
