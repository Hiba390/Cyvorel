// Who does what, as four files in a drawer. One is open at a time on wide screens;
// on narrow screens, and without JavaScript, all of them are open.
import { Bot, Landmark, MessagesSquare, UserCheck } from 'lucide-react';
import { useState } from 'react';

const icons = [Bot, UserCheck, MessagesSquare, Landmark];

export function RoleFiles({
  title,
  intro,
  roles,
}: {
  title: string;
  intro: string;
  roles: [string, string][];
}) {
  // Your team opens first: the people who decide.
  const [open, setOpen] = useState(1);
  return (
    <div className="role-files">
      <div className="role-files-head">
        <h3>{title}</h3>
        <p>{intro}</p>
      </div>
      <ul>
        {roles.map(([name, text], i) => {
          const Icon = icons[i];
          return (
            <li
              key={name}
              className={`role-file${i === open ? ' is-open' : ''}${i === 0 ? ' is-agent' : ''}`}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setOpen(i)}
            >
              <h4>
                <button
                  type="button"
                  aria-expanded={i === open}
                  onClick={() => setOpen(i)}
                  onFocus={() => setOpen(i)}
                >
                  <span className="role-file-icon">
                    <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <span className="role-file-name">{name}</span>
                </button>
              </h4>
              <p>{text}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
