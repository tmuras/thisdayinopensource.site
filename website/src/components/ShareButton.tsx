import { useState } from 'react'
import { SITE_URL } from '../lib/feeds'

interface Props {
  /** Absolute path on the site, such as `/12-21/` */
  path: string
  title: string
}

/** Opens the device's share menu, or copies the link where there is none. */
export default function ShareButton({ path, title }: Props) {
  const [message, setMessage] = useState('')
  const url = SITE_URL + path

  const share = async () => {
    setMessage('')
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
        return
      } catch (err) {
        // Closing the menu is not a failure.
        if (err instanceof DOMException && err.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Link copied')
    } catch {
      setMessage(`Copy this link: ${url}`)
    }
  }

  return (
    <p className="share">
      <button type="button" className="ghost small" onClick={share}>Share</button>
      <span className="muted" role="status">{message}</span>
    </p>
  )
}
