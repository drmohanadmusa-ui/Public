---
name: ledgeros-data
description: Answer Muhannad's questions about his real LedgerOS data (balances, spending, budgets, investments, Jamiah, accruals) using the read-only Supabase connector. Use when he asks about his actual numbers rather than about the app's code.
argument-hint: "[question about your data]"
---

# Answer a question from the real data (read-only)

Question: $ARGUMENTS

## Rules

- **Read-only, always.** Run `SELECT` queries only. Never insert, update, delete or alter anything, even if asked. Fixes to data are made by Muhannad in the app.
- **Real figures stay in chat.** Never write them into the repo, tests, commits or `CLAUDE.md`. The repo is public.
- If no Supabase tools are available in this session, tell him to switch on his **Supabase read-only** connector for the session, then stop.

## Steps

1. **Confirm the connection is read-only.** Run `show transaction_read_only;`, which should return `on`. If it returns `off`, tell him, and carry on with SELECTs only.
2. **Fast path first (#187).** Don't grep the app for common questions; use what is already worked out:
   - Read `REFERENCE.md` in this folder. It has the app's rules, table columns, the `ledger_qa` functions and tested recipes R1–R11.
   - Read the memory note `ledgeros-account-glossary` with the memory tools (`mcp__memory__memory_list`, then `memory_read` on the path ending `reference_ledgeros_account_glossary.md`; load them with ToolSearch `+memory` if needed). It is not a file in the container. If the session has no memory tools, get the same mapping with one query: `select id, name, category from pd_accounts where acc_type in ('Individual Account','Accrual Account') and coalesce(status,'') not in ('Inactive','Deleted')`, plus `pd_inv_platforms` (id, name) and `pd_inv_owners` (id, name). It maps his words ("groceries", "the car", "Binance", a family member) to account codes, platform ids and owner ids.
   - Answer with a `ledger_qa` function or a recipe when one fits. Balance, P&L, budget vs actual, trends and accruals all come from `ledger_qa.*`, which follows the app's rules.
   - If `ledger_qa` is missing (an error says the schema doesn't exist), use the raw rules in `REFERENCE.md` section 1 and tell him the functions need reinstalling from `dev/ledgeros/data/qa_functions.sql`.
3. **Only when the fast path doesn't cover it,** check how the app computes the figure in `LedgerOS.html` (grep the relevant function), and answer the way the app would. If the answer reveals a new rule or a handy query, offer to add it to `REFERENCE.md`.
   - Ledger balances and the P&L read `pd_ledger` together with `pd_accounts`, and actuals keep the ledger's raw sign. Check the app's convention for the account type.
   - Investments use `pd_inv_platforms`, `pd_inv_positions`, `pd_inv_transactions` (per-owner units, and `sar`/`usd` in the owners array when stored), `pd_inv_cash_movements` (rows with `kind = 'costadj'` are cost corrections and are not cash), `pd_inv_valuations` and `pd_inv_owners`.
   - Budgets and forecasts use `pd_budget`, `pd_provisions`, `pd_forecast_account_rules`, `pd_forecast_plans` and `pd_accrual_mappings`. The Jamiah module uses `pd_jamiahs`.
   - Other tables: `pd_categories`, `pd_subcategories`, `pd_templates`, `pd_drafts`, `pd_ui_prefs`, `pd_inv_settings`, `pd_inv_robo_value_log`, `pd_real_estate_buildings`, the translation tables, and `pd_sync_meta`.
   - Check actual column names with the connector's table listing before writing SQL.
4. **Query, then cross-check.** Run small, specific queries. Re-derive any total a second way (for example, the sum of lines vs a running balance). Say if the two disagree.
5. **Answer plainly.** Lead with the number or finding. Use SAR, or USD for platform cash, with thousands separators. Then give a short note on how you got it (the tables and the filter), so he can check it in the app.
6. If the data looks wrong (a missing buy, an unbalanced JV, a stale price), point it out and say where in the app he can fix it. **Don't fix it yourself.**
7. **Proposing a JV for him to post (#200, his rules 2026-12-29).** He posts every JV himself; you only prepare it.
   - **Existing accounts only.** Every line uses an account code that exists in `pd_accounts` (active, `Individual Account` or `Accrual Account`). If the right account doesn't exist, don't use a near one and don't invent a code: say which account is needed (suggested name and category) and **ask him to create it** in the app first. Give the JV once it exists.
   - **Balance check.** Debits must equal credits. If the JV you propose doesn't balance, say so plainly, with the difference, above the table.
   - **Show it** as the usual table: Account (`code name`), Debit, Credit, Description, then a Total row.
   - **Then end with one JSON block**, in a ```json code block so it has a Copy button. He copies it and presses 📋 Paste JV in New JV, which fills the lines on the JV's own date (no date in the block):
     ```json
     {"ledgeros_jv": 1, "lines": [
      {"acc": 10101, "dr": 100.00, "cr": 0, "descr": "Example debit"},
      {"acc": 30101, "dr": 0, "cr": 100.00, "descr": "Example credit"}
     ]}
     ```
     One object per table row, in the same order; `acc` is the account code as a number; amounts in SAR, plain numbers without commas; one of `dr`/`cr` is 0.
