import { useEffect, useState } from 'react'
import {
  Smartphone,
  Download,
  Share,
  PlusSquare,
  X,
} from 'lucide-react'

import '../styles/install-app.css'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>

  userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
}

type IOSNavigator = Navigator & {
  standalone?: boolean
}

function isStandalone(): boolean {
  return (
    window.matchMedia(
      '(display-mode: standalone)'
    ).matches ||
    (navigator as IOSNavigator).standalone === true
  )
}

function isIOSDevice(): boolean {
  return (
    /iPad|iPhone|iPod/i.test(
      navigator.userAgent
    ) ||
    (
      navigator.platform === 'MacIntel' &&
      navigator.maxTouchPoints > 1
    )
  )
}

export default function InstallApp() {
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(
      null
    )

  const [installed, setInstalled] =
    useState(isStandalone)

  const [showGuide, setShowGuide] =
    useState(false)

  const [dismissed, setDismissed] =
    useState(false)

  const [installing, setInstalling] =
    useState(false)

  const ios = isIOSDevice()

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      '(display-mode: standalone)'
    )

    const handleBeforeInstall = (
      event: Event
    ) => {
      event.preventDefault()

      setInstallPrompt(
        event as BeforeInstallPromptEvent
      )
    }

    const handleInstalled = () => {
      setInstalled(true)
      setInstallPrompt(null)
      setShowGuide(false)
    }

    const handleDisplayChange = () => {
      setInstalled(isStandalone())
    }

    window.addEventListener(
      'beforeinstallprompt',
      handleBeforeInstall
    )

    window.addEventListener(
      'appinstalled',
      handleInstalled
    )

    mediaQuery.addEventListener(
      'change',
      handleDisplayChange
    )

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstall
      )

      window.removeEventListener(
        'appinstalled',
        handleInstalled
      )

      mediaQuery.removeEventListener(
        'change',
        handleDisplayChange
      )
    }
  }, [])

  const handleInstall = async () => {
    if (!installPrompt) {
      setShowGuide(true)
      return
    }

    try {
      setInstalling(true)

      await installPrompt.prompt()

      const choice =
        await installPrompt.userChoice

      if (choice.outcome === 'accepted') {
        setShowGuide(false)
      }
    } catch {
      setShowGuide(true)
    } finally {
      setInstallPrompt(null)
      setInstalling(false)
    }
  }

  if (installed || dismissed) {
    return null
  }

  return (
    <section className="pwa-install-card">
      <div className="pwa-install-main">
        <div className="pwa-install-icon">
          <Smartphone size={24} />
        </div>

        <div className="pwa-install-content">
          <h3>Cài đặt Helpdesk</h3>

          <p>Mở nhanh từ màn hình chính</p>
        </div>

        <button
          type="button"
          className="pwa-install-button"
          onClick={handleInstall}
          disabled={installing}
        >
          <Download size={16} />

          <span>
            {installing
              ? 'Đang cài'
              : 'Cài đặt'}
          </span>
        </button>

        <button
          type="button"
          className="pwa-install-close"
          aria-label="Ẩn lời nhắc cài đặt"
          onClick={() => setDismissed(true)}
        >
          <X size={18} />
        </button>
      </div>

      {showGuide && (
        <div className="pwa-install-guide">
          <h4>Hướng dẫn cài đặt</h4>

          {ios ? (
            <>
              <div className="pwa-guide-step">
                <Smartphone size={18} />
                <span>
                  Mở website bằng Safari.
                </span>
              </div>

              <div className="pwa-guide-step">
                <Share size={18} />
                <span>
                  Nhấn nút Chia sẻ.
                </span>
              </div>

              <div className="pwa-guide-step">
                <PlusSquare size={18} />
                <span>
                  Chọn Thêm vào màn hình chính,
                  bật Mở dưới dạng ứng dụng web
                  nếu có, rồi nhấn Thêm.
                </span>
              </div>
            </>
          ) : (
            <>
              <p>
                Mở menu của trình duyệt Chrome
                hoặc Edge.
              </p>

              <p>
                Chọn Install App hoặc
                Add to Home Screen nếu có.
              </p>
            </>
          )}

          <button
            type="button"
            className="pwa-guide-dismiss"
            onClick={() => setShowGuide(false)}
          >
            Đã hiểu
          </button>
        </div>
      )}
    </section>
  )
}