import React from 'react'

export function ProductVisual({ imageUrl, name, className = 'h-36 w-full' }) {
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
        className={`${className} object-cover bg-[#181E1A]`}
        loading="lazy"
      />
    )
  }

  return (
    <div
      className={`${className} flex items-center justify-center bg-gradient-to-br from-[#1A241D] via-[#141A16] to-[#0E1310] select-none`}
    >
      <span className="text-5xl drop-shadow-[0_6px_14px_rgba(163,230,53,0.2)]">
        {imageUrl || '🍪'}
      </span>
    </div>
  )
}
