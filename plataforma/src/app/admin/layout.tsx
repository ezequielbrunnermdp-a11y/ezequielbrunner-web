import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@/estilos/panel.css';

export const metadata: Metadata = {
  title: { default: 'Panel', template: '%s · Panel' },
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  themeColor: '#f3f0e8',
};

export default function LayoutAdmin({ children }: { children: ReactNode }) {
  return (
    <div className="panel-raiz" data-tema="papel">
      {children}
    </div>
  );
}
