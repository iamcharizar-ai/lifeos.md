// A window that comes up from the bottom, where a thumb reaches: for logging a number, or for the steps of a routine. It closes on the backdrop, the
// cross, Escape and the phone's Back. Nothing behind it can be reached while it is open.
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export function Sheet({ title, sub, onClose, children, foot }: { title: string; sub?: ReactNode; onClose: () => void; children: ReactNode; /** stays in view under what scrolls */ foot?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), id = useId(), close = useRef(onClose), alive = useRef(false)
  close.current = onClose
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null, page = document.documentElement, scrolls = page.style.overflow
    page.style.overflow = 'hidden'
    if (!box.current?.contains(document.activeElement)) box.current?.focus({ preventScroll: true })
    // one entry of ours in the history while it is open, so Back closes it and stays in the app
    alive.current = true
    const ours = () => (history.state as { sheet?: string } | null)?.sheet === id
    if (!ours()) history.pushState({ sheet: id }, '')
    const pop = () => { if (!ours()) close.current() }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close.current() }
      if (e.key !== 'Tab' || !box.current) return
      const all = [...box.current.querySelectorAll<HTMLElement>('button:not(:disabled), input, textarea, select, [tabindex="0"]')].filter((x) => x.offsetParent !== null), at = all.indexOf(document.activeElement as HTMLElement)
      if (!all.length || (e.shiftKey ? at > 0 : at >= 0 && at < all.length - 1)) return
      e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus()
    }
    window.addEventListener('popstate', pop); window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('popstate', pop); window.removeEventListener('keydown', key); page.style.overflow = scrolls
      alive.current = false
      window.setTimeout(() => { if (!alive.current && ours()) history.back() }, 0)
      was?.focus?.({ preventScroll: true })
    }
  }, [id])
  return createPortal(
    <div className="sheet-back" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={box} className="sheet" role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1}>
        <header className="sheet-top"><div className="min-w-0 flex-1"><h2 id={id}>{title}</h2>{sub && <p>{sub}</p>}</div><button type="button" onClick={onClose} aria-label="Close" className="sheet-x">✕</button></header>
        <div className="sheet-in">{children}</div>
        {foot && <footer className="sheet-foot">{foot}</footer>}
      </div>
    </div>,
    document.body,
  )
}
