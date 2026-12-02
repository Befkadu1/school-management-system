import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { createField, Field, splitFieldErrors, type FieldSpec } from './field-factory';

/** The text of every element the control names in aria-describedby, in order. */
const describedBy = (el: Element) =>
  (el.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent);

afterEach(cleanup);

describe('Field', () => {
  it('associates the label with the input', () => {
    render(<Field label="Guardian phone">{(c) => <input {...c} />}</Field>);
    expect(screen.getByLabelText('Guardian phone').tagName).toBe('INPUT');
  });

  it('names a select by its label only, not by its options', () => {
    render(
      <Field label="Gender">
        {(c) => (
          <select {...c} defaultValue="F">
            <option value="F">Female</option>
            <option value="M">Male</option>
          </select>
        )}
      </Field>,
    );
    expect(screen.getByRole('combobox', { name: 'Gender' }).tagName).toBe('SELECT');
  });

  it('points aria-describedby at the hint and the error', () => {
    render(
      <Field label="Phone" description="Include the country code" error="expected a phone number">
        {(c) => <input {...c} />}
      </Field>,
    );
    const input = screen.getByLabelText('Phone');
    expect(describedBy(input)).toEqual(['Include the country code', 'expected a phone number']);
  });

  it('points aria-describedby at the hint alone when there is no error', () => {
    render(<Field label="Phone" description="Include the country code">{(c) => <input {...c} />}</Field>);
    expect(describedBy(screen.getByLabelText('Phone'))).toEqual(['Include the country code']);
  });

  it('sets aria-invalid and an alert only when there is an error', () => {
    const { rerender } = render(<Field label="Phone">{(c) => <input {...c} />}</Field>);
    const input = screen.getByLabelText('Phone');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.hasAttribute('aria-describedby')).toBe(false);
    expect(screen.queryByRole('alert')).toBeNull();

    rerender(<Field label="Phone" error="Required">{(c) => <input {...c} />}</Field>);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toBe('Required');
    expect(describedBy(input)).toEqual(['Required']);
  });

  it('passes required to the control', () => {
    render(<Field label="Given name" required>{(c) => <input {...c} />}</Field>);
    expect((screen.getByLabelText('Given name') as HTMLInputElement).required).toBe(true);
  });
});

describe('createField', () => {
  it('builds a labelled select whose error is linked to it', () => {
    const spec: FieldSpec<'gender'> = {
      name: 'gender', label: 'Gender', kind: 'select', required: true,
      options: [{ value: 'F', label: 'Female' }, { value: 'M', label: 'Male' }],
    };
    render(createField(spec, '', vi.fn(), 'Required'));
    const select = screen.getByRole('combobox', { name: 'Gender' }) as HTMLSelectElement;
    expect(select.required).toBe(true);
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(select)).toEqual(['Required']);
    expect(screen.getByRole('alert').textContent).toBe('Required');
  });

  it('shows the description as hint text on a text input', () => {
    const spec: FieldSpec<'guardianPhone'> = {
      name: 'guardianPhone', label: 'Guardian phone', kind: 'tel', description: 'With country code',
    };
    render(createField(spec, '', vi.fn()));
    expect(describedBy(screen.getByLabelText('Guardian phone'))).toEqual(['With country code']);
  });
});

describe('splitFieldErrors', () => {
  const names = ['firstName', 'guardianPhone'] as const;

  it('sends each known field name to its field', () => {
    expect(splitFieldErrors('firstName: Required; guardianPhone: expected a phone number', names)).toEqual({
      fieldErrors: { firstName: 'Required', guardianPhone: 'expected a phone number' },
      formError: null,
    });
  });

  it('keeps messages without a known field name at form level', () => {
    expect(splitFieldErrors('Class not found', names)).toEqual({ fieldErrors: {}, formError: 'Class not found' });
    expect(splitFieldErrors('firstName: Required; Class not found', names)).toEqual({
      fieldErrors: { firstName: 'Required' },
      formError: 'Class not found',
    });
  });

  it('treats an unknown field name as form level', () => {
    expect(splitFieldErrors('nickname: Too long', names)).toEqual({ fieldErrors: {}, formError: 'nickname: Too long' });
  });
});
