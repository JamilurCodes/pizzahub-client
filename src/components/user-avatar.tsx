import { cn } from "@/lib/utils"
import { toHttpUrl } from "@/lib/url"

type UserAvatarProps = {
  name: string
  image?: string | null
  className?: string
}

function initialsFor(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function UserAvatar({ name, image, className }: UserAvatarProps) {
  const safeImage = image ? toHttpUrl(image) : null
  // The URL is percent-encoded by `URL`; quote any remaining CSS delimiters.
  const backgroundImage = safeImage
    ? `url("${safeImage.replace(/["\\]/g, (character) => encodeURIComponent(character))}")`
    : undefined

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand/10 text-[0.7rem] font-semibold text-brand",
        className,
      )}
    >
      {backgroundImage ? (
        <span
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage }}
        />
      ) : (
        initialsFor(name)
      )}
    </span>
  )
}
