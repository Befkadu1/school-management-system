import { useId, type ChangeEvent, type ReactNode } from 'react';

/** Props the Field passes to its control so the label, hint and error are linked to it. */
export interface FieldControlProps {
  id: string;
  required?: boolean;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

export interface FieldProps {
  /** Text of the visible label. Only this names the control, never its options. */
  label: string;
  /** Optional hint text, read as part of the control's description. */
  description?: string;
  /** Optional error text. When set, the control is marked invalid and the text is announced. */
  error?: string | null;
  required?: boolean;
  /** Renders the control (input, select, ...) from the props Field generates. */
  children: (control: FieldControlProps) => ReactNode;
}

/**
 * A labelled form field. The label is a real <label htmlFor> pointing at the
 * control, and the hint and error are linked with aria-describedby.
 */
export const Field = ({ label, description, error, required, children }: FieldProps) => {
  const id = useId();
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {description && <span id={descriptionId} className="muted">{description}</span>}
      {children({ id, required, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {error && <p id={errorId} className="error" role="alert">{error}</p>}
    </div>
  );
};

/**
 * Factory pattern for forms: describe fields as data, and the factory creates
 * the right input for each kind. Adding a field is one line of config.
 */
export type FieldSpec<K extends string> =
  | { name: K; label: string; description?: string; kind: 'text' | 'tel'; required?: boolean; placeholder?: string }
  | { name: K; label: string; description?: string; kind: 'select'; options: { value: string; label: string }[]; required?: boolean };

export const createField = <K extends string>(
  spec: FieldSpec<K>,
  value: string,
  onChange: (name: K, value: string) => void,
  error?: string | null,
) => {
  const handle = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onChange(spec.name, e.target.value);

  return (
    <Field key={spec.name} label={spec.label} description={spec.description} error={error} required={spec.required}>
      {(control) => spec.kind === 'select'
        ? (
          <select {...control} name={spec.name} value={value} onChange={handle}>
            <option value="">Choose…</option>
            {spec.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        )
        : <input {...control} name={spec.name} type={spec.kind} value={value} onChange={handle} placeholder={spec.placeholder} />}
    </Field>
  );
};

/**
 * The API reports validation failures as "field: message; field: message".
 * Messages for known field names go to those fields; anything else stays a
 * form-level message.
 */
export const splitFieldErrors = <K extends string>(message: string, names: readonly K[]) => {
  const fieldErrors: Partial<Record<K, string>> = {};
  const rest: string[] = [];

  for (const part of message.split('; ')) {
    const match = /^(\w+): (.+)$/.exec(part);
    const name = match?.[1];
    if (match && name && (names as readonly string[]).includes(name)) {
      fieldErrors[name as K] = match[2];
    } else {
      rest.push(part);
    }
  }

  return { fieldErrors, formError: rest.length > 0 ? rest.join('; ') : null };
};
