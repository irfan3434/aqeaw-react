# How to restore the database from a backup

Follow this when data has been lost, or when you simply want to check that a
recent backup is still good. Nothing here writes over the live database.

Last verified working: 24 December 2026.

## What you need

- The `BACKUP_PASSPHRASE` from your password manager. Without it the backups
  cannot be read by anyone, including you.
- The connection string: `heroku config:get MONGODB_URI --app aq2026`
- MongoDB Database Tools: `winget install MongoDB.DatabaseTools`
  Installs to `C:\Program Files\MongoDB\Tools\100\bin\` and is NOT added to
  your PATH, so call it by full path.
- `openssl`, which ships with Git at
  `C:\Program Files\Git\mingw64\bin\openssl.exe`. Also not on your PATH.

## 1. Pick a backup and download it

Go to https://github.com/irfan3434/aq2026-backend/actions and open
"Daily database backup". Each run is one night. Open the run for the date you
want, read the summary at the top to confirm it holds what you expect, then
download the artifact from the Artifacts section at the bottom of the page.

Backups are kept for 90 days. Older than that, there is nothing to download.

## 2. Unpack it

    Expand-Archive -Path (Get-ChildItem "$env:USERPROFILE\Downloads\aqeaw-backup-*.zip" | Sort-Object LastWriteTime -Descending | Select-Object -First 1).FullName -DestinationPath "$env:USERPROFILE\Downloads\backup-test" -Force

## 3. Decrypt it

Replace PASSPHRASE below. The file is unreadable until this step succeeds.

    cd "$env:USERPROFILE\Downloads\backup-test"
    $env:BP = 'PASSPHRASE'
    & "C:\Program Files\Git\mingw64\bin\openssl.exe" enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in (Get-ChildItem *.archive.enc | Select-Object -First 1).Name -out dump.archive -pass env:BP
    $env:BP = ''

"bad decrypt" means the passphrase is wrong. Nothing is damaged.

## 4. Check the archive is sound, before trusting it

    & "C:\Program Files\Git\usr\bin\gzip.exe" -t dump.archive

Silence means pass: the whole file is intact. You can also list what it holds
without touching any database:

    & "C:\Program Files\MongoDB\Tools\100\bin\mongorestore.exe" --uri="CONNECTION-STRING" --archive="dump.archive" --gzip --dryRun

## 5. Restore into a SEPARATE database, never over the live one

    & "C:\Program Files\MongoDB\Tools\100\bin\mongorestore.exe" --uri="CONNECTION-STRING" --archive="dump.archive" --gzip --nsFrom "test.*" --nsTo "restored.*"

The `--nsFrom` / `--nsTo` pair is the safety mechanism. Everything that was in
`test` is written into a new database called `restored`. The live data is never
written to. Expect a line like:

    143 document(s) restored successfully. 0 document(s) failed to restore.

Never run this without `--nsFrom` / `--nsTo`. Restoring straight into `test`
would merge old documents into the live site.

## 6. Compare the two before moving anything

Open Atlas, Browse Collections, and compare `restored` against `test` by
collection and document count. Decide what is genuinely missing from `test`.

## 7. Move across only what you need

Export the specific documents from `restored` and import them into `test`:

    & "C:\Program Files\MongoDB\Tools\100\bin\mongoexport.exe" --uri="CONNECTION-STRING" --db restored --collection personal_applications --out apps.json
    & "C:\Program Files\MongoDB\Tools\100\bin\mongoimport.exe" --uri="CONNECTION-STRING" --db test --collection personal_applications --file apps.json

Applications with uploaded files also need `uploads.files` and
`uploads.chunks`, or the attachments will be missing. Move all three together.

## 8. Clean up

Drop the `restored` database in Atlas, and delete the decrypted file:

    Remove-Item "$env:USERPROFILE\Downloads\backup-test\dump.archive" -Force

`dump.archive` is applicants' names, emails and documents in the clear. The
`.enc` file is safe to keep; the decrypted one is not.

## If the backup ever fails

GitHub emails you when a scheduled run fails. The workflow deliberately fails
rather than uploading a dump under 100 KB, because a backup that is believed
and empty is worse than none. A failure usually means the `MONGODB_URI` secret
is stale after a credential rotation.

GitHub also disables scheduled workflows in a repository with no activity for
60 days. If backups stop silently, check the Actions tab first.
