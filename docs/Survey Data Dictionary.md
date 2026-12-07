# Survey Response Data Dictionary

## Purpose

This document describes the CSV exported from the Human Listening Study website. The export is designed for analysis in Excel, R, Python, SPSS, or similar software.

## Row granularity

Each CSV row represents one participant's response for one track. A completed participant therefore contributes up to 10 rows, one for each track.

Participant-level and final-evaluation fields are repeated on every track row. For participant-level summaries, use one unique row per `participant_id`. For listening-test analyses, use the track rows.

## Important research notes

- `participant_id` identifies a participant and is unique across submitted surveys.
- `original_actual_condition`, `version_a_actual_condition`, and `version_b_actual_condition` are researcher-only fields. They reveal the hidden experimental condition and should not be given to participants.
- The participant-facing labels remain anonymous: Original, Version A, and Version B.
- All four version-card ratings use continuous 0–100 scales.
- `artifact_flags` is a multi-select field stored as JSON-style text. It should be split into binary indicator columns for statistical analysis.
- The current `response_time` values should be checked against the implementation. If the same time is recorded for all three cards, interpret it as a track-level time rather than independent time for each version.
- Remove test submissions, such as rows containing `TEST`, before analysis.

## Participant-level fields

These values describe the participant or the final evaluation and are repeated across the participant's track rows.

| CSV column | Meaning | Type/coding | Recommended use |
|---|---|---|---|
| `participant_id` | Anonymous identifier for the submitted survey | UUID/text; unique participant key | Grouping, deduplication, participant-level analysis |
| `started_at` | Date and time the participant began the survey | ISO timestamp | Completion time and data-quality checks |
| `submitted_at` | Date and time the participant submitted the survey | ISO timestamp | Completion time and data-quality checks |
| `age_18_or_older` | Whether the participant confirmed being at least 18 | Yes/No | Eligibility check; exclude ineligible responses |
| `voluntary_agreement` | Whether the participant agreed participation was voluntary | Agree/Do not agree | Consent check; exclude non-consenting responses |
| `hearing_status` | Self-reported hearing status | Yes/No/Unsure | Eligibility and descriptive statistics |
| `headphones_or_earphones` | Whether the participant used headphones or earphones | Yes/No | Eligibility and listening-condition check |
| `video_game_music_familiarity` | Familiarity with video-game music | 5-point ordinal: Not familiar, Slightly familiar, Moderately familiar, Very familiar, Extremely familiar | Covariate or descriptive statistic |
| `formal_musical_training` | Amount of formal musical training | None, Less than 1 year, 1–3 years, 4–6 years, More than 6 years | Ordinal covariate or descriptive statistic |
| `target_console_style_familiarity` | Familiarity with the target console style | 5-point ordinal: Not familiar, Slightly familiar, Moderately familiar, Very familiar, Extremely familiar | Covariate or descriptive statistic |
| `device_type` | Playback device used for the study | Over-ear headphones, Earbuds, Laptop or desktop speakers, Other | Listening-condition check and covariate |
| `other_device` | Participant's text description when Other was selected | Free text; optional | Data-quality review and descriptive reporting |

## Track-level fields

These values describe one track and the participant's responses to that track.

| CSV column | Meaning | Type/coding | Recommended use |
|---|---|---|---|
| `track_id` | Identifier for the track | Categorical, for example `track01` | Track-level grouping and repeated-measures analysis |
| `target_style` | Target console style assigned to the track | Categorical | Compare recognition and ratings by target style |
| `original_anonymous_version` | Participant-facing label for the original reference track | Usually `Original` | Confirm display mapping; not a generated-condition outcome |
| `original_actual_condition` | Hidden experimental condition of the original card | Internal categorical value, normally `original` | Condition mapping and data validation |
| `original_replay_count` | Number of times the original track was replayed | Non-negative integer | Listening behavior and optional covariate |
| `original_response_time` | Time associated with the original card or track page | Numeric duration, normally milliseconds | Response-time analysis after confirming implementation |
| `version_a_anonymous_version` | Participant-facing label for Version A | Usually `Version A` | Confirm display mapping |
| `version_a_actual_condition` | Hidden experimental condition assigned to Version A | Internal categorical value, for example `remapped` or `remapped_ml` | Primary condition comparison |
| `version_a_style_match_rating` | How well Version A matched the target console style | Continuous integer, 0–100 | Primary style-match outcome |
| `version_a_audio_quality_rating` | Technical audio-quality rating for Version A | Continuous integer, 0–100 | Primary audio-quality outcome |
| `version_a_melody_preservation_rating` | Melody recognizability compared with the reference for Version A | Continuous integer, 0–100 | Primary melodic-preservation outcome |
| `version_a_rhythm_preservation_rating` | Rhythm and timing consistency compared with the reference for Version A | Continuous integer, 0–100 | Primary rhythmic-preservation outcome |
| `version_a_replay_count` | Number of times Version A was replayed | Non-negative integer | Listening behavior and optional covariate |
| `version_a_response_time` | Time associated with Version A or the track page | Numeric duration, normally milliseconds | Response-time analysis after confirming implementation |
| `version_b_anonymous_version` | Participant-facing label for Version B | Usually `Version B` | Confirm display mapping |
| `version_b_actual_condition` | Hidden experimental condition assigned to Version B | Internal categorical value, for example `remapped` or `remapped_ml` | Primary condition comparison |
| `version_b_style_match_rating` | How well Version B matched the target console style | Continuous integer, 0–100 | Primary style-match outcome |
| `version_b_audio_quality_rating` | Technical audio-quality rating for Version B | Continuous integer, 0–100 | Primary audio-quality outcome |
| `version_b_melody_preservation_rating` | Melody recognizability compared with the reference for Version B | Continuous integer, 0–100 | Primary melodic-preservation outcome |
| `version_b_rhythm_preservation_rating` | Rhythm and timing consistency compared with the reference for Version B | Continuous integer, 0–100 | Primary rhythmic-preservation outcome |
| `version_b_replay_count` | Number of times Version B was replayed | Non-negative integer | Listening behavior and optional covariate |
| `version_b_response_time` | Time associated with Version B or the track page | Numeric duration, normally milliseconds | Response-time analysis after confirming implementation |
| `preferred_version` | Version selected as the participant's preferred option | Original, Version A, Version B, or No preference | Preference outcome; summarize by hidden condition |
| `style_match_choice` | Version selected as the best match for the target style | Original, Version A, Version B, or No preference | Style-recognition outcome; summarize by hidden condition |
| `artifact_flags` | Unwanted artifacts noticed by the participant | Multi-select JSON-style text; may contain No or one or more artifact categories | Parse into one binary column per artifact type |
| `artifact_comment` | Optional description of an artifact | Free text | Qualitative analysis and artifact coding |
| `comment` | Optional track-specific participant comment | Free text | Qualitative analysis |

