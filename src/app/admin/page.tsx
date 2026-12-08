import {
  adminCatalog,
  adminOrders,
  adminPartners,
  viewer,
} from '../../server/api'
import { Overview } from '../../components/admin/Overview'

export default async function AdminPage() {
  const user = await viewer()
  if (user?.role !== 'superadmin') return null
  const [entries, orders, partners] = await Promise.all([
    adminCatalog(),
    adminOrders(),
    adminPartners(),
  ])
  return <Overview {...{ entries, orders, partners }} />
}
