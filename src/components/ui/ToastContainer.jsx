import { useToast } from '../../contexts/ToastContext'
import Toast from './Toast'

const ToastContainer = () => {
    const { toasts } = useToast()

    return (
        <div className="fixed right-4 z-[9999] flex flex-col gap-2"
            style={{ top: 'calc(1rem + env(safe-area-inset-top))' }}>
            {toasts.map((toast) => (
                <Toast key={toast.id} {...toast} />
            ))}
        </div>
    )
}

export default ToastContainer
