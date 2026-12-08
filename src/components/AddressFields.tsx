import type { Order } from '../server/api'

export function AddressFields({
  address,
  phone,
  name,
}: {
  address?: Order['address']
  phone?: string
  name?: string
}) {
  return (
    <>
      <label>
        Nama penerima
        <input
          name="recipient"
          autoComplete="name"
          required
          maxLength={100}
          defaultValue={address?.recipient ?? name}
        />
      </label>
      <label>
        Nomor HP penerima
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          minLength={8}
          maxLength={24}
          defaultValue={address?.phone ?? phone}
        />
      </label>
      <label>
        Kota dan provinsi
        <input
          name="city"
          autoComplete="address-level2"
          required
          maxLength={100}
          defaultValue={address?.city}
        />
      </label>
      <label>
        Kode pos
        <input
          name="postcode"
          inputMode="numeric"
          autoComplete="postal-code"
          pattern="[0-9]{5}"
          maxLength={5}
          required
          defaultValue={address?.postcode}
        />
      </label>
      <label>
        Alamat lengkap
        <textarea
          name="street"
          autoComplete="street-address"
          rows={3}
          required
          minLength={10}
          maxLength={300}
          defaultValue={address?.street}
        />
      </label>
    </>
  )
}
