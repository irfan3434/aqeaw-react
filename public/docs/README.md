# Documents served directly to visitors

Anything in this folder is public at `https://aqeaw.com/docs/<filename>`.

## Naming

**Plain ASCII, lower case, hyphens, no spaces.**

The filename becomes part of a URL. Arabic letters and spaces do work, but
only while the CDN, the browser and whatever the visitor downloads with all
agree on percent-encoding, and that is a lot of agreement to rely on for a
link an applicant needs. Two files here were renamed for exactly that reason.

Put the Arabic in the button label on the page, not in the filename.

Where a document is reissued, keep the version and date in the name so the
old one can sit beside the new rather than being overwritten:

    aqeaw-key-dates-v1-2026-12-01.pdf
    aqeaw-preparatory-meeting-2026-11-25.pdf

Keep each file under about 25 MB. If the source is a Word file, export it to
PDF first so it opens in the browser instead of downloading.

## What is here, and what reads it

| File | Used by |
|------|---------|
| `UserGuidePdf.pdf` | the footer's User Guide link — `GUIDE_PDF_PATH` in `lib/userGuide.ts` |
| `aqeaw-key-dates-v1-2026-12-01.pdf` | the download buttons on Events & Articles — `DOCUMENTS` in `components/NewsEvents/NewsEvents.tsx` |
| `aqeaw-preparatory-meeting-2026-11-25.pdf` | the same `DOCUMENTS` list |

Renaming any of these breaks the link that points at it, so change the name
and the reference together.
