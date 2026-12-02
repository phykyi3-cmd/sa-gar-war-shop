import React from 'react'

export function ProductVisual({ imageUrl, name, className = 'h-32 w-full' }) {
  const isUrl =
    typeof imageUrl === 'string' &&
    (imageUrl.startsWith('http://') ||
      imageUrl.startsWith('https://') ||
      imageUrl.startsWith('data:image/'))

  if (isUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className={`${className} object-cover bg-amber-50`}
        loading="lazy"
      />
    )
  }

  return (
    <div
      className={`${className} flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100/70 select-none`}
    >
      <span className="text-5xl drop-shadow-sm">{imageUrl || '🍪'}</span>
    </div>
  )
}
