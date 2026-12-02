import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { axeViolations, renderWithStore } from './axe-harness';
import { Field } from '../components/field-factory';
import StudentsPage from '../features/students/students-page';
import FeesPage from '../features/fees/fees-page';
import AttendancePage from '../features/attendance/attendance-page';
import AssistantPage from '../features/assistant/assistant-page';
import { OpenPaymentDialogCommand } from '../features/fees';
import { ServiceName } from '../core/platform';
import type { SchoolApi } from '../api/school-api';
import type { AttendanceRecord, InvoiceView, Student } from '../api/types';

// Regression gate: each page is rendered with a fake API and must have no axe violations
// for the WCAG 2.x A and AA rules. Keep this set small so the suite stays quick.

afterEach(cleanup);

// jsdom has no <dialog> methods, and the payment dialog calls them on mount. These stand-ins only toggle the open attribute.
beforeAll(() => {
  const dialog = HTMLDialogElement.prototype;
  dialog.showModal ??= function showModal(this: HTMLDialogElement) { this.setAttribute('open', ''); };
  dialog.close ??= function close(this: HTMLDialogElement) { this.removeAttribute('open'); };
});

const CLASS = { id: 1, grade: '3', section: 'A', homeroomTeacher: 'W/ro Almaz Kebede' };

const STUDENTS: Student[] = [
  { id: 1, firstName: 'Hana', fatherName: 'Tesfaye', grandfatherName: 'Girma', gender: 'F', classId: 1, guardianName: 'Tesfaye Girma', guardianPhone: '+251911000001', enrolledAt: '2026-09-01' },
  { id: 2, firstName: 'Dawit', fatherName: 'Alemu', grandfatherName: 'Bekele', gender: 'M', classId: 1, guardianName: 'Alemu Bekele', guardianPhone: '+251911000002', enrolledAt: '2026-09-01' },
  { id: 3, firstName: 'Selam', fatherName: 'Kebede', grandfatherName: 'Mulu', gender: 'F', classId: 1, guardianName: 'Kebede Mulu', guardianPhone: '+251911000003', enrolledAt: '2026-09-01' },
];

const INVOICES: InvoiceView[] = [
  { id: 10, studentId: 1, term: 'T1', description: 'Tuition', amountSantim: 500000, dueDate: '2026-10-01', payments: [], paidSantim: 0, balanceSantim: 500000, status: 'overdue' },
  { id: 11, studentId: 2, term: 'T1', description: 'Tuition', amountSantim: 500000, dueDate: '2026-10-01', payments: [], paidSantim: 200000, balanceSantim: 300000, status: 'partial' },
];

const ATTENDANCE: AttendanceRecord[] = [{ studentId: 1, date: '2026-12-01', status: 'present' }];

/** A fake API: every endpoint the pages call, answering from fixtures. Overrides replace single endpoints. */
const fakeApi = (overrides: Partial<Record<keyof SchoolApi, unknown>> = {}) => ({
  classes: () => Promise.resolve([CLASS]),
  students: () => Promise.resolve({ items: STUDENTS, total: STUDENTS.length }),
  invoices: () => Promise.resolve(INVOICES),
  attendance: () => Promise.resolve(ATTENDANCE),
  saveAttendance: () => Promise.resolve({ saved: 0 }),
  createStudent: () => Promise.reject(new Error('unused')),
  ask: () => Promise.resolve({
    answer: 'There are 3 students in class 3A.',
    steps: [{ tool: 'countStudents', input: { classId: 1 }, ok: true, output: 3, ms: 12 }],
    drafts: [{ title: 'Fee reminder', body: 'Please pay the outstanding balance.', audience: 'Parents of overdue students' }],
    model: 'test-model',
  }),
  ...overrides,
}) as unknown as SchoolApi;

describe('accessibility: shared form field', () => {
  it('has no violations for a field with a hint and an error', async () => {
    const { container } = renderWithStore(
      <Field label="Guardian phone" description="Include the country code" error="expected a phone number like +251911234567">
        {(control) => <input {...control} type="tel" />}
      </Field>,
      fakeApi(),
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('accessibility: students', () => {
  it('has no violations for the filters and the virtual list of students', async () => {
    const { container } = renderWithStore(<StudentsPage />, fakeApi());
    await screen.findAllByRole('listitem');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('has no violations for the add-student form with field errors from the API', async () => {
    const api = fakeApi({
      createStudent: () => Promise.reject(new Error('firstName: Required; guardianPhone: expected a phone number like +251911234567; Class not found')),
    });
    const { container } = renderWithStore(<StudentsPage />, api);
    fireEvent.click(await screen.findByRole('button', { name: 'Add student' }));
    const form = screen.getByRole('form', { name: 'Add student' });
    fireEvent.submit(form);
    await waitFor(() => expect(within(form).getAllByRole('alert').length).toBeGreaterThan(1));
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('accessibility: fees', () => {
  it('has no violations for the totals, filters and invoice rows', async () => {
    const { container } = renderWithStore(<FeesPage />, fakeApi());
    await screen.findByRole('combobox', { name: 'Show' });
    await waitFor(() => expect(container.querySelectorAll('.ruled-row').length).toBeGreaterThan(1));
    expect(await axeViolations(container)).toEqual([]);
  });

  it('has no violations for the open payment dialog', async () => {
    const { container, platform } = renderWithStore(<FeesPage />, fakeApi());
    await waitFor(() => expect(container.querySelectorAll('.ruled-row').length).toBeGreaterThan(1));
    await platform.get(ServiceName.CommandBus).handle(new OpenPaymentDialogCommand(10));
    await screen.findByRole('dialog', { name: 'Record payment' });
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('accessibility: attendance', () => {
  it('has no violations for the class sheet with its status buttons', async () => {
    const { container } = renderWithStore(<AttendancePage />, fakeApi());
    await screen.findByRole('group', { name: 'Attendance for Hana Tesfaye Girma' });
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('accessibility: assistant', () => {
  it('has no violations for an answer with its lookup trace and a draft', async () => {
    const { container } = renderWithStore(<AssistantPage />, fakeApi());
    fireEvent.click(await screen.findByRole('button', { name: 'How many students are in each class?' }));
    await screen.findByText('There are 3 students in class 3A.');
    await screen.findByRole('button', { name: 'Publish announcement' });
    expect(await axeViolations(container)).toEqual([]);
  });
});
