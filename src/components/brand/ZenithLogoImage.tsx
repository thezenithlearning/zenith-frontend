import Image from "next/image";

/** Full Zenith logo (emblem + wordmark), transparent background. The navy wordmark needs a light surface. Size it by height; width follows. */
export default function ZenithLogoImage({
  className = "h-14 sm:h-16",
  preload = false,
}: {
  className?: string;
  preload?: boolean;
}) {
  return (
    <Image
      src="/zenith-logo.png"
      alt="Zenith Learning"
      width={664}
      height={453}
      unoptimized
      preload={preload}
      className={`block w-auto max-w-none ${className}`}
    />
  );
}

/** Just the star-and-sail emblem from the logo, for small square spaces (collapsed sidebar). */
export function ZenithLogoEmblem({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <Image
      src="/zenith-emblem.png"
      alt="Zenith Learning"
      width={256}
      height={256}
      unoptimized
      className={`block object-contain ${className}`}
    />
  );
}
