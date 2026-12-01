// Link text whose letters roll upwards, one after another, to show a second copy.
// Adapted from the "flip links" component. The second copy is drawn by CSS from
// `data-text`, and the delays are in styles.css, because the built pages cannot carry
// style attributes. SmartLink uses this for every text link.

/** Hebrew and Arabic letters, which include Urdu. */
const JOINED = /[֐-ࣿ]/;
/** Later letters share the longest delay, so long links do not lag. */
const LAST_DELAY = 24;

export function FlipText({ text }: { text: string }) {
  // Joined scripts move as one piece: split letters would come apart, and separate
  // words could change order.
  const joined = JOINED.test(text);
  const words = joined ? [text] : text.split(/(\s+)/).filter(Boolean);
  let next = 0;
  return (
    <span className="flip">
      {/* Screen readers get the text whole. */}
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => {
          if (!word.trim()) return ' ';
          const parts = joined ? [word] : Array.from(word);
          return (
            <span key={w} className={joined ? 'flip-word is-joined' : 'flip-word'}>
              {parts.map((part, i) => (
                <span
                  key={i}
                  className="flip-letter"
                  data-text={part}
                  data-step={Math.min(next++, LAST_DELAY)}
                >
                  {part}
                </span>
              ))}
            </span>
          );
        })}
      </span>
    </span>
  );
}
