import { memo, useCallback, useRef, useState, type ReactNode, type UIEvent } from 'react';

interface Props<T> {
  items: readonly T[];
  rowHeight: number;
  height: number;
  overscan?: number;
  getKey: (item: T) => string | number;
  renderRow: (item: T, index: number) => ReactNode;
  label: string;
}

/**
 * Performance: renders only the rows in view (plus a few extra), so a list of
 * thousands of students stays fast. Scroll updates are batched with requestAnimationFrame.
 */
function VirtualListInner<T>({ items, rowHeight, height, overscan = 6, getKey, renderRow, label }: Props<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const frame = useRef<number | undefined>(undefined);

  const onScroll = useCallback((e: UIEvent<HTMLDivElement>) => {
    const top = e.currentTarget.scrollTop;
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => setScrollTop(top));
  }, []);

  const first = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const last = Math.min(items.length, Math.ceil((scrollTop + height) / rowHeight) + overscan);
  const visible = items.slice(first, last);

  // The scroll container is a named <section> (a region) that takes keyboard focus, so it can be
  // scrolled with the arrow keys (WCAG 2.1.1, axe scrollable-region-focusable). The rows are a
  // native <ul>/<li> list; the list styles are reset so the rows look the same as before.
  return (
    <section aria-label={label} tabIndex={0} onScroll={onScroll} style={{ height, overflowY: 'auto', position: 'relative' }}>
      <div style={{ height: items.length * rowHeight, position: 'relative' }}>
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', transform: `translateY(${first * rowHeight}px)` }}>
          {visible.map((item, i) => (
            <li key={getKey(item)}>{renderRow(item, first + i)}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export const VirtualList = memo(VirtualListInner) as typeof VirtualListInner;
