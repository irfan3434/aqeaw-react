'use client'

import { useEffect, useMemo, useState } from 'react'
import { useLanguage } from '../../lib/LanguageContext'
import styles from './NewsEvents.module.css'

/**
 * The award's dates for the second edition, as a timeline.
 *
 * This was a carousel showing one date every five seconds, which meant a
 * visitor wanting to know when applications close had to wait for it to come
 * round. A schedule is read at a glance, so all of it is on screen at once and
 * the movement now carries meaning: the rail fills to today, and the next
 * milestone is marked. Laid out vertically because it takes however many
 * milestones the next version of the document brings without a redesign.
 *
 * Source: مواعيد جائزة الدكتور عائض القرني للتميّز, version 1, 1 December 2026.
 * All seven entries from that document are published here, the preparatory
 * meetings included, at the award's request.
 */

type Milestone = {
  id: string
  /** The day it is finished, used only to work out which one is next. */
  done: string
  /** The ceremony date is given as expected (الموعد المتوقع), not fixed. */
  expected?: boolean
}

/** Chronological. The rail and the progress fill both follow this order. */
const MILESTONES: Milestone[] = [
  { id: 'closing', done: '2027-02-07' },
  { id: 'judging', done: '2027-04-07' },
  { id: 'winners', done: '2027-06-04' },
  { id: 'coordination', done: '2027-07-12' },
  { id: 'review', done: '2027-07-30' },
  { id: 'rehearsal', done: '2027-08-03' },
  { id: 'ceremony', done: '2027-08-06', expected: true },
]

/**
 * The source documents this schedule was built from, offered as downloads.
 *
 * `file` is the name on disk in public/docs. These were uploaded with Arabic
 * names containing spaces, which work but depend on every layer — the CDN, the
 * browser, whatever the visitor downloads with — agreeing on percent-encoding.
 * They are plain ASCII now so there is nothing to agree about. Anything added
 * here later should follow suit; see the note in public/docs/README.md.
 *
 * Sizes are written down rather than measured; they are only a courtesy label,
 * and re-checking them would mean a request per document on every page load.
 */
const DOCUMENTS = [
  { id: 'meeting', file: 'aqeaw-preparatory-meeting-2026-11-25.pdf', size: '270 KB' },
  { id: 'dates', file: 'aqeaw-key-dates-v1-2026-12-01.pdf', size: '100 KB' },
] as const

type DocId = (typeof DOCUMENTS)[number]['id']

const content = {
  en: {
    title:
      'Summary of the Ceremony, Events, and Information for the Second Edition (2027) of the Dr. Ayed Al-Qarni Award for Excellence',
    note: 'Published 1 December 2026 (version 1). The ceremony date is expected and may change.',
    downloadPrefix: 'Download',
    docs: {
      meeting: 'Preparatory meeting decisions',
      dates: 'Award dates (version 1)',
    },
    done: 'Done',
    next: 'Next',
    expected: 'Expected',
    items: {
      closing: {
        heading: 'Applications and nominations close',
        gregorian: '7 February 2027',
        hijri: '30/08/1448 AH',
        detail:
          'The last day to receive applications, nominations and the documents supporting them.',
      },
      judging: {
        heading: 'The judging committee sits',
        gregorian: '13 March – 7 April 2027',
        hijri: '05–30/10/1448 AH',
        detail:
          'Applicants and nominees are assessed, leading to the choice of the eight winners.',
      },
      winners: {
        heading: 'Winners contacted',
        gregorian: '4 June 2027',
        hijri: '29/12/1448 AH',
        detail:
          'The Secretary-General contacts the winners to tell them what is required of them.',
      },
      coordination: {
        heading: 'Coordination meeting with the government bodies',
        gregorian: '12 July 2027',
        hijri: '08/02/1449 AH',
        detail:
          'In the morning at the Bilqrin Governorate headquarters, to form the committees in coordination with the government departments.',
      },
      review: {
        heading: 'Preparations review meeting',
        gregorian: '30 July 2027',
        hijri: '26/02/1449 AH',
        detail:
          'At ten in the morning at the Technical College for Girls, to review the preparations and whatever else has come up.',
      },
      rehearsal: {
        heading: 'Final meeting and rehearsal',
        gregorian: '3 August 2027',
        hijri: '01/03/1449 AH',
        detail:
          'After Asr prayer, running through the ceremony programme on the stage of the Technical College for Girls, three days before the ceremony.',
      },
      ceremony: {
        heading: 'Closing ceremony',
        gregorian: 'Friday 6 August 2027',
        hijri: '04/03/1449 AH',
        detail:
          'At the hall of the Technical College for Girls in Sabt Al-Alaya, Bilqrin Governorate.',
      },
    },
  },
  ar: {
    title: 'ملخص حفل وأحداث ومعلومات الدورة الثانية (2027) لجائزة الدكتور عائض القرني للتميز',
    note: 'منشورة بتاريخ 1 ديسمبر 2026م (الإصدار 1). موعد الحفل متوقع وقابل للتغيير.',
    downloadPrefix: 'تحميل',
    docs: {
      meeting: 'قرارات الاجتماع التحضيري',
      dates: 'مواعيد الجائزة (الإصدار 1)',
    },
    done: 'تم',
    next: 'التالي',
    expected: 'متوقع',
    items: {
      closing: {
        heading: 'إغلاق التقديم والترشيح',
        gregorian: '7 فبراير 2027م',
        hijri: '30/8/1448هـ',
        detail: 'آخر موعد لاستقبال طلبات المتقدمين والمرشحين ومسوغات الترشيح.',
      },
      judging: {
        heading: 'أعمال لجنة التقييم',
        gregorian: '13 مارس – 7 أبريل 2027م',
        hijri: 'من 5 إلى 30 شوال 1448هـ',
        detail: 'تقييم المتقدمين والمرشحين تمهيدًا لاختيار الفائزين الثمانية.',
      },
      winners: {
        heading: 'التواصل مع الفائزين',
        gregorian: '4 يونيو 2027م',
        hijri: '29/12/1448هـ',
        detail: 'يتواصل الأمين العام مع الفائزين والفائزات لإبلاغهم بالمتطلبات.',
      },
      coordination: {
        heading: 'اجتماع التنسيق مع الجهات الحكومية',
        gregorian: '12 يوليو 2027م',
        hijri: '8/2/1449هـ',
        detail: 'صباحًا بمقر محافظة بلقرن، لتشكيل اللجان بالتنسيق مع الدوائر الحكومية.',
      },
      review: {
        heading: 'اجتماع مراجعة الاستعدادات',
        gregorian: '30 يوليو 2027م',
        hijri: '26/2/1449هـ',
        detail:
          'الساعة العاشرة صباحًا بمقر الكلية التقنية للبنات، لمراجعة الاستعدادات وما يستجد من أعمال.',
      },
      rehearsal: {
        heading: 'الاجتماع النهائي والبروفة',
        gregorian: '3 أغسطس 2027م',
        hijri: '1/3/1449هـ',
        detail:
          'بعد صلاة العصر، لتطبيق فقرات الحفل على مسرح الكلية التقنية للبنات قبل الحفل بثلاثة أيام.',
      },
      ceremony: {
        heading: 'الحفل الختامي',
        gregorian: 'الجمعة 6 أغسطس 2027م',
        hijri: '4/3/1449هـ',
        detail: 'قاعة الكلية التقنية للبنات في سبت العلاية بمحافظة بلقرن.',
      },
    },
  },
} as const

