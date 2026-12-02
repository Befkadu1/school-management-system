import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import axe from 'axe-core';
import { makeStore } from '../store';
import { createPlatform } from '../core/setup';
import { PlatformProvider } from '../core/platform-provider';
import type { SchoolApi } from '../api/school-api';

/** The WCAG 2.x A and AA rule sets, plus 2.2 AA. axe 4.14 has no WCAG 2.2 Level A rules. */
export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Renders a page inside the same providers the app uses, backed by a fake API. */
export const renderWithStore = (ui: ReactNode, api: SchoolApi) => {
  const store = makeStore(api, { searchDebounceMs: 0 });
  const platform = createPlatform(store, api);
  const view = render(
    <Provider store={store}>
      <PlatformProvider platform={platform}>
        <MemoryRouter>{ui}</MemoryRouter>
      </PlatformProvider>
    </Provider>,
  );
  return { ...view, store, platform };
};

/**
 * Runs axe on a rendered subtree and returns the violations (empty when clean).
 * jsdom has no layout engine, so axe cannot compute colour contrast here: the
 * color-contrast rule is switched off for these tests. Contrast is checked in
 * the real browser by the Playwright scan (frontend/scripts/a11y-scan.ts).
 */
export const axeViolations = async (node: Element) => {
  const results = await axe.run(node, {
    runOnly: { type: 'tag', values: AXE_TAGS },
    rules: { 'color-contrast': { enabled: false } },
  });
  return results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.map((n) => n.html),
  }));
};
