# Stage 94 Data Contract

## Registry

`data/stage94-resource-registry.json`:
- `resources[]`: source PDF/archive identities and page locators.
- `academic_mock_candidates[]`: one record per source Academic test.
- `listening`: four source section audio IDs, question ranges, pages, answer-key locator and measured raw runtime.
- `reading`: three passage question ranges and physical PDF page locator.
- `source_files_policy`: confirms original publisher media are not embedded in this repo.

## Full archive inventory

`data/stage94-audio-archive-inventory.json` barcha 105 MP3 memberni ro‘yxatlaydi va ularni mock Listening, Training, Speaking prompt, Speaking model-answer yoki unclassified deb ajratadi. `unclassified` material mockga avtomatik qo‘shilmaydi.

## Audio crosswalk

`data/stage94-audio-crosswalk.json`:
- `audio_assets[]`: one record per Listening section.
- `archive_member`: exact member path/name inside the user-supplied archive.
- `sha256` + `file_size_bytes`: identity check before future local import.
- `duration_seconds`, `codec`, `sample_rate_hz`, `channels`: ffprobe metadata.
- `mapping_status=track_reference_matched`: track number/file label is linked to an audioscript/test label.
- `audio_content_verification=not_acoustically_verified`: no claim that the full recording was listened to and aligned against the script.

## Question-number invariants

For each Listening candidate:
- Section 1: 1–10
- Section 2: 11–20
- Section 3: 21–30
- Section 4: 31–40

For each Academic Reading candidate:
- exactly 3 passages;
- the passage question ranges form continuous coverage from 1 through 40;
- source-specific passage boundaries are preserved (they differ by test/book).

Do not normalize all books to an assumed 1–13/14–26/27–40 split. Read the `passages[]` array for each test.

## Next-stage gates

- Stage 98 must use the track mapping plus a listening/answer-key verification checklist before enabling mock attempts.
- Stage 99 may add transcript diagnostics only after real timestamps are aligned; no estimated timestamp is allowed.
- Stage 100 must use the exact passage boundaries from the registry.
