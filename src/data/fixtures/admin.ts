import type { DashboardSnapshot } from '../../domain/types/studio'
import { usd } from '../../lib/format'

export const dashboard: DashboardSnapshot = {
  metrics: { sales: usd(2486000), orders: 38, availableArtwork: 24, pendingFulfillment: 6 },
  sales: [3.2, 4.1, 3.9, 5.3, 4.8, 6.0, 5.4, 6.8, 6.2, 7.5, 7.1, 8.7, 8.3, 9.5],
  orderDistribution: [{ label: 'Delivered', count: 24 }, { label: 'Shipped', count: 8 }, { label: 'Processing', count: 6 }],
  inventory: [
    { label: 'Original artwork', count: 6, capacity: 10 },
    { label: 'Fine art prints', count: 14, capacity: 18 },
    { label: 'Limited editions', count: 4, capacity: 8 },
  ],
  orders: [
    { id: 'AS-1042', customerId: 'fiction-1', customerName: 'Avery Stone', total: usd(132500), status: 'Processing', date: '2026-12-05' },
    { id: 'AS-1041', customerId: 'fiction-2', customerName: 'Morgan Vale', total: usd(64000), status: 'Shipped', date: '2026-12-04' },
    { id: 'AS-1040', customerId: 'fiction-3', customerName: 'Riley Finch', total: usd(46000), status: 'Delivered', date: '2026-12-03' },
    { id: 'AS-1039', customerId: 'fiction-4', customerName: 'Jordan Reed', total: usd(105000), status: 'Delivered', date: '2026-12-02' },
  ],
  alerts: [
    { label: 'Gilded Tide', detail: 'Limited-edition stock is running low' },
    { label: 'Low Tide Study', detail: 'Sold original is in the archive' },
  ],
  activity: [
    { id: 'event-1', label: 'Artwork published', detail: 'Luminous Path', date: '2026-12-05' },
    { id: 'event-2', label: 'Order marked shipped', detail: 'Sample order AS-1041', date: '2026-12-04' },
    { id: 'event-3', label: 'Collection updated', detail: 'Coastal Essence', date: '2026-12-03' },
  ],
}
