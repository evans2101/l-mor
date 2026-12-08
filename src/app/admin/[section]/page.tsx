import { notFound } from 'next/navigation'
import {
  adminAudit,
  adminCatalog,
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
import { ContentEditor } from '../../../components/admin/ContentEditor'
import { navigation } from '../../../components/admin/navigation'

export default async function ModulePage({
  params,
}: {
  params: Promise<{ section: string }>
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
    case 'pesanan':
      panel = <Orders orders={await adminOrders()} />
      break
    case 'kemitraan':
      panel = <Partners partners={await adminPartners()} />
      break
    case 'konten': {
      const document = await content()
      panel = <ContentEditor key={document.revision} document={document} />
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
