import { Tag } from 'lucide-react'
import { ICON_MAP } from '@/lib/categoryIcons'

/**
 * Renders the admin-chosen lucide icon for a category (by stored kebab name).
 * Falls back to a neutral Tag icon when no icon is set.
 */
export function CategoryIcon({ name, className, ...props }) {
  const Icon = (name && ICON_MAP[name]) || Tag
  return <Icon className={className} {...props} />
}
