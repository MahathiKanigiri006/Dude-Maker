import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react'

let showToast = null
let showConfirm = null

export const popup = {
  toast(message, type = 'info') {
    showToast?.({
      message,
      type,
      id: Date.now() + Math.random()
    })
  },

  confirm({
    title = 'Are you sure?',
    message = 'Do you want to continue?',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'warning'
  } = {}) {
    return new Promise(resolve => {
      if (!showConfirm) {
        resolve(false)
        return
      }

      showConfirm({
        title,
        message,
        confirmText,
        cancelText,
        type,
        resolve
      })
    })
  }
}

export default function Popup() {
  const [toast, setToast] = useState(null)
  const [confirmation, setConfirmation] = useState(null)

  useEffect(() => {
    showToast = setToast

    showConfirm = options => {
      setConfirmation(options)
    }

    return () => {
      showToast = null
      showConfirm = null
    }
  }, [])

  useEffect(() => {
    if (!toast) return

    const timer = setTimeout(() => {
      setToast(null)
    }, 3000)

    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!confirmation) return

    const handleEscape = event => {
      if (event.key === 'Escape') {
        confirmation.resolve(false)
        setConfirmation(null)
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [confirmation])

  const closeConfirmation = result => {
    if (!confirmation) return

    confirmation.resolve(result)
    setConfirmation(null)
  }

  const toastStyles = {
    success: {
      background: '#16a34a',
      Icon: CheckCircle
    },
    error: {
      background: '#dc2626',
      Icon: XCircle
    },
    info: {
      background: '#2563eb',
      Icon: Info
    },
    warning: {
      background: '#d97706',
      Icon: AlertTriangle
    }
  }

  const currentToast = toast
    ? toastStyles[toast.type] || toastStyles.info
    : null

  const confirmationColor =
    confirmation?.type === 'danger'
      ? '#dc2626'
      : confirmation?.type === 'info'
        ? '#2563eb'
        : '#d97706'

  return (
    <>
      {/* Toast notification */}
      {toast && currentToast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            top: 20,
            right: 20,
            zIndex: 11000,
            background: currentToast.background,
            color: '#ffffff',
            padding: '13px 16px',
            borderRadius: 10,
            boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
            maxWidth: 360,
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}
        >
          <currentToast.Icon size={20} />
          <span style={{ flex: 1 }}>{toast.message}</span>

          <button
            type="button"
            aria-label="Close notification"
            onClick={() => setToast(null)}
            style={{
              background: 'transparent',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              padding: 2
            }}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Reusable confirmation dialog */}
      {confirmation && (
        <div
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeConfirmation(false)
            }
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10999,
            background: 'rgba(15,23,42,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="popup-confirm-title"
            aria-describedby="popup-confirm-message"
            style={{
              width: '100%',
              maxWidth: 390,
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              boxShadow: '0 20px 50px rgba(0,0,0,0.25)'
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                background: `${confirmationColor}18`,
                color: confirmationColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16
              }}
            >
              <AlertTriangle size={24} />
            </div>

            <h2
              id="popup-confirm-title"
              style={{
                margin: '0 0 10px',
                fontSize: 21,
                color: '#172554'
              }}
            >
              {confirmation.title}
            </h2>

            <p
              id="popup-confirm-message"
              style={{
                margin: '0 0 24px',
                color: '#64748b',
                lineHeight: 1.6
              }}
            >
              {confirmation.message}
            </p>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 12
              }}
            >
              <button
                type="button"
                onClick={() => closeConfirmation(false)}
                style={{
                  padding: '10px 18px',
                  border: '1px solid #cbd5e1',
                  borderRadius: 8,
                  background: '#ffffff',
                  color: '#334155',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                {confirmation.cancelText}
              </button>

              <button
                type="button"
                onClick={() => closeConfirmation(true)}
                style={{
                  padding: '10px 18px',
                  border: 'none',
                  borderRadius: 8,
                  background: confirmationColor,
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                {confirmation.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}