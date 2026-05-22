import type { Category } from '../../types/database'

interface CategoryNavProps {
  categories: Category[]
  activeId: string | null
  onChange: (id: string | null) => void
}

export function CategoryNav({ categories, activeId, onChange }: CategoryNavProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none px-4">
      <button
        type="button"
        onClick={() => onChange(null)}
        className={`shrink-0 px-5 py-2.5 rounded-chip text-sm font-semibold transition-all duration-200 min-h-[44px] whitespace-nowrap
          ${activeId === null
            ? 'bg-primary text-white'
            : 'bg-[#F5F5F5] text-text-secondary hover:bg-[#EEEEEE]'
          }`}
      >
        Todos
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          type="button"
          onClick={() => onChange(cat.id)}
          className={`shrink-0 px-5 py-2.5 rounded-chip text-sm font-semibold transition-all duration-200 min-h-[44px] whitespace-nowrap
            ${activeId === cat.id
              ? 'bg-primary text-white'
              : 'bg-[#F5F5F5] text-text-secondary hover:bg-[#EEEEEE]'
            }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  )
}
