import { useTheme } from '@/providers/ThemeProvider'
import logoDark from '@/assets/logo_dark.png'   // dark wordmark — for light backgrounds
import logoLight from '@/assets/logo_light.png' // light wordmark — for dark backgrounds
import { cn } from '@/utils'

/**
 * Full "SHOP AVENUE" horizontal lockup.
 * Picks the dark or light wordmark from the active theme, or force one with `onDark`.
 */
export function Logo({ className, onDark = false }) {
  const { theme } = useTheme()
  const src = onDark || theme === 'dark' ? logoLight : logoDark
  return <img src={src} alt="ShopAvenue" className={cn('w-auto select-none', className)} draggable={false} />
}

/** Compact bag mark (favicon) for collapsed / tight spots. */
export function LogoMark({ className }) {
  return <img src="/favicon.png" alt="ShopAvenue" className={cn('select-none', className)} draggable={false} />
}
