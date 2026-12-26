# Built-in rules

| Id | Default | Severity | Auto-fix | Description |
| --- | --- | --- | --- | --- |
| [`align_object_colons`](#align_object_colons) | opt-in | warning | yes | Object entry colons must align to the longest name |
| [`collapse_assignment_values`](#collapse_assignment_values) | opt-in | warning | yes | Wrapped `input`/`value`/`data`/`response`/`mock` object whose JSON width is under 64, or other wrapped assignment whose one-line form is under 64 UTF-8 bytes |
| [`empty_function_run`](#empty_function_run) | on | error | no | `function.run` must not be called with an empty name |
| [`fence_multiline_values`](#fence_multiline_values) | opt-in | warning | yes | Multiline mock and input values must be fenced; a one-line fence body is unfenced |
| [`guid_placement`](#guid_placement) | opt-in | warning | yes | `guid` needs a blank line above it only when it follows a block closer |
| [`indentation`](#indentation) | opt-in | warning | yes | Code uses two spaces per nesting level; a wrapped filter pipeline sits at its opener's indent plus two |
| [`lock_placement`](#lock_placement) | opt-in | warning | yes | `lock` sits immediately after `field_value` in `db.get`, or first in `db.query` |
| [`no_empty_expect_throw`](#no_empty_expect_throw) | opt-in | error | no | `expect.to_throw` with `exception = ""` or with no `exception` passes on any error |
| [`no_equal_true_condition`](#no_equal_true_condition) | opt-in | warning | yes | `$path == true` in `if` / `elseif` is stripped on push |
| [`no_expect_equal_null`](#no_expect_equal_null) | opt-in | error | no | `expect.to_equal` / `expect.to_not_equal` with `value = null` is verbose; use a dedicated assertion |
| [`no_null_response`](#no_null_response) | opt-in | warning | yes | Do not assign `response = null` |
| [`no_reserved_var`](#no_reserved_var) | on | error | no | Do not declare a reserved variable name |
| [`no_trailing_comments`](#no_trailing_comments) | on | warning | no | `//` above `guid` or after the file's closing `}` |
| [`no_trailing_newline`](#no_trailing_newline) | on | warning | yes | File must end with `}` and no trailing newline |
| [`no_zero_numeric_default`](#no_zero_numeric_default) | opt-in | warning | yes | Numeric defaults of `0` must be omitted |
| [`quote_negative_numeric_default`](#quote_negative_numeric_default) | opt-in | warning | yes | Negative numeric defaults must be quoted |
| [`separator_indentation`](#separator_indentation) | opt-in | warning | yes | Whitespace-only lines use the enclosing block opener's indent; empty lines in `"""` strings use the opener's indent plus 2 |
| [`statement_spacing`](#statement_spacing) | opt-in | warning | yes | Blank lines between sibling statements only after a multi-line statement or next to a comment |
| [`tags_placement`](#tags_placement) | opt-in | warning | yes | `tags` sits immediately before the first of `llm`, `tools`, `test`, `cache`, `external_access`, `history`, or `guid`, and before `actions` on `mcp_server_trigger`, with Xano blank-line rules |
| [`transaction_boundaries`](#transaction_boundaries) | opt-in | error | no | `lock = true` and `db.transaction` sit at the right boundary; caller-transaction callees are not run outside one |
| [`transaction_locks`](#transaction_locks) | opt-in | error | no | A single read whose value feeds a later write of that table, or a list read whose rows drive per-row writes, must be locked in the write's `db.transaction`; locked lists sort by `id` ascending |
| [`transaction_stale_reads`](#transaction_stale_reads) | opt-in | warning | no | A write inside `db.transaction` must not rely on a read of that table from outside it |
| [`unfence_assignment_values`](#unfence_assignment_values) | opt-in | warning | yes | Fenced assignment whose one-line form is under 64 UTF-8 bytes, except a `0` followed by another key |
| [`unquote_bare_test_names`](#unquote_bare_test_names) | opt-in | warning | yes | Quoted `test` names and top-level `mock` keys with no spaces must be unquoted |
| [`unquote_enum_defaults`](#unquote_enum_defaults) | opt-in | warning | yes | Quoted enum defaults that are bare identifiers must be unquoted |
| [`wrap_assignment_arrays`](#wrap_assignment_arrays) | opt-in | warning | yes | Assignment string arrays wrap when compact JSON length reaches 64 |
| [`wrap_assignment_objects`](#wrap_assignment_objects) | opt-in | warning | yes | `input`/`value`/`data`/`response`/`mock` objects wrap when JSON width reaches 64 |
| [`wrap_enum_values`](#wrap_enum_values) | opt-in | warning | yes | Enum `values` arrays wrap when compact JSON length reaches 64 |
| [`wrap_index_entries`](#wrap_index_entries) | opt-in | warning | yes | Table `index` entries and their `field` arrays wrap at constant JSON width 64 |
| [`wrap_piped_values`](#wrap_piped_values) | opt-in | warning | yes | Assignment filter pipelines wrap at pipe length 34 or 3+ filters; a grouped base stays inline |
| [`wrap_tags_values`](#wrap_tags_values) | opt-in | warning | yes | Declaration `tags` arrays wrap when compact JSON length reaches 64 |
| [`zero_object_literal_layout`](#zero_object_literal_layout) | opt-in | error | yes | `var` / `var.update` / `expect` `value` object that Xano will fence because a `0` is followed by another key |

List the same catalog from the CLI with `xanoscriptlint rules`.

## align_object_colons

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano realigns `key: value` colons on push so siblings in the same `{ ... }` share one column, immediately after the longest name in that block. The pulled file is canonical; local misalignment is push/pull churn.

The rule covers assignment objects Xano realigns on push — `input = {`, `mock = {`, `data = {`, `response = {`, `return {` — and nested `{ ... }` values inside those. Each `{ ... }` aligns independently. Quoted keys count their quotes toward name length. Anonymous objects in arrays (`value = [{ ... }]`) are left as-is; Xano does not rewrite those.

```xs
input = {
  user_id   : $input.user_id
  award_uuid: $input.award_uuid
}

mock = {
  "checkout short"                : {id: 1}
  "checkout longest_scenario_name": {id: 2}
}
```

Own-line entries pad so every colon sits immediately after the longest name. Inline pairs (`{id: 1, name: "x"}`) stay compact: no pad before the colon. Exactly one space follows each colon. Text after that space is left unchanged, including multiline and triple-backtick values.

Content inside triple-backtick fences and `"""` strings is ignored, so prompt bodies and fenced JSON are not rewritten. Blocks that are not colon-object assignments (`throw { name = ... }`, `var $x { value = ... }`, `input { uuid id }` declarations, and `{ ... }` array elements) are skipped.

Auto-fixable with `--fix`: spaces before the colon are inserted or removed until the colons line up, and extra spaces after the colon collapse to one.

## collapse_assignment_values

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano collapses an assignment's object or array onto one line when the stored form is shorter than 64. For `input`, `value`, `data`, `response`, and `mock` objects (not `expect.*`), that measure is the PHP `json_encode` length of the stored value. Each object value is stored as its expression text, so a string literal is encoded twice, `/` becomes `\/`, and non-ASCII characters become `\uXXXX`. Indent is ignored. The rule collapses when an upper encoding of that JSON is below 64. Nested containers are less exact (nested keys quoted or not, nested scalars encoded once or twice); the rule acts only when that upper bound is under the cutoff, which leaves ambiguous nested objects alone.

Other assignments — `return`, `sort`, `db.query` `return`, arrays — still use the reconstructed line's UTF-8 byte length: indent, the `name =` or `return` prefix, and the inline value. A wrapped value that already fills 64 or more stays wrapped. Multi-byte characters count as more than one on that path: `{Authorization: "••••••••••••"}` is 31 characters and 55 bytes, while six spaces of indent plus `value = {Authorization: "••••••••••••"}` is 69 bytes, so a wrapped form of an out-of-scope owner stays wrapped.

Long one-liners of in-scope objects are expanded by [`wrap_assignment_objects`](#wrap_assignment_objects). String-only assignment arrays are expanded by [`wrap_assignment_arrays`](#wrap_assignment_arrays). Nested containers inside a collapsed value stay inline. Enum `values` arrays are owned by [`wrap_enum_values`](#wrap_enum_values). Declaration `tags` arrays are owned by [`wrap_tags_values`](#wrap_tags_values). Table `index` entries are owned by [`wrap_index_entries`](#wrap_index_entries). A container followed by a filter pipe (`value = [...]|join:"/"`) is skipped, because Xano does not reformat those.

```xs
input = {event_type: "manual", unit: "sets", delta: 3}

input = {
  event_type: "manual"
  unit      : "repetitions"
  delta     : 5
}
```

Auto-fixable with `--fix`: the wrapped block is rewritten as `name = {k: v, k2: v2}` (or `[a, b]`), preserving any trailing text after the closer.

Blocks that do not parse as colon-objects or arrays (comments inside, fences, `throw { name = ... }`, tabs) are skipped.

Override the cutoff with `wrap_at` (a positive integer, default 64):

```yaml
collapse_assignment_values:
  wrap_at: 64
```

## empty_function_run

Xano's CLI can wipe a callee string to `function.run ""` on pull/push. This rule flags empty double- or single-quoted names.

```xs
function.run ""
function.run ''
```

Comment lines are ignored.

## fence_multiline_values

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano wraps multiline object and array values in `mock` and `input` blocks in a triple-backtick fence on push. Single-line values (`null`, numbers, strings, inline `{...}` / `[...]`) stay unfenced. An unfenced multiline value, or a fence whose body is exactly one nonblank line, is push/pull churn.

````xs
input = {
  items: ```
    [
      {id: 8}
    ]
    ```
  source: {localized: {en_US: {title: "Live"}}}
}

mock = {
  "checkout applies gift wrap": ```
    {
      issued: []
    }
    ```
  "checkout lists open carts": ```
    [
      {id: 8}
    ]
    ```
  "checkout empty": []
}
````

Only top-level entries of `mock = { ... }` and `input = { ... }` are checked, including `function.run` mocks when unfencing. Nested properties inside an already-fenced value, and multiline objects in other contexts (`data`, `join`, `value`), are ignored because Xano does not fence those. Filter-argument fences (`|push:`) are left alone. Assignment fences whose body is an object or array are owned by [`unfence_assignment_values`](#unfence_assignment_values).

A fence whose body is exactly one nonblank line is unfenced onto the key line. Multi-line bodies stay fenced even when they would be short if flattened; Xano unfences but does not collapse. An empty body, or a body that is only a comment, is left fenced.

`function.run` mock values stay compact on the fence-insertion side. Xano CLI push accepts `{queued: []}` on those mocks and can reject a fenced rewrite, especially if `mock` loses indent relative to `input`. The rule does not wrap those values. It does flag two consecutive fence openers (keys must not share one fence body) and a `mock` that is not indented with its `input` sibling inside `function.run`.

Auto-fixable with `--fix`: an eligible multiline value is wrapped in a fence, the opening `{` or `[` moves onto the next line, and the body is indented two spaces relative to the key. A one-line fence body is moved onto the key line and the fence is removed. Values that are not a bare `{` or `[` on the key line are reported but not rewritten. An outdented `function.run` `mock` is re-indented to match `input`. Consecutive fence openers are reported and left untouched.

## guid_placement

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

When `guid` is present, Xano places it as the last property of the top-level construct. Presence itself is not required: a file that has not yet been pushed and pulled from Xano has no `guid`, and that is valid for this rule.

The blank line is decided by the previous statement, not the key name. Comments immediately above `guid` are skipped so the predecessor is the last real statement: Xano moves those comments to the file header on push. Exactly one blank line above `guid` when that statement is a bare `}` or `]`. No blank line otherwise.

```xs
response = $result
guid = "..."
```

```xs
  }

  guid = "..."
```

Observed flush predecessors (no blank) include single-line `response = $var`, single-line `tags = [...]`, `swagger = {token: ...}` in an `api_group`, single-line `tools = [...]` in an agent, `schedule = [...]`, `actions = {...}`, single-line `index = [...]`, a `|set:` pipeline tail, and a closing triple-backtick fence.

Observed blank-line predecessors include a `}` that closes `test`, a multiline `response` / `stack` / `cache`, and a `]` that closes a multiline `index`, `tools`, or `tags` array.

A multiline `tags` array is rewritten by [`wrap_tags_values`](#wrap_tags_values) and placed by [`tags_placement`](#tags_placement). When `tags` ends on its own `]`, this rule still requires a blank line above `guid`.

Auto-fixable with `--fix`: a missing blank line is inserted, a forbidden blank line is removed, and extra blank lines collapse to one.

## indentation

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano rewrites indentation on push. Two spaces per unclosed `{`, `[`, or `(`. A run of openers on the same line, separated only by spaces or tabs, counts as one level, so `foreach ([` and `value = ({` indent their contents two spaces, and `]) {` / `})` sit with the opener. Code between openers still stacks. A line that starts with `}`, `]`, or `)` dedents once per non-neutral closer in that leading run. The pulled file is canonical; a local indent that does not match is push/pull churn. Wrapping a stack into `db.transaction` without indenting the body is the usual miss.

```xs
    db.transaction {
      stack {
        db.add widget {
          data = {id: $id}
        }
      }
    }
```

```xs
    foreach ([
      "direction"
      "classification"
    ]) {
      each as $key {
```

A wrapped filter pipeline is the exception. Continuation lines whose first token is `|` (not `||`) sit at the chain opener's indent plus two, not at the brace depth of the line. The opener may itself open a parenthesis, so the continuation is not "one level deeper than the current depth":

```xs
    foreach ($declared
      |get:"tracker_uuids"
      |first_notnull:[]) {
      each as $uuid {
```

A nested `|name:(…)` group needs no extra rule. The parenthesis already adds a level, so the inner filters sit two spaces past the outer filter. A blank line between filters does not end the chain; the next `|filter` stays at the same indent. When the opener opens more than one group, the chain's extra indent ends once those groups close, including when the next line is shallower than the first continuation.

A nested object whose longest key is longer than the enclosing object's longest key does not take a level of its own. Its entries stay at the enclosing entries' indent, and its `}` sits with the enclosing object's `{`. Quoted keys count their quotes. `join` entries, whose names are longer than `table` / `type` / `where`, and a nested object whose keys are all shorter, still indent one more level.

```xs
      data = {
        job_uuid: $job_uuid
        job_type: "generate_round_coaching"
        status  : "pending"
        user_id : $auth.id
        input   : {
        round_uuid   : $round_uuid
        sync_inbox_id: $inbox.id
        model        : $model
      }
      }
```

A block fence, one whose opening triple-backtick is the last thing on its line and whose closing line is just the triple-backtick, is indented. The least-indented nonblank body line and the closing fence sit at the opener's indent plus two, and every deeper line keeps its offset from that least indent. Xano strips that much on push, so a body that sits further left is flattened and the nesting is lost. A fence opened on a `|filter` nested inside a `(...)` group of an outer chain is the exception: its body and closer sit at the opener's own indent, because the chain already supplied the extra two spaces. Whitespace-only lines in the body stay as they are. Suppressing `indentation` on the opener or on any body or closer line leaves that whole fence unmoved, so the rest of the fence is not rewritten around a line that stays put.

A fence with code on the same line as its opener or closer, and a `"""` string, are not indented on their own. When the line that opens one is mis-indented, auto-fix shifts the nonblank body lines, including the closer, by the same amount, so the relative indent inside the literal is preserved. If that shift would move any nonblank body line past column 0, that opener is left unchanged.

The rule reports nothing when the file is not safe to re-indent: braces, brackets, or parentheses do not balance, a fence or `"""` string is unterminated, or any line's indentation contains a tab.

Auto-fixable with `--fix`. [`separator_indentation`](#separator_indentation) owns whitespace-only lines. This rule runs first, so later rules that derive indent from the line they rewrite see the corrected columns.

## lock_placement

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano places `lock` in a canonical slot on push. In `db.get`, it sits immediately after `field_value`. In `db.query`, it is the first member. A missing `lock` is allowed. `lock` inside an object literal, or on any other statement, is ignored.

```xs
    db.get seat_reservation {
      field_name = "seat_code"
      field_value = "absent"
      lock = true
      output = ["id", "seat_code", "hold_count"]
    } as $missing
```

```xs
    db.query ticket_batch {
      lock = true
      where = $db.ticket_batch.batch_ref in $list_refs
      sort = {id: "asc"}
      return = {type: "list"}
      output = ["id", "batch_ref", "hold_count"]
    } as $locked_rows
```

A `db.get` with no `field_value`, a multi-line `lock` value, or two `lock` members in the same statement is left alone.

Auto-fixable with `--fix`: `lock` is moved to that slot. Comment lines attached directly above it (no blank line between) move with it, except region `disable` / `enable` and `disable:previous`, which stay so they still apply to the original span. Sibling members, including wrapped `where`, `output`, and `mock`, stay in place.

## no_empty_expect_throw

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is error.

`expect.to_throw` with `exception = ""`, or with no `exception` at all, passes on any error. Pin `exception` to the `name` of a named `throw`, or to the exact `error` string of a `precondition`.

```xs
expect.to_throw { exception = "" }
expect.to_throw {}
expect.to_throw

expect.to_throw {
  exception = "not_found"
}
```

The multi-line form with `exception = ""`, or with no `exception` property, is also flagged.

There is no auto-fix: the expected exception is the test's contract.

A genuinely dynamic message can be allowed with a per-line suppress:

```xs
// xanoscriptlint:disable:next no_empty_expect_throw
expect.to_throw {
  exception = ""
}
```

Comment lines, the bodies of `"""` strings and triple-backtick fences, and a non-empty `exception` (`"not_found"`, `$error`, an expression) are ignored. A block that has other properties but no `exception` is still flagged.

## no_equal_true_condition

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano strips `$path == true` from `if (...)` and `elseif (...)` conditions on push, leaving the path alone. `== false` and `!= true` are kept.

The comparison must be a plain `$` path, bounded by `(`, `&&`, `||`, or `)`. `===`, a `!` prefix, a filter on the path (`$row.flag|is_bool == true`), `where` / `value =` expressions, and bodies of `"""` strings or triple-backtick fences (JavaScript lambdas) are left alone.

```xs
if ($row.is_active == true) {
  var $ok {
    value = 1
  }
}

if ($row.is_active) {
  var $ok {
    value = 1
  }
}
```

Auto-fixable with `--fix`: `== true` and the space before it are dropped, so `if ($row.is_active == true)` becomes `if ($row.is_active)`.

## no_expect_equal_null

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is error.

`expect.to_equal` / `expect.to_not_equal` with `value = null` is more verbose than a dedicated assertion and does not name the intent. Prefer `expect.to_not_be_defined` or `expect.to_be_defined`. Use `expect.to_be_null` or `expect.to_not_be_null` when the key must be present.

docs.xano.com describes `to_not_be_defined` as passing when a value is null or undefined, and `to_be_defined` as passing when a value exists and is not null/undefined. `to_be_null` requires the value to be null; `to_not_be_null` requires it not to be.

```xs
expect.to_equal ($response.coupon_code) {
  value = null
}

expect.to_not_be_defined ($response.coupon_code)
expect.to_be_null ($response.coupon_code)
```

```xs
expect.to_not_equal ($response.shipped_at) {
  value = null
}

expect.to_be_defined ($response.shipped_at)
expect.to_not_be_null ($response.shipped_at)
```

The one-line form `expect.to_equal ($response.coupon_code) { value = null }` is also flagged. Any argument is accepted, including workflow-test variables such as `$endpoint1.order_id`.

There is no auto-fix: the dedicated assertion depends on whether the key must be present.

Comment lines, the bodies of `"""` strings and triple-backtick fences, non-null expected values (`"null"`, `0`, `false`, `$x`, `null|...`), and a block with extra properties are ignored.

## no_null_response

`response = null` is not allowed; use an empty object instead. Off by default; enable with `opt_in_rules` or `--opt-in`.

```yaml
opt_in_rules:
  - no_null_response
```

```xs
response = null
```

Auto-fixable with `--fix`: `response = null` becomes `response = {}`. Comment lines, `$response = null`, and the text inside string literals are ignored.

## no_reserved_var

Xano's language server blacklists these names for user-defined variables: `$auth`, `$db`, `$env`, `$error`, `$input`, `$output`, `$response`, `$this`, `$toolset`, `$var`. Declaring any of them via `var`, `var.update`, `as`, or `each as` is flagged. Reads such as `$auth.id` are left alone. Comment lines and the bodies of `"""` strings and triple-backtick fences are ignored.

On by default. Default severity is error. There is no auto-fix.

```xs
var $auth {
  value = 1
}
db.query "user" {
} as $output
foreach ($items) {
  each as $this {
  }
}
```

Xano's published essentials list is not the source of truth here (`$result` and `$index` are not reserved; `$var`, `$error`, and `$toolset` are). This rule follows the language server.

`no_var_response` is a deprecated alias for this rule. It still works in `opt_in_rules`, per-rule option keys, and suppression comments.

## no_trailing_comments

On push, Xano moves a `//` that sits immediately before the file's closing `}` to the file header, appending it to any existing header comments. The comment's original context is lost.

`guid` is backend-managed metadata that Xano does not show in its source editor, so a comment above `guid` (or after `guid` still inside the body) is the same shape. Nested comments — last line inside `stack {` or a `conditional` / `try` body — are left alone; those survive push.

```xs
  response = $ok
  // leftover — flagged
  guid = "..."
}
```

```xs
  response = $ok
  // leftover — flagged
}
```

```xs
  stack {
    // nested — not flagged
  }

  response = $ok
  guid = "..."
}
```

A comment after the closing `}` is invalid XanoScript (`expecting EOF`). Xano's CLI still pushes it and pull relocates it to the header; this rule reports that shape with a distinct message.

`guid_placement --fix` may insert or remove the blank line above `guid` while leaving the comment in place. Moving the comment is left to the developer; this rule has no auto-fix.

A `// xanoscriptlint:` directive in the tail is still a comment. Xano will move it to the header like any other. Suppress this rule with a file-header or region `disable`, not a tail `disable:next`.

Default severity is warning.

## no_trailing_newline

On by default. Default severity is warning.

Xano pull strips trailing newlines and treats their absence as canonical. A lintable file must end with `}` as the last character — no `\n` after it.

Auto-fixable with `--fix`: trailing whitespace after the closing `}` is stripped. Files that do not end with `}` after that trim remain a reported violation.

## no_zero_numeric_default

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano strips an explicit default of `0` from `int` and `decimal` declarations on push. The pulled file omits the default, so a local `=0` is push/pull churn. Nullable and array forms are included (`int?`, `decimal?`, `int[]`).

```xs
int retry_count?=0
decimal offset?=0.0
```

Bare zeros (`0`, `0.0`, `.0`, `-0`, `+0`) and quoted zeros (`"0"`, `'0'`) are flagged. Non-zero defaults, and `filters=min:0` on the same line, are left alone.

Auto-fixable with `--fix`: `int retry_count?=0` becomes `int retry_count?` and `decimal offset?=0.0` becomes `decimal offset?`. The optional marker stays; only the zero default is removed. A trailing `filters=` clause or metadata block is preserved.

## quote_negative_numeric_default

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano quotes a negative `int` or `decimal` default on push. An unquoted `-1` becomes `"-1"`.

```xs
int quantity?=-1
decimal drift?=-2.5
```

Already-quoted negatives are canonical. A negative zero (`-0`) is owned by `no_zero_numeric_default`, which omits the default instead of quoting it.

Auto-fixable with `--fix`: the unquoted negative is wrapped in double quotes. Spacing around `=` and any trailing `filters=` clause or metadata block are preserved.

## separator_indentation

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano does not leave a truly empty line between statements inside a block. A whitespace-only line carries the indent of the enclosing block's opener: two spaces inside `stack {`, six inside a nested `if {`, and none at the top level of the file. The pulled file is canonical; an empty line where Xano stores spaces (or spaces where Xano stores an empty line) is push/pull churn.

```xs
  stack {
    var $ok {
      value = 1
    }
  
    var $next {
      value = 2
    }
  }
```

The line between the two `var` blocks is two spaces, the same indent as `stack`. A line between top-level members such as `input` and `stack` is empty. Inside a nested object that stays at its parent's indent, the whitespace line matches that object's opener line, not the dedented `}`.

This rule only rewrites lines that are already whitespace-only. Inserting and removing blank lines stays with [`guid_placement`](#guid_placement), [`tags_placement`](#tags_placement), [`statement_spacing`](#statement_spacing), and [`wrap_enum_values`](#wrap_enum_values).

An empty line inside a `"""` string is set to the opener line's indent plus 2, which is how Xano writes the body. Existing whitespace-only lines inside `"""` strings keep their width, because JavaScript `code` bodies keep wider ones. Backtick fence bodies are left alone.

```xs
    system_prompt: """
      Translate the field.
      
      Return only the text.
      """
```

The blank between those sentences is six spaces when the opener is at indent 4. [`indentation`](#indentation) still shifts a `"""` or fence body with its opener.

The same bail conditions as [`indentation`](#indentation) apply: an unbalanced file, an unterminated fence or `"""` string, or a tab in any line's indentation is not rewritten.

Auto-fixable with `--fix`. This rule runs last, so it normalizes separator widths after other rules have moved lines.

## statement_spacing

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Between two sibling statements, Xano keeps a blank line only when the previous statement spans more than one line, or when a `//` comment sits in the gap or directly above the previous statement. Any other blank is removed on push. This rule removes those blanks. It does not insert a missing blank after a multi-line statement.

```xs
input {
  int id
  text name
}

stack {
  function.run "Orders/lookup" as $order
  var $known {
    value = false
  }
}
```

A comment keeps the blank on either side:

```xs
input {
  int id

  // owner of the open cart
  int? owner_id?
}
```

Scope is `input {`, `schema {`, and `stack {` when that block is a direct member of the top-level construct, plus every non-literal block nested inside those. That covers control-flow bodies, statement bodies such as `db.query` and `var`, a `db.transaction`'s nested `stack`, and a `schema {` nested in an `object` input. `test` bodies, other top-level members, and the lines around `tags` and `guid` are left alone.

Skipped entirely: colon-object and array literal contents, triple-backtick fences, `"""` strings, blanks after a block opener, and blanks before a block closer. A statement is multi-line when its last code line is not its first, including a wrapped filter pipeline, so the blank after it stays. An unbalanced file, a mismatched closer, or an unterminated fence, `"""` string, or quote is not rewritten.

Auto-fixable with `--fix`: every blank in a forbidden gap is deleted. The rule runs after the wrap and collapse rules and before [`separator_indentation`](#separator_indentation).

## tags_placement

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano places a declaration's `tags = [...]` immediately before the first of `llm`, `tools`, `test`, `cache`, `external_access`, `history`, or `guid`. On `mcp_server_trigger`, `actions` is also an anchor, so `tags` sits above `actions` when both are present. Other object types, including `table_trigger`, keep `actions` out of that set. Everything else in the body — `canonical`, `response`, `input`, `stack`, `schema` — stays above `tags`. A missing `tags` is allowed.

Blank lines follow the predecessor and the form of the array. Exactly one blank line above `tags` when the previous statement is a bare `}` or `]`. No blank line above otherwise. Exactly one blank line below `tags` when a following member exists and the array is wrapped, or when that member is a `test` block. No blank line below when a single-line `tags` is followed by `guid`, `llm`, `tools`, `cache`, `external_access`, `history`, or `mcp_server_trigger` `actions`, or when `tags` is the last member of the declaration.

```xs
  canonical = "wDft"
  tags = ["domain:widgets", "surface:ai_agent", "concern:generative"]
  llm = {
    type: "openai"
  }
```

```xs
  response = $result
  tags = ["domain:widgets"]

  test lower_stronger {
    input = {ok: true}
  }

  guid = "g1"
```

```xs
  response = $ledger
  tags = [
    "domain:practice"
    "surface:ai_tool"
    "pipeline:widget_session_proposer"
  ]

  guid = "g1"
```

```xs
  response = $result
  tags = ["domain:platform", "surface:admin", "concern:security"]
  external_access = false
  guid = "g1"
```

```xs
  response = $page
  tags = ["domain:cms", "surface:catalog"]
  history = false
  guid = "g1"
```

```xs
  response = {greeting: $greeting}
  tags = ["books", "demo"]
  actions = {connection: true}
  guid = "example-guid-1"
```

The wrapped vs inline form is owned by [`wrap_tags_values`](#wrap_tags_values). This rule only moves the block and normalizes the surrounding blanks. Comments immediately above an anchor stay with that anchor.

Auto-fixable with `--fix`: `tags` is moved to the slot above the first anchor (or to the end of the declaration when there is no anchor), a missing blank is inserted, a forbidden blank is removed, and extra blanks collapse to one.

## transaction_boundaries

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is error. There is no auto-fix.

Flags a `lock = true` on `db.get` / `db.query` outside any `db.transaction`, a `db.transaction` nested inside another, a `function.run` of a callee that opens its own `db.transaction` while already inside one, a caller-transaction file that opens `db.transaction`, and a `function.run` of a caller-transaction callee from outside a transaction.

Mark files that run inside the caller's transaction with top-level `caller_transaction` globs in `.xanoscriptlint.yml`. Those files skip the `lock = true` outside-transaction check. They must not open `db.transaction` themselves. A `function.run` of one of those files from a non-caller-transaction file must sit inside `db.transaction`.

Callee checks look up the function by the `function.run "Name"` string and inspect that function's file. The lookup is one hop, not transitive. Xano resolves that name globally, so two files that declare the same function name are flagged and callee checks skip that name. Statements inside `test` blocks are ignored. `lock = true` and `db.transaction` inside comments, strings, or fenced mocks are ignored.

```xs
    db.transaction {
      stack {
        db.get wallet {
          field_name = "id"
          field_value = $input.id
          lock = true
        } as $fresh

        function.run "Wallet/apply_debit" {
          input = {id: $fresh.id}
        } as $debited
      }
    }
```

Intentional exceptions use `xanoscriptlint:disable` comments. The violation for a bad `function.run` sits on that line in the calling file.

## transaction_locks

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is error. There is no auto-fix.

Finds reads whose values feed a later write of the same table without a row lock that protects them. It checks two shapes: a single-row read whose value reaches a write's `data`, and a list query whose rows drive per-row writes.

A read counts as locked when it has `lock = true` and sits in a transaction, or when it omits `lock = true` but is keyed by a row its transaction already holds (see [Held keys](#held-keys)). A statement is in a transaction when it is lexically inside `db.transaction { stack { ... } }`, or when its file matches a `caller_transaction` glob, in which case every statement in the file shares one transaction. `lock = true` outside any transaction locks nothing, so the rule treats that read as unlocked.

### Taint

A variable is tainted by an unlocked read when its value derives from that read. Taint follows:

- `var $x { value = ... }` and `var.update $x { value = ... }` whose expression references a tainted variable or one of its fields, including inside filters (`|set:`, `|merge:`, `|filter:`, and so on), ternaries, and `~`
- chains of any length, and assignments inside `conditional`, `foreach`, and other nested blocks
- the `each as $item` variable of a `foreach` over a tainted value
- an unlocked `db.get` or `db.query` whose `field_value` or `where` references a tainted value, whatever table it reads

A locked read produces a variable that is clean only inside the `db.transaction` that took the lock, even when its `field_value` or `where` uses tainted data. When that transaction closes, including through `return`, `throw`, `continue`, or `break`, the lock is released: the variable and everything derived from it become tainted by the locked read, and the held keys from that transaction stop applying (see [Locked reads in another transaction](#locked-reads-in-another-transaction)). A caller-transaction file is one transaction, so its locked reads never expire. When the match passes through variables, the message names each one in order from the read to the write, for example `via $balance -> $next_balance`.

Taint is flow-sensitive. `var $x`, `var.update $x`, a read's `as $x`, and a write's `as $x` replace `$x`'s taint with the taint of the new value (for a write, the taint of its `data`), so overwriting `$x` with a clean value clears it from that statement onward. `var.update $x.field` changes one field only, so it adds the new value's taint to `$x` and keeps what `$x` already had. After a `conditional` or `switch`, a variable is tainted if any branch, including falling through with no matching branch, can leave it tainted. In a `foreach`, `for`, or `while` body, a variable is tainted at the top of the body if it is tainted on entry, at the end of the body, or at a `continue`. A `break` leaves the loop without reaching the back edge. Code after `throw` or `return` is unreachable and contributes nothing. In `try_catch`, `catch` starts from the state before every statement in `try`, since any of them can throw, and the paths through `try` and `catch` merge after the block. `finally` is checked on every path that reaches it, including `return`, `throw`, `continue`, `break`, and uncaught errors. Those exits continue after `finally` completes, unless `finally` itself exits. Loops that have not settled after 64 passes over the body are widened: every variable carries every taint seen so far, and no keys are held.

For the list shape, rows must reach the write through a `foreach` item. The write then counts as per-row when it sits inside that `foreach` or any loop around it, wherever the list query sits.

### Held keys

Within one `db.transaction`, or one caller-transaction file, a locked read of table T marks the row it locked as held. A held key for T is:

- the `field_value` of a `lock = true` `db.get T` with `field_name = "id"`
- `X` in a `lock = true` single `db.query T` whose `where` is `$db.T.id == X`. `X` is one operand, so `$db.T.id == 1` and `$db.T.id == $input.id |to_int` count, but `$db.T.id == $a || $db.T.id == $b` does not
- `$v.id`, where `$v` holds the result of a locked read of T, including a variable assigned `$v` exactly, or `$v` followed only by `|set:` of fields other than `id`, and each `each as` item of a locked list query that passes the sort check

Keys match by identical expression text. A held key applies only after the locked read, inside the same transaction scope, and only when every path to the use holds it. Reassigning a variable drops the keys that mention it. That includes any statement whose `as $x` rebinds it, such as a one-line `function.run`, and `var.update $x.id`, but not `var.update $x.other`. A key that reads a field through `|get:` or `|get_ifnotnull:` is dropped when that field changes, and kept when a different field changes. `$x|get:"id"` is the same key as `$x.id`. A locked read whose `field_value` or `where` mentions its own `as` variable does not hold that key, because the variable changes when the read completes. A key locked in a `foreach` body applies to later statements in that same iteration.

An unlocked `db.get` or single `db.query` of T keyed by a held key for T counts as a locked read, so its result is clean. A `db.edit` or `db.patch` on T with `field_name = "id"` whose `field_value` is a held key for T takes no taint from `field_value`, but its `data` is still checked. The exemption does not cover a locked list's sort finding: the list still takes its row locks in `sort` order. For the same reason, a locked re-read keyed by the list's rows passes the sort finding on to its result.

### Single reads

An unlocked `db.get`, or `db.query` with `return = {type: "single"}`, of table T whose taint reaches the `data` of a later `db.edit` / `db.patch` / `db.add_or_edit` on T is reported:

```text
unlocked read of wallet as $row is used in db.edit data on line 14 via $next_balance; add lock = true
```

Only `data` is scanned, either a `data = { ... }` block or a variable such as `data = $updates`, including any filters after it such as `|set:`. `field_value = $row.id`, `db.del`, and the write's `} as $var` do not count for this shape.

### List reads

A list `db.query` of table T (`return = {type: "list"}`, a `return` with `paging`, or no `return`) is reported when a later write to T runs inside a `foreach` over its result, or over a variable derived from it, and uses the loop item or a value derived from it in the `field_value` or `data` of `db.edit` / `db.patch` / `db.add_or_edit`. A list read that only drives `db.del` is not reported. When one list read drives both a delete and an edit or patch, it is reported at the first edit or patch.

```text
unlocked list read of wallet as $rows drives db.edit on line 20 via $row; add sort = {id: "asc"} and lock = true to the query
```

A locked list query locks every row it returns in `sort` order, and with `paging` it locks every row that matches `where`. Opposite-order lockers deadlock, so a locked list query is clean only when the first or only `sort` key is `id` ascending (`sort = {id: "asc"}` or `sort = {wallet.id: "asc"}`). A locked list with no `sort`, `id` descending, or another first key is reported:

```text
locked list read of wallet as $rows drives db.edit on line 20; sort by id ascending so locks follow the order other lockers use
```

Paging does not narrow the lock. An unlocked list whose items only key a locked `db.get`, with writes that use that locked row or its held key, is clean, because the locked read produces a clean variable.

### Locked reads in another transaction

A locked read whose value is used after its `db.transaction` closes is reported with the same rules as the unlocked shapes. A single read is reported when its value reaches the `data` of a later write to the same table, and a list query is reported when its rows drive a per-row write to the same table:

```text
locked read of wallet as $fresh in another transaction is used in db.edit data on line 30 via $balance; move the read into the db.transaction that holds the write
locked list read of wallet as $rows in another transaction drives db.edit on line 30 via $row; move the query into the db.transaction that holds the write
```

When the write is outside any transaction, the fix is `wrap the read and the write in one db.transaction` (single read). For a list query used by a `foreach` whose body opens the write's transaction, or whose write is outside any transaction, the fix is `wrap the query and the loop in one db.transaction, or re-read each row under lock for the write`. When the write's transaction already encloses that loop, the fix stays `move the query into the db.transaction that holds the write`. When a list query does not pass the sort check, its fix also asks you to sort the query by `id` ascending. Re-locking the row in the write's transaction is not enough by itself: the write's `data` must use that fresh read, or a value recomputed from it. A value saved before the original transaction closed, such as `$balance`, stays stale until you replace it.

A `foreach` whose body opens its own `db.transaction`, then reads with a lock and writes inside it, is clean, because the read and the write share that iteration's transaction. A value carried from one iteration into the next, such as a running total, crosses a transaction boundary and is reported. Because the read and the write sit in the same `db.transaction` block, the message names the earlier iteration instead:

```text
locked read of wallet as $fresh from an earlier loop iteration is used in db.edit data on line 30 via $total; re-read the row or recompute the value in the current iteration's db.transaction
locked list read of wallet as $rows from an earlier loop iteration drives db.edit on line 30 via $previous -> $old; re-read the rows or recompute the values in the current iteration's db.transaction
```

### Fix text

The fix depends on where the read and the write sit. The write's transaction is the innermost `db.transaction` around it.

| Write | Read | Single-read fix | List-read fix |
| --- | --- | --- | --- |
| In transaction T | In T | `add lock = true` | `add sort = {id: "asc"} and lock = true to the query` |
| In transaction T | Not in T | `move the read into the db.transaction that holds the write and add lock = true` | `move the query into the db.transaction that holds the write, sort it by id ascending, and add lock = true` |
| Not in a transaction | Any | `wrap the read and the write in one db.transaction and add lock = true` | `wrap the query and the writes in one db.transaction, sort the query by id ascending, and add lock = true` |

These are the fixes for unlocked reads. The fixes for locked reads used in another transaction are listed in that section.

Each read is reported once, on the read's line, and the message names the first offending write. A write to a different table never matches. The rule runs in every file, including caller-transaction files. Statements inside `test` blocks are ignored, as are `$var` mentions in comments, strings, and `"""` literals.

```xs
    db.transaction {
      stack {
        db.get wallet {
          field_name = "id"
          field_value = $input.id
          lock = true
        } as $fresh

        db.edit wallet {
          field_name = "id"
          field_value = $fresh.id
          data = {
            balance: $fresh.balance
          }
        } as $updated
      }
    }
```

## transaction_stale_reads

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning. There is no auto-fix.

A `db.edit` / `db.patch` / `db.del` / `db.add_or_edit` on table T inside `db.transaction` is flagged when the same unit read T outside any transaction and the transaction does not re-read T before the write. Reported once per transaction and table, at the write. Caller-transaction files are skipped. Statements inside `test` blocks are ignored.

```xs
    db.get inventory_item {
      field_name = "id"
      field_value = $input.id
    } as $item

    db.transaction {
      stack {
        db.get inventory_item {
          field_name = "id"
          field_value = $input.id
          lock = true
        } as $fresh

        db.edit inventory_item {
          field_name = "id"
          field_value = $input.id
          data = {
            name: $input.name
          }
        } as $updated
      }
    }
```

## unfence_assignment_values

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano unwraps a fenced assignment when the fence body is exactly one object or array and the one-line form — indent, the `name =` or `return` prefix, and the inline value — would be shorter than 64 UTF-8 bytes. A fenced value that already fills 64 or more bytes stays fenced. The pulled file is canonical; a locally fenced short literal is push/pull churn.

The threshold is the reconstructed line's UTF-8 byte length, not visible columns and not the number of entries. Key order is preserved. Per-line commas in the fence body are dropped. Nested containers inside the literal are inlined with the rest of the value. Wrapped (unfenced) assignment objects and arrays are owned by [`collapse_assignment_values`](#collapse_assignment_values). Mock and input *key* fences (`key:` followed by a fence) stay with [`fence_multiline_values`](#fence_multiline_values). Filter-argument fences (`|push:`, `|set:"k":`) are left alone.

````xs
value = {lead: false, next: 30, tail: "end"}

value = ```
  {
    lead: false
    next: 30
    tail: "end"
  }
  ```
````

Auto-fixable with `--fix`: the fence is rewritten as `name = {k: v, k2: v2}` (or `[a, b]`).

Bodies that do not parse as exactly one colon-object or array (ternaries, two literals, comments, scalars, nested fences, `"""` strings, tabs) are skipped. A fenced object with a literal `0` followed by another key is also left alone: that is the layout pull writes, and inlining it is push/pull churn. Rewrite those with [`zero_object_literal_layout`](#zero_object_literal_layout). A `0` that is the last key is unfenced. The opener must end its line, and the closer must sit alone on its own line; a closer followed by a pipe is left alone.

Override the cutoff with `wrap_at` (a positive integer, default 64). Keep it equal to `collapse_assignment_values.wrap_at`:

```yaml
unfence_assignment_values:
  wrap_at: 64
```

## unquote_bare_test_names

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano strips quotes from a `test` name when the name is a bare identifier — letters, digits, and underscores, starting with a letter or underscore. A name with a space, hyphen, or other punctuation stays quoted. The same rewrite applies independently to a top-level key in `mock = { ... }`; Xano does not require a `test` of that name.

```xs
test inventory_restock_applies {
  input = {id: 2}
}

test "catalog lists open shelves" {
  input = {id: 1}
}

mock = {
  "catalog lists open shelves": {id: 1}
  inventory_restock_applies   : {id: 2}
}
```

Quoted names that are already identifiers (`test "inventory_restock_applies"`, `"inventory_restock_applies":`) are push/pull churn. Nested keys inside a mock value, comment lines, and content inside triple-backtick fences or `"""` strings are left alone. `input`, `stack`, `response`, `test`, `mock`, `guid`, and `filters` stay quoted so unquoting cannot change how the line parses.

Auto-fixable with `--fix`: the quotes are dropped. Own-line mock keys keep their colon column (two spaces replace the quotes) so a later [`align_object_colons`](#align_object_colons) pass can re-align the block to the new longest name in one `--fix`.

## unquote_enum_defaults

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano strips quotes from an enum declaration default on push when the value is a bare identifier — letters, digits, and underscores, starting with a letter or underscore. A quoted `"standard"` becomes `standard`. The pulled file is canonical; a locally quoted identifier is push/pull churn.

```xs
enum shipping_speed?="standard" {
  values = ["standard", "express"]
}

enum content_type?="application/json" {
  values = ["application/json", "text/plain"]
}
```

A value that is not a bare identifier stays quoted. Unquoting `"application/json"` or `"next day"` is a parse error, so those defaults are left alone. `true`, `false`, and `null` stay quoted too, because unquoting them would turn the default into a boolean or null literal.

The declaration's opening `{` must be on the same line. Comment lines and the bodies of `"""` strings and triple-backtick fences are ignored.

Auto-fixable with `--fix`: the quotes are dropped. Spacing around `=` is preserved.

## wrap_assignment_arrays

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano wraps a string-only `name = [...]` array when the compact JSON form — `["a","b"]`, quotes and commas, no spaces — is 64 characters or longer. Shorter arrays stay on one line. Already-wrapped arrays are left as-is; collapsing belongs to [`collapse_assignment_values`](#collapse_assignment_values). The pulled file is canonical; a locally inline long array is push/pull churn.

The rule covers any assignment name except `tags` and `values`, which belong to [`wrap_tags_values`](#wrap_tags_values) and [`wrap_enum_values`](#wrap_enum_values). Typical owners are `output` and `value`. Arrays that are not exclusively quoted strings, arrays followed by a filter pipe, arrays that contain comments, and tab-indented arrays are left alone.

```xs
          output = ["id", "status"]

          output = [
            "itemsReceived"
            "curPage"
            "nextPage"
            "items.id"
            "items.content_uuid"
          ]

          mock = {empty: {id: 1}}
```

The wrapped form has no commas between items. Auto-fix writes items two spaces deeper than the key and puts `]` at the key's indent. When the next line is a sibling statement — not blank and not a closer (`}` or `} as $x`) — a whitespace-only separator is inserted after `]`, at the key's indent minus 2, matching [`separator_indentation`](#separator_indentation).

Keep `wrap_at` in sync with [`collapse_assignment_values`](#collapse_assignment_values). If this rule's cutoff is lower, that rule can fold the wrapped form back onto one line.

Override the cutoff with `wrap_at` (a positive integer, default 64):

```yaml
wrap_assignment_arrays:
  wrap_at: 64
```

## wrap_assignment_objects

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano wraps an `input`, `value`, `data`, `response`, or `mock` object when the PHP `json_encode` length of the stored value is 64 or more. Each value is stored as its expression text, so a string literal is encoded twice, `/` becomes `\/`, and non-ASCII characters become `\uXXXX`. Indent is ignored. The rule flags an inline object whose lower encoding bound is at least 64. Nested containers are less exact; when the lower bound is under the cutoff the object stays inline.

`expect.*` objects, `sort`, `db.query` `return`, piped values, tabs, comments, fences, and `var` / `var.update` objects owned by [`zero_object_literal_layout`](#zero_object_literal_layout) (a `0` followed by another key) are skipped. Already-wrapped objects are left to [`collapse_assignment_values`](#collapse_assignment_values).

```xs
input = {k: "short"}

input = {
  user_id: $record.user_id
  reason : "too_long_for_one_line"
}

mock = {ok: 1}
```

The wrapped form has no commas between entries. Auto-fix writes one entry per line at the opener's indent plus 2, aligns colons to the longest key, keeps nested values inline, and puts `}` at the opener's indent. When the next line is a sibling statement — not blank and not a closer (`}` or `} as $x`) — a whitespace-only separator is inserted after `}`, at the opener's indent minus 2, matching [`separator_indentation`](#separator_indentation).

Keep `wrap_at` in sync with [`collapse_assignment_values`](#collapse_assignment_values). If this rule's cutoff is lower, that rule can fold the wrapped form back onto one line.

Override the cutoff with `wrap_at` (a positive integer, default 64):

```yaml
wrap_assignment_objects:
  wrap_at: 64
```

## wrap_enum_values

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano wraps an enum `values` array when the compact JSON form — `["a","b"]`, quotes and commas, no spaces — is 64 characters or longer. Shorter arrays stay on one line. The pulled file is canonical; a locally inline long array (or a wrapped short array) is push/pull churn.

The threshold is the compact length, not the number of values. A six-value array can stay inline while a four-value array with longer strings wraps. Arrays that are not exclusively quoted strings, and arrays that contain comments, are left alone.

```xs
enum status {
  values = ["draft", "active"]
}

enum lane {
  values = [
    "northbound_express_lane"
    "southbound_express_lane"
    "local_collector_road"
  ]
}

// Allowed routes for this field
enum corridor {
  values = [
    "northbound_express_lane"
    "southbound_express_lane"
    "local_collector_road"
  ]

}
```

The wrapped form has no commas between items. Auto-fix writes items two spaces deeper than `values` and puts `]` at the `values` indent. A whitespace-only line (spaces, matching the enum `}`) sits before the closing brace only when a `//` comment is on the line directly above the enum. Already-wrapped arrays get that separator added or removed; a locally wrong separator is push/pull churn.

Override the cutoff with `wrap_at` (a positive integer, default 64):

```yaml
wrap_enum_values:
  wrap_at: 64
```

## wrap_index_entries

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano wraps a table `index = [...]` entry when the constant JSON form of that entry is 64 characters or longer, and collapses it when the form is shorter. Strings are encoded once (`{"type":"btree","field":[{"name":"id","op":"asc"}]}`). The `field` array inside a wrapped entry uses the same cutoff. `{name, op}` objects inside `field` stay inline.

```xs
index = [
  {type: "primary", field: [{name: "id"}]}
  {
    type : "btree|unique"
    field: [{name: "account_code", op: "asc"}]
  }
  {
    type : "btree"
    field: [
      {name: "created_at", op: "desc"}
      {name: "region_code", op: "asc"}
    ]
  }
]
```

The wrapped form has no commas between entries. Auto-fix rewrites the whole index item: `type` / `field` colons aligned to the longest key, and `field` items one per line when that array's JSON width is at least 64.

Override the cutoff with `wrap_at` (a positive integer, default 64):

```yaml
wrap_index_entries:
  wrap_at: 64
```

## wrap_piped_values

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano wraps an assignment's filter pipeline when the pipe portion — every top-level `|filter` segment, indentation and base excluded — is 34 UTF-8 bytes or longer, or when there are three or more top-level filters. Shorter one- and two-filter chains stay on one line. A grouped base (`(…)`, a non-empty `[…]` / `{…}`) stays on one line at any length and filter count; empty `{}` and `[]`, including whitespace-only `{ }` / `[ ]`, still wrap. The pulled file is canonical; a locally inline long chain (or a wrapped short chain, or a wrapped grouped-base chain) is push/pull churn.

The threshold is not the reconstructed line length used by [`collapse_assignment_values`](#collapse_assignment_values). A chain at deep indent can stay inline while a shorter line at shallow indent wraps, because only the `|…` bytes count. Multi-byte characters count as more than one: `|concat:"••••••••"` is 18 characters and 34 bytes, so it wraps.

```xs
value = {}|set:"id_course":$input.course_id

value = {}
  |set:"cart_uuid":$cart_uuid
  |set:"reason":$reject_reason

value = $cart
  |to_text
  |to_lower
  |trim

value = {value_awarded: 0}|set:"reward_id":$reward_id|set:"quantity":$quantity_stored
```

A filter of the form `|name:(<chain>)` applies the same rule to the inner chain:

```xs
value = []
  |push:($order.ts|concat:"xxxxxxxxxxxxxxxxxxxxxxx")
  |push:($order.ts
    |concat:"xxxxxxxxxxxxxxxxxxxxxxxx"
  )
```

The rule skips a chain whose expression contains `$$` outside strings (including a grouped-base chain that would otherwise collapse), whose base already spans multiple lines, or whose span includes a triple-backtick fence, `"""` block, backtick expression, trailing `//`, or a tab. `||` is not a filter.

Auto-fixable with `--fix`: an inline chain is rewritten with the base on the assignment line and one filter per continuation (statement indent + 2), and a wrapped chain below the threshold — or any wrapped grouped-base chain — collapses to one line.

Override the cutoffs with `wrap_at` and `filter_limit` (positive integers, defaults 34 and 3):

```yaml
wrap_piped_values:
  wrap_at: 34
  filter_limit: 3
```

## wrap_tags_values

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is warning.

Xano wraps a declaration `tags` array when the compact JSON form — `["a","b"]`, quotes and commas, no spaces — is 64 characters or longer. Shorter arrays stay on one line. The pulled file is canonical; a locally inline long array (or a wrapped short array) is push/pull churn.

The threshold is the compact length, not the number of tags. A three-tag array can stay inline while another three-tag array with longer strings wraps. Arrays that are not exclusively quoted strings, and arrays that contain comments, are left alone.

```xs
  tags = ["domain:widgets"]

  tags = [
    "domain:identity"
    "surface:ai_agent"
    "pipeline:widget_advisor"
    "concern:generative"
  ]
```

The wrapped form has no commas between items. Auto-fix writes items two spaces deeper than `tags` and puts `]` at the `tags` indent. Surrounding blank lines are owned by [`tags_placement`](#tags_placement); this rule only rewrites the array. [`collapse_assignment_values`](#collapse_assignment_values) does not collapse `tags`.

Override the cutoff with `wrap_at` (a positive integer, default 64):

```yaml
wrap_tags_values:
  wrap_at: 64
```

## zero_object_literal_layout

Off by default; enable with `opt_in_rules` or `--opt-in`. Default severity is error.

Xano evaluates a code-fenced object as expression text, not as a native object. When a top-level field is a numeric `0` (or `0.0`, which Xano rewrites to `0`) followed by another field, the fenced value drops keys: `{lead: 0, next: 30, tail: "end"}` becomes `{lead: null, tail: "end"}`. Xano also *creates* that fence. A multiline `value = {…}` whose top-level fields include a `0` followed by another field is stored fenced on push. For `var` / `var.update`, a one-line object whose stored JSON width is 64 or more is rewritten to a native multiline object on push writeback, then fenced on the next push; under JSON width 64 it stays one line. Source line length is not that cutoff: a one-line object can be under 64 UTF-8 bytes and still wrap when JSON width is 64 or more. For `expect.*`, the wrap/fence threshold is reconstructed line length (indent + `value =` + inline object), not JSON width. `|set:` of a literal `0` writes the field correctly.

The rule flags a `value =` assignment inside `var`, `var.update`, or `expect.<matcher>` when:

- the value is a triple-backtick fence whose body is an object (first non-blank character is `{`), whether or not it contains a `0`
- or the value is a native object whose top-level fields include a `0` / `0.0` followed by another field, and the object is multiline or its stored form is 64 or longer. `var` / `var.update` use the same JSON width as [`collapse_assignment_values`](#collapse_assignment_values) (PHP `json_encode` of expression text). `expect.*` still uses reconstructed line length (indent + `value =` + inline object)

Do not flag `mock =` or test `input =` (owned by [`fence_multiline_values`](#fence_multiline_values)), a fenced array or non-object expression, a native object whose only `0` is its last top-level field, a `0` inside a nested object, a one-line `var` / `var.update` object under JSON width 64, a one-line `expect.*` object whose reconstructed line is under 64 UTF-8 bytes, or `data =` / `response =` / `settings =` / any other owner.

```xs
var $result {
  value = {allowed: false, used: 0, limit: 30}|set:"window_seconds":600|set:"retry_after_seconds":0
}
```

Auto-fixable with `--fix` on `var` and `var.update` only. When the whole object's JSON width is under 64, it is inlined (the form that stays unfenced). Otherwise the value becomes a one-line seed of leading scalar / plain-variable fields that stays under 64, then a `|set:` chain for the rest in key order. List and object literals always go onto `|set:`. If a field that would move contains a filter, ternary, or operator, or its key contains a `.` (which `|set:` would treat as a nested path), the value is reported and left alone. A native object that contains comments is reported and left alone until the fixer can keep those comments. Already-quoted keys keep their original escapes. A fenced body that does not parse as an object is reported and left alone. The chain uses the layout [`wrap_piped_values`](#wrap_piped_values) produces, so a non-empty seed stays inline and an empty `{}` seed wraps when that rule would wrap. `expect.*` is reported only; an expect cannot take `|set:`.

## Team-specific rules

Do not expect house style (for example a `// Modified:` timestamp) as a built-in. Add a `custom_rules` entry in `.xanoscriptlint.yml`. See [configuration.md](configuration.md).
