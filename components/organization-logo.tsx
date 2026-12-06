import Image from 'next/image';
import { cn } from '@/lib/utils';

type OrganizationLogoProps = {
  src: string;
  alt: string;
  logoBackground?: string | null;
  className?: string;
  imageClassName?: string;
  sizes: string;
  fill?: boolean;
};

export function OrganizationLogo({
  src,
  alt,
  logoBackground,
  className,
  imageClassName,
  sizes,
  fill = true,
}: OrganizationLogoProps) {
  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={logoBackground ? { backgroundColor: logoBackground } : undefined}
    >
      <Image
        className={cn('object-contain', imageClassName)}
        src={src}
        fill={fill}
        sizes={sizes}
        alt={alt}
      />
    </div>
  );
}
