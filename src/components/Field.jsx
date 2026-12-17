import { useId } from 'react';

export default function Field({ label, error, as: Tag = 'input', ...props }) {
  const id = useId();
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} {...props} />
      {error && <p id={`${id}-e`} role="alert">{error}</p>}
    </div>
  );
}
