# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.11.1] - 2026-12-26

### Fixed

- `tags_placement` treats `actions` as an anchor on `mcp_server_trigger`, so `tags` sits above `actions` as Xano writes it on pull. Other object types, including `table_trigger`, are unchanged.

## [0.11.0] - 2026-11-25

### Added

- Opt-in `no_empty_expect_throw` flags `expect.to_throw` with `exception = ""` or with no `exception` (error). Pin `exception` to the `throw` name or the `precondition` error string. There is no auto-fix.
- Opt-in `wrap_assignment_objects` flags an inline `input` / `value` / `data` / `response` / `mock` object whose JSON width is 64 or more (warning). Auto-fix writes one entry per line with aligned colons, nested values inline, and a sibling separator after `}` when needed. `expect.*`, `sort`, pipes, and `var` / `var.update` objects owned by `zero_object_literal_layout` are skipped. The cutoff is configurable with `wrap_at`.
- Opt-in `wrap_index_entries` flags a table `index` entry, or a `field` array inside a wrapped entry, that is inline at constant JSON width 64 or more or wrapped below that (warning). Auto-fix rewrites the item to Xano's push form. The cutoff is configurable with `wrap_at`.
- Opt-in `no_equal_true_condition` flags `$path == true` in `if` / `elseif` conditions (warning). Auto-fix drops `== true` and the space before it. `===`, `!` prefixes, filters, `== false`, `!= true`, `where` / `value =` expressions, and fence / `"""` bodies are skipped.

### Changed

- `collapse_assignment_values` measures `input` / `value` / `data` / `response` / `mock` objects by PHP `json_encode` length of the stored value (expression text, with `/` escaped and non-ASCII as `\uXXXX`) instead of reconstructed line length. Other assignments keep the line-length measure.
- `zero_object_literal_layout` uses that JSON width for `var` / `var.update` wrap and seed checks. `expect.*` still uses reconstructed line length.

## [0.10.0] - 2026-11-23

### Changed

- `transaction_locks` follows a read's value through variables, loop items, and dependent reads, and the message names the path (`via $a -> $b`). Overwriting a variable with a clean value clears it.
- `transaction_locks` flags a list `db.query` whose rows drive per-row writes of that table unless it is locked and sorted by `id` ascending. An unlocked list is acceptable when each item only identifies a row that the loop re-reads under lock, and the write uses that fresh value or its held key.
- `transaction_locks` treats a locked read as unlocked when its value is used outside the `db.transaction` that took the lock, including after that transaction closes.
- `transaction_locks` treats an unlocked re-read of a row already locked in the same transaction as locked.
- `transaction_locks` fix text now says whether to add the lock, move the read into the write's transaction, or wrap both in one. See [docs/rules.md](docs/rules.md#transaction_locks).

## [0.9.0] - 2026-11-20

### Added

- Opt-in `zero_object_literal_layout` flags a `var` / `var.update` / `expect` `value` that is a fenced object, or a native object with a top-level `0` followed by another key that is multiline or 64 UTF-8 bytes or longer (error). Xano fences that object, and the fenced value drops keys. Auto-fix rewrites `var` / `var.update` to a one-line seed under 64 bytes plus `|set:` for the remaining fields; `expect` is reported only.
- Opt-in `transaction_boundaries` flags `lock = true` outside `db.transaction`, a nested `db.transaction`, a `function.run` of a callee that opens its own transaction, a caller-transaction file that opens `db.transaction`, and a caller-transaction callee run outside one (error). There is no auto-fix.
- Opt-in `transaction_locks` flags an unlocked `db.get` or single `db.query` whose variable feeds a later `db.edit` / `db.patch` / `db.add_or_edit` of that table (error). There is no auto-fix.
- Opt-in `transaction_stale_reads` flags a write inside `db.transaction` after a read of that table from outside it, when the transaction does not re-read the table (warning). There is no auto-fix.
- Top-level `caller_transaction` lists globs for files that already run inside the caller's `db.transaction`.
- Opt-in `lock_placement` flags a `lock` that is not immediately after `field_value` in `db.get`, or not the first member of `db.query` (warning). Auto-fix moves it to Xano's push form.
- Opt-in `unfence_assignment_values` flags a fenced assignment or `return` whose body is one object or array and whose one-line form is under 64 UTF-8 bytes (warning). A fenced object with a literal `0` followed by another key is left alone. Auto-fix rewrites the rest to the inline form Xano produces on push.

### Removed

- `no_zero_set_filter`. `|set:` of a literal `0` does write the field, as verified on Xano. A config that still lists it in `opt_in_rules` or `only_rules` now fails with `unknown rule id`.

## [0.8.0] - 2026-10-22

### Added

- Opt-in `no_expect_equal_null` flags `expect.to_equal` / `expect.to_not_equal` whose only property is `value = null` (error). Prefer `to_not_be_defined` / `to_be_defined`, or `to_be_null` / `to_not_be_null` when the key must be present. There is no auto-fix.

### Fixed

