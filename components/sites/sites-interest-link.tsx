import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type SitesInterestLinkProps = {
  href: string;
  children: React.ReactNode;
  variant?: 'primary' | 'outline' | 'ghost';
  className?: string;
  'data-testid'?: string;
};

export function SitesInterestLink({
  href,
  children,
  variant = 'primary',
  className,
  'data-testid': testId,
}: SitesInterestLinkProps) {
  return (
    <Button
      asChild
      variant={variant === 'outline' ? 'outline' : variant === 'ghost' ? 'ghost' : 'default'}
      className={cn(
        variant === 'primary' && 'bg-green text-white hover:bg-green/90',
        variant === 'outline' &&
          'border-green/40 text-foreground hover:border-green hover:bg-green/5',
        className,
      )}
      data-testid={testId}
    >
      <a href={href}>{children}</a>
    </Button>
  );
}
