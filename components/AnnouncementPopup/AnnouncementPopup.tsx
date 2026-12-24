'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

import { useLanguage } from '../../lib/LanguageContext'
import styles from './AnnouncementPopup.module.css'

const FROM = '17-12-2026'
const TO = '22-12-2026'

/** Keeps a date on one line instead of letting it break at a hyphen. */
const NoWrap = ({ children }: { children: React.ReactNode }) => (
  <span className={styles.noWrap}>{children}</span>
)

const content = {
  en: {
    title: 'Important Announcement',
    paragraphs: [
      <>
        We kindly ask everyone who submitted a nomination application between{' '}
        <NoWrap>{FROM}</NoWrap> and <NoWrap>{TO}</NoWrap> to re-enter their information and submit
        a new nomination application, to ensure that the nomination process is completed correctly.
      </>,
      <>
        Thank you for your cooperation and understanding. We value your efforts and interest, and
        wish you excellence and success.
      </>,
    ],
    signOff: 'With sincere appreciation',
    close: 'Close',
  },
  ar: {
    title: 'إعلان هام',
    paragraphs: [
      <>
        نود التنويه إلى جميع من قاموا بتقديم طلبات الترشيح خلال الفترة من{' '}
        <NoWrap>{FROM}م</NoWrap> إلى <NoWrap>{TO}م</NoWrap> يرجى التكرم بإعادة إدخال البيانات وتقديم
        طلب الترشيح مرةً أخرى من جديد، وذلك لضمان استكمال إجراءات الترشيح بصورة صحيحة.
      </>,
      <>
        شاكرين لكم حسن تعاونكم وتفهمكم، ومقدّرين لكم جهودكم واهتمامكم، وفالكم التميز والفوز..
      </>,
    ],
    signOff: 'مع خالص التقدير',
    close: 'إغلاق',
  },
}

/** Staff pages: the notice is for applicants, not for the people judging them. */
const isStaffPage = (path: string) => /^\/(admin|judge)(\/|$)/.test(path)

/**
 * A notice shown every time the site is opened or reloaded.
 *
 * It lives in the root layout and nothing is remembered between visits: a full
 * load mounts it afresh, while moving between pages keeps the layout mounted,
 * so a visitor who closed it is not shown it again on every link they follow.
 *
 * To retire the notice, remove <AnnouncementPopup /> from app/layout.tsx.
 */
export default function AnnouncementPopup() {
  const { lang, mounted } = useLanguage()
  const pathname = usePathname()
  const [closed, setClosed] = useState(false)

  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  // Waits for `mounted` so the notice never appears in the wrong language first.
  const open = mounted && !closed && !isStaffPage(pathname ?? '')
  const t = content[lang]

  useEffect(() => {
    if (!open) return

    const { body } = document
    const previousOverflow = body.style.overflow
    body.style.overflow = 'hidden'
    dialogRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setClosed(true)
      } else if (e.key === 'Tab') {
        // The button is the only control here, so Tab always lands on it
        // rather than on the page behind.
        e.preventDefault()
        closeRef.current?.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      body.style.overflow = previousOverflow
    }
  }, [open])

  if (!open) return null

  // Clicking the backdrop deliberately does nothing: a stray tap as the page
  // loads would dismiss the notice before it had been read.
  return (
    <div className={styles.backdrop}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-title"
        aria-describedby="announcement-message"
        tabIndex={-1}
      >
        <h2 id="announcement-title" className={styles.title}>
          {t.title}
        </h2>

        <div id="announcement-message" className={styles.message}>
          {t.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <p className={styles.signOff}>{t.signOff}</p>
        </div>

        <button
          ref={closeRef}
          type="button"
          className={styles.closeBtn}
          onClick={() => setClosed(true)}
        >
          {t.close}
        </button>
      </div>
    </div>
  )
}
