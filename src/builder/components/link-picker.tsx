import { Page } from '@/types/builder'

interface LinkPickerProps {
  value?: string
  pages: Page[]
  onChange: (val: string) => void
}

export default function LinkPicker({ value = '', pages, onChange }: LinkPickerProps) {
  // Helper to get slug string
  const getSlugPath = (page: Page) => {
    const slugValue = typeof page.slug === 'string' ? page.slug : page.slug.current
    return `/${slugValue}`
  }

  // Determine if current value matches an internal page
  const isInternal = pages.some((p) => getSlugPath(p) === value)

  return (
    <div className="space-y-2">
      <select
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        value={isInternal ? value : '__custom'}
        onChange={(e) => {
          const v = e.target.value
          if (v === '__custom') return // keep custom input visible
          onChange(v)
        }}
      >
        <option value="__custom">Custom URL…</option>
        {pages.map((p) => (
          <option key={p._id} value={getSlugPath(p)}>
            {getSlugPath(p)}
          </option>
        ))}
      </select>

      {/* Show text input when custom */}
      {!isInternal && (
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://example.com or /path"
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      )}
    </div>
  )
} 