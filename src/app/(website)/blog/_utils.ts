export interface BlogCategoryItem {
  id: string
  title: string
}

export interface BlogListItem {
  id: string
  title: string
  slug: string
  publishedAt: string | null
  dateLabel: string | null
  authorName: string
  categories: BlogCategoryItem[]
  excerpt: string
}

export function getPostExcerpt(node: unknown, maxLength = 180): string {
  const parts: string[] = []

  const collect = (value: unknown) => {
    if (!value || typeof value !== 'object') return
    if (Array.isArray(value)) {
      value.forEach(collect)
      return
    }

    const record = value as Record<string, unknown>
    if (typeof record.text === 'string') {
      parts.push(record.text)
    }

    for (const key of Object.keys(record)) {
      if (key !== 'text') collect(record[key])
    }
  }

  collect(node)
  const text = parts.join(' ').replace(/\s+/g, ' ').trim()

  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength).trimEnd()}…`
}

export function normalizeCategories(categories: unknown): BlogCategoryItem[] {
  if (!Array.isArray(categories)) return []

  return categories.flatMap((category) => {
    if (!category || typeof category !== 'object') return []
    const { id, title } = category as { id?: unknown; title?: unknown }
    if (typeof id !== 'string' || typeof title !== 'string') return []
    return [{ id, title }]
  })
}
