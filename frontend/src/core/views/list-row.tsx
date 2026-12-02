import { memo } from 'react';
import { useCommand } from '../platform-provider';
import type { ListItem } from './types';

interface Props {
  item: ListItem;
  /** CSS grid template, so each page keeps control of its own columns. */
  columns: string;
  /** Reserve a trailing cell for the action button, even on rows without one. */
  withAction?: boolean;
}

/** Renders whatever a view factory produced. It knows nothing about students or invoices. */
export const ListRow = memo(({ item, columns, withAction = false }: Props) => {
  const run = useCommand();
  const action = item.action;

  return (
    // A fieldset is the native named group for the row. Its UA border and margin are reset; the row's bottom rule comes from .ruled-row.
    <fieldset className="ruled-row" aria-label={item.label} style={{ gridTemplateColumns: columns, margin: 0, minWidth: 0, borderTop: 0, borderLeft: 0, borderRight: 0 }}>
      {item.columns.map((column, i) => <span key={i} className={column.className}>{column.text}</span>)}
      {withAction && (
        <span>
          {action && <button className="btn" onClick={() => run(action.command)}>{action.label}</button>}
        </span>
      )}
    </fieldset>
  );
});
