import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { resolveConfig } from "../src/config.js";
import { lintFile, lintFiles } from "../src/lint.js";
import {
  ALIGNED_MOCK_ENTRIES,
  ALIGNED_MOCK_XS,
  CLEAN_XS,
  ENUM_V62,
  ENUM_V63,
  ENUM_V64,
  TAGS_V63,
  TAGS_V64,
  TAGS_SHORT,
  TAGS_AGENT,
  OUTPUT_V63,
  OUTPUT_V64,
  inlineTagsLine,
  wrappedTagsBlock,
  inlineOutputLine,
  wrappedOutputBlock,
  wrapDbQuery,
  inlineEnumDecl,
  wrappedEnumDecl,
  EMPTY_RUN_XS,
  FENCED_INPUT_ARRAY_XS,
  FENCED_INPUT_OBJECT_XS,
  FENCED_MULTILINE_ARRAY_XS,
  FENCED_MULTILINE_OBJECT_XS,
  INVALID_DOUBLE_OPENER_XS,
  INVALID_FUNCTION_RUN_OUTDENTED_MOCK_XS,
  MOCK_LONG_NAME,
  MOCK_SHORT_NAME,
  NONCANONICAL_MULTILINE_MOCK_XS,
  NEGATIVE_DEFAULT_FIXED_XS,
  NEGATIVE_DEFAULT_XS,
  ENUM_DEFAULT_FIXED_XS,
  ENUM_DEFAULT_XS,
  NULL_RESPONSE_XS,
  OVERPADDED_LONG_MOCK_XS,
  UNDERPADDED_MOCK_XS,
  UNFENCED_INPUT_ARRAY_XS,
  UNFENCED_INPUT_OBJECT_XS,
  UNFENCED_FUNCTION_RUN_MULTILINE_MOCK_XS,
  UNFENCED_MULTILINE_ARRAY_XS,
  UNFENCED_MULTILINE_OBJECT_ENTRIES,
  UNFENCED_MULTILINE_OBJECT_XS,
  VALID_FUNCTION_RUN_COMPACT_MOCK_XS,
  VALID_SIBLING_FENCES_XS,
  RESERVED_VAR_XS,
  ZERO_DEFAULT_FIXED_XS,
  ZERO_DEFAULT_XS,
  wrapInputDecls,
  wrapInputBlock,
  wrapMockBlock,
  wrapAssign,
  wrapReturn,
  wrapVarValue,
  fencedAssignObj,
  wrapTestBlocks,
  EXPECT_EQUAL_NULL_CLEAN_XS,
  EXPECT_EQUAL_NULL_COUNT_XS,
  EXPECT_EQUAL_NULL_NOT_EQUAL_XS,
  EXPECT_EQUAL_NULL_ONE_LINE_XS,
  EXPECT_EQUAL_NULL_WORKFLOW_XS,
  EXPECT_EQUAL_NULL_XS,
  EXPECT_THROW_BARE_XS,
  EXPECT_THROW_CLEAN_XS,
  EXPECT_THROW_EMPTY_BLOCK_XS,
  EXPECT_THROW_EMPTY_BRACES_XS,
  EXPECT_THROW_EMPTY_ONE_LINE_XS,
  EXPECT_THROW_EMPTY_WORKFLOW_XS,
  EXPECT_THROW_EMPTY_XS,
  BARE_TEST_NAME_XS,
  BARE_TEST_NAME_FIXED_XS,
  inlinePiped,
  wrappedPiped,
  inlineAssignObj,
  wrappedAssignObj,
  ASSIGN_LINE_62,
  ASSIGN_LINE_63,
  ASSIGN_LINE_64,
  JSON_PAD_63,
  JSON_PAD_64,
  jsonPadForWidth,
  PIPE_33,
  PIPE_34,
  PIPE_BYTES_33,
  PIPE_BYTES_34,
  ISSUED_ITEM_FILTERS,
  formattingOptInRules,
  INDENT_TRANSACTION_XS,
  INDENT_FLAT_NESTED_XS,
  INDENT_FLAT_NESTED_DEEP_XS,
  INDENT_FLAT_SEPARATOR_XS,
  INDENT_FLAT_SEPARATOR_SHALLOW_XS,
  INDENT_FOREACH_XS,
  INDENT_FOREACH_ARRAY_XS,
  INDENT_FOREACH_ARRAY_DEEP_XS,
  INDENT_GROUPED_OBJECT_XS,
  INDENT_GROUPED_OBJECT_DEEP_XS,
  INDENT_GROUPED_OBJECT_SHALLOW_SEP_XS,
  INDENT_NESTED_PARENS_XS,
  INDENT_NESTED_PARENS_SHALLOW_XS,
  INDENT_PIPE_BLANK_XS,
  INDENT_PIPE_BLANK_DEEP_XS,
  INDENT_CHAIN_GROUPS_XS,
  INDENT_CHAIN_GROUPS_BROKEN_XS,
  INDENT_FENCE_XS,
  INDENT_FENCE_OUTDENTED_XS,
  INDENT_TRIPLE_XS,
  INDENT_TRIPLE_SKIP_XS,
  INDENT_UNBALANCED_XS,
  INDENT_TAB_XS,
  SEPARATOR_XS,
} from "./support.js";

function config(overrides: Parameters<typeof resolveConfig>[0] = {}) {
  if (overrides.only_rules !== undefined) {
    return resolveConfig(overrides, "/tmp", null);
  }
  const extra = Array.isArray(overrides.opt_in_rules)
    ? overrides.opt_in_rules.filter((id): id is string => typeof id === "string")
    : [];
  return resolveConfig(
    { ...overrides, opt_in_rules: [...formattingOptInRules(), ...extra] },
    "/tmp",
    null,
  );
}

function guidHits(text: string, overrides: Parameters<typeof resolveConfig>[0] = {}) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "guid_placement",
  );
}

function lockHits(text: string, overrides: Parameters<typeof resolveConfig>[0] = {}) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "lock_placement",
  );
}

function tagsHits(text: string, overrides: Parameters<typeof resolveConfig>[0] = {}) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "tags_placement",
  );
}

function wrapTagsHits(text: string, overrides: Parameters<typeof resolveConfig>[0] = {}) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "wrap_tags_values",
  );
}

function wrapAssignArrayHits(
  text: string,
  overrides: Parameters<typeof resolveConfig>[0] = {},
) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "wrap_assignment_arrays",
  );
}

function unfenceHits(text: string, overrides: Parameters<typeof resolveConfig>[0] = {}) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "unfence_assignment_values",
  );
}

function trailingCommentHits(
  text: string,
  overrides: Parameters<typeof resolveConfig>[0] = {},
) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "no_trailing_comments",
  );
}

function indentHits(text: string, overrides: Parameters<typeof resolveConfig>[0] = {}) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "indentation",
  );
}

function separatorHits(text: string, overrides: Parameters<typeof resolveConfig>[0] = {}) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "separator_indentation",
  );
}

function statementSpacingHits(text: string, overrides: Parameters<typeof resolveConfig>[0] = {}) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "statement_spacing",
  );
}

function zeroLayoutHits(text: string, overrides: Parameters<typeof resolveConfig>[0] = {}) {
  return lintFile(
    { path: "a.xs", text },
    config({ only_rules: ["zero_object_literal_layout"], ...overrides }),
  ).filter((v) => v.ruleId === "zero_object_literal_layout");
}

const ZERO_LAYOUT_VAR =
  "value object with a `0` followed by another key: Xano fences this object, and the fenced value drops keys; rewrite as a one-line seed under 64 bytes plus |set: for the remaining fields";
const ZERO_LAYOUT_EXPECT =
  "value object with a `0` followed by another key: Xano fences this object, and the fenced value drops keys; an expect cannot take |set:; replace it with one scalar path expect per key";

const spacingFixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");