type ItemKey = keyof typeof content.en.items

export default function NewsEvents() {
  const { lang } = useLanguage()
  const t = content[lang]

  /**
   * Null until the component has mounted. The server renders at build time and
   * the browser renders whenever someone visits, so reading the clock during
   * render makes the two disagree and React throws a hydration error. Every
   * milestone starts as upcoming and the real state arrives a frame later,
   * which also gives the rail something to animate.
   */
  const [today, setToday] = useState<number | null>(null)
  useEffect(() => setToday(Date.now()), [])

  /** The first milestone still ahead — what a visitor most wants to know. */
  const nextIndex = useMemo(() => {
    if (today === null) return -1
    return MILESTONES.findIndex((m) => new Date(`${m.done}T23:59:59`).getTime() >= today)
  }, [today])

  const doneCount = nextIndex === -1 ? (today === null ? 0 : MILESTONES.length) : nextIndex
  const progress = (doneCount / MILESTONES.length) * 100

  return (
    <section id="news-events" className={styles.newsSection} aria-label={t.title}>
      {/*
        The documents this schedule was taken from, above the heading and
        pushed to the corner the text ends on — right in English, left in
        Arabic. A bare `download` saves the file rather than opening the
        browser's PDF viewer, and takes the name from the URL, so there is no
        second filename to keep in step with the first.
      */}
      <div className={styles.docBar}>
        <div className={styles.docButtons}>
          {DOCUMENTS.map((d) => (
            <a
              key={d.id}
              className={styles.docButton}
              href={`/docs/${d.file}`}
              download
              aria-label={`${t.downloadPrefix}: ${t.docs[d.id as DocId]} (PDF, ${d.size})`}
            >
              <svg
                className={styles.docButtonIcon}
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span className={styles.docButtonText}>
                <span className={styles.docButtonLabel}>{t.docs[d.id as DocId]}</span>
                <span className={styles.docButtonMeta}>PDF · {d.size}</span>
              </span>
            </a>
          ))}
        </div>
      </div>

      <h2 className={styles.newsSectionTitle}>{t.title}</h2>
      <div className={styles.newsSectionDivider} aria-hidden="true" />

      <ol className={styles.timeline}>
        <div className={styles.timelineTrack} aria-hidden="true">
          <div
            className={styles.timelineFill}
            style={{ '--progress': `${progress}%` } as React.CSSProperties}
          />
        </div>

        {MILESTONES.map((m, i) => {
          const item = t.items[m.id as ItemKey]
          const isDone = nextIndex === -1 ? today !== null : i < nextIndex
          const isNext = i === nextIndex
          const tag = isDone ? t.done : isNext ? t.next : m.expected ? t.expected : null

          return (
            <li
              key={m.id}
              className={`${styles.milestone} ${isDone ? styles.milestoneDone : ''} ${
                isNext ? styles.milestoneNext : ''
              }`}
            >
              <span className={styles.milestoneNode} aria-hidden="true">
                {isDone ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  String(i + 1).padStart(2, '0')
                )}
              </span>

              <div className={styles.milestoneCard}>
                <div className={styles.milestoneTop}>
                  <div className={styles.milestoneHeadingWrap}>
                    {tag && <span className={styles.milestoneTag}>{tag}</span>}
                    <h3 className={styles.milestoneHeading}>{item.heading}</h3>
                  </div>

                  <div className={styles.milestoneDates}>
                    <p className={styles.milestoneDate}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      {item.gregorian}
                    </p>
                    <p className={styles.milestoneHijri}>{item.hijri}</p>
                  </div>
                </div>

                <p className={styles.milestoneDetail}>{item.detail}</p>
              </div>
            </li>
          )
        })}
      </ol>

      <p className={styles.timelineNote}>{t.note}</p>
    </section>
  )
}
