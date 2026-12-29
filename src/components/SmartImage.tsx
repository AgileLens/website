import type { ImgHTMLAttributes } from 'react';
import { imageProps } from '@/lib/media';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  src: string;
  alt: string;
  /** How wide the image is displayed, as in the `sizes` attribute. */
  sizes?: string;
  /** Set for above-the-fold images. */
  priority?: boolean;
};

export default function SmartImage({ src, alt, sizes, priority, ...rest }: Props) {
  return (
    <img
      {...imageProps(src, sizes)}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      {...rest}
    />
  );
}
