-- Add columns to tables for drag layout and detailed status mapping
alter table public.tables
  add column if not exists section text default 'Indoor',
  add column if not exists x_pos integer default 100,
  add column if not exists y_pos integer default 100;
