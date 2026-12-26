import { CREW } from '../../data/crew';
import { dict } from '../../i18n';

interface PresenceToggleProps {
  label: string;
  pressed: boolean;
  disabled: boolean;
  onToggle: () => void;
}

const VISIBLE_FACES = 4;

export function PresenceToggle({
  label,
  pressed,
  disabled,
  onToggle,
}: PresenceToggleProps) {
  const visibleCrew = CREW.slice(0, VISIBLE_FACES);
  const remaining = CREW.length - visibleCrew.length;

  return (
    <button
      type="button"
      className={`vh-crew${pressed ? ' is-on' : ''}`}
      id="vh-crew"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onToggle}
      title={pressed ? dict.presence.hideTitle : dict.presence.showTitle}
    >
      <span className="vh-crew__faces" aria-hidden="true">
        {visibleCrew.map((person) => (
          <span key={person.id} style={{ background: person.gradient }}>
            {person.name[0]}
          </span>
        ))}
        {remaining > 0 ? (
          <span className="vh-crew__more">+{remaining}</span>
        ) : null}
      </span>
      <span className="vh-crew__text">
        <span className="vh-crew__live" aria-hidden="true" />
        <span id="vh-crew-label">{label}</span>
      </span>
    </button>
  );
}
