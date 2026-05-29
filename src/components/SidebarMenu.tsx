import type { ReactNode } from 'react';

export type MenuOption<T extends string> = {
  id: T;
  label: string;
  description: string;
  icon: ReactNode;
  locked?: boolean;
};

type Props<T extends string> = {
  current: T;
  options: MenuOption<T>[];
  onChange: (next: T) => void;
};

export default function SidebarMenu<T extends string>({
  current,
  options,
  onChange,
}: Props<T>) {
  return (
    <nav className="menu" aria-label="Navegacion principal">
      {options.map((option) => (
        <button
          className={`menu-item ${current === option.id ? 'is-active' : ''}`}
          type="button"
          key={option.id}
          onClick={() => onChange(option.id)}
          title={option.locked ? 'Requiere iniciar sesion' : option.label}
        >
          <span className="menu-icon">{option.icon}</span>
          <span>
            <strong>{option.label}</strong>
            <small>{option.description}</small>
          </span>
        </button>
      ))}
    </nav>
  );
}
