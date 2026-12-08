import { Link, useLoaderData } from 'react-router-dom'
import { ArrowRight, Boxes, CircleDollarSign, PackageCheck, ShoppingBag, History } from 'lucide-react'
import { adminPath, demoAdminPath, adminPaths } from '../../app/router/admin-paths'
import { ActivityList, ActionToolbar, AdminPageHeader, DashboardPanel, DataTable, FilterToolbar, MetricCard, PreviewBadge } from '../../components/admin/workspace'
import { Badge, Breadcrumb, EmptyState, Select } from '../../components/ui/primitives'
import type { DashboardSnapshot, OrderStatus } from '../../domain/types/studio'
import { formatDate, formatMoney } from '../../lib/format'

const statusTone = { Processing: 'amber', Shipped: 'blue', Delivered: 'green' } as const
const statusColor: Record<OrderStatus, string> = { Processing: '#a88beb', Shipped: '#52bdbc', Delivered: '#3c68ed' }
const compactCurrency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

function SalesChart({ values }: { values: readonly number[] }) {
  const points = values.map((value, index) => [index * 400 / (values.length - 1), 120 - value * 12] as const)
  const line = points.map(([x, y]) => x + ',' + y).join(' ')
  return <div className="sales-chart" role="img" aria-label="Sample sales activity trends up across the preview period">
    <div className="sales-ticks" aria-hidden="true"><span>$10k</span><span>$7.5k</span><span>$5k</span><span>$2.5k</span><span>$0</span></div>
    <div className="sales-plot">
      <svg viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="sales-fill" x2="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#6387ff" stopOpacity=".38" /><stop offset="1" stopColor="#6387ff" stopOpacity=".04" />
        </linearGradient></defs>
        <polygon points={'0,120 ' + line + ' 400,120'} fill="url(#sales-fill)" />
        <polyline points={line} fill="none" stroke="#3c68ed" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="sales-dates" aria-hidden="true"><span>Nov 6</span><span>Nov 13</span><span>Nov 20</span><span>Nov 27</span><span>Dec 5</span></div>
    </div>
  </div>
}

function OrderDistribution({ distribution }: { distribution: DashboardSnapshot['orderDistribution'] }) {
  const total = distribution.reduce((sum, entry) => sum + entry.count, 0)
  let start = 0
  const segments = distribution.map(({ count, label }) => {
    const end = start + count / total * 100
    const segment = statusColor[label] + ' ' + start + '% ' + end + '%'
    start = end
    return segment
  })
  return <div className="order-distribution">
    <div className="donut" style={{ backgroundImage: 'conic-gradient(' + segments.join(',') + ')' }} aria-hidden="true"><span><strong>{total}</strong><small>Orders</small></span></div>
    <ul>{distribution.map(({ label, count }) => <li key={label}><i style={{ background: statusColor[label] }} /><span>{label}</span><strong>{count}</strong></li>)}</ul>
  </div>
}

export function AdminDashboard({ readOnly = false }: { readOnly?: boolean }) {
  const dashboard = useLoaderData<DashboardSnapshot | null>()
  if (!dashboard) return <EmptyState title="Dashboard data unavailable" />
  const { metrics, sales, orderDistribution, inventory, orders, alerts, activity } = dashboard
  return <>
    <AdminPageHeader title="Dashboard" description="An overview of studio sales, artwork and fulfillment." actions={<ActionToolbar><PreviewBadge readOnly={readOnly} /></ActionToolbar>} />
    <div className="metric-grid">
      <MetricCard label="Total sales" value={compactCurrency.format(metrics.sales.cents / 100)} icon={<CircleDollarSign />} tone="blue" />
      <MetricCard label="Orders" value={metrics.orders} icon={<ShoppingBag />} tone="violet" />
      <MetricCard label="Available artwork" value={metrics.availableArtwork} icon={<Boxes />} tone="teal" />
      <MetricCard label="Pending fulfillment" value={metrics.pendingFulfillment} icon={<PackageCheck />} tone="amber" />
    </div>
    <div className="dashboard-grid">
      <DashboardPanel title="Sales activity" actions={<span className="chart-period">Sample · Last 30 days</span>}><SalesChart values={sales} /></DashboardPanel>
      <DashboardPanel title="Order status"><OrderDistribution distribution={orderDistribution} /></DashboardPanel>
      <DashboardPanel title="Inventory overview">
        <ul className="inventory-bars">{inventory.map(({ label, count, capacity }) =>
          <li key={label}><div><span>{label}</span><strong>{count}</strong></div><meter aria-label={label} min={0} max={capacity} value={count}>{count} of {capacity}</meter></li>,
        )}</ul>
      </DashboardPanel>
      <div className="recent-orders"><DashboardPanel title="Recent orders" actions={<Link className="panel-link" to={readOnly ? demoAdminPath(adminPaths.orders) : adminPath(adminPaths.orders)}>View orders <ArrowRight size={14} /></Link>}>
        <DataTable label="Sample recent orders" columns={['Order', 'Customer', 'Date', 'Total', 'Status']}
          rows={orders.map(({ id, customerName, date, total, status }) => ({ id, cells: [id, customerName, formatDate(date), formatMoney(total), <Badge tone={statusTone[status]}>{status}</Badge>] }))} />
      </DashboardPanel></div>
      <div className="operations">
        <DashboardPanel title="Inventory alerts"><ul className="inventory-alerts">{alerts.map(({ label, detail }) => <li key={label}><span className="alert-dot" /><div><strong>{label}</strong><small>{detail}</small></div></li>)}</ul></DashboardPanel>
        <DashboardPanel title="Recent admin activity"><ActivityList items={activity.map((event) => ({ ...event, time: formatDate(event.date), icon: <History size={15} /> }))} /></DashboardPanel>
      </div>
    </div>
  </>
}

export function DepartmentPage({ title, description, readOnly = false }: { title: string; description: string; readOnly?: boolean }) {
  return <>
    <Breadcrumb previous={{ to: readOnly ? adminPaths.adminDemo : adminPath(adminPaths.admin), label: 'Dashboard' }} current={title} />
    <AdminPageHeader title={title} description={description} actions={<ActionToolbar><PreviewBadge readOnly={readOnly} /></ActionToolbar>} />
    <DashboardPanel title={title + ' workspace'}>
      <FilterToolbar><Select disabled aria-label="Department filters unavailable"><option>Filters unavailable in this preview</option></Select></FilterToolbar>
      <EmptyState title="Workspace preview"><p>Management workflows will be implemented after the department scope is confirmed.</p></EmptyState>
    </DashboardPanel>
  </>
}
