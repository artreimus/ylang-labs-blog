import NextImage, { getImageProps, type ImageProps } from 'next/image'

const basePath = process.env.BASE_PATH || ''

export default function Image({ src, alt, ...rest }: ImageProps) {
  if (typeof src === 'object' && 'srcSet' in src && typeof src.srcSet === 'string') {
    // Preserve Next's fill styles, dimensions and loading defaults, but supply actual
    // encoded widths and infer the true aspect ratio for older MDX with placeholder heights.
    const { props } = getImageProps({
      src,
      alt,
      ...rest,
      height: rest.width ? undefined : rest.height,
      unoptimized: true,
    })
    const eager = rest.preload || rest.priority
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...props}
        alt={alt}
        fetchPriority={eager ? 'high' : props.fetchPriority}
        sizes={rest.sizes || (rest.width ? rest.width + 'px' : '100vw')}
        srcSet={src.srcSet}
      />
    )
  }
  return (
    <NextImage
      src={typeof src === 'string' && src.startsWith('/') ? basePath + src : src}
      alt={alt}
      {...rest}
    />
  )
}
