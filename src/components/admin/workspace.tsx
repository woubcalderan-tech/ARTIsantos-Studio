import type { ReactNode } from 'react'
import { Badge, Card, PageHeader } from '../ui/primitives'

export function AdminPageHeader({ title, description, actions }: { title: string; description: string; actions?: ReactNode }) {
  return <PageHeader title={title} description={description} actions={actions} />
}

export function MetricCard({ label, value, icon, tone }: { label: string; value: string | number; icon: ReactNode; tone: string }) {
  return <Card className="metric"><div className={'metric-icon metric-' + tone}>{icon}</div>
    <div><h2>{label}</h2><strong>{value}</strong><small>Sample data</small></div></Card>
}

export function DashboardPanel({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return <Card className="dashboard-panel"><header><h2>{title}</h2>{actions}</header>{children}</Card>
}

export function DataTable({ label, columns, rows }: { label: string; columns: readonly string[]; rows: readonly { id: string; cells: readonly ReactNode[] }[] }) {
  return <div className="table-scroll" tabIndex={0} role="region" aria-label={label}>
    <table aria-label={label}>
      <thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>{rows.map(({ id, cells }) => <tr key={id}>{cells.map((cell, index) => <td key={columns[index]}>{cell}</td>)}</tr>)}</tbody>
    </table>
  </div>
}

export function FilterToolbar({ children }: { children: ReactNode }) {
  return <div className="filter-toolbar" role="group" aria-label="Filters">{children}</div>
}

export function ActionToolbar({ children }: { children: ReactNode }) {
  return <div className="action-toolbar" role="group" aria-label="Page actions">{children}</div>
}

export function ActivityList({ items }: { items: readonly { id: string; label: string; detail: string; time: string; icon: ReactNode }[] }) {
  return <ul className="activity-list">{items.map(({ id, label, detail, time, icon }) =>
    <li key={id}><span className="activity-icon">{icon}</span><div><strong>{label}</strong><small>{detail}</small></div><span>{time}</span></li>,
  )}</ul>
}

export function PreviewBadge({ readOnly = false }: { readOnly?: boolean }) {
  return <Badge tone="blue">{readOnly ? 'Fictional sample data' : 'Development fixture mode'}</Badge>
}
