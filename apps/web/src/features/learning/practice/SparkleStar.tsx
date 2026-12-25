type Props = { className?: string };

/** Crisp 4-point glowing star icon matching Image 2 loading screen. */
export default function SparkleStar({ className = "size-3.5 text-[#818cf8]" }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4L12 1.5Z" />
    </svg>
  );
}
