export default function SectionHeading({ kicker, title, text, className = '' }) {
  return (
    <div className={className}>
      <p data-fade className="eyebrow text-acid">
        {kicker}
      </p>
      <h2 data-split className="mt-3 text-6xl leading-[1.08] md:text-8xl">
        {title}
      </h2>
      {text && (
        <p data-fade className="mt-5 max-w-md text-mute">
          {text}
        </p>
      )}
    </div>
  )
}
