// components/ui/Card.jsx

export default function Card({
  title,
  subtitle,
  children,
  footer,
  image,
  variant = "default",
  className = "",
}) {
  const variants = {
    default: "bg-white border border-gray-200 shadow-sm",
    elevated: "bg-white shadow-lg",
    outlined: "bg-white border-2 border-gray-300",
    colored: "bg-blue-50 border border-blue-200",
  };

  return (
    <div className={`rounded-xl overflow-hidden ${variants[variant]} ${className}`}>
      {/* Image */}
      {image && (
        <img
          src={image}
          alt={title}
          className="w-full h-48 object-cover"
        />
      )}

      {/* Body */}
      <div className="p-5">
        {/* Header */}
        {(title || subtitle) && (
          <div className="mb-3">
            {title && (
              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            )}
            {subtitle && (
              <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
            )}
          </div>
        )}

        {/* Content */}
        <div className="text-gray-700 text-sm leading-relaxed">
          {children}
        </div>
      </div>

      {/* Footer */}
      {footer && (
        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100">
          {footer}
        </div>
      )}
    </div>
  );
}

/*
===== CARA PAKAI =====

import Card from '@/components/ui/Card'

// Basic
<Card title="Judul Card">
  Isi konten card di sini.
</Card>

// Dengan subtitle & footer
<Card
  title="Produk A"
  subtitle="Kategori: Elektronik"
  footer={<Button size="sm">Beli Sekarang</Button>}
>
  Deskripsi produk...
</Card>

// Dengan gambar
<Card
  title="Artikel"
  image="/images/artikel.jpg"
  variant="elevated"
>
  Isi artikel...
</Card>

// Variant: default | elevated | outlined | colored
<Card variant="colored" title="Info">...</Card>
*/
