export default function NeonSign({ live }) {
  return (
    <header className={live ? 'sign live' : 'sign'}>
      <h1>Karaoke</h1>
      <div className="tube" />
      <svg viewBox="0 0 80 110" aria-hidden="true">
        <g className="pink">
          <rect x="20" y="6" width="40" height="64" rx="20" />
          <path d="M11 48v4a29 29 0 0 0 58 0v-4M40 81v22M26 104h28" />
        </g>
        <path className="blue" d="M32 9v12M40 7v14M48 9v12M22 32h14M44 32h14M22 42h14M44 42h14M22 56h36" />
      </svg>
    </header>
  )
}
