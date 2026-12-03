'use client'

import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFacebookF, faXTwitter, faInstagram } from '@fortawesome/free-brands-svg-icons'
import { useLanguage } from '../../lib/LanguageContext'
import styles from './TopBar.module.css'

export default function TopBar() {
  const { lang, mounted, toggleLanguage } = useLanguage()

  return (
    <div className={styles.topBar}>
      <div className={styles.topBarContainer}>

        <div className={styles.socialIcons}>
          <a href="https://facebook.com" className={styles.socialIcon} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
            <FontAwesomeIcon icon={faFacebookF} />
          </a>
          <a href="https://twitter.com" className={styles.socialIcon} target="_blank" rel="noopener noreferrer" aria-label="Twitter">
            <FontAwesomeIcon icon={faXTwitter} />
          </a>
          <a href="https://instagram.com" className={styles.socialIcon} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <FontAwesomeIcon icon={faInstagram} />
          </a>
        </div>

        <div className={styles.topBarRight}>
          <Link href="/admin/login" className={styles.adminBtn}>
            {lang === 'ar' ? 'لوحة الإدارة' : 'ADMIN'}
          </Link>

          {/*
            One button naming the language you would move to, rather than two
            naming both with one highlighted. Two buttons left it ambiguous
            whether the highlighted one was the language in use or the one on
            offer, which is the usual complaint about this pattern.

            The label is the destination, so in English it reads العربية and in
            Arabic it reads English. Each is marked with its own `lang` so a
            screen reader pronounces it in the right voice instead of reading
            Arabic letters as English ones.
          */}
          {mounted && (
            <button
              type="button"
              className={styles.languageBtn}
              onClick={() => toggleLanguage(lang === 'en' ? 'ar' : 'en')}
              aria-label={lang === 'en' ? 'التبديل إلى العربية' : 'Switch to English'}
              title={lang === 'en' ? 'التبديل إلى العربية' : 'Switch to English'}
            >
              <svg
                className={styles.languageBtnIcon}
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <span lang={lang === 'en' ? 'ar' : 'en'}>
                {lang === 'en' ? 'العربية' : 'English'}
              </span>
            </button>
          )}
        </div>

      </div>
    </div>
  )
}