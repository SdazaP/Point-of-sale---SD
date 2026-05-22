import type { Product } from '../../types/database'

interface ProductCardProps {
  product: Product
  onSelect: (product: Product) => void
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      className="flex flex-col items-center rounded-card border border-border bg-surface p-4
        shadow-sm hover:shadow-card-hover hover:-translate-y-[2px]
        active:shadow-inner active:bg-[#FAFAFA]
        transition-all duration-200 min-h-[120px] select-none"
    >
      {product.image_url && (
        <img
          src={product.image_url}
          alt={product.name}
          className="w-20 h-20 object-contain mb-2 rounded-md"
          loading="lazy"
        />
      )}
      <span className="text-sm font-semibold text-text-primary text-center leading-tight line-clamp-2 font-sans">
        {product.name}
      </span>
      <span className="text-base font-bold text-primary mt-1">
        ${product.price.toFixed(2)}
      </span>
    </button>
  )
}
