import { useCallback } from 'react'
import { useSettings } from '../context/SettingsContext'
import { convertPrice } from '../utils/format'

export function usePrice() {
  const { settings } = useSettings()
  const cur = settings?.currency || 'INR'
  const fmt = useCallback((amount) => convertPrice(amount, cur), [cur])
  return fmt
}
