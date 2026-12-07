# LedgerOS data: schema cheat sheet and tested recipes

Structure only. No real figures or names here: the repo is public. The private glossary (everyday words to
account codes, platform and owner ids) is in Claude's memory note `ledgeros-account-glossary`.

## 1. Rules the app uses (checked against `LedgerOS.html`, v5.42)

| Figure | Rule | App function |
|---|---|---|
| Account balance on a date | Raw `sum(amt)` of `pd_ledger` lines with `entry_date <= date`. Debit is `+`, credit is `-`. Banks are normally `+`, liabilities, accruals and income `-`. | `accountBalance`, `sumAcc` |
| Actual for a period | Raw `sum(amt)` with `entry_date` between the dates, both inclusive | `sumAcc` |
| P&L income | Accounts `3xxxx`, type Individual or Accrual (any status). Each shown as `abs(sum)`, only if not zero | `renderPnL` |
| P&L expenses | Accounts `6xxxx`, type Individual or Accrual, `status <> 'Deleted'`. Raw sum (normally `+`) | `renderPnL` |
| Plan (budget) for an account and month | Provisions cells win (`pd_provisions.months['YYYY-MM'][lineId]` over the account's lines, where `lineId` falls back to `acc`), else the sum of `pd_budget` rows in that month, else none | `provisionsPlanFor`, `budgetPlanFor` |
| Budget for a period | Plan summed over every month the period touches (no plan = 0) | `pnlBudgetForAccountInRange` |
| Variance | `abs(budget) - abs(actual)`. Positive = under budget | `pnlVarianceMagnitude` |
| Net result | Income total - `abs`(expense total) | `renderPnL` |
| Accrual reserve for a sub category | `-balance` of its `pd_accrual_mappings.liability_acc` | `accruedForCategory` |

Accounts are numbered `D SS NN`: the first digit is the type (1 assets, 2 liabilities, 3 income, 4 projects, 6
expenses, 7 investments and businesses), the next two are the sub category (`pd_accounts.category`), and `xx00` is
the sub category header. Only `Individual Account` and `Accrual Account` rows take postings. In each expense sub
category, `xx99` is its accrual expense line. Active = `coalesce(status,'') not in ('Inactive','Deleted')`.

## 2. Tables (public schema)

- `pd_accounts`: `id, name, category, acc_type, status, direction, cf_type, is_credit_card, credit_limit, stmt_balance, stmt_date, stmt_available, is_savings, is_allocatable, forecast_category`. `name` already starts with the code ("60301 - ...").
- `pd_ledger` (one row per JV line): `jv, entry_date, acc, descr, amt, alloc, allocatable, acc_name_snapshot`.
- `pd_budget`: `entry_date` (first of month), `acc, descr, amt`.
- `pd_provisions`: `name, lines` (jsonb array of `{acc, lineId, descrBase}`), `months` (jsonb `{"YYYY-MM": {lineId: number}}`).
- `pd_accrual_mappings`: `category, liability_acc, expense_acc, cap_months`.
- `pd_forecast_plans`, `pd_forecast_account_rules`, `pd_forecast_events`, `pd_forecast_snapshots`: the Forecast page. Use the app for forecast figures.
- `pd_jamiahs`: `name, account, start_month, duration_months, groups, participants` (`{id, name, groupId, pledgeAmount}`), `round_group`.
- `pd_loans`: `name, lender, kind, accs, terms` (jsonb).
- `pd_sms_inbox`: `entry_date, entry_time, source, acct, kind, descr, amt, side, fee, currency, status` (`pending` / `posted` / `dismissed` / `review`), `jv`.
- Investments: `pd_inv_platforms` (`out_acc, in_acc, profit_acc, is_robo, robo_value, robo_value_date, stmt_cash_usd`), `pd_inv_positions` (`platform_id, name, ticker, stmt_units, stmt_date`), `pd_inv_transactions` (`kind` buy/sell, `units, total_sar, usd_amount, cash_side, owners` = `[{ownerId, units, sar, usd, openingSar}]`), `pd_inv_cash_movements` (`kind` deposit/transfer/withdrawal/`costadj`, `owners` = `[{ownerId, sar, usd}]`), `pd_inv_valuations` (`position_id, entry_date, price` in USD), `pd_inv_owners`, `pd_inv_snapshots` (one row per month, see R9), `pd_inv_trades` (Blofin), `pd_inv_robo_value_log`.

## 3. Ready-made functions (schema `ledger_qa`, read-only)

Defined in `dev/ledgeros/data/qa_functions.sql`. They follow the rules in section 1 and were checked against raw
queries on 2026-12-07.

- `ledger_qa.balance(acc, as_of default today)` gives the raw balance.
- `ledger_qa.actual(acc, from, to)` gives the raw period total.
- `ledger_qa.plan(acc, 'YYYY-MM')` gives the plan, or null when there is none.
- `ledger_qa.pnl(from, to)` returns one row per account: `section` (`income`/`expense`), `category, acc, name, budget, actual, variance`. This is the Budget & P&L Overview.
- `ledger_qa.accrued(category, as_of default today)` gives the accrual reserve.

**Investments are not covered.** Their maths (average cost, per-owner cash replay, FX) only lives in the app. Use
R9 (the app's own monthly snapshot). For anything finer, load the tables into `makeSandbox()` (see `dev/ledgeros`)
and call the app's function, e.g. `invOwnerReconciliation`. Delete the scratch copy afterwards.

## 4. Recipes (each tested; swap in the dates and codes)

**R1. Month summary (income, expenses, net, vs budget)**
```sql
select section, round(sum(budget)) budget, round(sum(actual)) actual, round(sum(variance)) variance
from ledger_qa.pnl('2026-11-01','2026-11-30') group by section;
-- net = income actual - abs(expense actual)
```

**R2. Spending by sub category, with budget and variance (worst first)**
```sql
select category, round(sum(budget)) budget, round(sum(actual)) actual, round(sum(variance)) variance
from ledger_qa.pnl('2026-11-01','2026-11-30') where section='expense'
group by category order by sum(variance);
```

**R3. Top expense accounts in a period**
```sql
select name, round(actual) actual, round(budget) budget, round(variance) variance
from ledger_qa.pnl('2026-01-01','2026-11-30') where section='expense' and actual<>0
order by abs(actual) desc limit 15;
```

**R4. Balances of all active bank, cash and credit-card accounts today (or on a date)**
```sql
select name, round(ledger_qa.balance(id, current_date),2) balance, is_credit_card, credit_limit
from pd_accounts where id between 10101 and 10198 and acc_type='Individual Account'
  and coalesce(status,'') not in ('Inactive','Deleted') order by id;
```

**R5. Lines of one account in a period (what made up a figure)**
```sql
select entry_date, jv, descr, amt from pd_ledger
where acc=60306 and entry_date between '2026-11-01' and '2026-11-30' order by entry_date, jv;
```

**R6. Find spending by words in the description**
```sql
select l.entry_date, l.jv, a.name, l.descr, l.amt from pd_ledger l join pd_accounts a on a.id=l.acc
where l.descr ilike '%keyword%' and l.entry_date >= '2026-01-01' order by l.entry_date desc limit 50;
```

**R7. Monthly trend for one account or a sub category (last 12 months)**
```sql
select to_char(m,'YYYY-MM') as month,
  round(sum(ledger_qa.actual(a.id, m::date, (m + interval '1 month - 1 day')::date))) actual,
  round(sum(coalesce(ledger_qa.plan(a.id, to_char(m,'YYYY-MM')),0))) plan
from generate_series(date_trunc('month', current_date) - interval '11 months', date_trunc('month', current_date), interval '1 month') m
cross join pd_accounts a
where a.category='Food & Beverage' and a.acc_type in ('Individual Account','Accrual Account')   -- or: a.id=60306
group by 1 order by 1;
```

**R8. Accrual reserves and their caps**
```sql
select m.category, round(ledger_qa.accrued(m.category),2) reserve, m.cap_months
from pd_accrual_mappings m order by 1;
```

**R9. Investments per month: the app's own snapshot (value, cost, cash, per owner and platform)**
```sql
select month, taken_at, (data->'total'->>'valueSar')::numeric value_sar, (data->'total'->>'costSar')::numeric cost_sar,
  (data->'total'->>'cashSar')::numeric cash_sar
from pd_inv_snapshots order by month desc limit 12;
-- per owner:    jsonb_array_elements(data->'owners')    -> id, name, self, valueSar, costSar, cashSar, cashUsd
-- per platform: jsonb_array_elements(data->'platforms') -> id, name, robo, valueSar, costSar, cashUsd, positions
```
Snapshots are taken once a month when every platform is updated, so they can be a few weeks old. Say the date.

**R10. Latest price and statement units per position**
```sql
select p.name platform, s.name position, s.ticker, s.stmt_units, s.stmt_date, v.price usd_price, v.entry_date price_date
from pd_inv_positions s join pd_inv_platforms p on p.id=s.platform_id
left join lateral (select price, entry_date from pd_inv_valuations where position_id=s.id
                   order by entry_date desc, id desc limit 1) v on true
order by 1, 2;
```
Each position keeps its own price rows (the app reads across positions of the same coin), so a coin held on two
platforms can show two prices here.

**R11. SMS waiting to be logged**
```sql
select entry_date, source, kind, descr, amt, currency, status from pd_sms_inbox
where status in ('pending','review') order by entry_date desc, entry_time desc;
```
