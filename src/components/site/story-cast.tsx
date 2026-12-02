// The three characters who explain the story in speech bubbles. Drawn flat with a
// heavy outline, like a comic. Colours come from the theme (styles.css).

export type Speaker = 'team' | 'agent' | 'adviser';

export function Character({ who }: { who: Speaker }) {
  return (
    <svg className={`cast cast-${who}`} viewBox="0 0 64 64" aria-hidden="true">
      {who === 'agent' ? (
        <>
          <path className="cast-line" d="M32 14V6" />
          <circle className="cast-body" cx="32" cy="6" r="4" />
          <rect className="cast-face" x="12" y="14" width="40" height="32" rx="9" />
          <circle className="cast-eye" cx="24" cy="29" r="4" />
          <circle className="cast-eye" cx="40" cy="29" r="4" />
          <path className="cast-line" d="M25 38h14" />
          <path className="cast-body" d="M16 64c0-9 7-14 16-14s16 5 16 14z" />
        </>
      ) : (
        <>
          <path className="cast-body" d="M8 64c0-14 11-21 24-21s24 7 24 21z" />
          <circle className="cast-face" cx="32" cy="25" r="16" />
          <path
            className="cast-hair"
            d={
              who === 'team'
                ? 'M16 25c-2-14 8-20 17-20s18 7 15 21c-5-2-9-6-11-10-5 6-12 9-21 9z'
                : 'M16 22c1-11 8-16 16-16s15 5 16 16c-8-6-24-6-32 0z'
            }
          />
          <circle className="cast-eye" cx="26" cy="27" r="2" />
          <circle className="cast-eye" cx="38" cy="27" r="2" />
          <path className="cast-line" d="M27 34q5 4 10 0" />
          {who === 'adviser' ? (
            <>
              {/* Glasses and a collar. */}
              <circle className="cast-line" cx="26" cy="27" r="5.5" />
              <circle className="cast-line" cx="38" cy="27" r="5.5" />
              <path className="cast-line" d="M31.5 27h1" />
              <path className="cast-line" d="M24 45l8 10 8-10" />
            </>
          ) : null}
        </>
      )}
    </svg>
  );
}
