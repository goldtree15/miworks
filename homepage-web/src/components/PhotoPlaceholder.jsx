/** Draft photo slot — replace with optimized images under public/ when originals arrive. */
export function PhotoPlaceholder({
  label,
  className = '',
  dark = false,
  map = false,
}) {
  const classes = ['ph', dark ? 'dark' : '', map ? 'naver-map' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      {map ? <span className="map-pin" aria-hidden="true" /> : null}
      {label ? (
        <span className="ph-label">
          {map ? 'Map · ' : 'Photo · '}
          <span className="kr">{label}</span>
        </span>
      ) : null}
    </div>
  )
}
