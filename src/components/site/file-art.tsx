// The ten work files of the story. Each is a sheet of ruled paper in its own tint.
// They are pictures, so the only words on them are their titles.

const kinds = [
  'complaint',
  'delivery',
  'access',
  'questions',
  'datamap',
  'deletion',
  'supplier',
  'backup',
  'register',
  'draft',
];

export function FileArt({ index, name }: { index: number; name: string }) {
  return (
    <span className={`art art-${kinds[index]}`}>
      <b className="art-title">{name}</b>
      <span className="art-text" />
    </span>
  );
}
