import { cn } from "cn"

type PhotoPlaceholderProps = {
  variant: "reception" | "portrait"
  label: string
  className?: string
}

/** Tonal arch composition standing in for photography until consented images exist. */
export function PhotoPlaceholder({ variant, label, className }: PhotoPlaceholderProps) {
  return (
    <figure className={cn("flex flex-col gap-3", className)}>
      <div
        role="img"
        aria-label={label}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full rounded-b-3xl bg-surface-card"
      >
        {variant === "reception" ? (
          <>
            <div className="absolute inset-x-[20%] top-[14%] bottom-[40%] rounded-t-full bg-alabaster" />
            <div className="absolute inset-x-[20%] top-[14%] bottom-[40%] rounded-t-full border border-sage/15" />
            <div className="absolute top-[14%] bottom-[40%] left-1/2 w-px bg-sage/15" />
            <div className="absolute inset-x-[20%] top-[42%] h-px bg-sage/15" />
            <div className="absolute inset-x-0 bottom-0 h-[32%] bg-sage/10" />
            <div className="absolute inset-x-[14%] bottom-[26%] h-[5%] rounded-full bg-ink/15" />
            <div className="absolute bottom-[14%] left-[22%] h-[12%] w-[3%] rounded-full bg-ink/15" />
            <div className="absolute right-[22%] bottom-[14%] h-[12%] w-[3%] rounded-full bg-ink/15" />
            <div className="absolute right-[10%] bottom-[31%] h-[20%] w-[12%] rounded-t-full bg-sage/20" />
          </>
        ) : (
          <>
            <div className="absolute inset-x-[12%] top-[10%] bottom-0 rounded-t-full bg-alabaster/70" />
            <div className="absolute top-[30%] left-1/2 aspect-square w-[30%] -translate-x-1/2 rounded-full bg-sage/20" />
            <div className="absolute bottom-0 left-1/2 h-[34%] w-[62%] -translate-x-1/2 rounded-t-full bg-sage/25" />
            <div className="absolute bottom-0 left-1/2 h-[24%] w-[14%] -translate-x-1/2 rounded-t-full bg-alabaster/60" />
          </>
        )}
      </div>
      <figcaption className="px-2 text-center text-xs leading-relaxed text-muted-ink">{label}</figcaption>
    </figure>
  )
}
