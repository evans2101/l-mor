import { getLocale } from './i18n'

export const money = (n: number) =>
  new Intl.NumberFormat(
    { id: 'id-ID', en: 'en-US', zh: 'zh-CN' }[getLocale()],
    {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    },
  ).format(n)
