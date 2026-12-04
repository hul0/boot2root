import { cn } from "@/lib/utils"

export function Boot2RootFlagIcon({
  className,
  animate = true,
}: {
  className?: string
  animate?: boolean
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        "size-8 shrink-0 overflow-visible",
        animate && "b2r-flag-svg",
        className
      )}
      aria-hidden="true"
    >
      {/* Flagpole + Finial + Base */}
      <g className="text-[#202124] dark:text-[#e8eaed]">
        <circle cx="24" cy="18" r="6.5" fill="currentColor" />
        <rect x="20.5" y="21" width="7" height="79" rx="3.5" fill="currentColor" />
        <rect x="8" y="96" width="32" height="7" rx="3.5" fill="currentColor" />
      </g>

      {/* Left Flag Half (Blue top, Yellow bottom) */}
      <g className={animate ? "b2r-flag-left" : undefined}>
        <path
          d="M27.5 23 C36 20.5, 45 20.5, 54 22.5 L54 44 C45 42, 36 42, 27.5 44.5 Z"
          fill="#4285F4"
        />
        <path
          d="M27.5 44.5 C36 42, 45 42, 54 44 L54 65.5 C45 63.5, 36 63.5, 27.5 66 Z"
          fill="#FBBC05"
        />
      </g>

      {/* Right Stepped/Folded Flag Half (Red top, Green bottom + fold) */}
      <g className={animate ? "b2r-flag-right" : undefined}>
        <path d="M54 65.5 L62 70 L62 61 L54 57 Z" fill="#1E8E3E" />
        <path
          d="M54 27 C62 28.5, 70 28.5, 77 27 L77 48 C70 49.5, 62 49.5, 54 48 Z"
          fill="#EA4335"
        />
        <path
          d="M54 48 C62 49.5, 70 49.5, 77 48 L77 56 L86 56 L86 68 L77 68 L77 73 C68 74.5, 60 73, 54 70 Z"
          fill="#34A853"
        />
      </g>

      {/* Trailing Pixel Squares */}
      <rect
        className={animate ? "b2r-pixel-green" : undefined}
        x="86"
        y="37"
        width="8.5"
        height="8.5"
        rx="1.2"
        fill="#34A853"
      />
      <rect
        className={animate ? "b2r-pixel-blue" : undefined}
        x="98"
        y="25"
        width="9.5"
        height="9.5"
        rx="1.2"
        fill="#4285F4"
      />
    </svg>
  )
}
