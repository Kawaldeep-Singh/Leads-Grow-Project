import type { ComponentPropsWithRef, ReactNode } from 'react';
import './section-heading.css';

type DataAttrs = { [key: `data-${string}`]: string | boolean | undefined };

/**
 * The one heading block used by every section of the service pages:
 * green pill label, centred title, optional centred intro paragraph.
 * Wrap highlighted words of the title in <Accent>.
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  text,
  dark = false,
  className = '',
  titleProps,
  wrapperProps,
  eyebrowProps,
  textProps,
}: {
  id?: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  /** Section has a dark background (lighter green accent). */
  dark?: boolean;
  className?: string;
  /** Extra attributes for the <h2>, e.g. a ref or data-* used by an animation. */
  titleProps?: ComponentPropsWithRef<'h2'> & DataAttrs;
  wrapperProps?: ComponentPropsWithRef<'div'> & DataAttrs;
  eyebrowProps?: ComponentPropsWithRef<'span'> & DataAttrs;
  textProps?: ComponentPropsWithRef<'p'> & DataAttrs;
}) {
  return (
    <div {...wrapperProps} className={`svc-head ${dark ? 'svc-head--dark' : ''} ${className}`}>
      {eyebrow && (
        <span {...eyebrowProps} className="svc-eyebrow">
          <span aria-hidden="true" className="svc-eyebrow__dot" />
          {eyebrow}
        </span>
      )}
      <h2 {...titleProps} id={id} className="svc-title">{title}</h2>
      {text && <p {...textProps} className="svc-lead">{text}</p>}
    </div>
  );
}

export function Accent({ children }: { children: ReactNode }) {
  return <span className="svc-accent">{children}</span>;
}
