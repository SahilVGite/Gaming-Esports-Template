export function LogoMark({ className, ...props }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="currentColor" aria-hidden="true" {...props}>
      <path d="M6 8h13l13 31L45 8h13L38 56H26z" />
      <rect x="1" y="27" width="62" height="5" />
    </svg>
  )
}
