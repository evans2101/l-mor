import { notFound } from 'next/navigation'
import {
  adminAudit,
  adminCatalog,
  adminFinance,
  adminMedia,
  adminOrders,
  adminPartners,
  content,
  viewer,
} from '../../../server/api'
import { Header } from '../../../components/admin/ui'
import {
  Catalog,
  Orders,
  Partners,
  AuditLog,
} from '../../../components/admin/Modules'
import { Finance } from '../../../components/admin/Finance'
import { ContentEditor } from '../../../components/admin/ContentEditor'
import { navigation } from '../../../components/admin/navigation'

export default async function ModulePage({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>
  searchParams: Promise<{ from?: string; to?: string; payment?: string }>
}) {
  const user = await viewer()
  if (user?.role !== 'superadmin') return null
  const { section } = await params
  const page = navigation.find((item) => item.id === section && item.id !== '')
  if (!page) notFound()

  let panel
  switch (page.id) {
    case 'katalog': {
      const [entries, media] = await Promise.all([adminCatalog(), adminMedia()])
      panel = <Catalog entries={entries} media={media} />
      break
    }
    case 'inventaris':
      panel = <Catalog entries={await adminCatalog()} inventory />
      break
    case 'pesanan': {
      const { payment } = await searchParams
      const filter =
        payment &&
        [
          'submitted',
          'waiting',
          'pending',
          'confirmed',
          'shipped',
          'cancelled',
        ].includes(payment)
          ? payment
          : 'all'
      panel = (
        <Orders
          key={filter}
          filter={filter}
          orders={await adminOrders(filter === 'all' ? '' : filter)}
        />
      )
      break
    }
    case 'kemitraan':
      panel = <Partners partners={await adminPartners()} />
      break
    case 'konten': {
      const document = await content()
      panel = <ContentEditor key={document.revision} document={document} />
      break
    }
    case 'finance': {
      const { from, to } = await searchParams
      const validDate = (value: unknown): value is string =>
        typeof value === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        value >= '2000-01-01' &&
        Number.isFinite(Date.parse(value)) &&
        new Date(value).toISOString().slice(0, 10) === value
      const valid =
        validDate(from) &&
        validDate(to) &&
        from <= to &&
        Date.parse(to) - Date.parse(from) <= 365 * 86400000
      const report = await adminFinance(valid ? { from, to } : undefined)
      panel = (
        <Finance
          key={`${report.from}:${report.to}`}
          report={report}
          invalidPeriod={!valid && Boolean(from || to)}
        />
      )
      break
    }
    case 'audit':
      panel = <AuditLog events={await adminAudit()} />
      break
  }
  return (
    <>
      <Header title={page.label} description={page.description} />
      {panel}
    </>
  )
}
