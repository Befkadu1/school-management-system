import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, within, waitFor, cleanup } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import StudentsPage from './students-page';
import { makeStore } from '../../store';
import { createPlatform } from '../../core/setup';
import { PlatformProvider } from '../../core/platform-provider';
import type { SchoolApi } from '../../api/school-api';

afterEach(cleanup);

const CLASS = { id: 1, grade: '3', section: 'A', homeroomTeacher: 'W/ro Almaz Kebede' };

const describedByText = (el: Element) =>
  (el.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent);

const renderPage = (createStudent: () => Promise<never>) => {
  const api = {
    classes: () => Promise.resolve([CLASS]),
    students: () => Promise.resolve({ items: [], total: 0 }),
    createStudent: vi.fn(createStudent),
  } as unknown as SchoolApi;
  const store = makeStore(api, { searchDebounceMs: 0 });
  const platform = createPlatform(store, api);

  render(
    <Provider store={store}>
      <PlatformProvider platform={platform}>
        <MemoryRouter>
          <StudentsPage />
        </MemoryRouter>
      </PlatformProvider>
    </Provider>,
  );
};

describe('StudentsPage filters', () => {
  it('names the search box and class filter by their visible labels only', async () => {
    renderPage(() => Promise.reject(new Error('unused')));
    expect(screen.getByRole('searchbox', { name: 'Search' }).tagName).toBe('INPUT');
    const classFilter = await screen.findByRole('combobox', { name: 'Class' }) as HTMLSelectElement;
    expect(classFilter.selectedOptions[0]?.textContent).toBe('All classes');
  });
});

describe('AddStudentForm validation errors', () => {
  it('puts field errors from the API next to their fields and keeps other messages at form level', async () => {
    renderPage(() => Promise.reject(
      new Error('firstName: Required; guardianPhone: expected a phone number like +251911234567; Class not found'),
    ));
    fireEvent.click(screen.getByRole('button', { name: 'Add student' }));
    const form = screen.getByRole('form', { name: 'Add student' });
    fireEvent.submit(form);

    const given = await within(form).findByLabelText('Given name');
    await waitFor(() => expect(given.getAttribute('aria-invalid')).toBe('true'));
    expect(describedByText(given)).toEqual(['Required']);

    const phone = within(form).getByLabelText('Guardian phone');
    expect(describedByText(phone)).toEqual(['expected a phone number like +251911234567']);

    expect(within(form).getByLabelText("Father's name").hasAttribute('aria-invalid')).toBe(false);

    const alerts = within(form).getAllByRole('alert');
    expect(alerts.map((a) => a.textContent)).toEqual(['Required', 'expected a phone number like +251911234567', 'Class not found']);
  });
});
