type StatusProps = {
  children: string;
  tone?: 'green' | 'amber' | 'rose' | 'slate' | 'sky';
};

export function StatusBadge({ children, tone = 'slate' }: StatusProps) {
  return <span className={`status-badge status-${tone}`}>{children}</span>;
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      <span>{body}</span>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="error-state">
      <strong>No se pudo cargar la informacion.</strong>
      <span>{message}</span>
    </div>
  );
}
