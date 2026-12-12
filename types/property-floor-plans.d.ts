// <property-floor-plans> is a custom element defined by
// https://sitemap.pub/floor-plans/index.js; declare it so TSX accepts the tag.
import type { DetailedHTMLProps, HTMLAttributes } from 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'property-floor-plans': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        property: string;
        standalone?: boolean;
      };
    }
  }
}
