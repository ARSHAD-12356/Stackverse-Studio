import type { CSSProperties, ImgHTMLAttributes } from 'react';

type NextImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  priority?: boolean;
  unoptimized?: boolean;
  quality?: number;
};

export default function Image({
  src,
  alt,
  width,
  height,
  fill,
  priority,
  unoptimized: _unoptimized,
  quality: _quality,
  style,
  loading,
  decoding,
  ...rest
}: NextImageProps) {
  const fillStyle: CSSProperties | undefined = fill
    ? {
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        ...style,
      }
    : style;

  return (
    <img
      src={src}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={priority ? 'eager' : loading}
      decoding={priority ? 'sync' : (decoding ?? 'async')}
      fetchPriority={priority ? 'high' : undefined}
      style={fillStyle}
      {...rest}
    />
  );
}
