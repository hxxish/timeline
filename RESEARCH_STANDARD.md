# Research standard: Sahabah, Tabi'un and Atba' al-Tabi'in

## Scope
Build a prosopographical corpus of identifiable Muslim scholars, transmitters, jurists, reciters, exegetes and other people of religious learning in the first three generations: Sahabah, Tabi'un, and Atba' al-Tabi'in.
“All identifiable” is an ongoing research target, not a claim that any surviving source is exhaustive. Include women and men, people known by personal name, kunya, laqab or nisbah, and preserve uncertainty about identity.

## Source hierarchy
Use primary classical biographical and rijal works as the evidence base. Record the edition actually consulted, not just a generic work title.
- Ibn Sa'd, *al-Tabaqat al-Kubra* (d. 230 AH): foundational generational biographies, including Companions and Successors.
- Khalifah ibn Khayyat, *al-Tabaqat* (d. 240 AH): early generational catalogue; useful cross-check.
- al-Bukhari, *al-Tarikh al-Kabir* (d. 256 AH): narrator identities and transmission relationships.
- Ibn Abi Hatim, *al-Jarh wa-l-Ta'dil* (d. 327 AH): narrator notices and critical evaluations.
- Ibn Hibban, *al-Thiqat* (d. 354 AH): biographical and reliability notices; record his judgements as his judgements.
- al-Mizzi, *Tahdhib al-Kamal* (d. 742 AH): later synthesis with extensive teacher/student lists and source references.
- al-Dhahabi, *Siyar A'lam al-Nubala'*, *Tadhkirat al-Huffaz* and *Mizan al-I'tidal* (d. 748 AH): biographical synthesis and narrator criticism.
- Ibn Hajar, *Tahdhib al-Tahdhib*, *Taqrib al-Tahdhib* and *al-Isabah fi Tamyiz al-Sahabah* (d. 852 AH): later synthesis; distinguish his conclusions from earlier source wording.
Later compilations are finding aids and cross-checks, not substitutes for tracing a claim to its cited earlier source when possible. Hadith collections and musnads can establish specific transmission instances, but one narration alone does not automatically prove a sustained teacher-pupil relationship.

## What counts as a connection
A relationship is directional: teacher/source person -> student/recipient person.
- `explicit_study`: source explicitly says the student studied, learned or kept company with the teacher.
- `narrated_from`: source explicitly says the student narrated from the teacher. This is a transmission link, not automatically proof of formal study.
- `heard_from`: source explicitly records hearing from the teacher.
- `met`: meeting/encounter only; do not display as a teacher-student link.
- `corresponded_with`: correspondence only.
- `read_to`: reading/recitation relationship, direction recorded precisely.
- `inferred`: chronology, geography or indirect clues only. Never show as established.
- `disputed`: sources conflict; retain each claim and its source.
- `rejected`: a source explicitly denies hearing, meeting, or attribution; record the scope of the denial.
Do not infer a relationship merely because dates overlap, both lived in one city, or one person appears in another's isnad. Preserve exact source wording such as “روى عنه”, “سمع”, “حدث عن”, “قرأ على” and “لازم”.

## Evidence requirements
Every claim must have exact source work and author; edition/editor/publisher/place/year when known; volume and page or stable chapter/entry/URL locator; verbatim Arabic passage when accessible; concise translation or explanation; whether wording is direct, quoted by a later author, or paraphrased; research status and reviewer notes.
Do not fabricate volume/page numbers, Arabic quotations, edition details or URLs. If the print page is unavailable, use a stable digital locator and mark the print locator unknown.

## Identity and dates
- Use stable internal IDs; never reuse an ID for a different person.
- Store Arabic names as they appear in sources alongside normalized search forms and aliases.
- Do not merge homonyms without explicit identity evidence.
- Store date value, calendar, precision and source separately. Approximate dates remain approximate.
- Preserve variant names and variant death dates with citations rather than overwriting them.
- Generation is an editorial classification with rationale and supporting source; do not derive it solely from death date.

## Editorial statuses
`unreviewed`, `source_located`, `transcribed`, `cross_checked`, `reviewed`, `disputed`, `rejected`.
A relationship with a source URL alone is not reviewed. A source entry that merely lists names without a clear relation does not support a teacher-student edge.

## Import policy for the current visual timeline
The current `index.html` uses compact teacher-ID lists and a small legacy `E`/`S` evidence map. Those legacy links must be treated as **unreviewed legacy data** until each is checked against the requirements above. Do not silently upgrade them to sourced or reviewed.
The research corpus should live separately from presentation data. The visual app can then render only reviewed/source-located edges according to the selected evidence filter, while retaining disputed and uncertain claims for inspection.

## Research workflow
1. Extract names and candidate relations from one source edition at a time.
2. Resolve identities and homonyms before linking records.
3. Transcribe the exact source passage and locator.
4. Create a separate claim for each direction/type; never flatten multiple claims into one edge.
5. Cross-check against at least one independent classical source where available.
6. Mark disagreements; do not force consensus.
7. Review and import into the timeline only after editorial checks.

## First-pass source map
Start with Ibn Sa'd and Khalifah ibn Khayyat for generational coverage; use al-Bukhari and Ibn Abi Hatim for narrator-level cross-checking; use al-Mizzi, al-Dhahabi and Ibn Hajar as later indexes/syntheses. This sequence is a research plan, not a claim that all entries have already been extracted.