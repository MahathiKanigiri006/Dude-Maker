import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, AlertTriangle, Info, XCircle, X, MoreVertical } from 'lucide-react'
import './popup.css'

/* ============================================================
   DudeMaker popup system (frontend only)

   popup.alert({ title, message, tone })        -> Promise<void>
   popup.confirm({ title, message, confirmText, cancelText, tone })
                                                -> Promise<boolean>
   popup.info({ title, message, content })      -> Promise<void>
   popup.toast(message, tone)                   -> void
   tone: 'info' | 'success' | 'warning' | 'danger'

   <PopupHost/> is mounted once (main.jsx) so popups survive route changes.
   ============================================================ */

let host = null
const queue = []

const send = action => {
  if (host) host(action)
  else queue.push(action)
}

const asOpts = (o, fallbackTitle) =>
  typeof o === 'string' ? { title: fallbackTitle, message: o } : o || {}

export const popup = {
  alert(o) {
    return new Promise(resolve => send({ kind: 'dialog', mode: 'alert', ...asOpts(o, 'Notice'), resolve }))
  },
  info(o) {
    return new Promise(resolve => send({ kind: 'dialog', mode: 'info', ...asOpts(o, 'Information'), resolve }))
  },
  confirm(o) {
    return new Promise(resolve => send({ kind: 'dialog', mode: 'confirm', ...asOpts(o, 'Are you sure?'), resolve }))
  },
  toast(message, tone = 'info') {
    send({ kind: 'toast', message, tone })
  },
}

const ICONS = { info: Info, success: CheckCircle2, warning: AlertTriangle, danger: XCircle }
const DEFAULT_TONE = { alert: 'info', info: 'info', confirm: 'warning' }

let toastId = 1

export function PopupHost() {
  const [dialogs, setDialogs] = useState([])
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    host = action => {
      if (action.kind === 'toast') {
        const id = toastId++
        setToasts(t => [...t.slice(-2), { id, message: action.message, tone: action.tone }])
        setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200)
      } else {
        setDialogs(d => [...d, action])
      }
    }
    queue.splice(0).forEach(host)
    return () => { host = null }
  }, [])

  const current = dialogs[0]

  const close = result => {
    if (!current) return
    current.resolve(current.mode === 'confirm' ? result : undefined)
    setDialogs(d => d.slice(1))
  }

  return createPortal(
    <>
      {current && <Dialog key={dialogs.length + (current.title || '')} d={current} onClose={close} />}
      <div className="dm-toasts" aria-live="polite">
        {toasts.map(t => {
          const I = ICONS[t.tone] || Info
          return (
            <div key={t.id} className={'dm-toast ' + t.tone} role="status">
              <I size={18} />
              <span>{t.message}</span>
            </div>
          )
        })}
      </div>
    </>,
    document.body
  )
}

function Dialog({ d, onClose }) {
  const tone = d.tone || DEFAULT_TONE[d.mode]
  const I = ICONS[tone] || Info
  const box = useRef(null)
  const isConfirm = d.mode === 'confirm'

  useEffect(() => {
    const previous = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    box.current?.querySelector('[data-autofocus]')?.focus()
    const onKey = e => {
      if (e.key === 'Escape') onClose(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      previous?.focus?.()
    }
    // eslint-disable-next-line
  }, [])

  return (
    <div className="dm-overlay" onMouseDown={e => { if (e.target === e.currentTarget) onClose(false) }}>
      <div className="dm-modal card" role="dialog" aria-modal="true" aria-label={d.title} ref={box}>
        <button className="dm-x" onClick={() => onClose(false)} aria-label="Close"><X size={18} /></button>
        <span className={'dm-ic ' + tone}><I size={28} /></span>
        {d.title && <h3>{d.title}</h3>}
        {d.message && <p className="dm-msg">{d.message}</p>}
        {d.content && <div className="dm-body">{d.content}</div>}
        <div className="dm-actions">
          {isConfirm && (
            <button className="btn btn-plain" onClick={() => onClose(false)}>
              {d.cancelText || 'Cancel'}
            </button>
          )}
          <button
            data-autofocus
            className={'btn ' + (tone === 'danger' ? 'btn-pink' : 'btn-primary')}
            onClick={() => onClose(true)}
          >
            {isConfirm ? d.confirmText || 'Confirm' : d.okText || 'OK'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* Reusable dropdown (uses the existing .menu look). items: [{ label, icon, onClick, danger, hidden }] */
export function ActionMenu({ items, label = 'More options', className = '', iconClass = '', menuClass = '', color, size = 18, trigger }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)

  useEffect(() => {
    if (!open) return
    const away = e => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false) }
    const key = e => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', away)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  return (
    <div className={'menu-wrap dm-menu-wrap ' + className} ref={wrap}>
      <button
        type="button"
        className={iconClass}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={e => { e.preventDefault(); e.stopPropagation(); setOpen(o => !o) }}
      >
        {trigger || <MoreVertical size={size} color={color} />}
      </button>
      {open && (
        <div className={'menu dm-menu ' + menuClass} role="menu">
          {items.filter(i => !i.hidden).map(i => (
            <button
              key={i.label}
              role="menuitem"
              className={i.danger ? 'danger' : ''}
              onClick={e => { e.stopPropagation(); setOpen(false); i.onClick() }}
            >
              {i.icon}{i.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