- `indentation` counts a same-line `([` or `({` as one nesting level, matching Xano's push form. Adjacent openers separated only by whitespace share a level; code between them still stacks. `]) {` and `})` sit with the opener.

## [0.7.1] - 2026-09-27

### Fixed

- `tags_placement` treats `history` as an anchor, so `tags` sits above `history` as Xano writes it on pull.

## [0.7.0] - 2026-09-26

### Added

- Opt-in `statement_spacing` flags a blank line between sibling statements in `input`, `schema`, and `stack` when the previous statement is single-line and no comment is adjacent (warning). Auto-fix removes that blank. It does not insert a missing blank after a multi-line statement.
- Opt-in `wrap_assignment_arrays` flags a string-only `name = [...]` array (except `tags` and `values`) that is inline at compact JSON length 64 or longer (warning). Auto-fix writes one quoted item per line with no commas and inserts a separator after `]` when a sibling follows. Already-wrapped arrays are left to `collapse_assignment_values`. The cutoff is configurable with `wrap_at`.

### Changed

- `wrap_enum_values` inserts the whitespace line before a wrapped enum's closing `}` only when a `//` comment sits directly above the enum. Already-wrapped enums with a missing or extra separator are reported and auto-fixed.
- `fence_multiline_values` flags a `mock` or `input` fence whose body is exactly one nonblank line and auto-fixes it onto the key line. Multi-line bodies stay fenced even when short. `function.run` mocks are unfenced when they have a one-line body; assignment and filter-argument fences are left alone.
- `separator_indentation` flags a zero-length line inside a `"""` string and auto-fixes it to the opener's indent plus 2. Existing whitespace-only lines inside `"""` strings and backtick fence bodies are left alone.

## [0.6.1] - 2026-09-23

### Fixed

- `indentation` now flags and fixes a triple-backtick fence body whose least indent is not at its fence indent. Xano strips that indent on push and flattens anything shallower, so a body left of the fence was rewritten and the nesting was lost. Relative indent inside the body is kept. A fence opened on a filter nested inside a chain group stays at the opener's indent. Suppressing the rule on any line of a block fence leaves that whole fence unmoved.

## [0.6.0] - 2026-09-22

### Added

- Opt-in `indentation` flags a code line whose indent is not two spaces per nesting level, including a wrapped filter pipeline that is not at its opener's indent plus two (warning). A nested object whose longest key exceeds the enclosing object's longest key stays at that enclosing indent, matching Xano's push form. Auto-fix rewrites the indent and shifts a triple-backtick or `"""` body with its opener. An unbalanced file, an unterminated fence or `"""` string, or a tab indent is left alone.
- Opt-in `separator_indentation` flags a whitespace-only line whose width is not the enclosing block opener's indent (warning). Auto-fix rewrites that line. It does not insert or remove lines.
- Opt-in `unquote_enum_defaults` flags a quoted enum declaration default whose text is a bare identifier (warning). Auto-fix drops the quotes. Values that are not bare identifiers (`"application/json"`, `"next day"`) and the literals `true`, `false`, and `null` stay quoted.
- Opt-in `tags_placement` flags a declaration `tags = [...]` that is not immediately before the first of `llm`, `tools`, `test`, `cache`, `external_access`, or `guid`, or that has the wrong blank lines around it (warning). Auto-fix moves the block and inserts or removes those blanks to match Xano's push form.
- Opt-in `wrap_tags_values` flags a `tags` array that is inline at compact JSON length 64 or longer, or wrapped below that cutoff (warning). Auto-fix rewrites the array to Xano's push form (comma-separated one-liner, or one quoted item per line with no commas). Surrounding blanks stay with `tags_placement`. The cutoff is configurable with `wrap_at`. `collapse_assignment_values` no longer collapses `tags`.

## [0.5.0] - 2026-09-15

### Added

- Opt-in `unquote_bare_test_names` flags a quoted `test` name or top-level `mock` key whose text is a bare identifier (warning). Auto-fix drops the quotes; own-line mock keys keep their colon column so `align_object_colons` can re-align in the same `--fix` pass.
- Opt-in `no_zero_set_filter` flags `|set:` of a bare numeric `0` (error). A literal `|set:"name":0` on an object-literal base auto-fixes by seeding the field on the object and collapsing the statement to one line; a variable base, dynamic key, nested path, or a base that already has a non-zero value for that key is reported without a rewrite.

### Changed

- `wrap_piped_values` now treats a grouped base (`(…)`, a non-empty `[…]` / `{…}`) as always-inline, matching Xano's push form. A hand-wrapped grouped-base chain is a warning and auto-fixes to one line. Anyone already opted into this rule will start seeing those hits.

## [0.4.1] - 2026-09-14

### Fixed

