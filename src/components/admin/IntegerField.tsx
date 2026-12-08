'use client'

import { type InputHTMLAttributes, useState } from 'react'
import { number } from '../../price'

export function integer(
  value: FormDataEntryValue | null,
  minimum: number,
  maximum: number,
) {
  const text = String(value ?? '')
  if (!/^\d+(?:\.\d{3})*$/.test(text))
    throw new Error('Masukkan angka bulat yang valid.')
  const amount = Number(text.replaceAll('.', ''))
  if (!Number.isSafeInteger(amount) || amount < minimum || amount > maximum)
    throw new Error(
      `Angka harus antara ${number.format(minimum)} dan ${number.format(maximum)}.`,
    )
  return amount
}

export function IntegerField({
  defaultValue,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'defaultValue'> & {
  defaultValue?: number
}) {
  const [value, setValue] = useState(
    defaultValue === undefined ? '' : number.format(defaultValue),
  )
  return (
    <input
      {...props}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={value}
      onChange={(event) => {
        if (!/^[\d.]*$/.test(event.target.value)) return
        const raw = event.target.value.replaceAll('.', '').slice(0, 13)
        setValue(raw ? number.format(Number(raw)) : '')
      }}
    />
  )
}