describe("built-in rules", () => {
  it("empty_function_run flags empty names and skips comments", () => {
    const file = { path: "a.xs", text: EMPTY_RUN_XS };
    const violations = lintFile(file, config());
    assert.equal(
      violations.some((v) => v.ruleId === "empty_function_run"),
      true,
    );

    const commented = {
      path: "b.xs",
      text: `function "x" {\n  // function.run ""\n}`,
    };
    const none = lintFile(commented, config({ disabled_rules: ["no_trailing_newline"] }));
    assert.equal(
      none.some((v) => v.ruleId === "empty_function_run"),
      false,
    );
  });

  it("no_trailing_newline requires a final }", () => {
    const clean = lintFile({ path: "clean.xs", text: CLEAN_XS }, config());
    assert.equal(
      clean.some((v) => v.ruleId === "no_trailing_newline"),
      false,
    );

    const trailing = lintFile(
      { path: "nl.xs", text: `${CLEAN_XS}\n` },
      config(),
    );
    assert.equal(
      trailing.some((v) => v.ruleId === "no_trailing_newline"),
      true,
    );
  });

  it("no_reserved_var is on by default and flags declarations, not reads", () => {
    const file = { path: "r.xs", text: RESERVED_VAR_XS };
    const off = lintFile(file, config({ disabled_rules: ["no_reserved_var"] }));
    assert.equal(
      off.some((v) => v.ruleId === "no_reserved_var"),
      false,
    );
    const on = lintFile(file, config());
    const hits = on.filter((v) => v.ruleId === "no_reserved_var");
    assert.deepEqual(
      hits.map((v) => ({ line: v.line, column: v.column, message: v.message })),
      [
        {
          line: 6,
          column: 9,
          message: "$auth is a reserved variable name; use a different name",
        },
        {
          line: 9,
          column: 16,
          message: "$env is a reserved variable name; use a different name",
        },
        {
          line: 14,
          column: 10,
          message: "$output is a reserved variable name; use a different name",
        },
        {
          line: 16,
          column: 15,
          message: "$this is a reserved variable name; use a different name",
        },
      ],
    );
    assert.equal(hits[0]?.severity, "error");
  });

  it("no_reserved_var skips declaration-shaped text inside triple-quoted values", () => {
    const hits = lintFile({ path: "r.xs", text: RESERVED_VAR_XS }, config()).filter(
      (v) => v.ruleId === "no_reserved_var",
    );
    assert.equal(
      hits.some((v) => v.line === 28),
      false,
    );
  });

  it("no_reserved_var still scans code after a triple quote whose body has comments or apostrophes", () => {
    const text = `function "example" {
  input {
  }

  stack {
    var $note {
      value = """
        don't stop // here
        """
    }
    var $auth {
      value = 1
    }
  }

  response = $ok
}`;
    const hits = lintFile({ path: "r.xs", text }, config()).filter(
      (v) => v.ruleId === "no_reserved_var",
    );
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.line, 11);

    const sameLine = `function "example" {
  input {
  }

  stack {
    var $note {
      value = """don't // hide """
    }
    var $auth {
      value = 1
    }
  }

  response = $ok
}`;
    const sameLineHits = lintFile({ path: "r2.xs", text: sameLine }, config()).filter(
      (v) => v.ruleId === "no_reserved_var",
    );
    assert.equal(sameLineHits.length, 1);
    assert.equal(sameLineHits[0]?.line, 9);
  });

  it("no_reserved_var skips comments and non-reserved names", () => {
    const commented = {
      path: "c.xs",
      text: `function "x" {
  stack {
    // var $auth {
    // } as $output
    var $result {
      value = $auth.id
    }
    var $index {
      value = $env.KEY
    }
  }
}`,
    };
    const none = lintFile(
      commented,
      config({
        disabled_rules: ["no_trailing_newline"],
      }),
    );
    assert.equal(
      none.some((v) => v.ruleId === "no_reserved_var"),
      false,
    );
  });

  it("no_null_response is opt-in and skips comments and $response", () => {
    const file = { path: "r.xs", text: NULL_RESPONSE_XS };
    const off = lintFile(file, config());
    assert.equal(
      off.some((v) => v.ruleId === "no_null_response"),
      false,
    );
    const on = lintFile(file, config({ opt_in_rules: ["no_null_response"] }));
    assert.equal(
      on.some((v) => v.ruleId === "no_null_response"),
      true,
    );

    const commented = {
      path: "c.xs",
      text: `function "x" {\n  // response = null\n}`,
    };
    const none = lintFile(commented, config({ opt_in_rules: ["no_null_response"] }));
    assert.equal(
      none.some((v) => v.ruleId === "no_null_response"),
      false,
    );

    const dollar = {
      path: "d.xs",
      text: `function "x" {\n  $response = null\n}`,
    };
    const skipped = lintFile(dollar, config({ opt_in_rules: ["no_null_response"] }));
    assert.equal(
      skipped.some((v) => v.ruleId === "no_null_response"),
      false,
    );

    const quoted = {
      path: "q.xs",
      text: `function "x" {\n  value = "response = null"\n}`,
    };
    const inString = lintFile(quoted, config({ opt_in_rules: ["no_null_response"] }));
    assert.equal(
      inString.some((v) => v.ruleId === "no_null_response"),
      false,
    );
  });

  it("no_expect_equal_null is opt-in, defaults to error, and flags to_equal value = null", () => {
    const off = lintFile({ path: "e.xs", text: EXPECT_EQUAL_NULL_XS }, config());
    assert.equal(
      off.some((v) => v.ruleId === "no_expect_equal_null"),
      false,
    );

    const hits = lintFile(
      { path: "e.xs", text: EXPECT_EQUAL_NULL_XS },
      config({ opt_in_rules: ["no_expect_equal_null"] }),
    ).filter((v) => v.ruleId === "no_expect_equal_null");
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.severity, "error");
    assert.equal(hits[0]?.line, 12);
    assert.equal(hits[0]?.column, 5);
    assert.equal(
      hits[0]?.message,
      "expect.to_equal with value = null is verbose; use expect.to_not_be_defined ($response.coupon_code), or expect.to_be_null ($response.coupon_code) when the key must be present",
    );

    const warned = lintFile(
      { path: "e.xs", text: EXPECT_EQUAL_NULL_XS },
      config({ opt_in_rules: ["no_expect_equal_null"], no_expect_equal_null: "warning" }),
    ).filter((v) => v.ruleId === "no_expect_equal_null");
    assert.equal(warned[0]?.severity, "warning");
  });

  it("no_expect_equal_null flags to_not_equal, one-line, and non-$response arguments", () => {
    const opted = { opt_in_rules: ["no_expect_equal_null"] } as const;

    const notEqual = lintFile(
      { path: "ne.xs", text: EXPECT_EQUAL_NULL_NOT_EQUAL_XS },
      config(opted),
    ).filter((v) => v.ruleId === "no_expect_equal_null");
    assert.equal(notEqual.length, 1);
    assert.equal(notEqual[0]?.line, 12);
    assert.equal(
      notEqual[0]?.message,
      "expect.to_not_equal with value = null is verbose; use expect.to_be_defined ($response.shipped_at), or expect.to_not_be_null ($response.shipped_at) when the key must be present",
    );

    const oneLine = lintFile(
      { path: "one.xs", text: EXPECT_EQUAL_NULL_ONE_LINE_XS },
      config(opted),
    ).filter((v) => v.ruleId === "no_expect_equal_null");
    assert.equal(oneLine.length, 1);
    assert.equal(oneLine[0]?.line, 12);
    assert.equal(oneLine[0]?.column, 5);
    assert.equal(
      oneLine[0]?.message,
      "expect.to_equal with value = null is verbose; use expect.to_not_be_defined ($response.coupon_code), or expect.to_be_null ($response.coupon_code) when the key must be present",
    );

    const workflow = lintFile(
      { path: "wf.xs", text: EXPECT_EQUAL_NULL_WORKFLOW_XS },
      config(opted),
    ).filter((v) => v.ruleId === "no_expect_equal_null");
    assert.equal(workflow.length, 1);
    assert.equal(workflow[0]?.line, 7);
    assert.match(workflow[0]?.message ?? "", /\$endpoint1\.order_id/);

    const count = lintFile(
      { path: "count.xs", text: EXPECT_EQUAL_NULL_COUNT_XS },
      config(opted),
    ).filter((v) => v.ruleId === "no_expect_equal_null");
    assert.equal(count.length, 1);
    assert.match(count[0]?.message ?? "", /\$items\|count/);
  });

  it("no_expect_equal_null skips non-null values, extra body lines, comments, and dedicated assertions", () => {
    const opted = { opt_in_rules: ["no_expect_equal_null"] } as const;

    const skipped = [
      wrapTestBlocks(`  test "keeps quoted null" {
    expect.to_equal ($response.coupon_code) {
      value = "null"
    }
  }
`),
      wrapTestBlocks(`  test "keeps zero" {
    expect.to_equal ($response.retries) {
      value = 0
    }
  }
`),
      wrapTestBlocks(`  test "keeps false" {
    expect.to_equal ($response.done) {
      value = false
    }
  }
`),
      wrapTestBlocks(`  test "keeps variable" {
    expect.to_equal ($response.coupon_code) {
      value = $x
    }
  }
`),
      wrapTestBlocks(`  test "keeps piped null" {
    expect.to_equal ($response.coupon_code) {
      value = null|first_notnull:0
    }
  }
`),
      wrapTestBlocks(`  test "keeps extra properties" {
    expect.to_equal ($response.coupon_code) {
      value = null
      description = "omitted"
    }
  }
`),
      EXPECT_EQUAL_NULL_CLEAN_XS,
    ];
    for (const text of skipped) {
      const hits = lintFile({ path: "ok.xs", text }, config(opted)).filter(
        (v) => v.ruleId === "no_expect_equal_null",
      );
      assert.equal(hits.length, 0, text);
    }

    const commented = lintFile(
      {
        path: "c.xs",
        text: wrapTestBlocks(`  test "commented" {
    // expect.to_equal ($response.coupon_code) {
    //   value = null
    // }
  }
`),
      },
      config(opted),
    );
    assert.equal(
      commented.some((v) => v.ruleId === "no_expect_equal_null"),
      false,
    );

    const fenced = wrapMockBlock(`        "checkout scenario": \`\`\`
          expect.to_equal ($response.coupon_code) {
            value = null
          }
          \`\`\``);
    const inFence = lintFile({ path: "fence.xs", text: fenced }, config(opted)).filter(
      (v) => v.ruleId === "no_expect_equal_null",
    );
    assert.equal(inFence.length, 0);

    const triple = wrapVarValue(`"""
        expect.to_equal ($response.coupon_code) {
          value = null
        }
        """`);
    const inTriple = lintFile({ path: "triple.xs", text: triple }, config(opted)).filter(
      (v) => v.ruleId === "no_expect_equal_null",
    );
    assert.equal(inTriple.length, 0);
  });

  it("no_empty_expect_throw is opt-in, defaults to error, and flags exception = \"\"", () => {
    const off = lintFile({ path: "e.xs", text: EXPECT_THROW_EMPTY_XS }, config());
    assert.equal(
      off.some((v) => v.ruleId === "no_empty_expect_throw"),
      false,
    );

    const hits = lintFile(
      { path: "e.xs", text: EXPECT_THROW_EMPTY_XS },
      config({ opt_in_rules: ["no_empty_expect_throw"] }),
    ).filter((v) => v.ruleId === "no_empty_expect_throw");
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.severity, "error");
    assert.equal(hits[0]?.line, 12);
    assert.equal(hits[0]?.column, 5);
    assert.equal(
      hits[0]?.message,
      'expect.to_throw with exception = "" passes on any error; set exception to the throw name or the precondition error string',
    );

    const warned = lintFile(
      { path: "e.xs", text: EXPECT_THROW_EMPTY_XS },
      config({ opt_in_rules: ["no_empty_expect_throw"], no_empty_expect_throw: "warning" }),
    ).filter((v) => v.ruleId === "no_empty_expect_throw");
    assert.equal(warned[0]?.severity, "warning");
  });

  it("no_empty_expect_throw flags one-line, bare, empty blocks, and workflow_test forms", () => {
    const opted = { opt_in_rules: ["no_empty_expect_throw"] } as const;

    const oneLine = lintFile(
      { path: "one.xs", text: EXPECT_THROW_EMPTY_ONE_LINE_XS },
      config(opted),
    ).filter((v) => v.ruleId === "no_empty_expect_throw");
    assert.equal(oneLine.length, 1);
    assert.equal(oneLine[0]?.line, 12);
    assert.equal(oneLine[0]?.column, 5);
    assert.equal(
      oneLine[0]?.message,
      'expect.to_throw with exception = "" passes on any error; set exception to the throw name or the precondition error string',
    );

    const bare = lintFile(
      { path: "bare.xs", text: EXPECT_THROW_BARE_XS },
      config(opted),
    ).filter((v) => v.ruleId === "no_empty_expect_throw");
    assert.equal(bare.length, 1);
    assert.equal(bare[0]?.line, 12);
    assert.equal(bare[0]?.column, 5);
    assert.equal(
      bare[0]?.message,
      "expect.to_throw without exception passes on any error; set exception to the throw name or the precondition error string",
    );

    const braces = lintFile(
      { path: "braces.xs", text: EXPECT_THROW_EMPTY_BRACES_XS },
      config(opted),
    ).filter((v) => v.ruleId === "no_empty_expect_throw");
    assert.equal(braces.length, 1);
    assert.equal(braces[0]?.line, 12);
    assert.equal(braces[0]?.message, bare[0]?.message);

    const emptyBlock = lintFile(
      { path: "block.xs", text: EXPECT_THROW_EMPTY_BLOCK_XS },
      config(opted),
    ).filter((v) => v.ruleId === "no_empty_expect_throw");
    assert.equal(emptyBlock.length, 1);
    assert.equal(emptyBlock[0]?.line, 12);
    assert.equal(emptyBlock[0]?.message, bare[0]?.message);

    const omitted = lintFile(
      {
        path: "omit.xs",
        text: wrapTestBlocks(`  test "rejects missing row" {
    expect.to_throw {
      description = "missing"
    }
  }
`),
      },
      config(opted),
    ).filter((v) => v.ruleId === "no_empty_expect_throw");
    assert.equal(omitted.length, 1);
    assert.equal(omitted[0]?.message, bare[0]?.message);

    const emptyAfterString = lintFile(
      {
        path: "after-string.xs",
        text: wrapTestBlocks(`  test "rejects missing row" {
    input = {id: 1}
    expect.to_throw {
      note = """
        }
        exception = "not_found"
        """
      exception = ""
    }
  }
`),
      },
      config(opted),
    ).filter((v) => v.ruleId === "no_empty_expect_throw");
    assert.equal(emptyAfterString.length, 1);
    assert.equal(emptyAfterString[0]?.line, 12);
    assert.equal(
      emptyAfterString[0]?.message,
      'expect.to_throw with exception = "" passes on any error; set exception to the throw name or the precondition error string',
    );

    const workflow = lintFile(
      { path: "wf.xs", text: EXPECT_THROW_EMPTY_WORKFLOW_XS },
      config(opted),
    ).filter((v) => v.ruleId === "no_empty_expect_throw");
    assert.equal(workflow.length, 1);
    assert.equal(workflow[0]?.line, 7);
  });

  it("no_empty_expect_throw skips pinned exceptions, comments, and string literals", () => {
    const opted = { opt_in_rules: ["no_empty_expect_throw"] } as const;

    const skipped = [
      wrapTestBlocks(`  test "pins throw name" {
    expect.to_throw {
      exception = "not_found"
    }
  }
`),
      wrapTestBlocks(`  test "pins variable" {
    expect.to_throw {
      exception = $expected
    }
  }
`),
      wrapTestBlocks(`  test "pins expression" {
    expect.to_throw {
      exception = "missing: "|concat:$id
    }
  }
`),
      wrapTestBlocks(`  test "one-line pin" {
    expect.to_throw { exception = "not_found" }
  }
`),
      wrapTestBlocks(`  test "keeps extra properties" {
    expect.to_throw {
      description = "missing"
      exception = "not_found"
    }
  }
`),
      wrapTestBlocks(`  test "ignores braces and exception text in a string" {
    expect.to_throw {
      note = """
        }
        exception = ""
        """
      exception = "not_found"
    }
  }
`),
      EXPECT_THROW_CLEAN_XS,
    ];
    for (const text of skipped) {
      const hits = lintFile({ path: "ok.xs", text }, config(opted)).filter(
        (v) => v.ruleId === "no_empty_expect_throw",
      );
      assert.equal(hits.length, 0, text);
    }

    const commented = lintFile(
      {
        path: "c.xs",
        text: wrapTestBlocks(`  test "commented" {
    // expect.to_throw {
    //   exception = ""
    // }
    // expect.to_throw
  }
`),
      },
      config(opted),
    );
    assert.equal(
      commented.some((v) => v.ruleId === "no_empty_expect_throw"),
      false,
    );

    const fenced = wrapMockBlock(`        "checkout scenario": \`\`\`
          expect.to_throw {
            exception = ""
          }
          expect.to_throw
          \`\`\``);
    const inFence = lintFile({ path: "fence.xs", text: fenced }, config(opted)).filter(
      (v) => v.ruleId === "no_empty_expect_throw",
    );
    assert.equal(inFence.length, 0);

    const triple = wrapVarValue(`"""
        expect.to_throw {
          exception = ""
        }
        expect.to_throw
        """`);
    const inTriple = lintFile({ path: "triple.xs", text: triple }, config(opted)).filter(
      (v) => v.ruleId === "no_empty_expect_throw",
    );
    assert.equal(inTriple.length, 0);
  });

  it("align_object_colons flags misaligned mock names", () => {
    const aligned = lintFile({ path: "ok.xs", text: ALIGNED_MOCK_XS }, config());
    assert.equal(
      aligned.some((v) => v.ruleId === "align_object_colons"),
      false,
    );

    const under = lintFile({ path: "under.xs", text: UNDERPADDED_MOCK_XS }, config());
    const underHit = under.filter((v) => v.ruleId === "align_object_colons");
    assert.equal(underHit.length, 1);
    assert.equal(underHit[0]?.line, 8);

    const over = lintFile({ path: "over.xs", text: OVERPADDED_LONG_MOCK_XS }, config());
    const overHit = over.filter((v) => v.ruleId === "align_object_colons");
    assert.equal(overHit.length, 1);
    assert.equal(overHit[0]?.line, 9);

    const twoBlocks = `function "example" {
  input {
  }

  stack {
    db.query item {
      mock = {
        "a": 1
        "bb": 2
      }
    }
    db.query other {
      mock = {
        "xxx": 1
        "y"  : 2
      }
    }
  }

  response = $item
}`;
    const two = lintFile({ path: "two.xs", text: twoBlocks }, config());
    const twoHits = two.filter((v) => v.ruleId === "align_object_colons");
    assert.equal(twoHits.length, 1);
    assert.equal(twoHits[0]?.line, 8);

    const multiline = wrapMockBlock(
      `        ${MOCK_SHORT_NAME}: \`\`\`
          [
            {id: 1}
          ]
          \`\`\`
        ${MOCK_LONG_NAME}: []`,
    );
    const multi = lintFile({ path: "multi.xs", text: multiline }, config());
    const multiHits = multi.filter((v) => v.ruleId === "align_object_colons");
    assert.equal(multiHits.length, 1);
    assert.equal(multiHits[0]?.line, 8);

    const oneLiner = `function "example" {
  input {
  }

  stack {
    db.query item {
      mock = {${MOCK_SHORT_NAME}  : {id: 1}}
    }
  }

  response = $item
}`;
    const compact = lintFile({ path: "one.xs", text: oneLiner }, config());
    assert.equal(
      compact.some((v) => v.ruleId === "align_object_colons"),
      true,
    );

    const singleEntry = wrapMockBlock(`        ${MOCK_SHORT_NAME}  : {id: 1}`);
    const single = lintFile({ path: "single.xs", text: singleEntry }, config());
    assert.equal(
      single.some((v) => v.ruleId === "align_object_colons"),
      true,
    );

    const notMock = `function "example" {
  input {
  }

  stack {
    var $row {
      value = {
        "not a mock" : 1
        "also"       : 2
      }
    }
  }

  response = $row
}`;
    const objectHits = lintFile({ path: "obj.xs", text: notMock }, config());
    assert.equal(
      objectHits.some((v) => v.ruleId === "align_object_colons"),
      true,
    );

    const commented = wrapMockBlock(
      `        // ${MOCK_SHORT_NAME}: {id: 0}
${ALIGNED_MOCK_ENTRIES}`,
    );
    const comments = lintFile({ path: "c.xs", text: commented }, config());
    assert.equal(
      comments.some((v) => v.ruleId === "align_object_colons"),
      false,
    );

    const disabled = lintFile(
      { path: "off.xs", text: UNDERPADDED_MOCK_XS },
      config({ disabled_rules: ["align_object_colons"] }),
    );
    assert.equal(
      disabled.some((v) => v.ruleId === "align_object_colons"),
      false,
    );
  });

  it("align_object_colons flags input blocks, nested objects, and inline padding", () => {
    const alignedInput = `function "example" {
  input {
  }

  stack {
    function.run "Orders/dispatch" {
      input = {
        user_id   : $input.user_id
        award_uuid: $input.award_uuid
      }
    } as $dispatch
  }

  response = $dispatch
}`;
    assert.equal(
      lintFile({ path: "in-ok.xs", text: alignedInput }, config()).some(
        (v) => v.ruleId === "align_object_colons",
      ),
      false,
    );

    const misalignedInput = `function "example" {
  input {
  }

  stack {
    function.run "Orders/dispatch" {
      input = {
        user_id: $input.user_id
        award_uuid: $input.award_uuid
      }
    } as $dispatch
  }

  response = $dispatch
}`;
    const inputHits = lintFile({ path: "in-bad.xs", text: misalignedInput }, config()).filter(
      (v) => v.ruleId === "align_object_colons",
    );
    assert.equal(inputHits.length, 1);
    assert.equal(inputHits[0]?.line, 8);
    assert.equal(inputHits[0]?.message, "object colons must align to the longest name");

    const nested = `function "example" {
  input {
  }

  stack {
    db.add job {
      data = {
        short: 1
        nested: {
          inner_longer: 2
          x           : 3
        }
      }
    }
  }

  response = $job
}`;
    const nestedHits = lintFile({ path: "nested.xs", text: nested }, config()).filter(
      (v) => v.ruleId === "align_object_colons",
    );
    assert.equal(nestedHits.length, 1);
    assert.equal(nestedHits[0]?.line, 8);

    const afterColon = `function "example" {
  input {
  }

  stack {
    function.run "Orders/dispatch" {
      input = {
        user_id   :  $input.user_id
        award_uuid: $input.award_uuid
      }
    } as $dispatch
  }

  response = $dispatch
}`;
    const spaceHits = lintFile({ path: "spaces.xs", text: afterColon }, config()).filter(
      (v) => v.ruleId === "align_object_colons",
    );
    assert.equal(spaceHits.length, 1);
    assert.equal(spaceHits[0]?.line, 8);
    assert.equal(spaceHits[0]?.message, "object colon must be followed by a single space");

    const inline = `function "example" {
  input {
  }

  stack {
    function.run "Orders/dispatch" {
      input = {user_id  : 1, amount: 2}
    } as $dispatch
  }

  response = $dispatch
}`;
    const inlineHits = lintFile({ path: "inline.xs", text: inline }, config()).filter(
      (v) => v.ruleId === "align_object_colons",
    );
    assert.equal(inlineHits.length, 1);
    assert.equal(inlineHits[0]?.line, 7);
  });

  it("align_object_colons ignores fences, triple quotes, declarations, pipes, and array objects", () => {
    const fenced = wrapMockBlock(
      `        "checkout source": \`\`\`
          {
            foo: 1
            longer_key: 2
          }
          \`\`\``,
    );
    assert.equal(
      lintFile({ path: "fence.xs", text: fenced }, config()).some(
        (v) => v.ruleId === "align_object_colons",
      ),
      false,
    );

    const triple = `function "example" {
  input {
  }

  stack {
    var $agent {
      value = {
        type         : "openai"
        system_prompt: """
          foo     : 1
          longer_key: 2
          """
        max_steps    : 10
      }
    }
  }

  response = $agent
}`;
    assert.equal(
      lintFile({ path: "triple.xs", text: triple }, config()).some(
        (v) => v.ruleId === "align_object_colons",
      ),
      false,
    );

    const ignored = `function "example" {
  input {
    uuid job_uuid
    text email?
  }

  stack {
    var $err {
      value = {}
        |set:"error":"not_found"
        |set:"message":"missing"
    }
    throw {
      name = "not_found"
      value = {}
    }
    var $rows {
      value = [
        {
          uuid : "a"
          output_count_key_fallbacks: []
        }
      ]
    }
  }

  response = $err
}`;
    assert.equal(
      lintFile({ path: "decl.xs", text: ignored }, config()).some(
        (v) => v.ruleId === "align_object_colons",
      ),
      false,
    );
  });

  it("fence_multiline_values flags unfenced multiline objects and arrays", () => {
    const objectHits = lintFile(
      { path: "obj.xs", text: UNFENCED_MULTILINE_OBJECT_XS },
      config(),
    ).filter((v) => v.ruleId === "fence_multiline_values");
    assert.equal(objectHits.length, 1);
    assert.equal(objectHits[0]?.line, 8);
    assert.equal(objectHits[0]?.severity, "warning");
    assert.equal(objectHits[0]?.message, "multiline mock value must be wrapped in a ``` fence");

    const arrayHits = lintFile(
      { path: "arr.xs", text: UNFENCED_MULTILINE_ARRAY_XS },
      config(),
    ).filter((v) => v.ruleId === "fence_multiline_values");
    assert.equal(arrayHits.length, 1);
    assert.equal(arrayHits[0]?.line, 8);

    const inputObject = lintFile(
      { path: "in-obj.xs", text: UNFENCED_INPUT_OBJECT_XS },
      config(),
    ).filter((v) => v.ruleId === "fence_multiline_values");
    assert.equal(inputObject.length, 1);
    assert.equal(inputObject[0]?.line, 8);
    assert.equal(inputObject[0]?.message, "multiline input value must be wrapped in a ``` fence");

    const inputArray = lintFile(
      { path: "in-arr.xs", text: UNFENCED_INPUT_ARRAY_XS },
      config(),
    ).filter((v) => v.ruleId === "fence_multiline_values");
    assert.equal(inputArray.length, 1);
    assert.equal(inputArray[0]?.line, 8);

    const quotedName = `function "Orders/function.run" {
  input {
  }

  stack {
    db.query item {
      mock = {
        "checkout applies gift wrap": {
          queued: []
        }
      }
    }
  }

  response = $item
}`;
    const quotedHits = lintFile({ path: "quoted-run.xs", text: quotedName }, config()).filter(
      (v) => v.ruleId === "fence_multiline_values",
    );
    assert.equal(quotedHits.length, 1);
    assert.equal(quotedHits[0]?.line, 8);
    assert.equal(quotedHits[0]?.column, 39);
  });

  it("fence_multiline_values ignores fenced, single-line, nested, and non-mock values", () => {
    const alreadyObject = lintFile(
      { path: "fenced-obj.xs", text: FENCED_MULTILINE_OBJECT_XS },
      config(),
    );
    assert.equal(
      alreadyObject.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );

    const alreadyArray = lintFile(
      { path: "fenced-arr.xs", text: FENCED_MULTILINE_ARRAY_XS },
      config(),
    );
    assert.equal(
      alreadyArray.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );

    const alreadyInput = lintFile(
      { path: "fenced-in.xs", text: FENCED_INPUT_OBJECT_XS },
      config(),
    );
    assert.equal(
      alreadyInput.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );

    const alreadyInputArray = lintFile(
      { path: "fenced-in-arr.xs", text: FENCED_INPUT_ARRAY_XS },
      config(),
    );
    assert.equal(
      alreadyInputArray.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );

    const inline = wrapMockBlock(
      `        "checkout short": {id: 1}
        "checkout none": null
        "checkout empty": []
        "checkout tick": \`[]\``,
    );
    const scalars = lintFile({ path: "inline.xs", text: inline }, config());
    assert.equal(
      scalars.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );

    const nested = wrapMockBlock(
      `        "checkout applies gift wrap": \`\`\`
          {
            source: {
              version: 1
            }
          }
          \`\`\``,
    );
    const nestedHits = lintFile({ path: "nested.xs", text: nested }, config());
    assert.equal(
      nestedHits.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );

    const notMock = `function "example" {
  input {
  }

  stack {
    var $row {
      value = {
        issued : []
        skipped: []
      }
    }
    db.add job {
      data = {
        input: {
          round_uuid: $round
        }
      }
    }
    db.query item {
      join = {
        other: {
          table: "other"
        }
      }
    }
  }

  response = $row
}`;
    const ignored = lintFile({ path: "outside.xs", text: notMock }, config());
    assert.equal(
      ignored.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );

    const notPlainOwner = `function "example" {
  input {
  }

  stack {
    $mock = {
      issued: [
        {id: 1}
      ]
    }
    payload.input = {
      items: [
        {id: 1}
      ]
    }
  }

  response = $mock
}`;
    assert.equal(
      lintFile({ path: "sigil.xs", text: notPlainOwner }, config()).some(
        (v) => v.ruleId === "fence_multiline_values",
      ),
      false,
    );

    const arrayElement = `function "example" {
  input {
  }

  stack {
    var $rows {
      value = [
        {
          uuid : "a"
          nested: {
            inner: 1
          }
        }
      ]
    }
  }

  response = $rows
}`;
    assert.equal(
      lintFile({ path: "arr-el.xs", text: arrayElement }, config()).some(
        (v) => v.ruleId === "fence_multiline_values",
      ),
      false,
    );

    const nestedInput = wrapInputBlock(
      `        payload: {
          nested: {
            inner: 1
          }
        }`,
    );
    const nestedInputHits = lintFile({ path: "nested-in.xs", text: nestedInput }, config()).filter(
      (v) => v.ruleId === "fence_multiline_values",
    );
    assert.equal(nestedInputHits.length, 1);
    assert.equal(nestedInputHits[0]?.line, 8);

    const noncanonical = lintFile(
      { path: "odd.xs", text: NONCANONICAL_MULTILINE_MOCK_XS },
      config(),
    );
    assert.equal(
      noncanonical.some((v) => v.ruleId === "fence_multiline_values"),
      true,
    );

    const commented = `function "example" {
  input {
  }

  stack {
    db.query item {
      mock = {
        // xanoscriptlint:disable:next fence_multiline_values
${UNFENCED_MULTILINE_OBJECT_ENTRIES}
      }
    }
  }

  response = $item
}`;
    const suppressed = lintFile({ path: "suppressed.xs", text: commented }, config());
    assert.equal(
      suppressed.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );

    const disabled = lintFile(
      { path: "off.xs", text: UNFENCED_MULTILINE_OBJECT_XS },
      config({ disabled_rules: ["fence_multiline_values"] }),
    );
    assert.equal(
      disabled.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );

    const warned = lintFile(
      { path: "warn.xs", text: UNFENCED_MULTILINE_OBJECT_XS },
      config({ fence_multiline_values: "warning" }),
    );
    const warnHit = warned.find((v) => v.ruleId === "fence_multiline_values");
    assert.equal(warnHit?.severity, "warning");
  });

  it("fence_multiline_values flags shared fence openers and an outdented function.run mock", () => {
    const double = lintFile({ path: "double.xs", text: INVALID_DOUBLE_OPENER_XS }, config()).filter(
      (v) => v.ruleId === "fence_multiline_values",
    );
    assert.equal(double.length, 1);
    assert.match(double[0]?.message ?? "", /consecutive fence openers/);
    assert.equal(double[0]?.line, 9);
    assert.equal(double[0]?.column, 9);

    const outdented = lintFile(
      { path: "outdent.xs", text: INVALID_FUNCTION_RUN_OUTDENTED_MOCK_XS },
      config(),
    ).filter((v) => v.ruleId === "fence_multiline_values");
    assert.equal(outdented.length, 1);
    assert.match(outdented[0]?.message ?? "", /indented with input inside function\.run/);
    assert.equal(outdented[0]?.line, 16);
    assert.equal(outdented[0]?.column, 11);

    const validFences = lintFile({ path: "ok-fence.xs", text: VALID_SIBLING_FENCES_XS }, config());
    assert.equal(
      validFences.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );

    const compact = lintFile(
      { path: "ok-run.xs", text: VALID_FUNCTION_RUN_COMPACT_MOCK_XS },
      config(),
    );
    assert.equal(
      compact.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );

    const multilineRun = lintFile(
      { path: "run-multi.xs", text: UNFENCED_FUNCTION_RUN_MULTILINE_MOCK_XS },
      config(),
    );
    assert.equal(
      multilineRun.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );

    const sameLineOpen = `function "example" {
  input {
  }

  stack {
    conditional {
      if ($ok) {
        foreach ($items) {
          each {
            function.run "Orders/apply_discounts" { input = {
                user_id: $cart_user_id
              }

          mock = {
            "checkout empty cart": {queued: [], sent: [], done: false}
          }
            } as $discount_result
          }
        }
      }
    }
  }

  response = $ok
}`;
    const sameLineHits = lintFile({ path: "same-line.xs", text: sameLineOpen }, config()).filter(
      (v) => v.ruleId === "fence_multiline_values",
    );
    assert.equal(sameLineHits.length, 1);
    assert.match(sameLineHits[0]?.message ?? "", /indented with input inside function\.run/);
    assert.equal(sameLineHits[0]?.line, 14);
    assert.equal(sameLineHits[0]?.column, 11);
  });

  it("fence_multiline_values flags a one-line fence body on mock and input entries", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(path.join(fixtures, "violations/fence_single_line.xs"), "utf8");
    const hits = lintFile({ path: "one-line.xs", text: before }, config()).filter(
      (v) => v.ruleId === "fence_multiline_values",
    );
    assert.equal(hits.length, 4);
    assert.deepEqual(
      hits.map((v) => v.line),
      [10, 22, 25, 39],
    );
    assert.deepEqual(
      hits.map((v) => v.column),
      [32, 22, 22, 22],
    );
    assert.equal(hits[0]?.severity, "warning");
    assert.equal(
      hits[0]?.message,
      "single-line mock value must not be wrapped in a ``` fence",
    );
    assert.equal(
      hits[1]?.message,
      "single-line input value must not be wrapped in a ``` fence",
    );
    assert.equal(hits[2]?.message, hits[1]?.message);
    assert.equal(hits[3]?.message, hits[1]?.message);

    const kept = readFileSync(path.join(fixtures, "clean/fence_single_line_kept.xs"), "utf8");
    assert.equal(
      lintFile({ path: "kept.xs", text: kept }, config()).some(
        (v) => v.ruleId === "fence_multiline_values",
      ),
      false,
    );

    const commented = `function "example" {
  input {
  }

  stack {
    db.query item {
      mock = {
        // xanoscriptlint:disable:next fence_multiline_values
        "checkout empty": \`\`\`
          []
          \`\`\`
      }
    }
  }

  response = $item
}`;
    const suppressed = lintFile({ path: "suppressed.xs", text: commented }, config());
    assert.equal(
      suppressed.some((v) => v.ruleId === "fence_multiline_values"),
      false,
    );
  });

  it("no_zero_numeric_default flags explicit zero defaults", () => {
    const hits = lintFile({ path: "zero.xs", text: ZERO_DEFAULT_XS }, config()).filter(
      (v) => v.ruleId === "no_zero_numeric_default",
    );
    assert.equal(hits.length, 6);
    assert.equal(hits[0]?.line, 3);
    assert.equal(hits[0]?.column, 21);
    assert.equal(hits[0]?.severity, "warning");
    assert.equal(hits[0]?.message, "numeric default of 0 must be omitted; Xano strips it on push");

    const clean = lintFile({ path: "ok.xs", text: ZERO_DEFAULT_FIXED_XS }, config());
    assert.equal(
      clean.some((v) => v.ruleId === "no_zero_numeric_default"),
      false,
    );

    const forms = wrapInputDecls(
      `    int bare?=0
    decimal tenths?=0.0
    decimal hundredths?=0.00
    decimal dot?=.0
    int neg?=-0
    int plus?=+0
    int quoted?="0"
    int single?='0'
    int spaced? = 0`,
    );
    const formHits = lintFile({ path: "forms.xs", text: forms }, config()).filter(
      (v) => v.ruleId === "no_zero_numeric_default",
    );
    assert.equal(formHits.length, 9);

    const allowed = wrapInputDecls(
      `    int page?=1
    decimal weight?=0.5
    int padded?=01
    int cap? filters=min:0
    bool enabled?=false
    timestamp created_at?=0
    int quantity?="-1"`,
    );
    assert.equal(
      lintFile({ path: "keep.xs", text: allowed }, config()).some(
        (v) => v.ruleId === "no_zero_numeric_default",
      ),
      false,
    );

    const commented = wrapInputDecls(`    // int retry_count?=0`);
    assert.equal(
      lintFile({ path: "c.xs", text: commented }, config()).some(
        (v) => v.ruleId === "no_zero_numeric_default",
      ),
      false,
    );

    const fenced = `function "example" {
  input {
  }

  stack {
    var $agent {
      value = {
        prompt: \`\`\`
          int retry_count?=0
          \`\`\`
      }
    }
  }

  response = $ok
}`;
    assert.equal(
      lintFile({ path: "fence.xs", text: fenced }, config()).some(
        (v) => v.ruleId === "no_zero_numeric_default",
      ),
      false,
    );

    const triple = `function "example" {
  input {
  }

  stack {
    var $agent {
      value = {
        system_prompt: """
          int retry_count?=0
          """
      }
    }
  }

  response = $ok
}`;
    assert.equal(
      lintFile({ path: "triple.xs", text: triple }, config()).some(
        (v) => v.ruleId === "no_zero_numeric_default",
      ),
      false,
    );

    const disabled = lintFile(
      { path: "off.xs", text: ZERO_DEFAULT_XS },
      config({ disabled_rules: ["no_zero_numeric_default"] }),
    );
    assert.equal(
      disabled.some((v) => v.ruleId === "no_zero_numeric_default"),
      false,
    );

    const warned = lintFile(
      { path: "warn.xs", text: ZERO_DEFAULT_XS },
      config({ no_zero_numeric_default: "warning" }),
    );
    assert.equal(
      warned.find((v) => v.ruleId === "no_zero_numeric_default")?.severity,
      "warning",
    );
  });

  it("quote_negative_numeric_default flags unquoted negative defaults", () => {
    const hits = lintFile({ path: "neg.xs", text: NEGATIVE_DEFAULT_XS }, config()).filter(
      (v) => v.ruleId === "quote_negative_numeric_default",
    );
    assert.equal(hits.length, 6);
    assert.equal(hits[0]?.line, 3);
    assert.equal(hits[0]?.column, 19);
    assert.equal(hits[0]?.severity, "warning");
    assert.equal(
      hits[0]?.message,
      "negative numeric default must be quoted; Xano quotes it on push",
    );

    const clean = lintFile({ path: "ok.xs", text: NEGATIVE_DEFAULT_FIXED_XS }, config());
    assert.equal(
      clean.some((v) => v.ruleId === "quote_negative_numeric_default"),
      false,
    );

    const forms = wrapInputDecls(
      `    int quantity?=-1
    decimal drift?=-2.5
    decimal leading?=-.5
    int spaced? = -4`,
    );
    const formHits = lintFile({ path: "forms.xs", text: forms }, config()).filter(
      (v) => v.ruleId === "quote_negative_numeric_default",
    );
    assert.equal(formHits.length, 4);

    const allowed = wrapInputDecls(
      `    int page?=1
    decimal weight?=0.5
    int quantity?="-1"
    int cap? filters=min:0
    bool enabled?=false
    timestamp created_at?=0
    timestamp created_at?=now
    int zero?=-0`,
    );
    const allowedHits = lintFile({ path: "keep.xs", text: allowed }, config());
    assert.equal(
      allowedHits.some((v) => v.ruleId === "quote_negative_numeric_default"),
      false,
    );
    assert.equal(
      allowedHits.some((v) => v.ruleId === "no_zero_numeric_default"),
      true,
    );

    const commented = wrapInputDecls(`    // int quantity?=-1`);
    assert.equal(
      lintFile({ path: "c.xs", text: commented }, config()).some(
        (v) => v.ruleId === "quote_negative_numeric_default",
      ),
      false,
    );

    const fenced = `function "example" {
  input {
  }

  stack {
    var $agent {
      value = {
        prompt: \`\`\`
          int quantity?=-1
          \`\`\`
      }
    }
  }

  response = $ok
}`;
    assert.equal(
      lintFile({ path: "fence.xs", text: fenced }, config()).some(
        (v) => v.ruleId === "quote_negative_numeric_default",
      ),
      false,
    );

    const triple = `function "example" {
  input {
  }

  stack {
    var $agent {
      value = {
        system_prompt: """
          int quantity?=-1
          """
      }
    }
  }

  response = $ok
}`;
    assert.equal(
      lintFile({ path: "triple.xs", text: triple }, config()).some(
        (v) => v.ruleId === "quote_negative_numeric_default",
      ),
      false,
    );

    const disabled = lintFile(
      { path: "off.xs", text: NEGATIVE_DEFAULT_XS },
      config({ disabled_rules: ["quote_negative_numeric_default"] }),
    );
    assert.equal(
      disabled.some((v) => v.ruleId === "quote_negative_numeric_default"),
      false,
    );

    const warned = lintFile(
      { path: "warn.xs", text: NEGATIVE_DEFAULT_XS },
      config({ quote_negative_numeric_default: "warning" }),
    );
    assert.equal(
      warned.find((v) => v.ruleId === "quote_negative_numeric_default")?.severity,
      "warning",
    );
  });

  it("unquote_enum_defaults flags quoted bare-identifier enum defaults", () => {
    const hits = lintFile({ path: "enum.xs", text: ENUM_DEFAULT_XS }, config()).filter(
      (v) => v.ruleId === "unquote_enum_defaults",
    );
    assert.equal(hits.length, 3);
    assert.equal(hits[0]?.line, 3);
    assert.equal(hits[0]?.column, 26);
    assert.equal(hits[0]?.severity, "warning");
    assert.equal(
      hits[0]?.message,
      "quoted enum default must be unquoted; Xano strips quotes on push",
    );
    assert.equal(hits[1]?.line, 6);
    assert.equal(hits[1]?.column, 28);
    assert.equal(hits[2]?.line, 9);
    assert.equal(hits[2]?.column, 25);

    const clean = lintFile({ path: "ok.xs", text: ENUM_DEFAULT_FIXED_XS }, config());
    assert.equal(
      clean.some((v) => v.ruleId === "unquote_enum_defaults"),
      false,
    );

    const forms = wrapInputDecls(
      `    enum status? = "draft" {
      values = ["draft", "live"]
    }
    enum? channel?="email" {
      values = ["email", "sms"]
    }
    enum[] lanes?="north" {
      values = ["north", "south"]
    }`,
    );
    const formHits = lintFile({ path: "forms.xs", text: forms }, config()).filter(
      (v) => v.ruleId === "unquote_enum_defaults",
    );
    assert.equal(formHits.length, 3);
    assert.equal(formHits[0]?.column, 20);

    const allowed = wrapInputDecls(
      `    enum shipping_speed?=standard {
      values = ["standard", "express"]
    }
    enum content_type?="application/json" {
      values = ["application/json", "text/plain"]
    }
    enum window_label?="next day" {
      values = ["next day", "same day"]
    }
    enum flag?="true" {
      values = ["true", "false"]
    }
    enum other?="false" {
      values = ["false", "true"]
    }
    enum sentinel?="null" {
      values = ["null", "other"]
    }
    enum tier?="1" {
      values = ["1", "2"]
    }`,
    );
    assert.equal(
      lintFile({ path: "keep.xs", text: allowed }, config()).some(
        (v) => v.ruleId === "unquote_enum_defaults",
      ),
      false,
    );

    const commented = wrapInputDecls(
      `    // enum shipping_speed?="standard" {
    //   values = ["standard", "express"]
    // }`,
    );
    assert.equal(
      lintFile({ path: "c.xs", text: commented }, config()).some(
        (v) => v.ruleId === "unquote_enum_defaults",
      ),
      false,
    );

    const fenced = `function "example" {
  input {
  }

  stack {
    var $agent {
      value = {
        prompt: \`\`\`
          enum shipping_speed?="standard" {
            values = ["standard", "express"]
          }
          \`\`\`
      }
    }
  }

  response = $ok
}`;
    assert.equal(
      lintFile({ path: "fence.xs", text: fenced }, config()).some(
        (v) => v.ruleId === "unquote_enum_defaults",
      ),
      false,
    );

    const triple = `function "example" {
  input {
  }

  stack {
    var $agent {
      value = {
        system_prompt: """
          enum shipping_speed?="standard" {
            values = ["standard", "express"]
          }
          """
      }
    }
  }

  response = $ok
}`;
    assert.equal(
      lintFile({ path: "triple.xs", text: triple }, config()).some(
        (v) => v.ruleId === "unquote_enum_defaults",
      ),
      false,
    );

    const disabled = lintFile(
      { path: "off.xs", text: ENUM_DEFAULT_XS },
      config({ disabled_rules: ["unquote_enum_defaults"] }),
    );
    assert.equal(
      disabled.some((v) => v.ruleId === "unquote_enum_defaults"),
      false,
    );

    const warned = lintFile(
      { path: "warn.xs", text: ENUM_DEFAULT_XS },
      config({ unquote_enum_defaults: "error" }),
    );
    assert.equal(
      warned.find((v) => v.ruleId === "unquote_enum_defaults")?.severity,
      "error",
    );
  });

  it("unquote_bare_test_names flags quoted identifier test names and mock keys", () => {
    const hits = lintFile({ path: "bare.xs", text: BARE_TEST_NAME_XS }, config()).filter(
      (v) => v.ruleId === "unquote_bare_test_names",
    );
    assert.equal(hits.length, 2);
    assert.equal(hits[0]?.line, 9);
    assert.equal(hits[0]?.column, 9);
    assert.equal(hits[0]?.severity, "warning");
    assert.equal(
      hits[0]?.message,
      "quoted mock key must be unquoted; Xano strips quotes on push",
    );
    assert.equal(hits[1]?.line, 20);
    assert.equal(hits[1]?.column, 8);
    assert.equal(
      hits[1]?.message,
      "quoted test name must be unquoted; Xano strips quotes on push",
    );

    const clean = lintFile({ path: "ok.xs", text: BARE_TEST_NAME_FIXED_XS }, config());
    assert.equal(
      clean.some((v) => v.ruleId === "unquote_bare_test_names"),
      false,
    );

    const single = wrapTestBlocks(`  test 'inventory_restock_applies' {\n    input = {id: 2}\n  }\n`);
    const singleHits = lintFile({ path: "single.xs", text: single }, config()).filter(
      (v) => v.ruleId === "unquote_bare_test_names",
    );
    assert.equal(singleHits.length, 1);
    assert.equal(singleHits[0]?.line, 10);

    const inlineFile = `function "example" {
  input {
  }

  stack {
    db.query item {
      mock = {"inventory_restock_applies": {id: 2}}
    }
  }

  response = $item
}`;
    const inlineHits = lintFile({ path: "inline.xs", text: inlineFile }, config()).filter(
      (v) => v.ruleId === "unquote_bare_test_names",
    );
    assert.equal(inlineHits.length, 1);
    assert.equal(inlineHits[0]?.line, 7);
    assert.equal(
      inlineHits[0]?.message,
      "quoted mock key must be unquoted; Xano strips quotes on push",
    );

    const nested = wrapMockBlock(
      `        "inventory_restock_applies": {
          "nested_bare_key": 1
        }`,
    );
    const nestedHits = lintFile({ path: "nested.xs", text: nested }, config()).filter(
      (v) => v.ruleId === "unquote_bare_test_names",
    );
    assert.equal(nestedHits.length, 1);
    assert.equal(nestedHits[0]?.line, 8);

    const keyword = wrapTestBlocks(`  test "input" {\n    input = {id: 1}\n  }\n`);
    assert.equal(
      lintFile({ path: "kw.xs", text: keyword }, config()).some(
        (v) => v.ruleId === "unquote_bare_test_names",
      ),
      false,
    );

    const hyphen = wrapTestBlocks(`  test "inventory-restock-applies" {\n    input = {id: 2}\n  }\n`);
    assert.equal(
      lintFile({ path: "hyphen.xs", text: hyphen }, config()).some(
        (v) => v.ruleId === "unquote_bare_test_names",
      ),
      false,
    );

    const commented = wrapTestBlocks(`  // test "inventory_restock_applies" {\n`);
    assert.equal(
      lintFile({ path: "c.xs", text: commented }, config()).some(
        (v) => v.ruleId === "unquote_bare_test_names",
      ),
      false,
    );

    const fenced = `function "example" {
  input {
  }

  stack {
    var $agent {
      value = {
        prompt: \`\`\`
          test "inventory_restock_applies" {
          mock = {
            "inventory_restock_applies": {id: 2}
          }
          \`\`\`
      }
    }
  }

  response = $ok
}`;
    assert.equal(
      lintFile({ path: "fence.xs", text: fenced }, config()).some(
        (v) => v.ruleId === "unquote_bare_test_names",
      ),
      false,
    );

    const disabled = lintFile(
      { path: "off.xs", text: BARE_TEST_NAME_XS },
      config({ disabled_rules: ["unquote_bare_test_names"] }),
    );
    assert.equal(
      disabled.some((v) => v.ruleId === "unquote_bare_test_names"),
      false,
    );

    const warned = lintFile(
      { path: "warn.xs", text: BARE_TEST_NAME_XS },
      config({ unquote_bare_test_names: "error" }),
    );
    assert.equal(
      warned.find((v) => v.ruleId === "unquote_bare_test_names")?.severity,
      "error",
    );
  });

  it("wrap_enum_values uses compact JSON length, not value count", () => {
    assert.equal(JSON.stringify(ENUM_V62).length, 62);
    assert.equal(JSON.stringify(ENUM_V63).length, 63);
    assert.equal(JSON.stringify(ENUM_V64).length, 64);

    const inline63 = lintFile(
      { path: "i63.xs", text: wrapInputDecls(inlineEnumDecl("enum lane", ENUM_V63)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_enum_values");
    assert.equal(inline63.length, 0);

    const inline64 = lintFile(
      { path: "i64.xs", text: wrapInputDecls(inlineEnumDecl("enum lane", ENUM_V64)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_enum_values");
    assert.equal(inline64.length, 1);
    assert.equal(inline64[0]?.line, 4);
    assert.equal(inline64[0]?.column, 7);
    assert.equal(inline64[0]?.severity, "warning");
    assert.equal(
      inline64[0]?.message,
      "enum values of compact length 64 must be wrapped (threshold 64)",
    );

    const wrapped63 = lintFile(
      { path: "w63.xs", text: wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V63)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_enum_values");
    assert.equal(wrapped63.length, 1);
    assert.equal(
      wrapped63[0]?.message,
      "enum values of compact length 63 must be inline (threshold 64)",
    );

    const wrapped64 = lintFile(
      { path: "w64.xs", text: wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_enum_values");
    assert.equal(wrapped64.length, 0);
  });

  it("wrap_enum_values matches optional and defaulted enum openers", () => {
    const optional = lintFile(
      {
        path: "opt.xs",
        text: wrapInputDecls(inlineEnumDecl("enum? kind?", ENUM_V64)),
      },
      config(),
    ).filter((v) => v.ruleId === "wrap_enum_values");
    assert.equal(optional.length, 1);

    const defaulted = lintFile(
      {
        path: "def.xs",
        text: wrapInputDecls(inlineEnumDecl("enum lane?=whenever", ENUM_V64)),
      },
      config(),
    ).filter((v) => v.ruleId === "wrap_enum_values");
    assert.equal(defaulted.length, 1);
  });

  it("wrap_enum_values skips non-string arrays, comments inside values, fenced bodies, and non-round-trippable escapes", () => {
    const nonString = wrapInputDecls(`    enum lane {
      values = ["alpha", 1, "bravo"]
    }`);
    assert.equal(
      lintFile({ path: "ns.xs", text: nonString }, config()).some(
        (v) => v.ruleId === "wrap_enum_values",
      ),
      false,
    );

    const commented = wrapInputDecls(`    enum lane {
      values = [
        "alpha"
        // not a value
        "bravo"
      ]
    }`);
    assert.equal(
      lintFile({ path: "cmt.xs", text: commented }, config()).some(
        (v) => v.ruleId === "wrap_enum_values",
      ),
      false,
    );

    const fenced = `function "example" {
  input {
  }

  stack {
    var $ok {
      value = {
        system_prompt: """
          enum lane {
            values = [${ENUM_V64.map((value) => JSON.stringify(value)).join(", ")}]
          }
          """
      }
    }
  }

  response = $ok
}`;
    assert.equal(
      lintFile({ path: "fence.xs", text: fenced }, config()).some(
        (v) => v.ruleId === "wrap_enum_values",
      ),
      false,
    );

    const escaped = wrapInputDecls(`    enum lane {
      values = ["alpha\\n", "bravo\\t", "x\\u0041", "cr\\r", "bs\\b", "ff\\f"]
    }`);
    assert.equal(
      lintFile(
        { path: "esc.xs", text: escaped },
        config({ wrap_enum_values: { wrap_at: 1 } }),
      ).some((v) => v.ruleId === "wrap_enum_values"),
      false,
    );
  });

  it("wrap_enum_values flags a missing or extra separator on already-wrapped enums", () => {
    const need = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64, false, "lane"));
    const needHits = lintFile({ path: "need.xs", text: need }, config()).filter(
      (v) => v.ruleId === "wrap_enum_values",
    );
    assert.equal(needHits.length, 1);
    assert.equal(
      needHits[0]?.message,
      "wrapped enum values need a whitespace line before the enum's closing brace when a comment precedes the enum",
    );
    assert.equal(needHits[0]?.line, 5);
    assert.equal(needHits[0]?.column, 7);

    const extra = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64, true));
    const extraHits = lintFile({ path: "extra.xs", text: extra }, config()).filter(
      (v) => v.ruleId === "wrap_enum_values",
    );
    assert.equal(extraHits.length, 1);
    assert.equal(
      extraHits[0]?.message,
      "wrapped enum values must not have a whitespace line before the enum's closing brace unless a comment precedes the enum",
    );
    assert.equal(extraHits[0]?.line, 4);

    const withOne = wrappedEnumDecl("enum lane", ENUM_V64, true, "lane");
    const withTwo = withOne.replace("      ]\n    \n    }", "      ]\n    \n    \n    }");
    const extraWanted = lintFile(
      { path: "two.xs", text: wrapInputDecls(withTwo) },
      config(),
    ).filter((v) => v.ruleId === "wrap_enum_values");
    assert.equal(extraWanted.length, 1);
    assert.equal(
      extraWanted[0]?.message,
      "wrapped enum values need exactly one whitespace line before the enum's closing brace when a comment precedes the enum",
    );

    const keptComment = lintFile(
      {
        path: "kept-c.xs",
        text: wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64, true, "lane")),
      },
      config(),
    ).filter((v) => v.ruleId === "wrap_enum_values");
    assert.equal(keptComment.length, 0);

    const keptPlain = lintFile(
      { path: "kept-p.xs", text: wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_enum_values");
    assert.equal(keptPlain.length, 0);

    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(path.join(fixtures, "violations/wrap_enum_separator.xs"), "utf8");
    const hits = lintFile({ path: "fixture.xs", text: before }, config()).filter(
      (v) => v.ruleId === "wrap_enum_values",
    );
    assert.deepEqual(
      hits.map((v) => v.line),
      [5, 12, 21],
    );
    const kept = readFileSync(path.join(fixtures, "clean/wrap_enum_separator_kept.xs"), "utf8");
    assert.equal(
      lintFile({ path: "kept.xs", text: kept }, config()).some(
        (v) => v.ruleId === "wrap_enum_values",
      ),
      false,
    );
  });

  it("wrap_tags_values uses compact JSON length, not value count", () => {
    assert.equal(JSON.stringify(TAGS_V63).length, 63);
    assert.equal(JSON.stringify(TAGS_V64).length, 64);

    const functionWith = (tagsLine: string) => `function "example" {
  input {
  }

  stack {
  }

  response = $ok
${tagsLine}
  guid = "g1"
}`;

    const inline63 = wrapTagsHits(functionWith(inlineTagsLine(TAGS_V63)));
    assert.equal(inline63.length, 0);

    const inline64 = wrapTagsHits(functionWith(inlineTagsLine(TAGS_V64)));
    assert.equal(inline64.length, 1);
    assert.equal(inline64[0]?.line, 9);
    assert.equal(inline64[0]?.column, 3);
    assert.equal(inline64[0]?.severity, "warning");
    assert.equal(
      inline64[0]?.message,
      "tags of compact length 64 must be wrapped (threshold 64)",
    );

    const wrapped63 = wrapTagsHits(functionWith(wrappedTagsBlock(TAGS_V63)));
    assert.equal(wrapped63.length, 1);
    assert.equal(
      wrapped63[0]?.message,
      "tags of compact length 63 must be inline (threshold 64)",
    );

    const wrapped64 = wrapTagsHits(functionWith(wrappedTagsBlock(TAGS_V64)));
    assert.equal(wrapped64.length, 0);
  });

  it("wrap_tags_values skips non-string arrays, comments inside values, fenced bodies, and non-round-trippable escapes", () => {
    const nonString = `function "example" {
  response = $ok
  tags = ["domain:widgets", 1, "surface:client"]
  guid = "g1"
}`;
    assert.equal(wrapTagsHits(nonString).length, 0);

    const commented = `function "example" {
  response = $ok
  tags = [
    "domain:widgets"
    // not a value
    "surface:client"
  ]
  guid = "g1"
}`;
    assert.equal(wrapTagsHits(commented).length, 0);

    const fenced = `function "example" {
  input {
  }

  stack {
    var $ok {
      value = {
        system_prompt: """
          tags = [${TAGS_V64.map((value) => JSON.stringify(value)).join(", ")}]
          """
      }
    }
  }

  response = $ok
}`;
    assert.equal(wrapTagsHits(fenced).length, 0);

    const escaped = `function "example" {
  response = $ok
  tags = ["alpha\\n", "bravo\\t", "x\\u0041", "cr\\r", "bs\\b", "ff\\f"]
  guid = "g1"
}`;
    assert.equal(
      wrapTagsHits(escaped, { wrap_tags_values: { wrap_at: 1 } }).length,
      0,
    );
  });

  it("wrap_tags_values honors disabled_rules, severity, and wrap_at", () => {
    const text = `function "example" {
  response = $ok
${inlineTagsLine(TAGS_V64)}
  guid = "g1"
}`;
    const disabled = wrapTagsHits(text, { disabled_rules: ["wrap_tags_values"] });
    assert.equal(disabled.length, 0);

    const warned = wrapTagsHits(text, { wrap_tags_values: "error" });
    assert.equal(warned[0]?.severity, "error");

    const lowered = wrapTagsHits(text, { wrap_tags_values: { wrap_at: 80 } });
    assert.equal(lowered.length, 0);

    const raised = wrapTagsHits(
      `function "example" {
  response = $ok
${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`,
      { wrap_tags_values: { wrap_at: 1 } },
    );
    assert.equal(raised.length, 1);
  });

  it("wrap_assignment_arrays uses compact JSON length and only expands", () => {
    assert.equal(JSON.stringify(OUTPUT_V63).length, 63);
    assert.equal(JSON.stringify(OUTPUT_V64).length, 64);

    const inline63 = wrapAssignArrayHits(wrapDbQuery(inlineOutputLine(OUTPUT_V63)));
    assert.equal(inline63.length, 0);

    const inline64 = wrapAssignArrayHits(wrapDbQuery(inlineOutputLine(OUTPUT_V64)));
    assert.equal(inline64.length, 1);
    assert.equal(inline64[0]?.line, 7);
    assert.equal(inline64[0]?.column, 7);
    assert.equal(inline64[0]?.severity, "warning");
    assert.equal(
      inline64[0]?.message,
      "output array of compact length 64 must be wrapped (threshold 64)",
    );

    const value64 = wrapAssignArrayHits(
      wrapVarValue(`[${OUTPUT_V64.map((token) => JSON.stringify(token)).join(", ")}]`),
    );
    assert.equal(value64.length, 1);
    assert.equal(value64[0]?.line, 7);
    assert.equal(
      value64[0]?.message,
      "value array of compact length 64 must be wrapped (threshold 64)",
    );

    const wrapped63 = wrapAssignArrayHits(wrapDbQuery(wrappedOutputBlock(OUTPUT_V63)));
    assert.equal(wrapped63.length, 0);

    const wrapped64 = wrapAssignArrayHits(wrapDbQuery(wrappedOutputBlock(OUTPUT_V64)));
    assert.equal(wrapped64.length, 0);

    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(path.join(fixtures, "violations/wrap_assignment_arrays.xs"), "utf8");
    assert.deepEqual(
      wrapAssignArrayHits(before).map((v) => v.line),
      [9, 14, 20, 25],
    );
    const kept = readFileSync(
      path.join(fixtures, "clean/wrap_assignment_arrays_kept.xs"),
      "utf8",
    );
    assert.equal(wrapAssignArrayHits(kept).length, 0);
  });

  it("wrap_assignment_arrays skips owned, piped, non-string, fenced, tabbed, and escaped arrays", () => {
    const tags = `function "example" {
  response = $ok
${inlineTagsLine(TAGS_V64)}
  guid = "g1"
}`;
    assert.equal(wrapAssignArrayHits(tags).length, 0);

    const values = wrapInputDecls(inlineEnumDecl("enum lane", ENUM_V64));
    assert.equal(wrapAssignArrayHits(values).length, 0);

    const piped = wrapVarValue(
      `[${OUTPUT_V64.map((token) => JSON.stringify(token)).join(", ")}]|join:","`,
    );
    assert.equal(wrapAssignArrayHits(piped).length, 0);

    const numeric = wrapVarValue("[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]");
    assert.equal(wrapAssignArrayHits(numeric, { wrap_assignment_arrays: { wrap_at: 1 } }).length, 0);

    const mixed = wrapDbQuery('      output = ["itemsReceived", 1, "curPage"]');
    assert.equal(wrapAssignArrayHits(mixed, { wrap_assignment_arrays: { wrap_at: 1 } }).length, 0);

    const objectItems = wrapVarValue("[{id: 1}, {id: 2}, {id: 3}]");
    assert.equal(
      wrapAssignArrayHits(objectItems, { wrap_assignment_arrays: { wrap_at: 1 } }).length,
      0,
    );

    const commented = wrapDbQuery(`      output = [
        "itemsReceived"
        // not a value
        "curPage"
      ]`);
    assert.equal(wrapAssignArrayHits(commented, { wrap_assignment_arrays: { wrap_at: 1 } }).length, 0);

    const fenced = `function "example" {
  input {
  }

  stack {
    var $ok {
      value = {
        system_prompt: """
          output = [${OUTPUT_V64.map((token) => JSON.stringify(token)).join(", ")}]
          """
      }
    }
  }

  response = $ok
}`;
    assert.equal(wrapAssignArrayHits(fenced).length, 0);

    const tabbed = wrapDbQuery(
      `\toutput = [${OUTPUT_V64.map((token) => JSON.stringify(token)).join(", ")}]`,
    );
    assert.equal(wrapAssignArrayHits(tabbed).length, 0);

    const escaped = wrapDbQuery(
      '      output = ["alpha\\n", "bravo\\t", "x\\u0041", "cr\\r", "bs\\b", "ff\\f"]',
    );
    assert.equal(wrapAssignArrayHits(escaped, { wrap_assignment_arrays: { wrap_at: 1 } }).length, 0);
  });

  it("wrap_assignment_arrays honors disabled_rules, severity, and wrap_at", () => {
    const text = wrapDbQuery(inlineOutputLine(OUTPUT_V64));
    const disabled = wrapAssignArrayHits(text, { disabled_rules: ["wrap_assignment_arrays"] });
    assert.equal(disabled.length, 0);

    const asError = wrapAssignArrayHits(text, { wrap_assignment_arrays: "error" });
    assert.equal(asError[0]?.severity, "error");

    const lowered = wrapAssignArrayHits(text, { wrap_assignment_arrays: { wrap_at: 80 } });
    assert.equal(lowered.length, 0);

    const raised = wrapAssignArrayHits(wrapDbQuery('      output = ["id"]'), {
      wrap_assignment_arrays: { wrap_at: 1 },
    });
    assert.equal(raised.length, 1);
  });

  it("wrap_piped_values uses pipe-portion byte length, not line length", () => {
    assert.equal(Buffer.byteLength(PIPE_33, "utf8"), 33);
    assert.equal(Buffer.byteLength(PIPE_34, "utf8"), 34);

    const inline33 = lintFile(
      { path: "i33.xs", text: wrapVarValue(inlinePiped("{}", PIPE_33)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(inline33.length, 0);

    const inline34 = lintFile(
      { path: "i34.xs", text: wrapVarValue(inlinePiped("{}", PIPE_34)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(inline34.length, 1);
    assert.equal(inline34[0]?.line, 7);
    assert.equal(inline34[0]?.column, 7);
    assert.equal(inline34[0]?.severity, "warning");
    assert.equal(
      inline34[0]?.message,
      "value piped value of pipe length 34 must be wrapped (threshold 34)",
    );

    const wrapped33 = lintFile(
      { path: "w33.xs", text: wrapVarValue(wrappedPiped("{}", PIPE_33)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(wrapped33.length, 1);
    assert.equal(
      wrapped33[0]?.message,
      "value piped value of pipe length 33 must be inline (threshold 34)",
    );

    const wrapped34 = lintFile(
      { path: "w34.xs", text: wrapVarValue(wrappedPiped("{}", PIPE_34)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(wrapped34.length, 0);

    const spaced33 = lintFile(
      { path: "s33.xs", text: wrapVarValue(`{} ${PIPE_33}`) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(spaced33.length, 0);
  });

  it("wrap_piped_values wraps three or more filters below the byte threshold", () => {
    const shortThree = lintFile(
      { path: "three.xs", text: wrapVarValue(inlinePiped("$cart", "|to_text", "|to_lower", "|trim")) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(shortThree.length, 1);
    assert.equal(shortThree[0]?.severity, "warning");
    assert.equal(
      shortThree[0]?.message,
      "value piped value of 3 filters must be wrapped (limit 3)",
    );

    const twoShort = lintFile(
      { path: "two.xs", text: wrapVarValue(inlinePiped("$cart", "|to_text", "|to_lower")) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(twoShort.length, 0);

    const wrappedThree = lintFile(
      {
        path: "w3.xs",
        text: wrapVarValue(wrappedPiped("$cart", "|to_text", "|to_lower", "|trim")),
      },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(wrappedThree.length, 0);
  });

  it("wrap_piped_values uses UTF-8 byte length, not character count", () => {
    assert.equal(Buffer.byteLength(PIPE_BYTES_33, "utf8"), 33);
    assert.equal(PIPE_BYTES_33.length < 33, true);
    assert.equal(Buffer.byteLength(PIPE_BYTES_34, "utf8"), 34);
    assert.equal(PIPE_BYTES_34.length < 34, true);

    const inline33 = lintFile(
      { path: "b33.xs", text: wrapVarValue(inlinePiped("{}", PIPE_BYTES_33)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(inline33.length, 0);

    const inline34 = lintFile(
      { path: "b34.xs", text: wrapVarValue(inlinePiped("{}", PIPE_BYTES_34)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(inline34.length, 1);

    const wrapped33 = lintFile(
      { path: "bw33.xs", text: wrapVarValue(wrappedPiped("{}", PIPE_BYTES_33)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(wrapped33.length, 1);
  });

  it("wrap_piped_values keeps an inline grouped base clean", () => {
    const grouped = wrapVarValue(
      `($year ~ "-01-01")|parse_timestamp:"Y-m-d H:i:s":$timezone`,
    );
    assert.equal(
      lintFile({ path: "paren.xs", text: grouped }, config()).some(
        (v) => v.ruleId === "wrap_piped_values",
      ),
      false,
    );

    const nonemptyArray = wrapVarValue(`[$cart.id, $order.id]|join:"${"x".repeat(30)}"`);
    assert.equal(
      lintFile({ path: "arr.xs", text: nonemptyArray }, config()).some(
        (v) => v.ruleId === "wrap_piped_values",
      ),
      false,
    );

    const longLine = inlinePiped("{value_awarded: 0}", ...ISSUED_ITEM_FILTERS);
    assert.equal(longLine.length > 400, true);
    assert.equal(
      lintFile({ path: "issued.xs", text: wrapVarValue(longLine) }, config()).some(
        (v) => v.ruleId === "wrap_piped_values",
      ),
      false,
    );
  });

  it("wrap_piped_values collapses a wrapped grouped base", () => {
    const objectHits = lintFile(
      {
        path: "wobj.xs",
        text: wrapVarValue(wrappedPiped("{value_awarded: 0}", ...ISSUED_ITEM_FILTERS)),
      },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(objectHits.length, 1);
    assert.equal(objectHits[0]?.severity, "warning");
    assert.equal(
      objectHits[0]?.message,
      "value piped value with a grouped base must be inline",
    );

    const parenHits = lintFile(
      {
        path: "wparen.xs",
        text: wrapVarValue(
          wrappedPiped(
            `($year ~ "-01-01")`,
            `|parse_timestamp:"Y-m-d H:i:s":$timezone`,
          ),
        ),
      },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(parenHits.length, 1);
    assert.equal(
      parenHits[0]?.message,
      "value piped value with a grouped base must be inline",
    );

    const arrayHits = lintFile(
      {
        path: "warr.xs",
        text: wrapVarValue(
          wrappedPiped(`[$cart.id, $order.id]`, `|join:"${"x".repeat(30)}"`),
        ),
      },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(arrayHits.length, 1);
    assert.equal(
      arrayHits[0]?.message,
      "value piped value with a grouped base must be inline",
    );
  });

  it("wrap_piped_values skips lambdas, fences, tabs, and multiline bases", () => {
    const lambda = wrapVarValue(
      `$rows|filter:$$.status == "open"|map:$$.id|set:"cart_uuid":$cart_uuid`,
    );
    assert.equal(
      lintFile({ path: "lambda.xs", text: lambda }, config()).some(
        (v) => v.ruleId === "wrap_piped_values",
      ),
      false,
    );

    const groupedLambda = wrapVarValue(
      wrappedPiped(
        `($rows|filter:$$.status == "open")`,
        `|map:$$.id`,
        `|set:"cart_uuid":$cart_uuid`,
      ),
    );
    assert.equal(
      lintFile({ path: "grouped-lambda.xs", text: groupedLambda }, config()).some(
        (v) => v.ruleId === "wrap_piped_values",
      ),
      false,
    );

    const fenced = wrapVarValue(`\`\`\`
        {}|set:"cart_uuid":$cart_uuid|set:"reason":$reject_reason
        \`\`\``);
    assert.equal(
      lintFile({ path: "fence.xs", text: fenced }, config()).some(
        (v) => v.ruleId === "wrap_piped_values",
      ),
      false,
    );

    const backtick = wrapVarValue(
      `[]|push:\`"Authorization: Bearer "|concat:$env.API_KEY\``,
    );
    assert.equal(
      lintFile({ path: "tick.xs", text: backtick }, config()).some(
        (v) => v.ruleId === "wrap_piped_values",
      ),
      false,
    );

    const dollarInString = lintFile(
      {
        path: "dollars.xs",
        text: wrapVarValue(`{}|set:"note":"costs $$ extra padding"`),
      },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(dollarInString.length, 1);

    const tabs = `function "example" {
  input {
  }

  stack {
    var $order {
\tvalue = {}${PIPE_34}
    }
  }

  response = $order
}`;
    assert.equal(
      lintFile({ path: "tabs.xs", text: tabs }, config()).some(
        (v) => v.ruleId === "wrap_piped_values",
      ),
      false,
    );

    const multilineBase = wrapVarValue(`{
        k: 1
      }${PIPE_34}`);
    assert.equal(
      lintFile({ path: "mlb.xs", text: multilineBase }, config()).some(
        (v) => v.ruleId === "wrap_piped_values",
      ),
      false,
    );
  });

  it("wrap_piped_values wraps empty {} and [] bases and other assignment owners", () => {
    const emptyArray = lintFile(
      { path: "empty-arr.xs", text: wrapVarValue(inlinePiped("[]", PIPE_34)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(emptyArray.length, 1);

    const emptyObject = lintFile(
      { path: "empty-obj.xs", text: wrapVarValue(inlinePiped("{}", PIPE_34)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(emptyObject.length, 1);

    const spacedArray = lintFile(
      { path: "spaced-arr.xs", text: wrapVarValue(inlinePiped("[ ]", PIPE_34)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(spacedArray.length, 1);
    assert.match(spacedArray[0]?.message ?? "", /must be wrapped/);

    const spacedObject = lintFile(
      { path: "spaced-obj.xs", text: wrapVarValue(inlinePiped("{ }", PIPE_34)) },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(spacedObject.length, 1);
    assert.match(spacedObject[0]?.message ?? "", /must be wrapped/);

    const responseHits = lintFile(
      {
        path: "resp.xs",
        text: `function "example" {
  input {
  }

  stack {
  }

  response = {}${PIPE_34}
}`,
      },
      config(),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(responseHits.length, 1);
    assert.match(responseHits[0]?.message ?? "", /^response piped value/);
  });

  it("wrap_piped_values honors disabled_rules, severity, wrap_at, and filter_limit", () => {
    const text = wrapVarValue(inlinePiped("{}", PIPE_34));
    const disabled = lintFile(
      { path: "off.xs", text },
      config({ disabled_rules: ["wrap_piped_values"] }),
    );
    assert.equal(
      disabled.some((v) => v.ruleId === "wrap_piped_values"),
      false,
    );

    const err = lintFile(
      { path: "err.xs", text },
      config({ wrap_piped_values: "error" }),
    );
    assert.equal(err.find((v) => v.ruleId === "wrap_piped_values")?.severity, "error");

    const raised = lintFile(
      { path: "raise.xs", text: wrapVarValue(inlinePiped("{}", PIPE_33)) },
      config({ wrap_piped_values: { wrap_at: 10 } }),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(raised.length, 1);
    assert.match(raised[0]?.message ?? "", /threshold 10/);

    const lowered = lintFile(
      { path: "low.xs", text },
      config({ wrap_piped_values: { wrap_at: 80 } }),
    );
    assert.equal(
      lowered.some((v) => v.ruleId === "wrap_piped_values"),
      false,
    );

    const threeKept = lintFile(
      { path: "lim.xs", text: wrapVarValue(inlinePiped("$cart", "|to_text", "|to_lower", "|trim")) },
      config({ wrap_piped_values: { filter_limit: 5 } }),
    );
    assert.equal(
      threeKept.some((v) => v.ruleId === "wrap_piped_values"),
      false,
    );

    const twoRaised = lintFile(
      { path: "lim2.xs", text: wrapVarValue(inlinePiped("$cart", "|to_text", "|to_lower")) },
      config({ wrap_piped_values: { filter_limit: 2 } }),
    ).filter((v) => v.ruleId === "wrap_piped_values");
    assert.equal(twoRaised.length, 1);
    assert.match(twoRaised[0]?.message ?? "", /limit 2/);
  });

  it("wrap_enum_values honors disabled_rules, severity, and wrap_at", () => {
    const text = wrapInputDecls(inlineEnumDecl("enum lane", ENUM_V64));
    const disabled = lintFile(
      { path: "off.xs", text },
      config({ disabled_rules: ["wrap_enum_values"] }),
    );
    assert.equal(
      disabled.some((v) => v.ruleId === "wrap_enum_values"),
      false,
    );

    const warned = lintFile(
      { path: "warn.xs", text },
      config({ wrap_enum_values: "warning" }),
    );
    assert.equal(
      warned.find((v) => v.ruleId === "wrap_enum_values")?.severity,
      "warning",
    );

    const raised = lintFile(
      { path: "raise.xs", text: wrapInputDecls(inlineEnumDecl("enum lane", ENUM_V62)) },
      config({ wrap_enum_values: { wrap_at: 10 } }),
    ).filter((v) => v.ruleId === "wrap_enum_values");
    assert.equal(raised.length, 1);
    assert.match(raised[0]?.message ?? "", /threshold 10/);

    const lowered = lintFile(
      { path: "low.xs", text },
      config({ wrap_enum_values: { wrap_at: 80 } }),
    );
    assert.equal(
      lowered.some((v) => v.ruleId === "wrap_enum_values"),
      false,
    );
  });

  it("collapse_assignment_values uses JSON width for in-scope objects", () => {
    const inline63 = lintFile(
      { path: "i63.xs", text: wrapAssign("input", inlineAssignObj(JSON_PAD_63)) },
      config(),
    ).filter((v) => v.ruleId === "collapse_assignment_values");
    assert.equal(inline63.length, 0);

    const inline64 = lintFile(
      { path: "i64.xs", text: wrapAssign("input", inlineAssignObj(JSON_PAD_64)) },
      config(),
    ).filter((v) => v.ruleId === "collapse_assignment_values");
    assert.equal(inline64.length, 0);

    const wrapped63 = lintFile(
      { path: "w63.xs", text: wrapAssign("input", wrappedAssignObj(JSON_PAD_63)) },
      config(),
    ).filter((v) => v.ruleId === "collapse_assignment_values");
    assert.equal(wrapped63.length, 1);
    assert.equal(wrapped63[0]?.line, 7);
    assert.equal(wrapped63[0]?.severity, "warning");
    assert.equal(
      wrapped63[0]?.message,
      "input object of JSON width 63 must be inline (threshold 64)",
    );

    const wrapped64 = lintFile(
      { path: "w64.xs", text: wrapAssign("input", wrappedAssignObj(JSON_PAD_64)) },
      config(),
    ).filter((v) => v.ruleId === "collapse_assignment_values");
    assert.equal(wrapped64.length, 0);

    const slash63 = wrapAssign("input", wrappedAssignObj(jsonPadForWidth(63)));
    const slashHits = lintFile({ path: "slash.xs", text: slash63 }, config()).filter(
      (v) => v.ruleId === "collapse_assignment_values",
    );
    assert.equal(slashHits.length, 1);

    const withSlash = wrapAssign("input", wrappedAssignObj(`${"x".repeat(50)}/`));
    const slashKept = lintFile({ path: "slash-keep.xs", text: withSlash }, config()).filter(
      (v) => v.ruleId === "collapse_assignment_values",
    );
    assert.equal(slashKept.length, 0);

    const nestedBand = wrapAssign(
      "input",
      `{
        current: {bio: "Hello"}
        has_bio: true
        bio    : "   "
      }`,
    );
    assert.equal(
      lintFile({ path: "band.xs", text: nestedBand }, config()).some(
        (v) => v.ruleId === "collapse_assignment_values",
      ),
      false,
    );

    const quoted = wrapAssign("input", wrappedAssignObj('say \\"hi\\"'));
    assert.equal(
      lintFile({ path: "quoted.xs", text: quoted }, config()).some(
        (v) => v.ruleId === "collapse_assignment_values",
      ),
      true,
    );

    const accent = wrapAssign("input", wrappedAssignObj("é"));
    const accentHits = lintFile({ path: "accent.xs", text: accent }, config()).filter(
      (v) => v.ruleId === "collapse_assignment_values",
    );
    assert.equal(accentHits.length, 1);
    assert.match(accentHits[0]?.message ?? "", /JSON width 18 /);

    const deep = `function "example" {
  input {
  }

  stack {
    function.run "Orders/dispatch" {
      input = {ok: 1}
${" ".repeat(40)}mock = {
${" ".repeat(42)}user_id: $auth.id
${" ".repeat(42)}order_uuid: $input.order_uuid
${" ".repeat(40)}}
    } as $dispatch
  }

  response = $dispatch
}`;
    const deepHits = lintFile({ path: "deep.xs", text: deep }, config()).filter(
      (v) => v.ruleId === "collapse_assignment_values",
    );
    assert.equal(deepHits.length, 1);
    assert.match(deepHits[0]?.message ?? "", /JSON width 55 /);
  });

  it("collapse_assignment_values keeps line length for out-of-scope owners", () => {
    const lineOf = (pad: string) => wrapReturn(inlineAssignObj(pad)).split("\n")[5] ?? "";
    const pad63 = "x".repeat(45);
    const pad64 = "x".repeat(46);
    assert.equal(lineOf(pad63).length, 63);
    assert.equal(lineOf(pad64).length, 64);

    const wrapped63 = lintFile(
      { path: "r63.xs", text: wrapReturn(wrappedAssignObj(pad63)) },
      config(),
    ).filter((v) => v.ruleId === "collapse_assignment_values");
    assert.equal(wrapped63.length, 1);
    assert.equal(
      wrapped63[0]?.message,
      "return value of line length 63 must be inline (threshold 64)",
    );

    const wrapped64 = lintFile(
      { path: "r64.xs", text: wrapReturn(wrappedAssignObj(pad64)) },
      config(),
    ).filter((v) => v.ruleId === "collapse_assignment_values");
    assert.equal(wrapped64.length, 0);

    const mask = "••••••••••••";
    const wrappedMask = lintFile(
      {
        path: "mask.xs",
        text: wrapReturn(`{
        Authorization: "${mask}"
      }`),
      },
      config(),
    ).filter((v) => v.ruleId === "collapse_assignment_values");
    assert.equal(wrappedMask.length, 0);
  });

  it("collapse_assignment_values flags assignment owners including return", () => {
    for (const owner of ["input", "data", "mock", "response"]) {
      const hits = lintFile(
        { path: `${owner}.xs`, text: wrapAssign(owner, wrappedAssignObj("x")) },
        config(),
      ).filter((v) => v.ruleId === "collapse_assignment_values");
      assert.equal(hits.length, 1, owner);
      assert.match(hits[0]?.message ?? "", new RegExp(`^${owner} object of JSON width \\d+ must be inline`));
    }

    for (const owner of ["output", "sort"]) {
      const hits = lintFile(
        { path: `${owner}.xs`, text: wrapAssign(owner, wrappedAssignObj("x")) },
        config(),
      ).filter((v) => v.ruleId === "collapse_assignment_values");
      assert.equal(hits.length, 1, owner);
      assert.match(hits[0]?.message ?? "", new RegExp(`^${owner} value of line length \\d+ must be inline`));
    }

    const returned = lintFile(
      { path: "return.xs", text: wrapReturn(wrappedAssignObj("x")) },
      config(),
    ).filter((v) => v.ruleId === "collapse_assignment_values");
    assert.equal(returned.length, 1);
    assert.match(returned[0]?.message ?? "", /^return value of line length \d+ must be inline/);
  });

  it("collapse_assignment_values skips pipes, comments, fences, non-colon objects, tabs, enum values, and tags", () => {
    const piped = `function "example" {
  input {
  }

  stack {
    var $url {
      value = ["${"a".repeat(70)}"]|join:"/"
    }
  }

  response = $url
}`;
    assert.equal(
      lintFile({ path: "pipe.xs", text: piped }, config()).some(
        (v) => v.ruleId === "collapse_assignment_values",
      ),
      false,
    );

    const continued = wrapAssign(
      "input",
      `{
        k: "x"
      }
      |set:"n":1`,
    );
    assert.equal(
      lintFile({ path: "pipe-next.xs", text: continued }, config()).some(
        (v) => v.ruleId === "collapse_assignment_values",
      ),
      false,
    );

    const force = { collapse_assignment_values: { wrap_at: 1000 } };
    const commented = wrapAssign(
      "input",
      `{
        // keep this block
        k: "x"
      }`,
    );
    assert.equal(
      lintFile({ path: "cmt.xs", text: commented }, config(force)).some(
        (v) => v.ruleId === "collapse_assignment_values",
      ),
      false,
    );

    const fenced = wrapAssign(
      "input",
      `{
        payload: \`\`\`
          {k: 1}
          \`\`\`
      }`,
    );
    assert.equal(
      lintFile({ path: "fence.xs", text: fenced }, config(force)).some(
        (v) => v.ruleId === "collapse_assignment_values",
      ),
      false,
    );

    const thrown = `function "example" {
  input {
  }

  stack {
    throw {
      name = "not_found"
    }
  }

  response = $err
}`;
    assert.equal(
      lintFile({ path: "throw.xs", text: thrown }, config(force)).some(
        (v) => v.ruleId === "collapse_assignment_values",
      ),
      false,
    );

    const tabs = wrapAssign(
      "input",
      `{
\t  k: "x"
      }`,
    );
    assert.equal(
      lintFile({ path: "tabs.xs", text: tabs }, config(force)).some(
        (v) => v.ruleId === "collapse_assignment_values",
      ),
      false,
    );

    const enumText = wrapInputDecls(inlineEnumDecl("enum lane", ENUM_V64));
    const enumHits = lintFile({ path: "enum.xs", text: enumText }, config());
    assert.equal(
      enumHits.filter((v) => v.ruleId === "collapse_assignment_values").length,
      0,
    );
    assert.equal(enumHits.filter((v) => v.ruleId === "wrap_enum_values").length, 1);

    const tagsText = `function "example" {
  response = $ok
${wrappedTagsBlock(TAGS_V63)}
  guid = "g1"
}`;
    const tagHits = lintFile({ path: "tags.xs", text: tagsText }, config());
    assert.equal(
      tagHits.filter((v) => v.ruleId === "collapse_assignment_values").length,
      0,
    );
    assert.equal(tagHits.filter((v) => v.ruleId === "wrap_tags_values").length, 1);
  });

  it("collapse_assignment_values honors disabled_rules, severity, and wrap_at", () => {
    const wrapped = wrapAssign("input", wrappedAssignObj(JSON_PAD_63));
    const disabled = lintFile(
      { path: "off.xs", text: wrapped },
      config({ disabled_rules: ["collapse_assignment_values"] }),
    );
    assert.equal(
      disabled.some((v) => v.ruleId === "collapse_assignment_values"),
      false,
    );

    const warned = lintFile(
      { path: "warn.xs", text: wrapped },
      config({ collapse_assignment_values: "warning" }),
    );
    assert.equal(
      warned.find((v) => v.ruleId === "collapse_assignment_values")?.severity,
      "warning",
    );

    const raised = lintFile(
      { path: "raised.xs", text: wrapAssign("input", wrappedAssignObj(JSON_PAD_64)) },
      config({ collapse_assignment_values: { wrap_at: 80 } }),
    ).filter((v) => v.ruleId === "collapse_assignment_values");
    assert.equal(raised.length, 1);

    const lowered = lintFile(
      { path: "lowered.xs", text: wrapAssign("input", wrappedAssignObj(JSON_PAD_63)) },
      config({ collapse_assignment_values: { wrap_at: 10 } }),
    );
    assert.equal(
      lowered.some((v) => v.ruleId === "collapse_assignment_values"),
      false,
    );
  });

  it("unfence_assignment_values uses collapsed line length, not entry count", () => {
    const inlineLine = (pad: string) => wrapVarValue(inlineAssignObj(pad)).split("\n")[6] ?? "";
    assert.equal(inlineLine(ASSIGN_LINE_62).length, 62);
    assert.equal(inlineLine(ASSIGN_LINE_63).length, 63);
    assert.equal(inlineLine(ASSIGN_LINE_64).length, 64);

    const fenced63 = unfenceHits(wrapVarValue(fencedAssignObj(ASSIGN_LINE_63)));
    assert.equal(fenced63.length, 1);
    assert.equal(fenced63[0]?.line, 7);
    assert.equal(fenced63[0]?.column, 15);
    assert.equal(fenced63[0]?.severity, "warning");
    assert.equal(
      fenced63[0]?.message,
      "fenced value value of line length 63 must be inline (threshold 64)",
    );

    const fenced64 = unfenceHits(wrapVarValue(fencedAssignObj(ASSIGN_LINE_64)));
    assert.equal(fenced64.length, 0);

    const fenced62 = unfenceHits(wrapVarValue(fencedAssignObj(ASSIGN_LINE_62)));
    assert.equal(fenced62.length, 1);
    assert.equal(
      fenced62[0]?.message,
      "fenced value value of line length 62 must be inline (threshold 64)",
    );

    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(
      path.join(fixtures, "violations/unfence_assignment_values.xs"),
      "utf8",
    );
    assert.deepEqual(
      unfenceHits(before).map((v) => v.line),
      [7, 16, 25, 34, 43, 52, 63, 74, 82, 90],
    );
    const kept = readFileSync(
      path.join(fixtures, "clean/unfence_assignment_values_kept.xs"),
      "utf8",
    );
    assert.equal(unfenceHits(kept).length, 0);
  });

  it("unfence_assignment_values uses UTF-8 byte length, not character count", () => {
    const inlineLine = (pad: string) => wrapVarValue(inlineAssignObj(pad)).split("\n")[6] ?? "";
    const bytes63 = "•".repeat(14);
    const bytes64 = `${bytes63}x`;
    assert.equal(Buffer.byteLength(inlineLine(bytes63), "utf8"), 63);
    assert.equal(Buffer.byteLength(inlineLine(bytes64), "utf8"), 64);
    assert.equal(inlineLine(bytes63).length < 63, true);
    assert.equal(inlineLine(bytes64).length < 64, true);

    const fenced63 = unfenceHits(wrapVarValue(fencedAssignObj(bytes63)));
    assert.equal(fenced63.length, 1);
    assert.equal(
      fenced63[0]?.message,
      "fenced value value of line length 63 must be inline (threshold 64)",
    );

    const fenced64 = unfenceHits(wrapVarValue(fencedAssignObj(bytes64)));
    assert.equal(fenced64.length, 0);
  });

  it("unfence_assignment_values flags assignment owners including return", () => {
    for (const owner of ["input", "data", "mock", "response", "output", "sort"]) {
      const hits = unfenceHits(wrapAssign(owner, fencedAssignObj("x")));
      assert.equal(hits.length, 1, owner);
      assert.match(
        hits[0]?.message ?? "",
        new RegExp(`^fenced ${owner} value of line length \\d+ must be inline`),
      );
    }

    const returned = unfenceHits(wrapReturn(fencedAssignObj("x")));
    assert.equal(returned.length, 1);
    assert.match(
      returned[0]?.message ?? "",
      /^fenced return value of line length \d+ must be inline/,
    );
  });

  it("unfence_assignment_values skips pipes, comments, key fences, ternaries, scalars, tabs, a 0 followed by another key, and over-threshold fences", () => {
    const force = { unfence_assignment_values: { wrap_at: 1000 } };
    const piped = `function "example" {
  input {
  }

  stack {
    var.update $failures {
      value = $failures
        |push:\`\`\`
          {errors: []}
          \`\`\`
    }
  }

  response = $failures
}`;
    assert.equal(unfenceHits(piped, force).length, 0);

    const keyFence = wrapMockBlock(`        "checkout applies gift wrap": \`\`\`
          {
            id: 12
          }
          \`\`\``);
    assert.equal(unfenceHits(keyFence, force).length, 0);

    const commented = wrapVarValue(`\`\`\`
        {
          // keep this fenced
          k: 1
        }
        \`\`\``);
    assert.equal(unfenceHits(commented, force).length, 0);

    const closerPiped = wrapVarValue(`\`\`\`
        {
          k: 1
        }
        \`\`\`|first`);
    assert.equal(unfenceHits(closerPiped, force).length, 0);

    const ternary = wrapVarValue(`\`\`\`
        $job == null ? null : {ok: true}
        \`\`\``);
    assert.equal(unfenceHits(ternary, force).length, 0);

    const twoLiterals = wrapVarValue(`\`\`\`
        {id: 1}

        {id: 2}
        \`\`\``);
    assert.equal(unfenceHits(twoLiterals, force).length, 0);

    const scalar = wrapVarValue(`\`\`\`
        42
        \`\`\``);
    assert.equal(unfenceHits(scalar, force).length, 0);

    const tabs = wrapVarValue(`\`\`\`
\t  {
          k: "x"
        }
        \`\`\``);
    assert.equal(unfenceHits(tabs, force).length, 0);

    const inlineOpener = wrapVarValue("``` {k: 1} ```");
    assert.equal(unfenceHits(inlineOpener, force).length, 0);

    const itemPipe = wrapVarValue(`\`\`\`
        [
          $a
            |first
        ]
        \`\`\``);
    assert.equal(unfenceHits(itemPipe, force).length, 0);

    const zeroLead = wrapVarValue(`\`\`\`
        {
          lead: 0
          next: 30
          tail: "end"
        }
        \`\`\``);
    assert.equal(unfenceHits(zeroLead, force).length, 0);

    const zeroLast = wrapVarValue(`\`\`\`
        {
          next: 30
          tail: "end"
          lead: 0
        }
        \`\`\``);
    assert.equal(unfenceHits(zeroLast, force).length, 1);
  });

  it("unfence_assignment_values honors disabled_rules, severity, wrap_at, and suppressions", () => {
    const fenced = wrapVarValue(fencedAssignObj(ASSIGN_LINE_62));
    const disabled = unfenceHits(fenced, { disabled_rules: ["unfence_assignment_values"] });
    assert.equal(disabled.length, 0);

    const warned = unfenceHits(fenced, { unfence_assignment_values: "warning" });
    assert.equal(warned[0]?.severity, "warning");

    const asError = unfenceHits(fenced, { unfence_assignment_values: "error" });
    assert.equal(asError[0]?.severity, "error");

    const raised = unfenceHits(wrapVarValue(fencedAssignObj(ASSIGN_LINE_64)), {
      unfence_assignment_values: { wrap_at: 80 },
    });
    assert.equal(raised.length, 1);

    const lowered = unfenceHits(fenced, { unfence_assignment_values: { wrap_at: 10 } });
    assert.equal(lowered.length, 0);

    const suppressed = `function "example" {
  input {
  }

  stack {
    var $row {
      // xanoscriptlint:disable:next unfence_assignment_values
      value = \`\`\`
        {
          k: "x"
        }
        \`\`\`
    }
  }

  response = $row
}`;
    assert.equal(unfenceHits(suppressed).length, 0);
  });

  it("guid_placement accepts a flush guid after a single-line value", () => {
    const samples = [
      `function "example" {
  input {
  }

  stack {
  }

  response = $ok
  guid = "g1"
}`,
      `function "example" {
  tags = ["alpha", "beta"]
  guid = "g1"
}`,
      `api_group Sample {
  canonical = "abc"
  swagger = {token: "tok"}
  guid = "g1"
}`,
      `agent "helper" {
  tools = [{name: "lookup"}]
  guid = "g1"
}`,
      `table item {
  schema {
    int id
  }

  index = [{type: "primary", field: [{name: "id"}]}]
  guid = "g1"
}`,
      `task cleanup {
  stack {
  }

  schedule = [{starts_on: 2025-01-01 00:00:00+0000, freq: 3600}]
  guid = "g1"
}`,
      `table_trigger on_insert {
  stack {
  }

  actions = {insert: true}
  guid = "g1"
}`,
      `query "list_items" {
  db.query item {
  } as $rows
    |set:"items":$rows
  guid = "g1"
}`,
      `query "status" {
  response = \`\`\`
    {
      ok: true
    }
    \`\`\`
  guid = "g1"
}`,
    ];
    for (const text of samples) {
      assert.deepEqual(guidHits(text), [], text);
    }
  });

  it("guid_placement accepts a blank line after a block closer", () => {
    const samples = [
      `function "example" {
  input {
  }

  stack {
  }

  response = $ok

  test ok {
    expect.to_equal ($ok) {
      value = 1
    }
  }

  guid = "g1"
}`,
      `query "status" {
  response = {
    ok                                 : true
    detail_that_keeps_this_object_long : "abcdefghijklmnopqrstuvwxyz"
  }

  guid = "g1"
}`,
      `agent "helper" {
  tools = [
    {name: "lookup"}
    {name: "write"}
  ]

  guid = "g1"
}`,
      `table item {
  schema {
    int id
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "btree", field: [{name: "name"}]}
  ]

  guid = "g1"
}`,
      `function "example" {
  tags = [
    "alpha"
    "beta"
  ]

  guid = "g1"
}`,
    ];
    for (const text of samples) {
      assert.deepEqual(guidHits(text), [], text);
    }
  });

  it("guid_placement flags a missing blank after a closer and a blank after a single-line value", () => {
    const missingBlank = `function "example" {
  input {
  }

  stack {
  }

  response = $ok

  test ok {
    expect.to_equal ($ok) {
      value = 1
    }
  }
  guid = "g1"
}`;
    const extraBlank = `function "example" {
  input {
  }

  stack {
  }

  response = $ok

  guid = "g1"
}`;
    const missing = guidHits(missingBlank);
    assert.equal(missing.length, 1);
    assert.equal(missing[0]?.line, 15);
    assert.equal(missing[0]?.column, 3);
    assert.equal(missing[0]?.severity, "warning");
    assert.equal(
      missing[0]?.message,
      "guid must have a blank line above it when it follows a block closer",
    );

    const extra = guidHits(extraBlank);
    assert.equal(extra.length, 1);
    assert.equal(extra[0]?.line, 10);
    assert.equal(extra[0]?.column, 3);
    assert.equal(
      extra[0]?.message,
      "guid must not have a blank line above it when it follows a single-line value",
    );

    const twoBlanks = `function "example" {
  input {
  }

  stack {
  }

  response = $ok

  test ok {
    expect.to_equal ($ok) {
      value = 1
    }
  }


  guid = "g1"
}`;
    const surplus = guidHits(twoBlanks);
    assert.equal(surplus.length, 1);
    assert.equal(surplus[0]?.line, 17);
    assert.equal(
      surplus[0]?.message,
      "guid must have exactly one blank line above it",
    );

    const flushViolations = [
      `function "example" {
  tags = ["alpha"]

  guid = "g1"
}`,
      `api_group Sample {
  swagger = {token: "tok"}

  guid = "g1"
}`,
      `agent "helper" {
  tools = [{name: "lookup"}]

  guid = "g1"
}`,
      `table item {
  index = [{type: "primary", field: [{name: "id"}]}]

  guid = "g1"
}`,
      `task cleanup {
  schedule = [{starts_on: 2025-01-01 00:00:00+0000, freq: 3600}]

  guid = "g1"
}`,
      `table_trigger on_insert {
  actions = {insert: true}

  guid = "g1"
}`,
      `query "list_items" {
    |set:"items":$rows

  guid = "g1"
}`,
      `query "status" {
  response = \`\`\`
    {
      ok: true
    }
    \`\`\`

  guid = "g1"
}`,
    ];
    for (const text of flushViolations) {
      const hits = guidHits(text);
      assert.equal(hits.length, 1, text);
      assert.equal(
        hits[0]?.message,
        "guid must not have a blank line above it when it follows a single-line value",
      );
    }

    const closerViolations = [
      `agent "helper" {
  tools = [
    {name: "lookup"}
  ]
  guid = "g1"
}`,
      `table item {
  index = [
    {type: "primary", field: [{name: "id"}]}
  ]
  guid = "g1"
}`,
      `function "example" {
  tags = [
    "alpha"
    "beta"
  ]
  guid = "g1"
}`,
    ];
    for (const text of closerViolations) {
      const hits = guidHits(text);
      assert.equal(hits.length, 1, text);
      assert.equal(
        hits[0]?.message,
        "guid must have a blank line above it when it follows a block closer",
      );
    }
  });

  it("guid_placement looks through comments to the previous statement", () => {
    assert.deepEqual(
      guidHits(`function "example" {
  input {
  }

  stack {
  }

  response = $ok
}`),
      [],
    );

    const fenced = `function "example" {
  stack {
    db.query item {
      mock = {
        sample: \`\`\`
          guid = "inside"
          \`\`\`
      }
    }
  }

  response = $ok
}`;
    assert.deepEqual(guidHits(fenced), []);

    const flushComment = `function "example" {
  response = $ok
  // note
  guid = "g1"
}`;
    assert.deepEqual(guidHits(flushComment), []);

    const blankThenComment = `function "example" {
  response = $ok

  // note
  guid = "g1"
}`;
    const blankThenCommentHits = guidHits(blankThenComment);
    assert.equal(blankThenCommentHits.length, 1);
    assert.equal(blankThenCommentHits[0]?.line, 5);
    assert.equal(
      blankThenCommentHits[0]?.message,
      "guid must not have a blank line above it when it follows a single-line value",
    );

    const commentThenBlank = `function "example" {
  response = $ok
  // note

  guid = "g1"
}`;
    const commentThenBlankHits = guidHits(commentThenBlank);
    assert.equal(commentThenBlankHits.length, 1);
    assert.equal(
      commentThenBlankHits[0]?.message,
      "guid must not have a blank line above it when it follows a single-line value",
    );

    const closerFlushComment = `function "example" {
  input {
  }

  stack {
  }

  response = $ok

  test ok {
    expect.to_equal ($ok) {
      value = 1
    }
  }
  // note
  guid = "g1"
}`;
    const closerFlushHits = guidHits(closerFlushComment);
    assert.equal(closerFlushHits.length, 1);
    assert.equal(closerFlushHits[0]?.line, 16);
    assert.equal(
      closerFlushHits[0]?.message,
      "guid must have a blank line above it when it follows a block closer",
    );

    const closerBlankComment = `function "example" {
  input {
  }

  stack {
  }

  response = $ok

  test ok {
    expect.to_equal ($ok) {
      value = 1
    }
  }

  // note
  guid = "g1"
}`;
    assert.deepEqual(guidHits(closerBlankComment), []);
  });

  it("guid_placement honors disabled_rules and disable:next", () => {
    const extraBlank = `function "example" {
  response = $ok

  guid = "g1"
}`;
    const hits = guidHits(extraBlank);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.severity, "warning");

    const disabled = guidHits(extraBlank, { disabled_rules: ["guid_placement"] });
    assert.equal(disabled.length, 0);

    const suppressed = `function "example" {
  response = $ok
  // xanoscriptlint:disable:next guid_placement

  guid = "g1"
}`;
    assert.equal(guidHits(suppressed).length, 0);
  });

  it("lock_placement accepts canonical db.get and db.query", () => {
    const getText = `function "example" {
  input {
  }

  stack {
    db.get seat_reservation {
      field_name = "seat_code"
      field_value = "absent"
      lock = true
      output = ["id", "seat_code", "hold_count"]
    } as $missing
  }

  response = $ok
}`;
    const queryText = `function "example" {
  input {
  }

  stack {
    db.query ticket_batch {
      lock = true
      where = $db.ticket_batch.batch_ref in $list_refs
      sort = {id: "asc"}
      return = {type: "list"}
      output = ["id", "batch_ref", "hold_count"]
    } as $locked_rows
  }

  response = $ok
}`;
    const wrappedFieldValue = `function "example" {
  input {
  }

  stack {
    db.get seat_reservation {
      field_name = "seat_code"
      field_value = [
        true
        false
      ]
      lock = true
      output = ["id"]
    } as $missing
  }

  response = $ok
}`;
    assert.deepEqual(lockHits(getText), []);
    assert.deepEqual(lockHits(queryText), []);
    assert.deepEqual(lockHits(wrappedFieldValue), []);
  });

  it("lock_placement flags lock after output in db.get", () => {
    const text = `function "example" {
  input {
  }

  stack {
    db.get seat_reservation {
      field_name = "seat_code"
      field_value = "absent"
      output = ["id", "seat_code", "hold_count"]
      lock = true
    } as $missing
  }

  response = $ok
}`;
    const hits = lockHits(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.line, 10);
    assert.equal(hits[0]?.column, 7);
    assert.equal(hits[0]?.severity, "warning");
    assert.equal(hits[0]?.message, "lock must immediately follow `field_value`");

    const wrapped = `function "example" {
  input {
  }

  stack {
    db.get seat_reservation {
      field_name = "seat_code"
      field_value = [
        true
        false
      ]
      output = ["id"]
      lock = true
    } as $missing
  }

  response = $ok
}`;
    const wrappedHits = lockHits(wrapped);
    assert.equal(wrappedHits.length, 1);
    assert.equal(wrappedHits[0]?.line, 13);
    assert.equal(wrappedHits[0]?.message, "lock must immediately follow `field_value`");
  });

  it("lock_placement flags lock last in db.query", () => {
    const text = `function "example" {
  input {
  }

  stack {
    db.query ticket_batch {
      where = $db.ticket_batch.batch_ref in $list_refs
      sort = {id: "asc"}
      return = {type: "list"}
      output = ["id", "batch_ref", "hold_count"]
      lock = true
    } as $locked_rows
  }

  response = $ok
}`;
    const hits = lockHits(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.line, 11);
    assert.equal(hits[0]?.column, 7);
    assert.equal(hits[0]?.severity, "warning");
    assert.equal(hits[0]?.message, "lock must be the first member of `db.query`");

    const quotedFence = `function "example" {
  input {
  }

  stack {
    db.query ticket_batch {
      where = $db.ticket_batch.note == "mark with \`\`\`"
      return = {type: "list"}
      lock = true
    } as $locked_rows
  }

  response = $ok
}`;
    const quotedHits = lockHits(quotedFence);
    assert.equal(quotedHits.length, 1);
    assert.equal(quotedHits[0]?.line, 9);
    assert.equal(quotedHits[0]?.message, "lock must be the first member of `db.query`");
  });

  it("lock_placement ignores lock inside an object literal or another statement", () => {
    const text = `function "example" {
  input {
  }

  stack {
    var $hold {
      value = {
        lock: true
      }
    }
    db.edit seat_reservation {
      field_name = "seat_code"
      field_value = "A1"
      data = {hold_count: 1}
      lock = true
    } as $row
    db.add ticket_batch {
      data = {
        batch_ref: "T-1"
        lock: false
      }
    } as $created
  }

  response = $created
}`;
    assert.deepEqual(lockHits(text), []);
  });

  it("lock_placement is off by default", () => {
    const text = `function "example" {
  input {
  }

  stack {
    db.get seat_reservation {
      field_name = "seat_code"
      field_value = "absent"
      output = ["id"]
      lock = true
    } as $missing
  }

  response = $ok
}`;
    const off = lintFile({ path: "a.xs", text }, resolveConfig({}, "/tmp", null));
    assert.equal(
      off.some((v) => v.ruleId === "lock_placement"),
      false,
    );
    assert.equal(lockHits(text).length, 1);
  });

  it("lock_placement honors disabled_rules and disable:next", () => {
    const text = `function "example" {
  input {
  }

  stack {
    db.query ticket_batch {
      where = $db.ticket_batch.batch_ref in $list_refs
      lock = true
    } as $locked_rows
  }

  response = $ok
}`;
    const hits = lockHits(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.severity, "warning");

    const disabled = lockHits(text, { disabled_rules: ["lock_placement"] });
    assert.equal(disabled.length, 0);

    const suppressed = `function "example" {
  input {
  }

  stack {
    db.query ticket_batch {
      where = $db.ticket_batch.batch_ref in $list_refs
      // xanoscriptlint:disable:next lock_placement
      lock = true
    } as $locked_rows
  }

  response = $ok
}`;
    assert.equal(lockHits(suppressed).length, 0);
  });

  it("tags_placement accepts tags immediately before each anchor", () => {
    const samples = [
      `function "example" {
  response = $ok
${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`,
      `function "example" {
  response = $ok
${inlineTagsLine(TAGS_SHORT)}

  test widget_reindex {
    input = {}
  }

  guid = "g1"
}`,
      `agent widget_drafter {
  canonical = "wDft"
${inlineTagsLine(TAGS_AGENT)}
  llm = {
    type: "openai"
  }
  guid = "g1"
}`,
      `mcp_server widget_admin {
  canonical = "wAdm"
  instructions = "admin"
${inlineTagsLine(TAGS_SHORT)}
  tools = [{name: "list_widgets"}]
  guid = "g1"
}`,
      `query "client_config" {
  response = $config
${inlineTagsLine(TAGS_SHORT)}
  cache = {ttl: 60}
  guid = "g1"
}`,
      `query "admin/encryption_test" verb=POST {
  response = $result
${inlineTagsLine(TAGS_SHORT)}
  external_access = false
  guid = "g1"
}`,
      `query "cms/page_snapshot" verb=GET {
  response = $page
${inlineTagsLine(TAGS_SHORT)}
  history = false
  guid = "g1"
}`,
    ];
    for (const text of samples) {
      assert.deepEqual(tagsHits(text), [], text);
    }
  });

  it("tags_placement accepts tags at the end when there is no anchor", () => {
    const text = `function "example" {
  response = $ok
${inlineTagsLine(TAGS_SHORT)}
}`;
    assert.deepEqual(tagsHits(text), []);
    assert.deepEqual(
      tagsHits(`function "example" {
  response = $ok
}`),
      [],
    );
    assert.deepEqual(
      tagsHits(`function "example" {
  response = $ok
${wrappedTagsBlock(TAGS_V64)}
}`),
      [],
    );
  });

  it("tags_placement flags tags after guid, test, llm, tools, cache, external_access, or history", () => {
    const afterGuid = `function "example" {
  response = $ok
  guid = "g1"
${inlineTagsLine(TAGS_SHORT)}
}`;
    const guidHit = tagsHits(afterGuid);
    assert.equal(guidHit.length, 1);
    assert.equal(guidHit[0]?.severity, "warning");
    assert.equal(guidHit[0]?.message, "tags must be placed immediately before `guid`");

    const afterTest = `function "example" {
  response = $ok

  test widget_reindex {
    input = {}
  }

${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`;
    assert.equal(
      tagsHits(afterTest)[0]?.message,
      "tags must be placed immediately before `test`",
    );

    const afterLlm = `agent widget_drafter {
  canonical = "wDft"
  llm = {
    type: "openai"
  }
${inlineTagsLine(TAGS_AGENT)}
  guid = "g1"
}`;
    assert.equal(
      tagsHits(afterLlm)[0]?.message,
      "tags must be placed immediately before `llm`",
    );

    const afterTools = `mcp_server widget_admin {
  canonical = "wAdm"
  instructions = "admin"
  tools = [{name: "list_widgets"}]
${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`;
    assert.equal(
      tagsHits(afterTools)[0]?.message,
      "tags must be placed immediately before `tools`",
    );

    const afterCache = `query "client_config" {
  response = $config
  cache = {ttl: 60}
${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`;
    assert.equal(
      tagsHits(afterCache)[0]?.message,
      "tags must be placed immediately before `cache`",
    );

    const afterExternalAccess = `query "admin/encryption_test" verb=POST {
  response = $result
  external_access = false
${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`;
    assert.equal(
      tagsHits(afterExternalAccess)[0]?.message,
      "tags must be placed immediately before `external_access`",
    );

    const afterHistory = `query "cms/page_snapshot" verb=GET {
  response = $page
  history = false
${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`;
    assert.equal(
      tagsHits(afterHistory)[0]?.message,
      "tags must be placed immediately before `history`",
    );
  });

  it("tags_placement flags blank lines above and below tags", () => {
    const missingAbove = `function "example" {
  response = {
    ok: true
  }
${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`;
    const missingAboveHits = tagsHits(missingAbove);
    assert.equal(
      missingAboveHits.some(
        (v) => v.message === "tags must have a blank line above it when it follows a block closer",
      ),
      true,
    );

    const extraAbove = `function "example" {
  response = $ok

${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`;
    assert.equal(
      tagsHits(extraAbove).some(
        (v) =>
          v.message ===
          "tags must not have a blank line above it when it follows a single-line value",
      ),
      true,
    );

    const extraBelow = `function "example" {
  response = $ok
${inlineTagsLine(TAGS_SHORT)}

  guid = "g1"
}`;
    assert.equal(
      tagsHits(extraBelow).some(
        (v) =>
          v.message ===
          "tags must not have a blank line below it when followed by a single-line value",
      ),
      true,
    );

    const missingBelowWrapped = `function "example" {
  response = $ok
${wrappedTagsBlock(TAGS_V64)}
  guid = "g1"
}`;
    assert.equal(
      tagsHits(missingBelowWrapped).some(
        (v) =>
          v.message ===
          "tags must have a blank line below it when it is wrapped or followed by a test block",
      ),
      true,
    );

    const missingBelowTest = `function "example" {
  response = $ok
${inlineTagsLine(TAGS_SHORT)}
  test widget_reindex {
    input = {}
  }

  guid = "g1"
}`;
    assert.equal(
      tagsHits(missingBelowTest).some(
        (v) =>
          v.message ===
          "tags must have a blank line below it when it is wrapped or followed by a test block",
      ),
      true,
    );

    const blankBeforeCloser = `function "example" {
  response = $ok
${wrappedTagsBlock(TAGS_V64)}

}`;
    assert.equal(
      tagsHits(blankBeforeCloser).some(
        (v) =>
          v.message ===
          "tags must not have a blank line below it when followed by a single-line value",
      ),
      true,
    );
  });

  it("tags_placement ignores tags inside literals and honors disabled_rules", () => {
    const fenced = `function "example" {
  stack {
    var $ok {
      value = {
        system_prompt: """
          tags = ["domain:widgets"]
          guid = "nested"
          """
      }
    }
  }

  response = $ok
  guid = "g1"
}`;
    assert.deepEqual(tagsHits(fenced), []);

    const misplaced = `function "example" {
  response = $ok
  guid = "g1"
${inlineTagsLine(TAGS_SHORT)}
}`;
    assert.equal(tagsHits(misplaced, { disabled_rules: ["tags_placement"] }).length, 0);
  });

  it("tags_placement accepts mcp_server_trigger tags immediately before actions", () => {
    const text = `mcp_server_trigger check_visitor {
  mcp_server = "Bookshop"

  input {
    json? auth
  }

  stack {
    var $greeting {
      value = "hello"
    }
  }

  response = {greeting: $greeting}
  tags = ["books", "demo"]
  actions = {connection: true}
  guid = "example-guid-1"
}`;
    assert.deepEqual(tagsHits(text), []);
  });

  it("tags_placement flags mcp_server_trigger tags after actions", () => {
    const text = `mcp_server_trigger check_visitor {
  mcp_server = "Bookshop"

  input {
    json? auth
  }

  stack {
    var $greeting {
      value = "hello"
    }
  }

  response = {greeting: $greeting}
  actions = {connection: true}
  tags = ["books", "demo"]
  guid = "example-guid-1"
}`;
    const hits = tagsHits(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.severity, "warning");
    assert.equal(hits[0]?.message, "tags must be placed immediately before `actions`");
  });

  it("tags_placement accepts table_trigger tags after actions", () => {
    const text = `table_trigger on_insert {
  stack {
  }

  actions = {insert: true}
  tags = ["books", "demo"]
  guid = "example-guid-2"
}`;
    assert.deepEqual(tagsHits(text), []);
  });

  it("tags_placement flags table_trigger tags before actions", () => {
    const text = `table_trigger on_insert {
  stack {
  }

  tags = ["books", "demo"]
  actions = {insert: true}
  guid = "example-guid-2"
}`;
    const hits = tagsHits(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.message, "tags must be placed immediately before `guid`");
  });

  it("tags_placement flags mcp_server_trigger tags not immediately before guid when actions is absent", () => {
    const afterGuid = `mcp_server_trigger check_visitor {
  mcp_server = "Bookshop"

  input {
    json? auth
  }

  stack {
    var $greeting {
      value = "hello"
    }
  }

  response = {greeting: $greeting}
  guid = "example-guid-1"
  tags = ["books", "demo"]
}`;
    const hits = tagsHits(afterGuid);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.message, "tags must be placed immediately before `guid`");

    const beforeGuid = `mcp_server_trigger check_visitor {
  mcp_server = "Bookshop"

  input {
    json? auth
  }

  stack {
    var $greeting {
      value = "hello"
    }
  }

  response = {greeting: $greeting}
  tags = ["books", "demo"]
  guid = "example-guid-1"
}`;
    assert.deepEqual(tagsHits(beforeGuid), []);
  });

  it("no_trailing_comments flags comments in the construct tail", () => {
    const aboveGuid = `function "example" {
  input {
  }

  stack {
  }

  response = $ok
  // leftover
  guid = "g1"
}`;
    const aboveHits = trailingCommentHits(aboveGuid);
    assert.equal(aboveHits.length, 1);
    assert.equal(aboveHits[0]?.line, 9);
    assert.equal(aboveHits[0]?.column, 3);
    assert.equal(aboveHits[0]?.severity, "warning");
    assert.equal(
      aboveHits[0]?.message,
      "trailing comment will be moved to the file header on push",
    );

    const afterGuid = `function "example" {
  input {
  }

  stack {
  }

  response = $ok
  guid = "g1"
  // leftover
}`;
    const afterHits = trailingCommentHits(afterGuid);
    assert.equal(afterHits.length, 1);
    assert.equal(afterHits[0]?.line, 10);
    assert.equal(
      afterHits[0]?.message,
      "trailing comment will be moved to the file header on push",
    );

    const blankSeparated = `function "example" {
  input {
  }

  stack {
  }

  response = $ok

  // leftover

  guid = "g1"
}`;
    assert.equal(trailingCommentHits(blankSeparated).length, 1);

    const stacked = `function "example" {
  response = $ok
  // first
  // second
  guid = "g1"
}`;
    const stackedHits = trailingCommentHits(stacked);
    assert.equal(stackedHits.length, 2);
    assert.deepEqual(
      stackedHits.map((v) => v.line),
      [3, 4],
    );

    const afterCloser = `function "example" {
  input {
  }

  stack {
  }

  response = $ok
  guid = "g1"
}
// after closer`;
    const closerHits = trailingCommentHits(afterCloser);
    assert.equal(closerHits.length, 1);
    assert.equal(closerHits[0]?.line, 11);
    assert.equal(
      closerHits[0]?.message,
      "comment after the closing } is invalid XanoScript and will be moved to the file header on push",
    );

    const onlyBody = `function "example" {
  // only
}`;
    const onlyHits = trailingCommentHits(onlyBody);
    assert.equal(onlyHits.length, 1);
    assert.equal(onlyHits[0]?.line, 2);
    assert.equal(
      onlyHits[0]?.message,
      "trailing comment will be moved to the file header on push",
    );

    const directive = `function "example" {
  response = $ok
  // xanoscriptlint:disable:next guid_placement
  guid = "g1"
}`;
    const directiveHits = trailingCommentHits(directive);
    assert.equal(directiveHits.length, 1);
    assert.equal(directiveHits[0]?.line, 3);
  });

  it("no_trailing_comments ignores nested comments, headers, and fenced text", () => {
    assert.deepEqual(trailingCommentHits(CLEAN_XS), []);

    const nestedInStack = `function "example" {
  input {
  }

  stack {
    var $ok {
      value = 1
    }
    // nested, survives push
  }

  response = $ok
  guid = "g1"
}`;
    assert.deepEqual(trailingCommentHits(nestedInStack), []);

    const nestedLastBody = `function "example" {
  input {
  }

  stack {
    var $ok {
      value = 1
    }
    // nested last in stack
  }
}`;
    assert.deepEqual(trailingCommentHits(nestedLastBody), []);

    const fenced = `function "example" {
  input {
  }

  stack {
    db.query item {
      mock = {
        sample: \`\`\`
          // not a real comment
          \`\`\`
      }
    }
  }
}`;
    assert.deepEqual(trailingCommentHits(fenced), []);
  });

  it("no_trailing_comments is on by default and honors disable directives", () => {
    const text = `function "example" {
  response = $ok
  // leftover
  guid = "g1"
}`;
    const hits = trailingCommentHits(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.severity, "warning");

    const disabled = trailingCommentHits(text, { disabled_rules: ["no_trailing_comments"] });
    assert.equal(disabled.length, 0);

    const suppressed = `function "example" {
  response = $ok
  // xanoscriptlint:disable no_trailing_comments
  // leftover
  guid = "g1"
}`;
    assert.equal(trailingCommentHits(suppressed).length, 0);
  });

  it("per-rule severity override applies", () => {
    const file = { path: "a.xs", text: EMPTY_RUN_XS };
    const violations = lintFile(
      file,
      config({ empty_function_run: "warning" }),
    );
    const hit = violations.find((v) => v.ruleId === "empty_function_run");
    assert.equal(hit?.severity, "warning");
  });

  it("indentation flags under-indented blocks, pipe continuations, and shifted bodies", () => {
    const opted = { opt_in_rules: ["indentation"] };
    assert.deepEqual(indentHits(CLEAN_XS, opted), []);

    const transaction = indentHits(INDENT_TRANSACTION_XS, opted);
    assert.deepEqual(
      transaction.map((v) => v.line),
      [8, 9, 10, 11, 12],
    );
    assert.equal(transaction[0]?.message, "expected indent 8, found 6");
    assert.equal(transaction[0]?.severity, "warning");
    assert.equal(transaction[2]?.message, "expected indent 10, found 8");

    const pipes = indentHits(INDENT_FOREACH_XS, opted);
    assert.deepEqual(
      pipes.map((v) => v.line),
      [7, 8],
    );
    assert.equal(pipes[0]?.message, "expected indent 6, found 4");

    assert.deepEqual(indentHits(INDENT_PIPE_BLANK_XS, opted), []);
    const pipeBlank = indentHits(INDENT_PIPE_BLANK_DEEP_XS, opted);
    assert.deepEqual(
      pipeBlank.map((v) => v.line),
      [10],
    );
    assert.equal(pipeBlank[0]?.message, "expected indent 8, found 10");

    assert.deepEqual(indentHits(INDENT_CHAIN_GROUPS_XS, opted), []);
    const groups = indentHits(INDENT_CHAIN_GROUPS_BROKEN_XS, opted);
    assert.deepEqual(
      groups.map((v) => v.line),
      [10],
    );
    assert.equal(groups[0]?.message, "expected indent 4, found 2");

    const fence = indentHits(INDENT_FENCE_XS, opted);
    assert.deepEqual(
      fence.map((v) => v.line),
      [7, 8, 9, 10, 11, 12, 13],
    );

    const triple = indentHits(INDENT_TRIPLE_XS, opted);
    assert.deepEqual(
      triple.map((v) => v.line),
      [6, 7, 10],
    );

    const skip = indentHits(INDENT_TRIPLE_SKIP_XS, opted);
    assert.deepEqual(
      skip.map((v) => v.line),
      [6, 7, 10],
    );

    assert.deepEqual(indentHits(INDENT_FLAT_NESTED_XS, opted), []);
    const deep = indentHits(INDENT_FLAT_NESTED_DEEP_XS, opted);
    assert.deepEqual(
      deep.map((v) => v.line),
      [13, 14, 15, 16],
    );
    assert.equal(deep[0]?.message, "expected indent 8, found 10");
    assert.equal(deep[3]?.message, "expected indent 6, found 8");

    const outdented = indentHits(INDENT_FENCE_OUTDENTED_XS, opted);
    assert.deepEqual(
      outdented.map((v) => [v.line, v.message]),
      [
        [13, "expected indent 8, found 0"],
        [14, "expected indent 10, found 2"],
        [15, "expected indent 8, found 0"],
      ],
    );
  });

  it("indentation treats adjacent ([ and ({ as one level", () => {
    const opted = { opt_in_rules: ["indentation"] };
    assert.deepEqual(indentHits(INDENT_FOREACH_ARRAY_XS, opted), []);
    const array = indentHits(INDENT_FOREACH_ARRAY_DEEP_XS, opted);
    assert.deepEqual(
      array.map((v) => [v.line, v.message]),
      [
        [7, "expected indent 6, found 8"],
        [8, "expected indent 6, found 8"],
        [9, "expected indent 4, found 6"],
      ],
    );

    assert.deepEqual(indentHits(INDENT_GROUPED_OBJECT_XS, opted), []);
    const grouped = indentHits(INDENT_GROUPED_OBJECT_DEEP_XS, opted);
    assert.deepEqual(
      grouped.map((v) => [v.line, v.message]),
      [
        [8, "expected indent 8, found 10"],
        [10, "expected indent 8, found 10"],
        [11, "expected indent 6, found 8"],
      ],
    );

    assert.deepEqual(indentHits(INDENT_NESTED_PARENS_XS, opted), []);
    const nested = indentHits(INDENT_NESTED_PARENS_SHALLOW_XS, opted);
    assert.deepEqual(
      nested.map((v) => [v.line, v.message]),
      [[8, "expected indent 10, found 8"]],
    );
  });

  it("indentation reports nothing for an unbalanced file or a tab indent", () => {
    const opted = { only_rules: ["indentation", "separator_indentation"] };
    assert.deepEqual(indentHits(INDENT_UNBALANCED_XS, opted), []);
    assert.deepEqual(indentHits(INDENT_TAB_XS, opted), []);

    const crossed = `function "example" {
input {
]

  stack {
  }
}`;
    assert.deepEqual(indentHits(crossed, opted), []);
    assert.deepEqual(separatorHits(crossed, opted), []);
  });

  it("indentation is opt-in and honors disable directives", () => {
    assert.deepEqual(indentHits(INDENT_TRANSACTION_XS), []);

    const disabled = indentHits(INDENT_TRANSACTION_XS, {
      opt_in_rules: ["indentation"],
      disabled_rules: ["indentation"],
    });
    assert.deepEqual(disabled, []);

    const suppressed = `function "example" {
  input {
  }

  stack {
    // xanoscriptlint:disable:next indentation
  db.add widget {
      data = {id: $id}
    }
  }

  response = $ok
}`;
    assert.deepEqual(indentHits(suppressed, { opt_in_rules: ["indentation"] }), []);
  });

  it("separator_indentation flags whitespace-only lines at the wrong width", () => {
    const opted = { opt_in_rules: ["separator_indentation"] };
    assert.deepEqual(separatorHits(CLEAN_XS, opted), []);
    assert.deepEqual(separatorHits(INDENT_FLAT_SEPARATOR_XS, opted), []);
    assert.deepEqual(separatorHits(INDENT_GROUPED_OBJECT_XS, opted), []);
    const groupedSep = separatorHits(INDENT_GROUPED_OBJECT_SHALLOW_SEP_XS, opted);
    assert.deepEqual(
      groupedSep.map((v) => v.line),
      [9],
    );
    assert.equal(groupedSep[0]?.message, "expected separator width 6, found 4");
    const flatSep = separatorHits(INDENT_FLAT_SEPARATOR_SHALLOW_XS, opted);
    assert.deepEqual(
      flatSep.map((v) => v.line),
      [14],
    );
    assert.equal(flatSep[0]?.message, "expected separator width 8, found 6");

    const hits = separatorHits(SEPARATOR_XS, opted);
    assert.deepEqual(
      hits.map((v) => v.line),
      [4, 9],
    );
    assert.equal(hits[0]?.message, "expected separator width 0, found 2");
    assert.equal(hits[1]?.message, "expected separator width 2, found 0");
    assert.equal(hits[0]?.severity, "warning");
  });

  it("separator_indentation is opt-in and honors disable directives", () => {
    assert.deepEqual(separatorHits(SEPARATOR_XS), []);

    const suppressed = `function "example" {
  input {
  }
  // xanoscriptlint:disable separator_indentation
  
  stack {
  }

  response = $ok
}`;
    assert.deepEqual(
      separatorHits(suppressed, { opt_in_rules: ["separator_indentation"] }),
      [],
    );
  });

  it("separator_indentation flags empty lines inside a \"\"\" body", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(
      path.join(fixtures, "violations/separator_triple_empty.xs"),
      "utf8",
    );
    const opted = { opt_in_rules: ["separator_indentation"] };
    assert.deepEqual(separatorHits(before), []);
    const hits = separatorHits(before, opted);
    assert.deepEqual(
      hits.map((v) => v.line),
      [6, 11, 25],
    );
    assert.equal(hits[0]?.message, "expected separator width 6, found 0");
    assert.equal(hits[1]?.message, "expected separator width 6, found 0");
    assert.equal(hits[2]?.message, "expected separator width 8, found 0");
    assert.equal(hits[0]?.severity, "warning");

    const kept = readFileSync(
      path.join(fixtures, "clean/separator_triple_whitespace_kept.xs"),
      "utf8",
    );
    assert.deepEqual(separatorHits(kept, opted), []);
  });

  it("separator_indentation skips an unterminated \"\"\" string and honors a disable around an empty body line", () => {
    const opted = { opt_in_rules: ["separator_indentation"] };
    const unterminated = `function "example" {
  input {
  }

  stack {
    var $prompt {
      value = """
        Translate.

        Keep this gap.
    }
  }

  response = $ok
}`;
    assert.deepEqual(separatorHits(unterminated, opted), []);

    const suppressed = `function "example" {
  input {
  }

  stack {
    // xanoscriptlint:disable separator_indentation
    var $prompt {
      value = """
        Translate.

        Keep this gap.
        """
    }
    // xanoscriptlint:enable separator_indentation
  }

  response = $ok
}`;
    assert.deepEqual(separatorHits(suppressed, opted), []);
  });

  it("statement_spacing is opt-in and flags a blank after a single-line sibling", () => {
    const before = readFileSync(
      path.join(spacingFixtures, "violations/statement_spacing.xs"),
      "utf8",
    );
    const opted = { opt_in_rules: ["statement_spacing"] };
    assert.deepEqual(statementSpacingHits(before), []);
    const hits = statementSpacingHits(before, opted);
    assert.deepEqual(
      hits.map((v) => v.line),
      [5, 8, 13, 18, 28, 35, 43],
    );
    assert.deepEqual(
      hits.map((v) => v.column),
      [5, 5, 5, 9, 5, 9, 7],
    );
    assert.equal(
      hits[0]?.message,
      "blank line not allowed after a single-line statement with no adjacent comment",
    );
    assert.equal(hits[0]?.severity, "warning");
    const kept = readFileSync(
      path.join(spacingFixtures, "clean/statement_spacing_kept.xs"),
      "utf8",
    );
    assert.deepEqual(statementSpacingHits(kept, opted), []);
  });

  it("statement_spacing skips an unbalanced file and honors disable directives", () => {
    const opted = { opt_in_rules: ["statement_spacing"] };
    const unbalanced = `function "example" {
  input {
    int id

    text name
`;
    assert.deepEqual(statementSpacingHits(unbalanced, opted), []);

    const commented = `function "example" {
  input {
    // kept beside a comment
    int id

    text name

    // and beside the next one
    uuid order_uuid
  }

  stack {
  }

  response = $ok
}`;
    assert.deepEqual(statementSpacingHits(commented, opted), []);

    const region = `// xanoscriptlint:disable statement_spacing
function "example" {
  input {
    int other
    int id

    text name
  }

  stack {
  }

  response = $ok
}`;
    assert.deepEqual(statementSpacingHits(region, opted), []);

    const disabled = `function "example" {
  input {
    int id

    text name
  }

  stack {
  }

  response = $ok
}`;
    assert.deepEqual(
      statementSpacingHits(disabled, {
        opt_in_rules: ["statement_spacing"],
        disabled_rules: ["statement_spacing"],
      }),
      [],
    );
  });
});

function txConfig(overrides: Parameters<typeof resolveConfig>[0] = {}) {
  const extraOnly = Array.isArray(overrides.only_rules)
    ? overrides.only_rules.filter((id): id is string => typeof id === "string")
    : [];
  const only =
    extraOnly.length > 0
      ? extraOnly
      : ["transaction_boundaries", "transaction_locks", "transaction_stale_reads"];
  const rest = { ...overrides };
  delete rest.only_rules;
  return resolveConfig(
    {
      only_rules: only,
      caller_transaction: ["helpers/**"],
      ...rest,
    },
    "/tmp",
    null,
  );
}

function fnXs(name: string, stack: string, extra = ""): string {
  return `function "${name}" {
  input {
  }

  stack {
${stack}
  }
${extra}
  response = $ok
}`;
}

function boundaryHits(text: string, filePath = "a.xs") {
  return lintFile({ path: filePath, text }, txConfig()).filter(
    (v) => v.ruleId === "transaction_boundaries",
  );
}

function staleHits(text: string, filePath = "a.xs") {
  return lintFile({ path: filePath, text }, txConfig()).filter(
    (v) => v.ruleId === "transaction_stale_reads",
  );
}

function lockHitsTx(text: string, filePath = "a.xs") {
  return lintFile({ path: filePath, text }, txConfig()).filter(
    (v) => v.ruleId === "transaction_locks",
  );
}

function lockSummary(text: string, filePath = "a.xs") {
  return lockHitsTx(text, filePath).map((v) => ({ line: v.line, message: v.message }));
}

function indentBlock(text: string, spaces: number): string {
  return text
    .split("\n")
    .map((line) => (line.length === 0 ? line : `${" ".repeat(spaces)}${line}`))
    .join("\n");
}

function txBlock(...parts: string[]): string {
  return `db.transaction {
  stack {
${indentBlock(parts.join("\n\n"), 4)}
  }
}`;
}

function lockFn(...parts: string[]): string {
  return fnXs("Wallet/apply_debit", indentBlock(parts.join("\n\n"), 4));
}

function lineOf(text: string, needle: string, nth = 1): number {
  let seen = 0;
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].includes(needle)) {
      seen += 1;
      if (seen === nth) {
        return i + 1;
      }
    }
  }
  throw new Error(`no line ${nth} containing ${needle}`);
}

function getWallet(name: string, extra = ""): string {
  return `db.get wallet {
  field_name = "id"
  field_value = $input.id${extra}
} as $${name}`;
}

function editWallet(data: string, key = "$input.id"): string {
  return `db.edit wallet {
  field_name = "id"
  field_value = ${key}
  data = {${data}}
} as $updated`;
}

function listWallets(name: string, ...members: string[]): string {
  return [
    "db.query wallet {",
    "  where = $db.wallet.user_id == $input.user_id",
    ...members.map((member) => `  ${member}`),
    `} as $${name}`,
  ].join("\n");
}

function eachRow(list: string, item: string, body: string): string {
  return `foreach (${list}) {
  each as $${item} {
${indentBlock(body, 4)}
  }
}`;
}

const SINGLE_FIX = {
  same: "add lock = true",
  move: "move the read into the db.transaction that holds the write and add lock = true",
  wrap: "wrap the read and the write in one db.transaction and add lock = true",
};

const LIST_FIX = {
  same: 'add sort = {id: "asc"} and lock = true to the query',
  move: "move the query into the db.transaction that holds the write, sort it by id ascending, and add lock = true",
  wrap: "wrap the query and the writes in one db.transaction, sort the query by id ascending, and add lock = true",
};

const SORT_FIX = "sort by id ascending so locks follow the order other lockers use";

const STALE_FIX = {
  move: "move the read into the db.transaction that holds the write",
  wrap: "wrap the read and the write in one db.transaction",
};

const STALE_LIST_FIX = {
  move: "move the query into the db.transaction that holds the write",
  wrap: "wrap the query and the writes in one db.transaction",
};

const LIST_RETURN = 'return = {type: "list"}';

describe("transaction_boundaries", () => {
  it("flags lock = true outside db.transaction", () => {
    const text = fnXs(
      "Wallet/read_row",
      `    db.get wallet {
      field_name = "id"
      field_value = $input.id
      lock = true
    } as $row`,
    );
    const hits = boundaryHits(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.message, "`lock = true` must be inside `db.transaction`");
    assert.equal(hits[0]?.severity, "error");
    assert.equal(hits[0]?.line, 6);
  });

  it("flags lock = true on a compact single-line block outside db.transaction", () => {
    const hits = boundaryHits(fnXs("Wallet/read_rows", "    db.query wallet {lock = true} as $rows"));
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.message, "`lock = true` must be inside `db.transaction`");
    assert.equal(hits[0]?.line, 6);

    const commented = fnXs("Wallet/read_rows", "    db.query wallet {} as $rows // {lock = true}");
    assert.deepEqual(boundaryHits(commented), []);

    const quoted = fnXs("Wallet/read_rows", '    db.query wallet {where = "{lock = true}"} as $rows');
    assert.deepEqual(boundaryHits(quoted), []);
  });

  it("accepts lock = true inside db.transaction", () => {
    const text = fnXs(
      "Wallet/read_row",
      `    db.transaction {
      stack {
        db.get wallet {
          field_name = "id"
          field_value = $input.id
          lock = true
        } as $row
      }
    }`,
    );
    assert.deepEqual(boundaryHits(text), []);
  });

  it("skips lock = true outside a transaction in a caller-transaction file", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    db.get wallet {
      field_name = "id"
      field_value = $input.id
      lock = true
    } as $row`,
    );
    assert.deepEqual(boundaryHits(text, "helpers/apply_debit.xs"), []);
  });

  it("flags a nested db.transaction", () => {
    const text = fnXs(
      "Inventory/reserve_stock",
      `    db.transaction {
      stack {
        db.transaction {
          stack {
            db.get inventory_item {
              field_name = "id"
              field_value = $input.id
            } as $item
          }
        }
      }
    }`,
    );
    const hits = boundaryHits(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.message, "`db.transaction` must not nest inside another `db.transaction`");
  });

  it("flags a caller-transaction file that opens db.transaction", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    db.transaction {
      stack {
        db.get wallet {
          field_name = "id"
          field_value = $input.id
          lock = true
        } as $row
      }
    }`,
    );
    const hits = boundaryHits(text, "helpers/apply_debit.xs");
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.message, "caller-transaction file must not open db.transaction");
  });

  it("flags function.run of a callee that opens db.transaction", () => {
    const callee = fnXs(
      "Wallet/settle",
      `    db.transaction {
      stack {
        db.get wallet {
          field_name = "id"
          field_value = $input.id
        } as $row
      }
    }`,
    );
    const caller = fnXs(
      "Inventory/reserve_stock",
      `    db.transaction {
      stack {
        function.run "Wallet/settle" {
          input = {id: $input.wallet_id}
        } as $settled
      }
    }`,
    );
    const hits = lintFiles(
      [
        { path: "wallet/settle.xs", text: callee },
        { path: "inventory/reserve.xs", text: caller },
      ],
      txConfig(),
    ).filter((v) => v.ruleId === "transaction_boundaries");
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.file, "inventory/reserve.xs");
    assert.equal(hits[0]?.message, 'function.run "Wallet/settle" opens its own db.transaction');
  });

  it("flags function.run of a caller-transaction callee outside db.transaction", () => {
    const helper = fnXs(
      "Wallet/apply_debit",
      `    db.get wallet {
      field_name = "id"
      field_value = $input.id
      lock = true
    } as $row`,
    );
    const caller = fnXs(
      "Inventory/reserve_stock",
      `    function.run "Wallet/apply_debit" {
      input = {id: $input.wallet_id}
    } as $debited`,
    );
    const hits = lintFiles(
      [
        { path: "helpers/apply_debit.xs", text: helper },
        { path: "inventory/reserve.xs", text: caller },
      ],
      txConfig(),
    ).filter((v) => v.ruleId === "transaction_boundaries");
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.file, "inventory/reserve.xs");
    assert.equal(
      hits[0]?.message,
      'function.run "Wallet/apply_debit" must run inside db.transaction',
    );
  });

  it("accepts function.run of a caller-transaction callee inside db.transaction", () => {
    const helper = fnXs(
      "Wallet/apply_debit",
      `    db.get wallet {
      field_name = "id"
      field_value = $input.id
      lock = true
    } as $row`,
    );
    const caller = fnXs(
      "Inventory/reserve_stock",
      `    db.transaction {
      stack {
        function.run "Wallet/apply_debit" {
          input = {id: $input.wallet_id}
        } as $debited
      }
    }`,
    );
    const hits = lintFiles(
      [
        { path: "helpers/apply_debit.xs", text: helper },
        { path: "inventory/reserve.xs", text: caller },
      ],
      txConfig(),
    ).filter((v) => v.ruleId === "transaction_boundaries");
    assert.deepEqual(hits, []);
  });

  it("flags a duplicate function name and skips callee checks for it", () => {
    const first = fnXs(
      "Wallet/settle",
      `    db.get wallet {
      field_name = "id"
      field_value = $input.id
    } as $row`,
    );
    const second = fnXs(
      "Wallet/settle",
      `    db.transaction {
      stack {
        db.get wallet {
          field_name = "id"
          field_value = $input.id
        } as $row
      }
    }`,
    );
    const caller = fnXs(
      "Inventory/reserve_stock",
      `    db.transaction {
      stack {
        function.run "Wallet/settle" {
          input = {id: $input.wallet_id}
        } as $settled
      }
    }`,
    );
    const hits = lintFiles(
      [
        { path: "wallet/settle_a.xs", text: first },
        { path: "wallet/settle_b.xs", text: second },
        { path: "inventory/reserve.xs", text: caller },
      ],
      txConfig(),
    ).filter((v) => v.ruleId === "transaction_boundaries");
    assert.deepEqual(
      hits.map((v) => ({ file: v.file, message: v.message })),
      [
        {
          file: "wallet/settle_a.xs",
          message: 'function "Wallet/settle" is defined more than once',
        },
        {
          file: "wallet/settle_b.xs",
          message: 'function "Wallet/settle" is defined more than once',
        },
      ],
    );
  });

  it("ignores lock = true in comments, strings, fences, and test blocks", () => {
    const text = `function "Wallet/read_row" {
  input {
  }

  stack {
    // db.transaction {
    var $note {
      value = "lock = true"
    }
    db.get wallet {
      field_name = "id"
      field_value = $input.id
      mock = {
        "ignored": \`\`\`
          lock = true
          db.transaction {
          }
          \`\`\`
      }
    } as $row
  }

  test "fixture lock" {
    db.get wallet {
      field_name = "id"
      field_value = 1
      lock = true
    } as $row
  }

  response = $ok
}`;
    assert.deepEqual(boundaryHits(text), []);
  });

  it("honors disable:next", () => {
    const text = fnXs(
      "Wallet/read_row",
      `    // xanoscriptlint:disable:next transaction_boundaries
    db.get wallet {
      field_name = "id"
      field_value = $input.id
      lock = true
    } as $row`,
    );
    assert.deepEqual(boundaryHits(text), []);
  });

  it("is off by default", () => {
    const text = fnXs(
      "Wallet/read_row",
      `    db.get wallet {
      field_name = "id"
      field_value = $input.id
      lock = true
    } as $row`,
    );
    const off = lintFile({ path: "a.xs", text }, resolveConfig({}, "/tmp", null));
    assert.equal(
      off.some((v) => v.ruleId === "transaction_boundaries"),
      false,
    );
  });
});

describe("transaction_stale_reads", () => {
  it("flags a write inside db.transaction after an outside read of the same table", () => {
    const text = fnXs(
      "Inventory/rename_item",
      `    db.get inventory_item {
      field_name = "id"
      field_value = $input.id
    } as $item

    db.transaction {
      stack {
        db.edit inventory_item {
          field_name = "id"
          field_value = $input.id
          data = {
            name: $input.name
          }
        } as $updated
      }
    }`,
    );
    const hits = staleHits(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.severity, "warning");
    assert.match(hits[0]?.message ?? "", /db\.edit inventory_item/);
  });

  it("accepts a re-read of the table inside the transaction", () => {
    const text = fnXs(
      "Inventory/rename_item",
      `    db.get inventory_item {
      field_name = "id"
      field_value = $input.id
    } as $item

    db.transaction {
      stack {
        db.get inventory_item {
          field_name = "id"
          field_value = $input.id
        } as $fresh

        db.edit inventory_item {
          field_name = "id"
          field_value = $input.id
          data = {
            name: $input.name
          }
        } as $updated
      }
    }`,
    );
    assert.deepEqual(staleHits(text), []);
  });

  it("handles a quoted table name", () => {
    const text = fnXs(
      "Inventory/rename_item",
      `    db.get "inventory_item" {
      field_name = "id"
      field_value = $input.id
    } as $item

    db.transaction {
      stack {
        db.patch "inventory_item" {
          field_name = "id"
          field_value = $input.id
          data = {
            name: $input.name
          }
        } as $updated
      }
    }`,
    );
    assert.equal(staleHits(text).length, 1);
  });

  it("still flags when a later outside read follows the transaction", () => {
    const text = fnXs(
      "Inventory/rename_item",
      `    db.get inventory_item {
      field_name = "id"
      field_value = $input.id
    } as $item

    db.transaction {
      stack {
        db.edit inventory_item {
          field_name = "id"
          field_value = $input.id
          data = {
            name: $input.name
          }
        } as $updated
      }
    }

    db.get inventory_item {
      field_name = "id"
      field_value = $input.id
    } as $after`,
    );
    assert.equal(staleHits(text).length, 1);
  });

  it("skips caller-transaction files", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    db.get wallet {
      field_name = "id"
      field_value = $input.id
    } as $row

    db.transaction {
      stack {
        db.edit wallet {
          field_name = "id"
          field_value = $input.id
          data = {
            balance: $input.balance
          }
        } as $updated
      }
    }`,
    );
    assert.equal(staleHits(text, "a.xs").length, 1);
    assert.deepEqual(staleHits(text, "helpers/apply_debit.xs"), []);
  });

  it("ignores writes inside test blocks", () => {
    const text = `function "Inventory/rename_item" {
  input {
  }

  stack {
    db.get inventory_item {
      field_name = "id"
      field_value = $input.id
    } as $item
  }

  test "edits a fixture row" {
    db.transaction {
      stack {
        db.edit inventory_item {
          field_name = "id"
          field_value = 1
          data = {
            name: "sample"
          }
        } as $updated
      }
    }
  }

  response = $ok
}`;
    assert.deepEqual(staleHits(text), []);
  });

  it("is off by default", () => {
    const text = fnXs(
      "Inventory/rename_item",
      `    db.get inventory_item {
      field_name = "id"
      field_value = $input.id
    } as $item

    db.transaction {
      stack {
        db.del inventory_item {
          field_name = "id"
          field_value = $input.id
        }
      }
    }`,
    );
    const off = lintFile({ path: "a.xs", text }, resolveConfig({}, "/tmp", null));
    assert.equal(
      off.some((v) => v.ruleId === "transaction_stale_reads"),
      false,
    );
  });
});

describe("transaction_locks", () => {
  it("flags an unlocked read whose variable feeds a later write data block", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    db.transaction {
      stack {
        db.get wallet {
          field_name = "id"
          field_value = $input.id
        } as $fresh

        db.edit wallet {
          field_name = "id"
          field_value = $fresh.id
          data = {
            balance: $fresh.balance
          }
        } as $updated
      }
    }`,
    );
    const hits = lockHitsTx(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.severity, "error");
    assert.equal(hits[0]?.line, 8);
    assert.match(hits[0]?.message ?? "", /unlocked read of wallet as \$fresh/);
  });

  it("accepts lock = true on that read", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    db.transaction {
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
    }`,
    );
    assert.deepEqual(lockHitsTx(text), []);
  });

  it("does not treat field_value or } as $var as a data reference", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    db.transaction {
      stack {
        db.get wallet {
          field_name = "id"
          field_value = $input.id
        } as $fresh

        db.edit wallet {
          field_name = "id"
          field_value = $fresh.id
          data = {
            name: $input.name
          }
        } as $fresh
      }
    }`,
    );
    assert.deepEqual(lockHitsTx(text), []);
  });

  it("flags an unlocked single db.query", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    db.query wallet {
      where = $db.wallet.id == $input.id
      return = {type: "single"}
    } as $fresh

    db.patch wallet {
      field_name = "id"
      field_value = $input.id
      data = {
        balance: $fresh.balance
      }
    } as $updated`,
    );
    const hits = lockHitsTx(text);
    assert.equal(hits.length, 1);
    assert.equal(
      hits[0]?.message,
      "unlocked read of wallet as $fresh is used in db.patch data on line 11; wrap the read and the write in one db.transaction and add lock = true",
    );
  });

  it("ignores a list db.query", () => {
    const text = fnXs(
      "Wallet/list_rows",
      `    db.query wallet {
      where = $db.wallet.user_id == $input.user_id
      return = {type: "list"}
    } as $rows

    db.edit wallet {
      field_name = "id"
      field_value = $input.id
      data = {
        note: $rows
      }
    } as $updated`,
    );
    assert.deepEqual(lockHitsTx(text), []);
  });

  it("does not treat a commented type: \"single\" as a single db.query", () => {
    const text = fnXs(
      "Wallet/list_rows",
      `    db.query wallet {
      where = $db.wallet.user_id == $input.user_id
      return = {
        type: "list"
        // type: "single"
      }
    } as $rows

    db.edit wallet {
      field_name = "id"
      field_value = $input.id
      data = {
        note: $rows
      }
    } as $updated`,
    );
    assert.deepEqual(lockHitsTx(text), []);
  });

  it("still flags a single db.query when a comment sits in the return object", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    db.query wallet {
      where = $db.wallet.id == $input.id
      return = {
        type: "single"
        // type: "list"
      }
    } as $fresh

    db.patch wallet {
      field_name = "id"
      field_value = $input.id
      data = {
        balance: $fresh.balance
      }
    } as $updated`,
    );
    assert.equal(lockHitsTx(text).length, 1);
  });

  it("runs in caller-transaction files", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    db.get wallet {
      field_name = "id"
      field_value = $input.id
    } as $fresh

    db.edit wallet {
      field_name = "id"
      field_value = $input.id
      data = {
        balance: $fresh.balance
      }
    } as $updated`,
    );
    assert.equal(lockHitsTx(text, "helpers/apply_debit.xs").length, 1);
  });

  it("ignores $var inside comments, strings, and test blocks", () => {
    const text = `function "Wallet/apply_debit" {
  input {
  }

  stack {
    db.get wallet {
      field_name = "id"
      field_value = $input.id
    } as $fresh

    db.edit wallet {
      field_name = "id"
      field_value = $input.id
      data = {
        // copied from $fresh.balance
        note: "held $fresh.balance"
        name: $input.name
      }
    } as $updated
  }

  test "uses a fixture row" {
    db.get wallet {
      field_name = "id"
      field_value = 1
    } as $fresh

    db.edit wallet {
      field_name = "id"
      field_value = 1
      data = {
        balance: $fresh.balance
      }
    } as $updated
  }

  response = $ok
}`;
    assert.deepEqual(lockHitsTx(text), []);
  });

  it("does not treat $row inside a triple-quoted data note as a reference", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    db.get wallet {
      field_name = "id"
      field_value = $input.id
    } as $row

    db.edit wallet {
      field_name = "id"
      field_value = $input.id
      data = {
        note: """
          copied from $row
          """
        name: $input.name
      }
    } as $updated`,
    );
    assert.deepEqual(lockHitsTx(text), []);
  });

  it("treats a compact single-line return of type single as a single read", () => {
    const write = `

    db.edit wallet {
      field_name = "id"
      field_value = $input.id
      data = {
        balance: $row.balance
      }
    } as $updated`;
    const compact = fnXs(
      "Wallet/apply_debit",
      `    db.query wallet {return = {type: "single"}} as $row${write}`,
    );
    const hits = lockHitsTx(compact);
    assert.equal(hits.length, 1);
    assert.equal(
      hits[0]?.message,
      "unlocked read of wallet as $row is used in db.edit data on line 8; wrap the read and the write in one db.transaction and add lock = true",
    );

    const commented = fnXs(
      "Wallet/apply_debit",
      `    db.query wallet {} as $row // {return = {type: "single"}}${write}`,
    );
    assert.deepEqual(lockHitsTx(commented), []);

    const quoted = fnXs(
      "Wallet/apply_debit",
      `    db.query wallet {where = "{return = {type: 'single'}}"} as $row${write}`,
    );
    assert.deepEqual(lockHitsTx(quoted), []);
  });

  it("keeps data after a triple-quoted note containing a quote and closing brace", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    db.get wallet {
      field_name = "id"
      field_value = $input.id
    } as $row

    db.edit wallet {
      field_name = "id"
      field_value = $input.id
      data = {
        note: """
          said " }
          """
        balance: $row.balance
      }
    } as $updated`,
    );
    const hits = lockHitsTx(text);
    assert.equal(hits.length, 1);
    assert.equal(
      hits[0]?.message,
      "unlocked read of wallet as $row is used in db.edit data on line 11; wrap the read and the write in one db.transaction and add lock = true",
    );
  });

  it("honors disable:next on the read", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    // xanoscriptlint:disable:next transaction_locks
    db.get wallet {
      field_name = "id"
      field_value = $input.id
    } as $fresh

    db.edit wallet {
      field_name = "id"
      field_value = $input.id
      data = {
        balance: $fresh.balance
      }
    } as $updated`,
    );
    assert.deepEqual(lockHitsTx(text), []);
  });

  it("is off by default", () => {
    const text = fnXs(
      "Wallet/apply_debit",
      `    db.get wallet {
      field_name = "id"
      field_value = $input.id
    } as $fresh

    db.edit wallet {
      field_name = "id"
      field_value = $input.id
      data = {
        balance: $fresh.balance
      }
    } as $updated`,
    );
    const off = lintFile({ path: "a.xs", text }, resolveConfig({}, "/tmp", null));
    assert.equal(
      off.some((v) => v.ruleId === "transaction_locks"),
      false,
    );
  });

  it("follows a one-hop var into write data", () => {
    const text = lockFn(`db.transaction {
  stack {
    db.get author_practice_bundle {
      field_name = "id"
      field_value = $input.id
    } as $bundle

    var $updated_bundle_source {
      value = $bundle.source|set:"topicUUIDs":$final_topic_uuids
    }

    db.edit author_practice_bundle {
      field_name = "id"
      field_value = $input.id
      data = {source: $updated_bundle_source}
    } as $approved_bundle
  }
}`);
    assert.deepEqual(lockSummary(text), [
      {
        line: lineOf(text, "db.get"),
        message: `unlocked read of author_practice_bundle as $bundle is used in db.edit data on line ${lineOf(text, "db.edit")} via $updated_bundle_source; add lock = true`,
      },
    ]);
  });

  it("names every hop of a multi-hop var chain", () => {
    const text = lockFn(
      txBlock(
        getWallet("row"),
        "var $balance {\n  value = $row.balance\n}",
        "var $next_balance {\n  value = $balance - $input.amount\n}",
        editWallet("balance: $next_balance"),
      ),
    );
    assert.deepEqual(lockSummary(text), [
      {
        line: lineOf(text, "db.get"),
        message: `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(text, "db.edit")} via $balance -> $next_balance; add lock = true`,
      },
    ]);
  });

  it("follows var.update inside conditional and inside foreach", () => {
    const viaConditional = lockFn(
      txBlock(
        getWallet("row"),
        "var $payload {\n  value = {}\n}",
        `conditional {
  if ($input.reset) {
    var.update $payload {
      value = $payload|set:"balance":$row.balance
    }
  }
}`,
        editWallet("balance: $payload.balance"),
      ),
    );
    assert.deepEqual(lockHitsTx(viaConditional).map((v) => v.message), [
      `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(viaConditional, "db.edit")} via $payload; add lock = true`,
    ]);

    const viaForeach = lockFn(
      txBlock(
        getWallet("row"),
        "var $total {\n  value = 0\n}",
        eachRow("$input.amounts", "amount", "var.update $total {\n  value = $total + $amount + $row.balance\n}"),
        editWallet("balance: $total"),
      ),
    );
    assert.deepEqual(lockHitsTx(viaForeach).map((v) => v.message), [
      `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(viaForeach, "db.edit")} via $total; add lock = true`,
    ]);
  });

  it("picks the single-read fix text from where the read and the write sit", () => {
    const write = editWallet("balance: $row.balance");
    const cases: Array<{ text: string; path?: string; fix: string }> = [
      { text: lockFn(txBlock(getWallet("row"), write)), fix: SINGLE_FIX.same },
      { text: lockFn(getWallet("row"), write), path: "helpers/apply_debit.xs", fix: SINGLE_FIX.same },
      { text: lockFn(getWallet("row"), txBlock(write)), fix: SINGLE_FIX.move },
      { text: lockFn(txBlock(getWallet("row")), txBlock(write)), fix: SINGLE_FIX.move },
      { text: lockFn(txBlock(getWallet("row")), write), fix: SINGLE_FIX.wrap },
      { text: lockFn(getWallet("row"), write), fix: SINGLE_FIX.wrap },
    ];
    for (const { text, path: filePath, fix } of cases) {
      assert.deepEqual(lockSummary(text, filePath), [
        {
          line: lineOf(text, "db.get"),
          message: `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(text, "db.edit")}; ${fix}`,
        },
      ]);
    }
  });

  it("does not count a db.del field_value as a single-read use", () => {
    const text = lockFn(
      txBlock(getWallet("row"), 'db.del wallet {\n  field_name = "id"\n  field_value = $row.id\n}'),
    );
    assert.deepEqual(lockHitsTx(text), []);
  });

  it("reports the original read when an unlocked read keyed by it feeds the write", () => {
    const text = lockFn(
      txBlock(
        getWallet("wallet"),
        'db.get ledger {\n  field_name = "id"\n  field_value = $wallet.ledger_id\n} as $ledger',
        editWallet("note: $ledger.note"),
      ),
    );
    assert.deepEqual(lockSummary(text), [
      {
        line: lineOf(text, "db.get wallet"),
        message: `unlocked read of wallet as $wallet is used in db.edit data on line ${lineOf(text, "db.edit")} via $ledger; add lock = true`,
      },
    ]);
  });

  it("treats a locked read keyed by tainted data as clean", () => {
    const text = lockFn(
      txBlock(
        getWallet("wallet"),
        'db.get ledger {\n  field_name = "id"\n  field_value = $wallet.ledger_id\n  lock = true\n} as $ledger',
        editWallet("note: $ledger.note"),
      ),
    );
    assert.deepEqual(lockHitsTx(text), []);
  });

  it("treats lock = true outside any transaction as unlocked except in a caller-transaction file", () => {
    const text = lockFn(getWallet("row", "\n  lock = true"), editWallet("balance: $row.balance"));
    assert.deepEqual(lockSummary(text), [
      {
        line: lineOf(text, "db.get"),
        message: `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(text, "db.edit")}; ${SINGLE_FIX.wrap}`,
      },
    ]);

    const inTransaction = lintFile(
      { path: "function/wallet/apply_debit_in_transaction.xs", text },
      txConfig({ caller_transaction: ["**/*_in_transaction.xs"] }),
    ).filter((v) => v.ruleId === "transaction_locks");
    assert.deepEqual(inTransaction, []);
  });

  it("flags the unlocked list query from the approval flow", () => {
    const text = lockFn(`db.transaction {
  stack {
    db.query author_practice_topic {
      where = $db.author_practice_topic.bundle_id == $input.id && $db.author_practice_topic.is_approved == false
      return = {type: "list"}
      output = ["id", "replaced_id"]
    } as $draft_topics

    foreach ($draft_topics) {
      each as $draft_topic {
        db.edit author_practice_topic {
          field_name = "id"
          field_value = $draft_topic.id
          data = {is_approved: true}
        } as $approved_topic
      }
    }
  }
}`);
    assert.deepEqual(lockSummary(text), [
      {
        line: lineOf(text, "db.query"),
        message: `unlocked list read of author_practice_topic as $draft_topics drives db.edit on line ${lineOf(text, "db.edit")} via $draft_topic; ${LIST_FIX.same}`,
      },
    ]);
  });

  it("flags an unlocked list driving writes through data and field_value", () => {
    const writes = [
      { op: "db.edit", body: editWallet("balance: $row.balance + $input.amount") },
      { op: "db.edit", body: editWallet("is_active: false", "$row.id") },
    ];
    for (const { op, body } of writes) {
      const text = lockFn(txBlock(listWallets("rows", LIST_RETURN), eachRow("$rows", "row", body)));
      assert.deepEqual(lockSummary(text), [
        {
          line: lineOf(text, "db.query"),
          message: `unlocked list read of wallet as $rows drives ${op} on line ${lineOf(text, `${op} wallet`)} via $row; ${LIST_FIX.same}`,
        },
      ]);
    }
  });

  it("picks the list-read fix text from where the query and the write sit", () => {
    const query = listWallets("rows", LIST_RETURN);
    const loop = eachRow("$rows", "row", editWallet("is_active: false", "$row.id"));
    const cases = [
      { text: lockFn(txBlock(query, loop)), fix: LIST_FIX.same },
      { text: lockFn(query, txBlock(loop)), fix: LIST_FIX.move },
      { text: lockFn(txBlock(query), loop), fix: LIST_FIX.wrap },
      { text: lockFn(query, loop), fix: LIST_FIX.wrap },
    ];
    for (const { text, fix } of cases) {
      assert.deepEqual(lockHitsTx(text).map((v) => v.message), [
        `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(text, "db.edit")} via $row; ${fix}`,
      ]);
    }
  });

  it("follows a list filtered into a derived array before the loop", () => {
    const text = lockFn(
      txBlock(
        listWallets("rows", LIST_RETURN),
        "var $pending {\n  value = $rows|filter:$$.is_active\n}",
        eachRow("$pending", "row", editWallet("is_active: false", "$row.id")),
      ),
    );
    assert.deepEqual(lockHitsTx(text).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(text, "db.edit")} via $pending -> $row; ${LIST_FIX.same}`,
    ]);
  });

  it("accepts a locked list sorted by id ascending", () => {
    for (const sort of ['sort = {id: "asc"}', 'sort = {wallet.id: "asc"}']) {
      const text = lockFn(
        txBlock(
          listWallets("rows", sort, LIST_RETURN, "lock = true"),
          eachRow("$rows", "row", editWallet("is_active: false", "$row.id")),
        ),
      );
      assert.deepEqual(lockHitsTx(text), [], sort);
    }
  });

  it("flags a locked list with no sort, id descending, or another first key", () => {
    for (const sort of [null, 'sort = {id: "desc"}', 'sort = {created_at: "asc"}']) {
      const members = sort === null ? [LIST_RETURN, "lock = true"] : [sort, LIST_RETURN, "lock = true"];
      const text = lockFn(
        txBlock(
          listWallets("rows", ...members),
          eachRow("$rows", "row", editWallet("is_active: false", "$row.id")),
        ),
      );
      assert.deepEqual(lockSummary(text), [
        {
          line: lineOf(text, "db.query"),
          message: `locked list read of wallet as $rows drives db.edit on line ${lineOf(text, "db.edit")}; ${SORT_FIX}`,
        },
      ], String(sort));
    }
  });

  it("accepts a paged locked list sorted by id ascending", () => {
    const paged = 'return = {type: "list", paging: {page: 1, per_page: 50}}';
    const loop = eachRow("$rows.items", "row", editWallet("is_active: false", "$row.id"));
    const sorted = lockFn(txBlock(listWallets("rows", 'sort = {id: "asc"}', paged, "lock = true"), loop));
    assert.deepEqual(lockHitsTx(sorted), []);

    const unsorted = lockFn(txBlock(listWallets("rows", paged, "lock = true"), loop));
    assert.deepEqual(lockHitsTx(unsorted).map((v) => v.message), [
      `locked list read of wallet as $rows drives db.edit on line ${lineOf(unsorted, "db.edit")}; ${SORT_FIX}`,
    ]);
  });

  it("treats a locked list outside any transaction as unlocked", () => {
    const text = lockFn(
      listWallets("rows", 'sort = {id: "asc"}', LIST_RETURN, "lock = true"),
      eachRow("$rows", "row", editWallet("is_active: false", "$row.id")),
    );
    assert.deepEqual(lockHitsTx(text).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(text, "db.edit")} via $row; ${LIST_FIX.wrap}`,
    ]);
  });

  it("accepts the approval flow's locked list and its per-row locked re-read", () => {
    const lockedList = lockFn(`db.transaction {
  stack {
    db.query author_practice_topic {
      where = $db.author_practice_topic.bundle_id == $input.id && $db.author_practice_topic.is_approved == false
      sort = {id: "asc"}
      return = {type: "list"}
      output = ["id", "replaced_id"]
      lock = true
    } as $draft_topics

    foreach ($draft_topics) {
      each as $draft_topic {
        db.edit author_practice_topic {
          field_name = "id"
          field_value = $draft_topic.id
          data = {is_approved: true}
        } as $approved_topic
      }
    }
  }
}`);
    assert.deepEqual(lockHitsTx(lockedList), []);

    const reRead = lockFn(`db.transaction {
  stack {
    db.query author_practice_topic {
      where = $db.author_practice_topic.bundle_id == $input.id && $db.author_practice_topic.is_approved == false
      sort = {id: "asc"}
      return = {type: "list"}
      output = ["id"]
    } as $draft_topic_candidates

    foreach ($draft_topic_candidates) {
      each as $candidate {
        db.get author_practice_topic {
          field_name = "id"
          field_value = $candidate.id
          lock = true
        } as $locked_topic

        db.edit author_practice_topic {
          field_name = "id"
          field_value = $locked_topic.id
          data = {is_approved: true}
        } as $approved_topic
      }
    }
  }
}`);
    assert.deepEqual(lockHitsTx(reRead), []);
  });

  it("ignores writes to a different table", () => {
    const ledgerEdit = (key: string, data: string) =>
      `db.edit ledger {\n  field_name = "id"\n  field_value = ${key}\n  data = {${data}}\n} as $updated`;
    const single = lockFn(txBlock(getWallet("row"), ledgerEdit("$row.ledger_id", "balance: $row.balance")));
    assert.deepEqual(lockHitsTx(single), []);

    const list = lockFn(
      txBlock(
        listWallets("rows", LIST_RETURN),
        eachRow("$rows", "row", ledgerEdit("$row.ledger_id", "balance: $row.balance")),
      ),
    );
    assert.deepEqual(lockHitsTx(list), []);
  });

  it("clears taint when a var is overwritten from a locked read", () => {
    const overwrite = (lock: string) =>
      lockFn(
        getWallet("row"),
        txBlock(
          `db.query wallet {\n  where = $db.wallet.id == $input.id\n  return = {type: "single"}${lock}\n} as $fresh`,
          "var.update $row {\n  value = $fresh\n}",
          editWallet("balance: $row.balance"),
        ),
      );
    assert.deepEqual(lockHitsTx(overwrite("\n  lock = true")), []);

    const unlocked = overwrite("");
    assert.deepEqual(lockSummary(unlocked), [
      {
        line: lineOf(unlocked, "db.query"),
        message: `unlocked read of wallet as $fresh is used in db.edit data on line ${lineOf(unlocked, "db.edit")} via $row; add lock = true`,
      },
    ]);
  });

  it("keeps taint when only one branch overwrites the var", () => {
    const overwrite = "var.update $row {\n  value = $fresh\n}";
    const branches = (withElse: boolean) =>
      lockFn(
        txBlock(
          getWallet("row"),
          getWallet("fresh", "\n  lock = true"),
          [
            "conditional {",
            "  if ($input.refresh) {",
            indentBlock(overwrite, 4),
            "  }",
            ...(withElse ? ["", "  else {", indentBlock(overwrite, 4), "  }"] : []),
            "}",
          ].join("\n"),
          editWallet("balance: $row.balance"),
        ),
      );
    const oneBranch = branches(false);
    assert.deepEqual(lockSummary(oneBranch), [
      {
        line: lineOf(oneBranch, "db.get"),
        message: `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(oneBranch, "db.edit")}; add lock = true`,
      },
    ]);
    assert.deepEqual(lockHitsTx(branches(true)), []);
  });

  it("carries taint around a loop back edge", () => {
    const loop = (reset: boolean) =>
      lockFn(
        txBlock(
          getWallet("row"),
          "var $carry {\n  value = 0\n}",
          eachRow(
            "$input.amounts",
            "amount",
            [
              ...(reset ? ["var.update $carry {\n  value = 0\n}"] : []),
              editWallet("balance: $carry"),
              "var.update $carry {\n  value = $row.balance + $amount\n}",
            ].join("\n\n"),
          ),
        ),
      );
    const backEdge = loop(false);
    assert.deepEqual(lockSummary(backEdge), [
      {
        line: lineOf(backEdge, "db.get"),
        message: `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(backEdge, "db.edit")} via $carry; add lock = true`,
      },
    ]);
    assert.deepEqual(lockHitsTx(loop(true)), []);
  });

  it("treats an unlocked re-read keyed by a held key as locked", () => {
    const reread = (key: string) =>
      lockFn(
        txBlock(
          getWallet("locked", "\n  lock = true"),
          `db.query wallet {\n  where = $db.wallet.id == ${key}\n  return = {type: "single"}\n} as $again`,
          editWallet("balance: $again.balance"),
        ),
      );
    assert.deepEqual(lockHitsTx(reread("$locked.id")), []);
    assert.deepEqual(lockHitsTx(reread("$input.id")), []);

    const notHeld = reread("$input.other_id");
    assert.deepEqual(lockSummary(notHeld), [
      {
        line: lineOf(notHeld, "db.query"),
        message: `unlocked read of wallet as $again is used in db.edit data on line ${lineOf(notHeld, "db.edit")}; add lock = true`,
      },
    ]);

    const otherTx = lockFn(
      txBlock(getWallet("locked", "\n  lock = true")),
      txBlock(
        'db.query wallet {\n  where = $db.wallet.id == $locked.id\n  return = {type: "single"}\n} as $again',
        editWallet("balance: $again.balance"),
      ),
    );
    assert.deepEqual(lockSummary(otherTx), [
      {
        line: lineOf(otherTx, "db.get"),
        message: `locked read of wallet as $locked in another transaction is used in db.edit data on line ${lineOf(otherTx, "db.edit")} via $again; ${STALE_FIX.move}`,
      },
      {
        line: lineOf(otherTx, "db.query"),
        message: `unlocked read of wallet as $again is used in db.edit data on line ${lineOf(otherTx, "db.edit")}; add lock = true`,
      },
    ]);
  });

  it("taints a locked read once its transaction closes", () => {
    const later = (...parts: string[]) =>
      lockFn(txBlock(getWallet("fresh", "\n  lock = true"), "var $balance {\n  value = $fresh.balance\n}"), ...parts);
    const inOther = later(txBlock(editWallet("balance: $balance")));
    assert.deepEqual(lockSummary(inOther), [
      {
        line: lineOf(inOther, "db.get"),
        message: `locked read of wallet as $fresh in another transaction is used in db.edit data on line ${lineOf(inOther, "db.edit")} via $balance; ${STALE_FIX.move}`,
      },
    ]);
    const outside = later(editWallet("balance: $balance"));
    assert.deepEqual(lockSummary(outside), [
      {
        line: lineOf(outside, "db.get"),
        message: `locked read of wallet as $fresh in another transaction is used in db.edit data on line ${lineOf(outside, "db.edit")} via $balance; ${STALE_FIX.wrap}`,
      },
    ]);
    assert.deepEqual(lockHitsTx(later(txBlock(getWallet("fresh", "\n  lock = true"), editWallet("balance: $fresh.balance")))), []);
    assert.deepEqual(lockHitsTx(later(txBlock(editWallet("is_active: false", "$fresh.id")))), []);
    assert.deepEqual(lockHitsTx(later(editWallet("balance: $balance")), "helpers/apply.xs"), []);
  });

  it("drops held keys when their transaction closes", () => {
    const text = lockFn(
      txBlock(getWallet("fresh", "\n  lock = true")),
      txBlock(getWallet("again"), editWallet("balance: $again.balance")),
    );
    assert.deepEqual(lockHitsTx(text).map((v) => v.line), [lineOf(text, "as $again") - 3]);
  });

  it("taints a locked list once its transaction closes", () => {
    const sorted = 'sort = {id: "asc"}';
    const text = lockFn(
      txBlock(listWallets("rows", sorted, LIST_RETURN, "lock = true")),
      eachRow("$rows", "row", txBlock(editWallet("balance: $row.balance + 1", "$row.id"))),
    );
    const wrapOrReread = "wrap the query and the loop in one db.transaction, or re-read each row under lock for the write";
    assert.deepEqual(lockSummary(text), [
      {
        line: lineOf(text, "db.query"),
        message: `locked list read of wallet as $rows in another transaction drives db.edit on line ${lineOf(text, "db.edit")} via $row; ${wrapOrReread}`,
      },
    ]);
    const outside = lockFn(
      txBlock(listWallets("rows", sorted, LIST_RETURN, "lock = true")),
      eachRow("$rows", "row", editWallet("balance: $row.balance + 1", "$row.id")),
    );
    assert.deepEqual(lockHitsTx(outside).map((v) => v.message), [
      `locked list read of wallet as $rows in another transaction drives db.edit on line ${lineOf(outside, "db.edit")} via $row; ${wrapOrReread}`,
    ]);
    const enclosing = lockFn(
      txBlock(listWallets("rows", sorted, LIST_RETURN, "lock = true")),
      txBlock(eachRow("$rows", "row", editWallet("balance: $row.balance + 1", "$row.id"))),
    );
    assert.deepEqual(lockHitsTx(enclosing).map((v) => v.message), [
      `locked list read of wallet as $rows in another transaction drives db.edit on line ${lineOf(enclosing, "db.edit")} via $row; ${STALE_LIST_FIX.move}`,
    ]);
    const unsorted = (write: string) =>
      lockFn(txBlock(listWallets("rows", LIST_RETURN, "lock = true")), eachRow("$rows", "row", write));
    const unsortedPerRow = unsorted(txBlock(editWallet("balance: $row.balance + 1", "$row.id")));
    assert.deepEqual(lockHitsTx(unsortedPerRow).map((v) => v.message), [
      `locked list read of wallet as $rows in another transaction drives db.edit on line ${lineOf(unsortedPerRow, "db.edit")} via $row; ${wrapOrReread} and sort the query by id ascending`,
    ]);
    const unsortedWrap = unsorted(editWallet("balance: $row.balance + 1", "$row.id"));
    assert.deepEqual(lockHitsTx(unsortedWrap).map((v) => v.message), [
      `locked list read of wallet as $rows in another transaction drives db.edit on line ${lineOf(unsortedWrap, "db.edit")} via $row; ${wrapOrReread} and sort the query by id ascending`,
    ]);
    const relocked = lockFn(
      txBlock(listWallets("rows", sorted, LIST_RETURN, "lock = true")),
      eachRow(
        "$rows",
        "row",
        txBlock(
          'db.get wallet {\n  field_name = "id"\n  field_value = $row.id\n  lock = true\n} as $fresh',
          editWallet("balance: $fresh.balance + 1", "$row.id"),
        ),
      ),
    );
    assert.deepEqual(lockHitsTx(relocked), []);
  });

  it("keeps a lock taken inside a per-iteration transaction clean in that iteration", () => {
    const text = lockFn(
      eachRow(
        "$input.ids",
        "id",
        txBlock(
          'db.get wallet {\n  field_name = "id"\n  field_value = $id\n  lock = true\n} as $fresh',
          "var $balance {\n  value = $fresh.balance + 1\n}",
          editWallet("balance: $balance", "$id"),
        ),
      ),
    );
    assert.deepEqual(lockHitsTx(text), []);

    const carried = lockFn(
      "var $total {\n  value = 0\n}",
      eachRow(
        "$input.ids",
        "id",
        txBlock(
          'db.get wallet {\n  field_name = "id"\n  field_value = $id\n  lock = true\n} as $fresh',
          "var.update $total {\n  value = $total + $fresh.balance\n}",
          editWallet("balance: $total", "$id"),
        ),
      ),
    );
    assert.deepEqual(lockHitsTx(carried).map((v) => v.message), [
      `locked read of wallet as $fresh from an earlier loop iteration is used in db.edit data on line ${lineOf(carried, "db.edit")} via $total; re-read the row or recompute the value in the current iteration's db.transaction`,
    ]);

    const carriedRows = lockFn(
      "var $previous {\n  value = []\n}",
      eachRow(
        "$input.batches",
        "batch",
        txBlock(
          eachRow("$previous", "old", editWallet("balance: $old.balance + 1", "$old.id")),
          listWallets("rows", 'sort = {id: "asc"}', LIST_RETURN, "lock = true"),
          "var.update $previous {\n  value = $rows\n}",
        ),
      ),
    );
    assert.deepEqual(lockHitsTx(carriedRows).map((v) => v.message), [
      `locked list read of wallet as $rows from an earlier loop iteration drives db.edit on line ${lineOf(carriedRows, "db.edit")} via $previous -> $old; re-read the rows or recompute the values in the current iteration's db.transaction`,
    ]);
  });

  it("holds a query key only when where is a single id comparison", () => {
    const query = (lockedKey: string, where: string) =>
      lockFn(
        txBlock(
          `db.get wallet {\n  field_name = "id"\n  field_value = ${lockedKey}\n  lock = true\n} as $locked`,
          `db.query wallet {\n  where = ${where}\n  return = {type: "single"}\n} as $again`,
          editWallet("balance: $again.balance"),
        ),
      );
    assert.deepEqual(lockHitsTx(query("$input.id", "$db.wallet.id == $input.id")), []);
    assert.deepEqual(lockHitsTx(query("1", "$db.wallet.id == 1")), []);
    assert.deepEqual(lockHitsTx(query("$input.id |to_int", "$db.wallet.id == $input.id |to_int")), []);
    const or = query("$input.id", "$db.wallet.id == $input.id || $db.wallet.id == $locked.id");
    assert.deepEqual(lockHitsTx(or).map((v) => v.line), [lineOf(or, "db.query")]);
    const and = query("$input.id", "$db.wallet.id == $input.id && $db.wallet.active");
    assert.deepEqual(lockHitsTx(and).map((v) => v.line), [lineOf(and, "db.query")]);
  });

  it("matches held keys by whitespace outside quoted literals only", () => {
    const reread = (lockedKey: string, rereadKey: string) =>
      lockFn(
        txBlock(
          `db.get wallet {\n  field_name = "id"\n  field_value = ${lockedKey}\n  lock = true\n} as $locked`,
          `db.get wallet {\n  field_name = "id"\n  field_value = ${rereadKey}\n} as $again`,
          editWallet("balance: $again.balance"),
        ),
      );
    assert.deepEqual(lockHitsTx(reread('$input.id ~ "a  b"', '$input.id   ~   "a  b"')), []);
    assert.deepEqual(lockHitsTx(reread('$input.id ~ "a  b"', '$input.id ~ "a b"')).length, 1);
  });

  it("keeps a held key through |set: of another field but not of id", () => {
    const alias = (field: string) =>
      lockFn(
        txBlock(
          getWallet("fresh", "\n  lock = true"),
          "var $record {\n  value = $fresh\n}",
          `var.update $record {\n  value = $record|set:"${field}":$input.note\n}`,
          'db.query wallet {\n  where = $db.wallet.id == $record.id\n  return = {type: "single"}\n} as $again',
          editWallet("balance: $again.balance"),
        ),
      );
    assert.deepEqual(lockHitsTx(alias("note")), []);

    const replacedId = alias("id");
    assert.deepEqual(lockHitsTx(replacedId).map((v) => v.line), [lineOf(replacedId, "db.query")]);
  });

  it("does not take taint from a held-key write field_value but still checks its data", () => {
    const perRow = (data: string) =>
      lockFn(
        txBlock(
          listWallets("rows", LIST_RETURN),
          eachRow(
            "$rows",
            "row",
            [
              'db.get wallet {\n  field_name = "id"\n  field_value = $row.id\n  lock = true\n} as $fresh',
              editWallet(data, "$row.id"),
            ].join("\n\n"),
          ),
        ),
      );
    assert.deepEqual(lockHitsTx(perRow("balance: $fresh.balance + $input.amount")), []);

    const stale = perRow("balance: $row.balance + $input.amount");
    assert.deepEqual(lockSummary(stale), [
      {
        line: lineOf(stale, "db.query"),
        message: `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(stale, "db.edit")} via $row; ${LIST_FIX.same}`,
      },
    ]);
  });

  it("still flags a per-row re-read keyed by a key that is never locked", () => {
    const text = lockFn(
      txBlock(
        listWallets("rows", LIST_RETURN),
        eachRow(
          "$rows",
          "row",
          [
            'db.get wallet {\n  field_name = "id"\n  field_value = $row.id\n} as $fresh',
            editWallet('status: "failed"', "$fresh.id"),
          ].join("\n\n"),
        ),
      ),
    );
    assert.deepEqual(lockSummary(text), [
      {
        line: lineOf(text, "db.query"),
        message: `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(text, "db.edit")} via $row -> $fresh; ${LIST_FIX.same}`,
      },
    ]);
  });

  it("keeps the outer loop when an inner loop item is derived from the outer row", () => {
    const nested = (adjustments: string) =>
      lockFn(
        txBlock(
          listWallets("rows", LIST_RETURN),
          eachRow(
            "$rows",
            "row",
            [
              "var $balance {\n  value = 0\n}",
              eachRow(adjustments, "adjustment", "var.update $balance {\n  value = $balance + $adjustment.amount\n}"),
              editWallet("balance: $balance"),
            ].join("\n\n"),
          ),
        ),
      );
    const fromRow = nested("$row.adjustments");
    assert.deepEqual(lockHitsTx(fromRow).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(fromRow, "db.edit")} via $row -> $adjustment -> $balance; ${LIST_FIX.same}`,
    ]);
    assert.deepEqual(lockHitsTx(nested("$input.adjustments")), []);
  });

  it("scans a variable-valued data member", () => {
    const patch = (source: string) =>
      lockFn(
        txBlock(
          getWallet("row"),
          `var $updates {\n  value = {}|set:"balance":${source}\n}`,
          'db.patch wallet {\n  field_name = "id"\n  field_value = $input.id\n  data = $updates\n} as $patched',
        ),
      );
    const tainted = patch("$row.balance");
    assert.deepEqual(lockHitsTx(tainted).map((v) => v.message), [
      `unlocked read of wallet as $row is used in db.patch data on line ${lineOf(tainted, "db.patch")} via $updates; add lock = true`,
    ]);
    assert.deepEqual(lockHitsTx(patch("$input.balance")), []);
  });

  it("exempts a held write key only when the write is keyed by id", () => {
    const text = lockFn(
      txBlock(
        listWallets("rows", LIST_RETURN),
        eachRow(
          "$rows",
          "row",
          [
            'db.get wallet {\n  field_name = "id"\n  field_value = $row.id\n  lock = true\n} as $fresh',
            'db.edit wallet {\n  field_name = "external_id"\n  field_value = $row.id\n  data = {is_active: false}\n} as $updated',
          ].join("\n\n"),
        ),
      ),
    );
    assert.deepEqual(lockHitsTx(text).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(text, "db.edit")} via $row; ${LIST_FIX.same}`,
    ]);
  });

  it("keeps the sort finding when a per-row lock holds the write key", () => {
    const perRow = (sort: string) =>
      lockFn(
        txBlock(
          listWallets("rows", sort, LIST_RETURN, "lock = true"),
          eachRow(
            "$rows",
            "row",
            [
              'db.get wallet {\n  field_name = "id"\n  field_value = $row.id\n  lock = true\n} as $fresh',
              editWallet("is_active: false", "$row.id"),
            ].join("\n\n"),
          ),
        ),
      );
    const descending = perRow('sort = {id: "desc"}');
    assert.deepEqual(lockHitsTx(descending).map((v) => v.message), [
      `locked list read of wallet as $rows drives db.edit on line ${lineOf(descending, "db.edit")}; ${SORT_FIX}`,
    ]);
    assert.deepEqual(lockHitsTx(perRow('sort = {id: "asc"}')), []);
  });

  it("keeps the sort finding through a locked per-row re-read that keys the write", () => {
    const perRow = (...members: string[]) =>
      lockFn(
        txBlock(
          listWallets("rows", ...members),
          eachRow(
            "$rows",
            "row",
            [
              'db.get wallet {\n  field_name = "id"\n  field_value = $row.id\n  lock = true\n} as $fresh',
              editWallet("is_active: false", "$fresh.id"),
            ].join("\n\n"),
          ),
        ),
      );
    const unsorted = perRow(LIST_RETURN, "lock = true");
    assert.deepEqual(lockHitsTx(unsorted).map((v) => v.message), [
      `locked list read of wallet as $rows drives db.edit on line ${lineOf(unsorted, "db.edit")}; ${SORT_FIX}`,
    ]);
    assert.deepEqual(lockHitsTx(perRow('sort = {id: "asc"}', LIST_RETURN, "lock = true")), []);
    assert.deepEqual(lockHitsTx(perRow(LIST_RETURN)), []);
  });

  it("does not hold a read key whose input the read overwrites", () => {
    const rebind = (target: string) =>
      lockFn(
        txBlock(
          getWallet("row", "\n  lock = true"),
          `db.get wallet {\n  field_name = "id"\n  field_value = $row.other_id\n  lock = true\n} as $${target}`,
          'db.get wallet {\n  field_name = "id"\n  field_value = $row.other_id\n} as $other',
          editWallet("balance: $other.balance"),
        ),
      );
    const overwritten = rebind("row");
    assert.deepEqual(lockSummary(overwritten), [
      {
        line: lineOf(overwritten, "as $other") - 3,
        message: `unlocked read of wallet as $other is used in db.edit data on line ${lineOf(overwritten, "db.edit")}; add lock = true`,
      },
    ]);
    assert.deepEqual(lockHitsTx(rebind("next")), []);
  });

  it("sends continue to the loop back edge and break out of the loop", () => {
    const loop = (control: string) =>
      lockFn(
        txBlock(
          getWallet("row"),
          "var $carry {\n  value = 0\n}",
          eachRow(
            "$input.amounts",
            "amount",
            [
              editWallet("balance: $carry"),
              "var.update $carry {\n  value = $row.balance\n}",
              ...(control === "" ? [] : [control]),
              "var.update $carry {\n  value = 0\n}",
            ].join("\n\n"),
          ),
        ),
      );
    const expected = (text: string) => [
      `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(text, "db.edit")} via $carry; add lock = true`,
    ];
    const ownLine = loop("conditional {\n  if ($amount > 0) {\n    continue\n  }\n}");
    assert.deepEqual(lockHitsTx(ownLine).map((v) => v.message), expected(ownLine));
    const inline = loop("conditional {\n  if ($amount > 0) { continue }\n}");
    assert.deepEqual(lockHitsTx(inline).map((v) => v.message), expected(inline));
    assert.deepEqual(lockHitsTx(loop("")), []);
    assert.deepEqual(lockHitsTx(loop("conditional {\n  if ($amount > 0) {\n    break\n  }\n}")), []);
  });

  it("feeds catch the states at throw sites inside try", () => {
    const text = lockFn(
      txBlock(`try_catch {
  try {
${indentBlock(getWallet("row"), 4)}

    var $balance {
      value = $row.balance
    }

    conditional {
      if ($input.fail) {
        throw {
          name = "Failed"
          value = "failed"
        }
      }
    }

    var.update $balance {
      value = 0
    }
  }

  catch {
${indentBlock(editWallet("balance: $balance"), 4)}
  }
}`),
    );
    assert.deepEqual(lockHitsTx(text).map((v) => v.message), [
      `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(text, "db.edit")} via $balance; add lock = true`,
    ]);

    const resetOnBothPaths = lockFn(
      txBlock(
        `try_catch {
  try {
${indentBlock(getWallet("row"), 4)}

    var $balance {
      value = $row.balance
    }

    var.update $balance {
      value = 0
    }
  }

  catch {
    var $balance {
      value = 0
    }
  }
}`,
        editWallet("balance: $balance"),
      ),
    );
    assert.deepEqual(lockHitsTx(resetOnBothPaths), []);
  });

  it("releases a locked read when its transaction closes by throwing", () => {
    const text = lockFn(
      `try_catch {
  try {
${indentBlock(txBlock(getWallet("fresh", "\n  lock = true"), 'throw { name = "Failed" value = "failed" }'), 4)}
  }

  catch {
${indentBlock(editWallet("balance: $fresh.balance"), 4)}
  }
}`,
    );
    assert.deepEqual(lockHitsTx(text).map((v) => v.message), [
      `locked read of wallet as $fresh in another transaction is used in db.edit data on line ${lineOf(text, "db.edit")}; ${STALE_FIX.wrap}`,
    ]);

    const throughFinally = lockFn(
      `try_catch {
  try {
${indentBlock(txBlock(getWallet("fresh", "\n  lock = true"), 'throw { name = "Failed" value = "failed" }'), 4)}
  }

  finally {
${indentBlock(editWallet("balance: $fresh.balance"), 4)}
  }
}`,
    );
    assert.deepEqual(lockHitsTx(throughFinally).map((v) => v.message), [
      `locked read of wallet as $fresh in another transaction is used in db.edit data on line ${lineOf(throughFinally, "db.edit")}; ${STALE_FIX.wrap}`,
    ]);
  });

  it("sends a caught throw to catch without queuing it as a finally leave", () => {
    const text = lockFn(
      txBlock(`try_catch {
  try {
${indentBlock(getWallet("row"), 4)}

    var $balance {
      value = $row.balance
    }

    throw {
      name = "Failed"
      value = "failed"
    }
  }

  catch {
    var.update $balance {
      value = 0
    }
  }

  finally {
${indentBlock(editWallet("balance: $balance"), 4)}
  }
}`),
    );
    assert.deepEqual(lockHitsTx(text), []);
  });

  it("runs finally on paths that leave try and catch", () => {
    const text = lockFn(
      txBlock(`try_catch {
  try {
${indentBlock(getWallet("row"), 4)}

    return { value = $row }
  }

  catch {
    throw { name = "Failed" value = "failed" }
  }

  finally {
${indentBlock(editWallet("balance: $row.balance"), 4)}
  }
}`),
    );
    assert.deepEqual(lockHitsTx(text).map((v) => v.message), [
      `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(text, "db.edit")}; add lock = true`,
    ]);

    const continueThroughFinally = lockFn(
      txBlock(
        getWallet("row"),
        "var $carry {\n  value = 0\n}",
        eachRow(
          "$input.amounts",
          "amount",
          [
            editWallet("balance: $carry"),
            "var.update $carry {\n  value = $row.balance\n}",
            `try_catch {
  try {
    conditional {
      if ($amount > 0) {
        continue
      }
    }
  }

  finally {
    var.update $carry {
      value = 0
    }
  }
}`,
          ].join("\n\n"),
        ),
      ),
    );
    assert.deepEqual(lockHitsTx(continueThroughFinally), []);
  });

  it("does not treat a get filter with a default as the same key as the field", () => {
    const reread = (key: string) =>
      lockFn(
        txBlock(
          getWallet("record", "\n  lock = true"),
          `db.get wallet {\n  field_name = "id"\n  field_value = ${key}\n} as $again`,
          editWallet("balance: $again.balance"),
        ),
      );
    assert.deepEqual(lockHitsTx(reread('$record|get:"id"')), []);
    assert.deepEqual(lockHitsTx(reread("$record.id")), []);
    const fallback = reread('$record|get:"id":$input.other_id');
    assert.deepEqual(lockHitsTx(fallback).map((v) => v.line), [lineOf(fallback, "as $again") - 3]);
  });

  it("drops a held key that a get filter reads from the updated field", () => {
    const update = (field: string, reread: string) =>
      lockFn(
        txBlock(
          getWallet("record", "\n  lock = true"),
          `var.update $record.${field} {\n  value = $input.next_id\n}`,
          `db.get wallet {\n  field_name = "id"\n  field_value = ${reread}\n} as $again`,
          editWallet("balance: $again.balance"),
        ),
      );
    const viaGet = update("id", '$record|get:"id"');
    assert.deepEqual(lockHitsTx(viaGet).map((v) => v.line), [lineOf(viaGet, "as $again") - 3]);
    assert.deepEqual(lockHitsTx(update("note", '$record|get:"id"')), []);
    assert.deepEqual(lockHitsTx(update("id", "$record.id")).length, 1);
  });

  it("drops held keys on a dotted var.update of that path only", () => {
    const update = (field: string) =>
      lockFn(
        txBlock(
          getWallet("record", "\n  lock = true"),
          `var.update $record.${field} {\n  value = $input.other_id\n}`,
          'db.get wallet {\n  field_name = "id"\n  field_value = $record.id\n} as $other',
          editWallet("balance: $other.balance"),
        ),
      );
    assert.deepEqual(lockHitsTx(update("id")).length, 1);
    assert.deepEqual(lockHitsTx(update("note")), []);

    const keepsTaint = lockFn(
      txBlock(getWallet("row"), 'var.update $row.note {\n  value = "seen"\n}', editWallet("balance: $row.balance")),
    );
    assert.deepEqual(lockHitsTx(keepsTaint).length, 1);
  });

  it("drops held keys when a compact function.run or other statement rebinds the variable", () => {
    const rebind = (statement: string) =>
      lockFn(
        txBlock(
          getWallet("row", "\n  lock = true"),
          statement,
          'db.get wallet {\n  field_name = "id"\n  field_value = $row.id\n} as $other',
          editWallet("balance: $other.balance"),
        ),
      );
    assert.deepEqual(lockHitsTx(rebind('function.run "Wallet/choose" {input = {}} as $row')).length, 1);
    assert.deepEqual(
      lockHitsTx(rebind('api.request {\n  url = "https://example.com"\n  method = "GET"\n} as $row')).length,
      1,
    );
    assert.deepEqual(lockHitsTx(rebind('function.run "Wallet/choose" {input = {}} as $choice')), []);
  });

  it("widens a loop that does not converge within the pass limit", () => {
    const chain = (length: number, source: string) => {
      const declared = Array.from({ length }, (_, i) => `var $x${i + 1} {\n  value = 0\n}`);
      const shifts = Array.from(
        { length: length - 1 },
        (_, i) => `var.update $x${length - i} {\n  value = $x${length - i - 1}\n}`,
      );
      return lockFn(
        txBlock(
          getWallet("row"),
          ...declared,
          eachRow(
            "$input.amounts",
            "amount",
            [editWallet(`balance: $x${length}`), ...shifts, `var.update $x1 {\n  value = ${source}\n}`].join("\n\n"),
          ),
        ),
      );
    };
    assert.deepEqual(lockHitsTx(chain(20, "$row.balance")).length, 1);
    assert.deepEqual(lockHitsTx(chain(80, "$row.balance")).length, 1);
    assert.deepEqual(lockHitsTx(chain(80, "$input.balance")), []);
  });

  it("recognizes if and elseif branches whose conditions span several lines", () => {
    const branch = (keyword: string) =>
      lockFn(
        txBlock(
          getWallet("row"),
          "var $balance {\n  value = 0\n}",
          [
            "conditional {",
            ...(keyword === "elseif" ? ["  if ($input.first) {", "    var.update $balance {", "      value = 1", "    }", "  }", ""] : []),
            `  ${keyword} ($input.mode == "copy"`,
            "    && $input.allowed) {",
            "    var.update $balance {",
            "      value = $row.balance",
            "    }",
            "  }",
            "",
            "  else {",
            "    var.update $balance {",
            "      value = 0",
            "    }",
            "  }",
            "}",
          ].join("\n"),
          editWallet("balance: $balance"),
        ),
      );
    for (const keyword of ["if", "elseif"]) {
      const text = branch(keyword);
      assert.deepEqual(lockHitsTx(text).map((v) => v.message), [
        `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(text, "db.edit")} via $balance; add lock = true`,
      ]);
    }
  });

  it("parses one-line if, elseif, and else bodies as branch statements", () => {
    const branches = (compact: string) =>
      lockFn(
        txBlock(
          getWallet("row"),
          "var $balance {\n  value = 0\n}",
          [
            "conditional {",
            `  ${compact}`,
            "",
            "  else {",
            "    var.update $row {",
            "      value = null",
            "    }",
            "",
            "    var.update $balance {",
            "      value = 0",
            "    }",
            "  }",
            "}",
          ].join("\n"),
          editWallet("balance: $row.balance + $balance"),
        ),
      );
    const keepsRow = branches('if ($input.note) { var.update $balance { value = 1 } }');
    assert.deepEqual(lockHitsTx(keepsRow).map((v) => v.message), [
      `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(keepsRow, "db.edit")}; add lock = true`,
    ]);
    assert.deepEqual(lockHitsTx(branches("if ($input.clear) { var.update $row { value = null } }")), []);
    const assigns = lockFn(
      txBlock(
        getWallet("row"),
        "var $balance {\n  value = 0\n}",
        [
          "conditional {",
          "  if ($input.copy) { var.update $balance { value = $row.balance } }",
          '  elseif ($input.half) { var.update $balance { value = 1 } }',
          "  else { var.update $balance { value = 0 } }",
          "}",
        ].join("\n"),
        editWallet("balance: $balance"),
      ),
    );
    assert.deepEqual(lockHitsTx(assigns).map((v) => v.message), [
      `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(assigns, "db.edit")} via $balance; add lock = true`,
    ]);
    assert.deepEqual(lockHitsTx(branches("if ($input.skip) { return { value = null } }")), []);
    assert.deepEqual(lockHitsTx(branches('if ($input.skip) { throw { name = "Skipped" value = "skipped" } }')), []);
  });

  it("merges switch cases like conditional branches", () => {
    const overwrite = "var.update $row {\n  value = $fresh\n}";
    const cases = (withDefault: boolean) =>
      lockFn(
        txBlock(
          getWallet("row"),
          getWallet("fresh", "\n  lock = true"),
          [
            "switch ($input.mode) {",
            '  case ("a") {',
            indentBlock(overwrite, 4),
            "  } break",
            ...(withDefault ? ["", "  default {", indentBlock(overwrite, 4), "  }"] : []),
            "}",
          ].join("\n"),
          editWallet("balance: $row.balance"),
        ),
      );
    assert.deepEqual(lockHitsTx(cases(false)).length, 1);
    assert.deepEqual(lockHitsTx(cases(true)), []);
  });

  it("counts a write in the loop around a list read when rows reach it through an inner loop", () => {
    const batch = (afterLoop: boolean) => {
      const write = editWallet("balance: $sum", "$input.id");
      const body = [
        listWallets("rows", LIST_RETURN),
        "var $sum {\n  value = 0\n}",
        eachRow("$rows", "w", "var.update $sum {\n  value = $sum + $w.balance\n}"),
        ...(afterLoop ? [] : [write]),
      ].join("\n\n");
      return lockFn(txBlock(eachRow("$input.batches", "batch", body), ...(afterLoop ? [write] : [])));
    };
    const inside = batch(false);
    assert.deepEqual(lockHitsTx(inside).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(inside, "db.edit")} via $w -> $sum; ${LIST_FIX.same}`,
    ]);
    assert.deepEqual(lockHitsTx(batch(true)), []);
  });

  it("counts a write in a loop around the item loop when the list is read before both", () => {
    const batch = (afterLoop: boolean) => {
      const write = editWallet("balance: $sum", "$input.id");
      const body = [
        "var $sum {\n  value = 0\n}",
        eachRow("$rows", "w", "var.update $sum {\n  value = $sum + $w.balance\n}"),
        ...(afterLoop ? [] : [write]),
      ].join("\n\n");
      return lockFn(
        txBlock(
          listWallets("rows", LIST_RETURN),
          eachRow("$input.batches", "batch", body),
          ...(afterLoop ? [write] : []),
        ),
      );
    };
    const inside = batch(false);
    assert.deepEqual(lockHitsTx(inside).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(inside, "db.edit")} via $w -> $sum; ${LIST_FIX.same}`,
    ]);
    assert.deepEqual(lockHitsTx(batch(true)), []);
  });

  it("carries taint through the value a write returns", () => {
    const viaLedger = (source: string) =>
      lockFn(
        txBlock(
          getWallet("row"),
          `db.edit ledger {\n  field_name = "id"\n  field_value = $input.ledger_id\n  data = {balance: ${source}}\n} as $entry`,
          editWallet("balance: $entry.balance"),
        ),
      );
    const tainted = viaLedger("$row.balance");
    assert.deepEqual(lockHitsTx(tainted).map((v) => v.message), [
      `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(tainted, "db.edit wallet")} via $entry; add lock = true`,
    ]);
    assert.deepEqual(lockHitsTx(viaLedger("$input.balance")), []);
  });

  it("scans the filters after a data object", () => {
    const sameLine = lockFn(
      txBlock(
        getWallet("row"),
        'db.edit wallet {\n  field_name = "id"\n  field_value = $input.id\n  data = {balance: 1}|set:"balance":$row.balance\n} as $updated',
      ),
    );
    assert.deepEqual(lockHitsTx(sameLine).length, 1);
    const nextLine = lockFn(
      txBlock(
        getWallet("row"),
        'db.edit wallet {\n  field_name = "id"\n  field_value = $input.id\n  data = {\n    balance: 1\n  }\n    |set:"balance":$row.balance\n} as $updated',
      ),
    );
    assert.deepEqual(lockHitsTx(nextLine).length, 1);
    const inline = lockFn(
      txBlock(
        getWallet("row"),
        'db.edit wallet { field_name = "id" field_value = $input.id data = {balance: 1}|set:"balance":$row.balance } as $updated',
      ),
    );
    assert.deepEqual(lockHitsTx(inline).length, 1);
  });

  it("reads quoted members of a one-line statement", () => {
    const text = lockFn(
      txBlock(
        listWallets("rows", LIST_RETURN),
        eachRow(
          "$rows",
          "row",
          [
            'db.get wallet {\n  field_name = "id"\n  field_value = $row.id\n  lock = true\n} as $fresh',
            'db.edit wallet { field_name = "id" field_value = $row.id data = {is_active: false} } as $updated',
          ].join("\n\n"),
        ),
      ),
    );
    assert.deepEqual(lockHitsTx(text), []);
  });

  it("treats code after a one-line return or throw as unreachable", () => {
    const exit = (statement: string) =>
      lockFn(
        txBlock(
          getWallet("row"),
          [
            "conditional {",
            "  if ($input.skip) {",
            ...(statement === "" ? [] : [`    ${statement}`]),
            "  }",
            "",
            "  else {",
            "    var.update $row {",
            "      value = null",
            "    }",
            "  }",
            "}",
          ].join("\n"),
          editWallet("balance: $row.balance"),
        ),
      );
    assert.deepEqual(lockHitsTx(exit("")).length, 1);
    assert.deepEqual(lockHitsTx(exit("return { value = null }")), []);
    assert.deepEqual(lockHitsTx(exit('throw { name = "Skipped" value = "skipped" }')), []);
  });

  it("counts lock = true among other members of a compact query", () => {
    const query = (lock: string, inTx: boolean) => {
      const stmt = `db.query wallet { where = $db.wallet.user_id == $input.user_id ${lock} sort = {id: "asc"} return = {type: "list"} } as $rows`;
      const loop = eachRow("$rows", "row", editWallet("is_active: false", "$row.id"));
      return lockFn(inTx ? txBlock(stmt, loop) : [stmt, loop].join("\n\n"));
    };
    assert.deepEqual(lockHitsTx(query("lock = true", true)), []);
    const outside = query("lock = true", false);
    assert.deepEqual(lockHitsTx(outside).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(outside, "db.edit")} via $row; ${LIST_FIX.wrap}`,
    ]);
    const unlocked = query("", true);
    assert.deepEqual(lockHitsTx(unlocked).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(unlocked, "db.edit")} via $row; ${LIST_FIX.same}`,
    ]);
  });

  it("binds a bare var the same as var $name", () => {
    const declare = (name: string) =>
      lockFn(
        txBlock(
          getWallet("row"),
          `var ${name} {\n  value = $row.balance\n}`,
          editWallet("balance: $balance"),
        ),
      );
    const dollar = declare("$balance");
    assert.deepEqual(lockHitsTx(dollar).map((v) => v.message), [
      `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(dollar, "db.edit")} via $balance; add lock = true`,
    ]);
    const bare = declare("balance");
    assert.deepEqual(lockHitsTx(bare).map((v) => v.message), [
      `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(bare, "db.edit")} via $balance; add lock = true`,
    ]);
  });

  it("binds a bare as alias the same as as $name", () => {
    const text = lockFn(
      txBlock(
        listWallets("rows", LIST_RETURN).replace("as $rows", "as rows"),
        eachRow("$rows", "row", editWallet("is_active: false", "$row.id")),
      ),
    );
    assert.deepEqual(lockHitsTx(text).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(text, "db.edit")} via $row; ${LIST_FIX.same}`,
    ]);
  });

  it("binds a bodyless db.query as the list variable", () => {
    const text = lockFn(
      txBlock(
        "db.query wallet as $rows",
        eachRow("$rows", "row", editWallet("is_active: false", "$row.id")),
      ),
    );
    assert.deepEqual(lockHitsTx(text).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(text, "db.edit")} via $row; ${LIST_FIX.same}`,
    ]);
    const braced = lockFn(
      txBlock(
        listWallets("rows", LIST_RETURN),
        eachRow("$rows", "row", editWallet("is_active: false", "$row.id")),
      ),
    );
    assert.deepEqual(lockHitsTx(braced).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(braced, "db.edit")} via $row; ${LIST_FIX.same}`,
    ]);
  });

  it("treats a bare loop-item name as a reference without matching lookalikes", () => {
    const write = (data: string, key: string) =>
      lockFn(
        txBlock(
          listWallets("rows", LIST_RETURN),
          eachRow("$rows", "row", editWallet(data, key)),
        ),
      );
    const bare = write("is_active: false", "row.id");
    assert.deepEqual(lockHitsTx(bare).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(bare, "db.edit")} via $row; ${LIST_FIX.same}`,
    ]);
    assert.deepEqual(lockHitsTx(write("is_active: false", "$other.row")), []);
    assert.deepEqual(lockHitsTx(write("note: \"row\"", "$input.id")), []);
    assert.deepEqual(lockHitsTx(write("label: {row: 1}", "$input.id")), []);
    const commented = lockFn(
      txBlock(
        listWallets("rows", LIST_RETURN),
        eachRow("$rows", "row", 'db.edit wallet {\n  field_name = "id"\n  field_value = $input.id\n  data = {is_active: false} // row.id\n} as $updated'),
      ),
    );
    assert.deepEqual(lockHitsTx(commented), []);
    const viaFilter = (expr: string) =>
      lockFn(
        txBlock(
          getWallet("row"),
          "var $count {\n  value = $row.balance\n}",
          editWallet(`balance: ${expr}`),
        ),
      );
    assert.deepEqual(lockHitsTx(viaFilter("$input.amounts|count")), []);
    assert.deepEqual(lockHitsTx(viaFilter("$input.amounts| count")), []);
    const orCount = viaFilter("$input.flag ||count");
    assert.deepEqual(lockHitsTx(orCount).map((v) => v.message), [
      `unlocked read of wallet as $row is used in db.edit data on line ${lineOf(orCount, "db.edit")} via $count; add lock = true`,
    ]);
  });

  it("follows each as with or without a leading dollar sign", () => {
    const loop = (alias: string, use: string) =>
      lockFn(
        txBlock(
          listWallets("rows", LIST_RETURN),
          `foreach ($rows) {\n  each as ${alias} {\n${indentBlock(editWallet("is_active: false", `$${use}.id`), 4)}\n  }\n}`,
        ),
      );
    const dollar = loop("$row", "row");
    assert.deepEqual(lockHitsTx(dollar).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(dollar, "db.edit")} via $row; ${LIST_FIX.same}`,
    ]);
    const bare = loop("row", "row");
    assert.deepEqual(lockHitsTx(bare).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(bare, "db.edit")} via $row; ${LIST_FIX.same}`,
    ]);
  });

  it("follows a foreach whose header spans several lines", () => {
    const text = lockFn(
      txBlock(
        listWallets("rows", LIST_RETURN),
        `foreach ($rows\n  |first_notnull:[]) {\n  each as $row {\n${indentBlock(editWallet("is_active: false", "$row.id"), 4)}\n  }\n}`,
      ),
    );
    assert.deepEqual(lockHitsTx(text).map((v) => v.message), [
      `unlocked list read of wallet as $rows drives db.edit on line ${lineOf(text, "db.edit")} via $row; ${LIST_FIX.same}`,
    ]);
  });

  it("ignores a list read that only drives db.del and reports the first patch after a delete", () => {
    const del = 'db.del wallet {\n  field_name = "id"\n  field_value = $row.id\n}';
    const patch = 'db.patch wallet {\n  field_name = "id"\n  field_value = $row.id\n  data = {is_active: false}\n} as $patched';
    const onlyDelete = lockFn(txBlock(listWallets("rows", LIST_RETURN), eachRow("$rows", "row", del)));
    assert.deepEqual(lockHitsTx(onlyDelete), []);

    const deleteThenPatch = lockFn(
      txBlock(listWallets("rows", LIST_RETURN), eachRow("$rows", "row", `${del}\n\n${patch}`)),
    );
    assert.deepEqual(lockSummary(deleteThenPatch), [
      {
        line: lineOf(deleteThenPatch, "db.query"),
        message: `unlocked list read of wallet as $rows drives db.patch on line ${lineOf(deleteThenPatch, "db.patch")} via $row; ${LIST_FIX.same}`,
      },
    ]);
  });
});

describe("zero_object_literal_layout", () => {
  it("zero_object_literal_layout is opt-in, defaults to error, and flags the committed fixture", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(
      path.join(fixtures, "violations/zero_object_literal_layout.xs"),
      "utf8",
    );
    const kept = readFileSync(
      path.join(fixtures, "clean/zero_object_literal_layout_kept.xs"),
      "utf8",
    );
    const off = lintFile({ path: "z.xs", text: before }, config());
    assert.equal(
      off.some((v) => v.ruleId === "zero_object_literal_layout"),
      false,
    );

    const hits = zeroLayoutHits(before);
    assert.deepEqual(
      hits.map((v) => v.line),
      [7, 16, 24, 33, 36, 42, 49, 56, 63, 76],
    );
    assert.equal(hits[0]?.severity, "error");
    assert.equal(hits[0]?.column, 15);
    assert.equal(hits[0]?.message, ZERO_LAYOUT_VAR);
    assert.equal(hits[hits.length - 1]?.message, ZERO_LAYOUT_EXPECT);
    assert.equal(zeroLayoutHits(kept).length, 0);
  });

  it("zero_object_literal_layout flags a 64-wide one-liner and skips a 63-wide one", () => {
    const line63 = `{lead: 0, next: 30, tail: "${"x".repeat(25)}"}`;
    const line64 = `{lead: 0, next: 30, tail: "${"x".repeat(26)}"}`;
    const text63 = wrapVarValue(line63);
    const text64 = wrapVarValue(line64);
    assert.equal(zeroLayoutHits(text63).length, 0);
    const hits = zeroLayoutHits(text64);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.line, 7);
    assert.equal(hits[0]?.message, ZERO_LAYOUT_VAR);
  });

  it("zero_object_literal_layout skips mocks, inputs, data, arrays, ternaries, piped values, and debug.log", () => {
    assert.equal(
      zeroLayoutHits(wrapAssign("data", "{\n        lead: 0\n        next: 30\n      }")).length,
      0,
    );
    assert.equal(
      zeroLayoutHits(wrapAssign("response", "{\n        lead: 0\n        next: 30\n      }"))
        .length,
      0,
    );
    assert.equal(
      zeroLayoutHits(
        wrapMockBlock(`        "checkout applies gift wrap": \`\`\`
          {
            lead: 0
            next: 30
          }
          \`\`\``),
      ).length,
      0,
    );
    assert.equal(zeroLayoutHits(wrapVarValue("[$a, $b]")).length, 0);
    assert.equal(
      zeroLayoutHits(
        wrapVarValue(`\`\`\`
        $job == null ? null : {lead: 0, next: 30}
        \`\`\``),
      ).length,
      0,
    );
    assert.equal(
      zeroLayoutHits(wrapVarValue(`{lead: 0, next: 30}|set:"tail":"end"`)).length,
      0,
    );
    const debugLog = `function "example" {
  input {
  }

  stack {
    debug.log {
      value = {
        lead: 0
        next: 30
      }
    }
  }

  response = $ok
}`;
    assert.equal(zeroLayoutHits(debugLog).length, 0);
  });

  it("zero_object_literal_layout honors disabled_rules, severity, and suppressions", () => {
    const fenced = wrapVarValue(`\`\`\`
        {
          lead: 0
          next: 30
        }
        \`\`\``);
    const disabled = lintFile(
      { path: "z.xs", text: fenced },
      config({
        opt_in_rules: ["zero_object_literal_layout"],
        disabled_rules: ["zero_object_literal_layout"],
      }),
    );
    assert.equal(
      disabled.some((v) => v.ruleId === "zero_object_literal_layout"),
      false,
    );

    const warned = zeroLayoutHits(fenced, { zero_object_literal_layout: "warning" });
    assert.equal(warned[0]?.severity, "warning");

    const suppressedNext = `function "example" {
  input {
  }

  stack {
    var $row {
      // xanoscriptlint:disable:next zero_object_literal_layout
      value = {
        lead: 0
        next: 30
      }
    }
  }

  response = $row
}`;
    assert.equal(zeroLayoutHits(suppressedNext).length, 0);

    const suppressedRegion = `function "example" {
  input {
  }

  stack {
    // xanoscriptlint:disable zero_object_literal_layout
    var $row {
      value = {
        lead: 0
        next: 30
      }
    }
    // xanoscriptlint:enable zero_object_literal_layout
    var $other {
      value = {
        lead: 0
        next: 30
      }
    }
  }

  response = $row
}`;
    const regionHits = zeroLayoutHits(suppressedRegion);
    assert.equal(regionHits.length, 1);
    assert.equal(regionHits[0]?.line, 15);
  });

  it("zero_object_literal_layout reports a native object that contains comments", () => {
    const text = wrapVarValue(`{
        lead: 0
        // keep
        next: 30
      }`);
    const hits = zeroLayoutHits(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.line, 7);
    assert.equal(hits[0]?.message, ZERO_LAYOUT_VAR);
  });

  it("zero_object_literal_layout reports a filter after an array field and keeps later keys", () => {
    const text = wrapVarValue(`{
        items: [1, 2, 3]|count
        used : 0
        limit: 30
      }`);
    const hits = zeroLayoutHits(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.line, 7);
    assert.equal(hits[0]?.message, ZERO_LAYOUT_VAR);
  });

  it("zero_object_literal_layout reports a nested field filter after a container in a filter arg", () => {
    const text = wrapVarValue(`{
        items: [1]|set:"nested":{inner: [2]|count}
        used : 0
        limit: 30
      }`);
    const hits = zeroLayoutHits(text);
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.line, 7);
    assert.equal(hits[0]?.message, ZERO_LAYOUT_VAR);
  });

  it("zero_object_literal_layout does not rewrite a dotted key onto |set:", () => {
    const pad = "x".repeat(20);
    const dotted = wrapVarValue(`{
        lead: 0
        pad : "${pad}"
        account.name: 1
      }`);
    const quoted = wrapVarValue(`{
        lead: 0
        pad : "${pad}"
        "account.name": 1
      }`);
    assert.equal(zeroLayoutHits(dotted).length, 1);
    assert.equal(zeroLayoutHits(quoted).length, 1);
    assert.equal(
      Buffer.byteLength(wrapVarValue(`{lead: 0, pad: "${pad}", account.name: 1}`).split("\n")[6] ?? "", "utf8") >= 64,
      true,
    );
  });
});

function wrapObjectHits(text: string, overrides: Parameters<typeof resolveConfig>[0] = {}) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "wrap_assignment_objects",
  );
}

function wrapIndexHits(text: string, overrides: Parameters<typeof resolveConfig>[0] = {}) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "wrap_index_entries",
  );
}

function equalTrueHits(text: string, overrides: Parameters<typeof resolveConfig>[0] = {}) {
  return lintFile({ path: "a.xs", text }, config(overrides)).filter(
    (v) => v.ruleId === "no_equal_true_condition",
  );
}

describe("wrap_assignment_objects", () => {
  it("wraps in-scope objects at JSON width 64 and skips 63", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(
      path.join(fixtures, "violations/wrap_assignment_objects.xs"),
      "utf8",
    );
    const kept = readFileSync(
      path.join(fixtures, "clean/wrap_assignment_objects_kept.xs"),
      "utf8",
    );
    const hits = wrapObjectHits(before);
    assert.equal(hits.length, 2);
    assert.equal(hits[0]?.line, 7);
    assert.equal(hits[0]?.severity, "warning");
    assert.equal(
      hits[0]?.message,
      "input object of JSON width 64 must be wrapped (threshold 64)",
    );
    assert.equal(wrapObjectHits(kept).length, 0);

    assert.equal(wrapObjectHits(wrapAssign("input", inlineAssignObj(JSON_PAD_63))).length, 0);
    assert.equal(wrapObjectHits(wrapAssign("input", inlineAssignObj(JSON_PAD_64))).length, 1);
  });

  it("skips expect, sort, pipes, zero-owned var objects, and nested-band objects", () => {
    const expectText = `function "example" {
  input {
  }

  stack {
    var $ok {
      value = 1
    }
  }

  response = $ok

  test "keeps a long expect object inline" {
    expect.to_equal ($response) {
      value = {k: "${JSON_PAD_64}"}
    }
  }

  test "keeps a same-line expect object inline" {
    expect.to_equal ($response) { value = {k: "${JSON_PAD_64}"} }
  }
}`;
    assert.equal(wrapObjectHits(expectText).length, 0);
    assert.equal(wrapObjectHits(wrapAssign("sort", inlineAssignObj(JSON_PAD_64))).length, 0);

    const piped = wrapVarValue(`{k: "${JSON_PAD_64}"}|set:"n":1`);
    assert.equal(wrapObjectHits(piped).length, 0);

    const continued = wrapVarValue(`{k: "${JSON_PAD_64}"}
      |set:"n":1`);
    assert.equal(wrapObjectHits(continued).length, 0);

    const zeroOwned = wrapVarValue(`{lead: 0, next: 30, tail: "${"x".repeat(26)}"}`);
    assert.equal(wrapObjectHits(zeroOwned).length, 0);

    const nestedBand = wrapAssign(
      "input",
      `{current: {bio: "Hello"}, has_bio: true, bio: "   "}`,
    );
    assert.equal(wrapObjectHits(nestedBand).length, 0);

    const filtered = wrapAssign(
      "input",
      `{user_id: $input.new|get:"user_id", type: "sync_inbox"}`,
    );
    assert.equal(wrapObjectHits(filtered).length, 1);

    const deep = `function "example" {
  input {
  }

  stack {
    function.run "Orders/dispatch" {
      input = {ok: 1}
${" ".repeat(40)}mock = {k: "${JSON_PAD_64}"}
    } as $dispatch
  }

  response = $dispatch
}`;
    assert.equal(wrapObjectHits(deep).length, 1);

    const zeroCommented = `function "example" {
  input {
  }

  stack {
    var $row {
// explanation
      value = {lead: 0, next: 30, tail: "${"x".repeat(26)}"}
    }
  }

  response = $row
}`;
    assert.equal(wrapObjectHits(zeroCommented).length, 0);

    const nonzeroCommented = `function "example" {
  input {
  }

  stack {
    var $row {
// explanation
      value = {k: "${JSON_PAD_64}"}
    }
  }

  response = $row
}`;
    assert.equal(wrapObjectHits(nonzeroCommented).length, 1);
  });

  it("honors disabled_rules, severity, and wrap_at", () => {
    const text = wrapAssign("input", inlineAssignObj(JSON_PAD_64));
    assert.equal(
      wrapObjectHits(text, { disabled_rules: ["wrap_assignment_objects"] }).length,
      0,
    );
    assert.equal(
      wrapObjectHits(text, { wrap_assignment_objects: "error" })[0]?.severity,
      "error",
    );
    assert.equal(
      wrapObjectHits(text, { wrap_assignment_objects: { wrap_at: 80 } }).length,
      0,
    );
    assert.equal(
      wrapObjectHits(wrapAssign("input", inlineAssignObj(JSON_PAD_63)), {
        wrap_assignment_objects: { wrap_at: 10 },
      }).length,
      1,
    );
  });
});

describe("wrap_index_entries", () => {
  it("wraps and collapses index entries and field arrays at JSON width 64", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(path.join(fixtures, "violations/wrap_index_entries.xs"), "utf8");
    const kept = readFileSync(path.join(fixtures, "clean/wrap_index_entries_kept.xs"), "utf8");
    const hits = wrapIndexHits(before);
    assert.equal(hits.length, 3);
    assert.equal(hits[0]?.severity, "warning");
    assert.match(hits[0]?.message ?? "", /index entry of JSON width 60 must be inline/);
    assert.match(hits[1]?.message ?? "", /index entry of JSON width 68 must be wrapped/);
    assert.match(hits[2]?.message ?? "", /index field of JSON width 69 must be wrapped/);
    assert.equal(wrapIndexHits(kept).length, 0);
  });

  it("honors disabled_rules, severity, and wrap_at", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(path.join(fixtures, "violations/wrap_index_entries.xs"), "utf8");
    assert.equal(
      wrapIndexHits(before, { disabled_rules: ["wrap_index_entries"] }).length,
      0,
    );
    assert.equal(
      wrapIndexHits(before, { wrap_index_entries: "error" })[0]?.severity,
      "error",
    );
    assert.equal(
      wrapIndexHits(before, { wrap_index_entries: { wrap_at: 80 } }).length,
      1,
    );
  });

  it("still lints sibling index entries when a comment sits in the list", () => {
    const long = `{type: "btree|unique", field: [{name: "account_code", op: "asc"}]}`;
    const longer = `{type: "btree|unique", field: [{name: "region_code_name", op: "asc"}]}`;
    const table = (entries: string) => `table sample {
  schema {
    int id
  }

  index = [
${entries}
  ]
}`;
    const commented = table(`    ${long}
    // keep this note
    ${longer}`);
    assert.equal(wrapIndexHits(commented).length, 2);

    const disableNext = table(`    // xanoscriptlint:disable:next wrap_index_entries
    ${long}
    ${longer}`);
    assert.equal(wrapIndexHits(disableNext).length, 1);

    const innerComment = table(`    {
      type : "btree|unique"
      // keep
      field: [{name: "account_code", op: "asc"}]
    }
    ${longer}`);
    assert.equal(wrapIndexHits(innerComment).length, 1);
  });
});

describe("no_equal_true_condition", () => {
  it("flags == true in if/elseif and skips false, not-true, filters, and fences", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(
      path.join(fixtures, "violations/no_equal_true_condition.xs"),
      "utf8",
    );
    const kept = readFileSync(
      path.join(fixtures, "clean/no_equal_true_condition_kept.xs"),
      "utf8",
    );
    const hits = equalTrueHits(before);
    assert.equal(hits.length, 2);
    assert.equal(hits[0]?.line, 6);
    assert.equal(hits[0]?.severity, "warning");
    assert.equal(equalTrueHits(kept).length, 0);

    const skipped = `function "example" {
  input {
  }

  stack {
    if ($row.flag === true) {
      var $a { value = 1 }
    }
    if (!$row.flag == true) {
      var $b { value = 1 }
    }
    if ($row.flag|is_bool == true) {
      var $c { value = 1 }
    }
    if ($row.flag == false) {
      var $d { value = 1 }
    }
    var $js {
      value = """
        if (node.negate === true) {
          return 1
        }
        """
    }
    var $closer {
      value = """
        if ($row.flag == true) """
    }
  }

  response = $a
}`;
    assert.equal(equalTrueHits(skipped).length, 0);
  });

  it("honors disabled_rules and severity", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(
      path.join(fixtures, "violations/no_equal_true_condition.xs"),
      "utf8",
    );
    assert.equal(
      equalTrueHits(before, { disabled_rules: ["no_equal_true_condition"] }).length,
      0,
    );
    assert.equal(
      equalTrueHits(before, { no_equal_true_condition: "error" })[0]?.severity,
      "error",
    );
  });
});
