import { cn } from "@/lib/utils"

export function GoogleAccentBar({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("grid h-1 w-full grid-cols-4 overflow-hidden rounded-full", className)}
    >
      <span className="bg-[#4285f4]" />
      <span className="bg-[#ea4335]" />
      <span className="bg-[#fbbc05]" />
      <span className="bg-[#34a853]" />
    </div>
  )
}
