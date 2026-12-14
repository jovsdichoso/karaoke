import { RotateCcw, Star, X } from 'lucide-react'

const message = (total) =>
  total >= 90 ? 'Superstar!' : total >= 75 ? 'Great singing!' : total >= 50 ? 'Nice one!' : 'Sing it louder next time!'

export default function ScoreCard({ score, onReplay, onClose }) {
  const stars = Math.round(score.total / 20)
  return (
    <div className="overlay">
      <div className="card" role="dialog" aria-modal="true" aria-label="Your score">
        <p>Your score</p>
        <strong>{score.total}</strong>
        <div className="stars" aria-label={`${stars} of 5 stars`}>
          {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={n <= stars ? 'on' : ''} aria-hidden="true" />)}
        </div>
        <h2>{message(score.total)}</h2>
        <dl>
          <dt>Singing</dt><dd>{score.singing}</dd>
          <dt>Steady notes</dt><dd>{score.steady}</dd>
          <dt>Voice energy</dt><dd>{score.power}</dd>
        </dl>
        <div className="actions">
          <button onClick={onReplay}><RotateCcw aria-hidden="true" />Sing again</button>
          <button onClick={onClose} autoFocus><X aria-hidden="true" />Close</button>
        </div>
      </div>
    </div>
  )
}
