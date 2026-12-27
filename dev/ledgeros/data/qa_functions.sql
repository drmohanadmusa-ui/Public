-- LedgerOS question-answering helpers (#187). Read-only SQL functions used by /ledgeros-data.
-- Idempotent: safe to run again. Lives in its own schema `ledger_qa`, which the REST API does
-- not expose and anon/authenticated cannot use. Functions are STABLE and run as the caller
-- (security invoker), so they can only read what the caller can already read.
-- They mirror the app's own rules (LedgerOS.html): accountBalance/sumAcc, provisionsPlanFor,
-- budgetPlanFor, pnlBudgetForAccountInRange, renderPnL, accruedForCategory.
-- Investments are deliberately not here: their maths (average cost, per-owner cash replay, FX)
-- would drift from the app; run the app's own functions in a sandbox instead.

create schema if not exists ledger_qa;
revoke all on schema ledger_qa from public;

-- Balance of one account on a date (raw ledger sign, like accountBalance). Default: today.
create or replace function ledger_qa.balance(p_acc integer, p_as_of date default current_date)
returns numeric language sql stable as $$
  select coalesce(sum(amt), 0) from public.pd_ledger where acc = p_acc and entry_date <= p_as_of
$$;

-- Raw ledger total for one account between two dates, both inclusive (sumAcc).
create or replace function ledger_qa.actual(p_acc integer, p_from date, p_to date)
returns numeric language sql stable as $$
  select coalesce(sum(amt), 0) from public.pd_ledger where acc = p_acc and entry_date between p_from and p_to
$$;

-- Plan for one account and month ('YYYY-MM'): Provisions cells win, else pd_budget rows in that
-- month, else null (provisionsPlanFor → budgetPlanFor).
create or replace function ledger_qa.plan(p_acc integer, p_month text)
returns numeric language sql stable as $$
  with prov as (
    select sum((p.months -> p_month ->> coalesce(l ->> 'lineId', l ->> 'acc'))::numeric) v,
           count(p.months -> p_month ->> coalesce(l ->> 'lineId', l ->> 'acc')) n
    from public.pd_provisions p, jsonb_array_elements(p.lines) l
    where (l ->> 'acc')::integer = p_acc
      and nullif(p.months -> p_month ->> coalesce(l ->> 'lineId', l ->> 'acc'), '') is not null
  ), bud as (
    select sum(amt) v, count(*) n from public.pd_budget
    where acc = p_acc and to_char(entry_date, 'YYYY-MM') = p_month
  )
  select case when (select n from prov) > 0 then (select v from prov)
              when (select n from bud) > 0 then (select v from bud) end
$$;

-- The Budget & P&L Overview for a date range, one row per account (renderPnL):
-- income = accounts 3xxxx (Individual/Accrual, any status), shown as abs(actual), only if non-zero;
-- expense = accounts 6xxxx (Individual/Accrual, not Deleted), raw actual, budget = plan summed
-- over every month touched by the range (missing months count 0), variance = |budget| - |actual|
-- (positive = under budget). Net = sum(income) - abs(sum(expense actual)).
create or replace function ledger_qa.pnl(p_from date, p_to date)
returns table(section text, category text, acc integer, name text, budget numeric, actual numeric, variance numeric)
language sql stable as $$
  with months as (
    select to_char(m, 'YYYY-MM') mk
    from generate_series(date_trunc('month', p_from), date_trunc('month', p_to), interval '1 month') m
  ), accs as (
    select a.id, a.name, a.category, a.id / 10000 d from public.pd_accounts a
    where a.acc_type in ('Individual Account', 'Accrual Account')
      and ((a.id / 10000 = 3) or (a.id / 10000 = 6 and coalesce(a.status, '') <> 'Deleted'))
  ), act as (
    select x.id, ledger_qa.actual(x.id, p_from, p_to) v from accs x
  )
  select 'income', x.category, x.id, x.name, null::numeric, abs(act.v), null::numeric
  from accs x join act using (id) where x.d = 3 and act.v <> 0
  union all
  select 'expense', x.category, x.id, x.name, b.v, act.v, abs(b.v) - abs(act.v)
  from accs x join act using (id)
  cross join lateral (select coalesce(sum(coalesce(ledger_qa.plan(x.id, mk), 0)), 0) v from months) b
  where x.d = 6
$$;

-- Accrual reserve built up for a sub category on a date (accruedForCategory): minus the
-- balance of its mapped liability account. Null when the category has no mapping.
create or replace function ledger_qa.accrued(p_category text, p_as_of date default current_date)
returns numeric language sql stable as $$
  select -ledger_qa.balance(liability_acc, p_as_of) from public.pd_accrual_mappings
  where category = p_category and liability_acc is not null
$$;

revoke all on all functions in schema ledger_qa from public;
grant usage on schema ledger_qa to postgres, supabase_read_only_user;
grant execute on all functions in schema ledger_qa to postgres, supabase_read_only_user;
