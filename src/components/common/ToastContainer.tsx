/** @format */

import Toast from './Toast'
import { useToast } from '../../hooks/useToast'

interface ToastContainerProps {
  toasts: ReturnType<typeof useToast>['toasts']
  removeToast: ReturnType<typeof useToast>['removeToast']
}

export default function ToastContainer({ toasts, removeToast }: ToastContainerProps) {
  return (
    <>
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          type={toast.type}
          title={toast.title}
          message={toast.message}
          duration={toast.duration}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </>
  )
}