- `--fix` no longer aligns object colons inside values that `fence_multiline_values` wraps in a ``` fence. `fence_multiline_values` now runs before `align_object_colons`, so a multiline `mock`/`input` value is fenced (as Xano stores it) before colon alignment runs, keeping the fenced literal's inner colons single-spaced to match Xano's push output.

## [0.4.0] - 2026-09-13

### Added

- `--opt-in`, `--disable`, and `--only` override which rules run without editing the config file. `--opt-in` and `--disable` are repeatable and comma-separated; `--opt-in all` enables every built-in. `--only` is exclusive and cannot be combined with the other two. CLI beats the config file; at the same level, disable beats opt-in.
- Top-level `strict: true` in `.xanoscriptlint.yml` treats warnings as errors. `--strict` and `--no-strict` override the config; if neither flag is passed, the config value is used (default `false`).
- `wrap_piped_values` flags an assignment filter pipeline that is inline when the pipe portion is 34 UTF-8 bytes or longer (or has 3+ filters), or wrapped below that cutoff, and auto-fixes it to Xano's push form. The cutoffs are configurable with `wrap_at` and `filter_limit`.
- Default-on `no_reserved_var` flags a `var`, `var.update`, `as`, or `each as` that uses a name Xano's language server blacklists (`$auth`, `$db`, `$env`, `$error`, `$input`, `$output`, `$response`, `$this`, `$toolset`, `$var`). Comment lines and the bodies of `"""` strings and triple-backtick fences are ignored. Default severity is error. There is no auto-fix.

### Changed

- `align_object_colons`, `collapse_assignment_values`, `fence_multiline_values`, `guid_placement`, `no_zero_numeric_default`, `quote_negative_numeric_default`, `wrap_enum_values`, and `wrap_piped_values` are now opt-in with default severity warning.
- `no_trailing_newline` stays default-on; default severity is now warning.
- `disabled_rules` wins when a rule is also listed in `opt_in_rules`.
- A default run now exits `0` on everything except `empty_function_run` and `no_reserved_var`. Use `--strict` (or `strict: true`) to fail CI on warnings.

### Deprecated

- `no_var_response` is now an alias for `no_reserved_var`. Existing configs and `// xanoscriptlint:disable no_var_response` comments keep working.

## [0.3.1] - 2026-09-11

### Fixed

- `collapse_assignment_values` measures the reconstructed line in UTF-8 bytes, matching Xano's 64-byte threshold. A wrapped value that is short in characters but at or above 64 bytes is left wrapped.

## [0.3.0] - 2026-09-10

### Added

- Default-on `no_trailing_comments` flags a `//` above `guid` or after the file's closing `}`. Xano moves those comments to the file header on push (`guid` is invisible in the editor, so a comment above it is really a trailing comment). Nested trailing comments are left alone. There is no auto-fix.
- Default-on `guid_placement` flags a `guid` that is missing a blank line after a `}` / `]` closer, or that has a blank line after a single-line value, and auto-fixes the spacing. A missing `guid` is allowed.
- Default-on `collapse_assignment_values` flags a wrapped assignment object or array whose one-line form is shorter than 64 characters, and auto-fixes it to Xano's collapsed push form. Long one-liners are left as-is. Enum `values` stay with `wrap_enum_values`. The cutoff is configurable with `wrap_at`.
- Default-on `wrap_enum_values` flags enum `values` arrays that are inline at compact JSON length 64 or longer, or wrapped below that cutoff, and auto-fixes them to Xano's push form. The cutoff is configurable with `wrap_at`.

## [0.2.1] - 2026-09-09

### Fixed

- `fence_multiline_values` no longer fences `function.run` mock values, never emits two consecutive fence openers, and re-indents an outdented `mock` so it stays a sibling of `input`. Check mode flags those invalid forms; Xano CLI push rejects them even when the language server does not.

## [0.2.0] - 2026-09-09

### Added

- Default-on `fence_multiline_values` flags unfenced multiline `mock` and `input` values and auto-fixes eligible bare `{` / `[` values on the key line to Xano's push fence. Other reported values are left unchanged.
- Default-on `align_object_colons` flags misaligned `key: value` colons in assignment objects (`input = {`, `mock = {`, and nested values) and auto-fixes them to Xano's push alignment.
- Opt-in `no_null_response` flags `response = null` and auto-fixes to `response = {}`.
- Default-on `no_zero_numeric_default` flags an explicit numeric default of `0` and auto-fixes by omitting it.
- Default-on `quote_negative_numeric_default` flags an unquoted negative numeric default and auto-fixes by quoting it.

### Changed

- Built-in rule tables in README and `docs/rules.md` add an Auto-fix column and sort rows by id.

## [0.1.0] - 2026-09-08

### Added

- Initial CLI with YAML configuration (default-on, opt-in, opt-out, `only_rules`).
- Path filtering via `included` / `excluded` (exclude wins).
- Regex `custom_rules`.
- Own-line suppressions: `disable` / `enable` / `disable:next` / `disable:previous`.
- Built-in rules: `empty_function_run`, `no_trailing_newline` (default on), `no_var_response` (opt-in).
- `--fix` applies auto-fixes for enabled rules that implement a fixer (`no_trailing_newline`).
