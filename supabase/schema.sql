create table if not exists public.survey_responses (
  participant_id text primary key,
  started_at timestamptz not null,
  submitted_at timestamptz not null,
  eligibility jsonb not null,
  background jsonb not null,
  tracks jsonb not null check (jsonb_typeof(tracks) = 'array' and jsonb_array_length(tracks) = 10),
  final_evaluation jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists survey_responses_submitted_at_idx
  on public.survey_responses (submitted_at);

alter table public.survey_responses enable row level security;
revoke all on table public.survey_responses from anon, authenticated;