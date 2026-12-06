import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export function Button({ className = '', type = 'button', ...props }: ComponentProps<'button'>) {
  return <button className={'button ' + className} type={type} {...props} />
}

export function ButtonLink({ className = '', ...props }: LinkProps) {
  return <Link className={'button ' + className} {...props} />
}

export function IconButton({ className = '', type = 'button', ...props }: ComponentProps<'button'> & { 'aria-label': string }) {
  return <button className={'icon-button ' + className} type={type} {...props} />
}

export function Input(props: ComponentProps<'input'>) {
  return <input className="field" {...props} />
}

export function Select(props: ComponentProps<'select'>) {
  return <select className="field" {...props} />
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'green' | 'blue' | 'amber' }) {
  return <span className={'badge badge-' + tone}>{children}</span>
}

export function Card({ className = '', ...props }: ComponentProps<'section'>) {
  return <section className={'card ' + className} {...props} />
}

export function Dialog({ title, children, open, onClose }: { title: string; children: ReactNode; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) ref.current?.showModal()
    else ref.current?.close()
  }, [open])
  return <dialog ref={ref} aria-label={title} onClose={onClose}>
    <h2>{title}</h2>{children}<form method="dialog"><Button>Close</Button></form>
  </dialog>
}

export function Container({ className = '', ...props }: ComponentProps<'div'>) {
  return <div className={'container ' + className} {...props} />
}

export function PageTitle({ title }: { title: string }) {
  useEffect(() => {
    document.title = title + ' | ARTIsantos Studio'
    return () => { document.title = 'ARTIsantos Studio' }
  }, [title])
  return null
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return <header className="page-header"><PageTitle title={title} /><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{actions}</header>
}

export function Breadcrumb({ previous, current }: { previous: { label: string; to: string }; current: string }) {
  return <nav className="breadcrumb" aria-label="Breadcrumb">
    <Link to={previous.to}>{previous.label}</Link><ChevronRight size={13} aria-hidden="true" /><span aria-current="page">{current}</span>
  </nav>
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return <section className="empty-state"><h2>{title}</h2>{children}</section>
}

export function LoadingState() {
  return <div className="route-loading" role="status">Loading ARTIsantos Studio…</div>
}

export function ErrorState({ title, children }: { title: string; children: ReactNode }) {
  return <section className="empty-state"><PageTitle title={title} /><h1>{title}</h1>{children}</section>
}
