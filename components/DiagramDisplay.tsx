import React from 'react'
import { imageSource } from '@/data/media'
import { DiagramImage, DiagramSubtitle } from './DiagramComponents'

interface DiagramDisplayProps {
  src: string
  alt: string
  caption: string
  width?: number
  height?: number
  className?: string
}

const DiagramDisplay: React.FC<DiagramDisplayProps> = ({
  src,
  alt,
  caption,
  width,
  height,
  className,
}) => {
  return (
    <figure>
      <DiagramImage
        src={imageSource(src)}
        sizes="(min-width: 1280px) 1024px, 100vw"
        alt={alt}
        width={width}
        height={height}
        className={className}
      />
      <DiagramSubtitle>{caption}</DiagramSubtitle>
    </figure>
  )
}

export default DiagramDisplay
