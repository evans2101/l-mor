'use client'

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Basket, Item } from './server/api'
import { send } from './components/CommerceForms'

const empty: Basket = {
  cart: [],
  favorites: [],
  products: [],
  subtotal: 0,
  shipping: 0,
  total: 0,
  unavailable: false,
}
export const itemKey = (item: Pick<Item, 'id' | 'color' | 'size'>) =>
  `${item.id}:${item.color}:${item.size}`
type Store = {
  state: Basket
  pending: boolean
  error: string
  add: (item: Item) => Promise<boolean>
  updateQuantity: (key: string, quantity: number) => Promise<boolean>
  favorite: (id: string) => Promise<boolean>
}
const Context = createContext<Store | null>(null)
export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(empty)
  const current = useRef(empty)
  const queue = useRef(Promise.resolve())
  const [pending, setPending] = useState(true)
  const [error, setError] = useState('')
  function execute(load: () => Promise<Basket>) {
    setPending(true)
    const job = queue.current.then(async () => {
      try {
        current.current = await load()
        setState(current.current)
        setError('')
        return true
      } catch (error) {
        setError(
          error instanceof Error ? error.message : 'Bag tidak bisa dimuat.',
        )
        return false
      }
    })
    const settled = job.then(() => {
      if (queue.current === settled) setPending(false)
    })
    queue.current = settled
    return job
  }
  useEffect(() => {
    function sync() {
      void execute(async () => {
        const response = await fetch('/api/shop/basket/', { cache: 'no-store' })
        if (!response.ok)
          throw new Error('Bag tidak bisa dimuat. Coba muat ulang halaman.')
        return response.json()
      })
    }
    sync()
    window.addEventListener('lmor:basket', sync)
    window.addEventListener('focus', sync)
    return () => {
      window.removeEventListener('lmor:basket', sync)
      window.removeEventListener('focus', sync)
    }
  }, [])
  return (
    <Context.Provider
      value={{
        state,
        pending,
        error,
        add: (item) =>
          execute(() => send('basket', { action: 'add', ...item })),
        updateQuantity: (key, quantity) =>
          execute(async () => {
            const item = current.current.cart.find(
              (entry) => itemKey(entry) === key,
            )
            return item
              ? send('basket', { action: 'quantity', ...item, quantity })
              : current.current
          }),
        favorite: (id) =>
          execute(() =>
            send('basket', {
              action: 'favorite',
              id,
              favorite: !current.current.favorites.includes(id),
            }),
          ),
      }}
    >
      {children}
    </Context.Provider>
  )
}
export function useStore() {
  const store = useContext(Context)
  if (!store) throw new Error('StoreProvider belum tersedia.')
  return store
}
