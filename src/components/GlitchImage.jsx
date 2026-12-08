/** Image that tears into offset slices when hovered (see .glitch in index.css). */
export default function GlitchImage({ src, alt, className = '' }) {
  return (
    <div className={`glitch relative overflow-hidden ${className}`}>
      <img src={src} alt={alt} className="h-full w-full object-cover" />
      <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover hue-rotate-90" />
      <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover -hue-rotate-90" />
    </div>
  )
}
