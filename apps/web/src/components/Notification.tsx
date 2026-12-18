type NotificationProps = {
  message: string
  type?: 'success' | 'error' | 'info'
}

export function Notification({
  message,
  type = 'info',
}: NotificationProps) {
  return (
    <div className={`ui-notification ui-notification-${type}`} role="status">
      {message}
    </div>
  )
}