## Final evaluation fields

These fields are participant-level measures repeated on each track row.

| CSV column | Meaning | Type/coding | Recommended use |
|---|---|---|---|
| `overall_style_convincing` | Overall judgment of how convincing the target-console style was | Continuous 0–100 | Final evaluation outcome; use one value per participant |
| `musical_identity_preservation` | Overall judgment of how well the versions preserved the original musical identity | Continuous 0–100 | Final evaluation outcome; use one value per participant |
| `system_usefulness` | Perceived usefulness for a game composer or sound designer | Continuous 0–100 | Final evaluation outcome; use one value per participant |
| `most_influential_factor` | Factor that most influenced the participant's choices | Single categorical choice: Style authenticity, Melody preservation, Rhythm preservation, Audio quality, Instrument sounds, Musical coherence, Unwanted artifacts, Overall game suitability | Frequency summary or exploratory predictor |
| `rating_confidence` | Participant confidence in the ratings provided | 5-point ordinal: Not confident, Slightly confident, Moderately confident, Very confident, Extremely confident | Descriptive statistic or exploratory covariate |
| `strongest_aspect` | Participant's description of the strongest aspect of the listening experience | Free text | Qualitative analysis |
| `suggested_improvement` | Participant's description of what should be improved | Free text | Qualitative analysis |

## Suggested analysis-ready transformations

### Ordered numeric coding

For ordinal variables, preserve the original text and create a separate numeric version:

| Response | Numeric code |
|---|---:|
| Not familiar / Not confident | 1 |
| Slightly familiar / Slightly confident | 2 |
| Moderately familiar / Moderately confident | 3 |
| Very familiar / Very confident | 4 |
| Extremely familiar / Extremely confident | 5 |

For formal musical training, use an ordered code from 0 to 4, with `None` as 0 and `More than 6 years` as 4. Keep the original category as a label column.

### Long-format ratings table

For most statistical analyses, reshape the three sets of version columns into a long table with one row per participant, track, and displayed version. Recommended columns are:

`participant_id`, `track_id`, `target_style`, `anonymous_version`, `actual_condition`, `style_match_rating`, `audio_quality_rating`, `melody_preservation_rating`, `rhythm_preservation_rating`, `replay_count`, and `response_time`.

This format makes it easier to compare the hidden conditions while accounting for repeated ratings from the same participant and track.

### Hidden-condition comparison

Use `actual_condition` as the experimental grouping variable. Do not use `anonymous_version` as the condition variable because the participant-facing labels are intentionally anonymous. For each outcome, compare the hidden conditions while retaining `participant_id` and `track_id` so repeated-measures methods can be used.

### Participant-level table

Create a separate table containing one row per `participant_id` for eligibility, background, final evaluation, and participant-level quality checks. This prevents repeated final answers from being counted ten times.

### Artifact indicators

Convert `artifact_flags` into columns such as `artifact_glitches_clicks`, `artifact_abrupt_transitions`, `artifact_timing_drift`, and so on, coded 0 = not selected and 1 = selected. Keep `artifact_comment` as the original text for qualitative review.

## Minimum cleaning checklist

1. Remove test submissions and any duplicate `participant_id` values.
2. Exclude participants who failed consent or eligibility requirements according to the study protocol.
3. Confirm that each included participant has the expected number of track rows.
4. Check that all 0–100 ratings are numeric and within range.
5. Check that hidden condition mappings are valid for every track.
6. Confirm whether response times are card-level or track-level before analyzing them.
7. Preserve the raw CSV and perform transformations on a separate analysis copy.
