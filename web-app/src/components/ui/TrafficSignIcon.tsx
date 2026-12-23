import type { FlashcardItem } from '../../types'

export function TrafficSignIcon({ iconKey }: { iconKey: FlashcardItem['iconKey'] }) {
  switch (iconKey) {
    case 'stop':
      return (
        <svg viewBox="0 0 100 100" className="h-28 w-28" aria-label="Stop Sign">
          <polygon
            points="30,6 70,6 94,30 94,70 70,94 30,94 6,70 6,30"
            fill="#DC2626"
            stroke="#FFFFFF"
            strokeWidth="4"
          />
          <text
            x="50"
            y="57"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="22"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            STOP
          </text>
        </svg>
      )
    case 'speed_limit':
      return (
        <svg viewBox="0 0 100 100" className="h-28 w-28" aria-label="Speed Limit 50">
          <circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
          <text
            x="50"
            y="60"
            textAnchor="middle"
            fill="#111827"
            fontSize="30"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            50
          </text>
        </svg>
      )
    case 'give_way':
      return (
        <svg viewBox="0 0 100 100" className="h-28 w-28" aria-label="Give Way Sign">
          <polygon
            points="10,16 90,16 50,88"
            fill="#FFFFFF"
            stroke="#DC2626"
            strokeWidth="9"
            strokeLinejoin="round"
          />
          <text
            x="50"
            y="42"
            textAnchor="middle"
            fill="#111827"
            fontSize="11"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            GIVE WAY
          </text>
        </svg>
      )
    case 'no_entry':
      return (
        <svg viewBox="0 0 100 100" className="h-28 w-28" aria-label="No Entry Sign">
          <circle cx="50" cy="50" r="44" fill="#DC2626" />
          <rect x="20" y="42" width="60" height="16" rx="3" fill="#FFFFFF" />
        </svg>
      )
    case 'right_curve':
      return (
        <svg viewBox="0 0 100 100" className="h-28 w-28" aria-label="Right Hand Curve Ahead">
          <polygon
            points="50,10 92,86 8,86"
            fill="#FFFFFF"
            stroke="#DC2626"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <path
            d="M42 74 L42 54 Q42 42 56 42 L62 42"
            fill="none"
            stroke="#111827"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <polygon points="60,33 72,42 60,51" fill="#111827" />
        </svg>
      )
    case 'pedestrian':
      return (
        <svg viewBox="0 0 100 100" className="h-28 w-28" aria-label="Pedestrian Crossing">
          <polygon
            points="50,10 92,86 8,86"
            fill="#FFFFFF"
            stroke="#DC2626"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="40" r="5" fill="#111827" />
          <path
            d="M50 46 L50 61 M50 51 L41 59 M50 51 L59 57 M50 61 L42 75 M50 61 L58 75"
            stroke="#111827"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line x1="28" y1="79" x2="72" y2="79" stroke="#111827" strokeWidth="3" strokeDasharray="6 4" />
        </svg>
      )
    case 'school':
      return (
        <svg viewBox="0 0 100 100" className="h-28 w-28" aria-label="School Ahead">
          <polygon
            points="50,10 92,86 8,86"
            fill="#FFFFFF"
            stroke="#DC2626"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <circle cx="43" cy="43" r="4.5" fill="#111827" />
          <circle cx="58" cy="47" r="4" fill="#111827" />
          <path
            d="M43 48 L43 64 M43 53 L36 60 M43 64 L37 76 M43 64 L49 76 M58 52 L58 65 M58 65 L53 76 M58 65 L64 76"
            stroke="#111827"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'hand_right':
      return (
        <svg viewBox="0 0 100 100" className="h-28 w-28" aria-label="Right Turn Hand Signal">
          <rect x="12" y="28" width="32" height="44" rx="6" fill="#E2E8F0" stroke="#475569" strokeWidth="3" />
          <path d="M44 45 L82 45" stroke="#FF6A00" strokeWidth="10" strokeLinecap="round" />
          <polygon points="78,35 94,45 78,55" fill="#FF6A00" />
          <text x="50" y="90" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="bold">
            ARM STRAIGHT OUT
          </text>
        </svg>
      )
    case 'hand_left':
      return (
        <svg viewBox="0 0 100 100" className="h-28 w-28" aria-label="Left Turn Hand Signal">
          <rect x="12" y="34" width="30" height="40" rx="6" fill="#E2E8F0" stroke="#475569" strokeWidth="3" />
          <path
            d="M42 54 L66 54 L66 24"
            fill="none"
            stroke="#4D77FF"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points="56,28 66,12 76,28" fill="#4D77FF" />
          <text x="50" y="92" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="bold">
            ARM BENT UPWARD
          </text>
        </svg>
      )
    case 'hand_stop':
      return (
        <svg viewBox="0 0 100 100" className="h-28 w-28" aria-label="Stop / Slow Down Hand Signal">
          <rect x="12" y="28" width="30" height="44" rx="6" fill="#E2E8F0" stroke="#475569" strokeWidth="3" />
          <path d="M42 46 L72 46" stroke="#DC2626" strokeWidth="9" strokeLinecap="round" />
          <path d="M72 30 L72 62" stroke="#DC2626" strokeWidth="4" strokeDasharray="4 3" />
          <polygon points="65,33 72,22 79,33" fill="#DC2626" />
          <polygon points="65,59 72,70 79,59" fill="#DC2626" />
          <text x="50" y="92" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="bold">
            WAVE UP & DOWN
          </text>
        </svg>
      )
  }
}
