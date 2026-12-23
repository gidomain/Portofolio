import { CREW } from '../../data/crew';

interface PresenceToggleProps {
  label: string;
  pressed: boolean;
  disabled: boolean;
  onToggle: () => void;
}

export function PresenceToggle({
  label,
  pressed,
  disabled,
  onToggle,
}: PresenceToggleProps) {
  return (
    <button
      type="button"
      className={`vh-crew${pressed ? ' is-on' : ''}`}
      id="vh-crew"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onToggle}
      title={pressed ? 'Sembunyikan kursor live' : 'Tampilkan kursor live'}
    >
      <span className="vh-crew__faces" aria-hidden="true">
        {CREW.slice(0, 4).map((person) => (
          <span key={person.id} style={{ background: person.color }}>
            {person.name[0]}
          </span>
        ))}
        <span className="vh-crew__more">+2</span>
      </span>
      <span className="vh-crew__text">
        <span className="vh-crew__live" aria-hidden="true" />
        <span id="vh-crew-label">{label}</span>
      </span>
    </button>
  );
}
