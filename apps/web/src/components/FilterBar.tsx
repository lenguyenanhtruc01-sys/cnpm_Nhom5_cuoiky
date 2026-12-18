
import { useId } from 'react'

type FilterBarProps = {
  categories: string[]
  value: string
  onChange: (value: string) => void
}

export function FilterBar({
  categories,
  value,
  onChange,
}: FilterBarProps) {
  const filterId = useId()

  return (
    <div className="filter-bar">
      <label htmlFor={filterId}>Lọc theo danh mục</label>

      <select
        id={filterId}
        className="ui-input filter-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Tất cả danh mục</option>

        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
    </div>
  )
}
