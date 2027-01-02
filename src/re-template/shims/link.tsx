import type { AnchorHTMLAttributes } from 'react';

type NextLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  prefetch?: boolean;
  replace?: boolean;
};

function mapHref(href: string) {
  if (href === '/templates') return '/real-estate-templates#templates';
  return href;
}

export default function Link({ href, prefetch: _prefetch, replace: _replace, ...rest }: NextLinkProps) {
  return <a href={mapHref(href)} {...rest} />;
}
