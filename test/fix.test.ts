import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { resolveConfig } from "../src/config.js";
import { fixFile, lintFile } from "../src/lint.js";
import { builtinRules } from "../src/rules/index.js";
import {
  AFTER_COLON_SPACES_MOCK_XS,
  ALIGNED_FENCED_INPUT_XS,
  ALIGNED_FENCED_MULTILINE_XS,
  ALIGNED_MOCK_XS,
  CLEAN_XS,
  ENUM_V63,
  ENUM_V64,
  TAGS_V63,
  TAGS_V64,
  TAGS_SHORT,
  TAGS_AGENT,
  TAGS_ADVISOR,
  TAGS_LEDGER,
  OUTPUT_V64,
  inlineTagsLine,
  wrappedTagsBlock,
  inlineOutputLine,
  inlineEnumDecl,
  wrappedEnumDecl,
  FENCED_INPUT_ARRAY_XS,
  FENCED_INPUT_OBJECT_XS,
  FENCED_MULTILINE_ARRAY_XS,
  FENCED_MULTILINE_OBJECT_XS,
  INVALID_DOUBLE_OPENER_XS,
  INVALID_FUNCTION_RUN_OUTDENTED_MOCK_XS,
  MISALIGNED_UNFENCED_INPUT_XS,
  MISALIGNED_UNFENCED_MULTILINE_XS,
  MOCK_LONG_NAME,
  MOCK_SHORT_NAME,
  NEGATIVE_DEFAULT_FIXED_XS,
  NEGATIVE_DEFAULT_XS,
  ENUM_DEFAULT_FIXED_XS,
  ENUM_DEFAULT_XS,
  BARE_TEST_NAME_FIXED_XS,
  BARE_TEST_NAME_MISALIGNED_FIXED_XS,
  BARE_TEST_NAME_MISALIGNED_XS,
  BARE_TEST_NAME_XS,
  NONCANONICAL_MULTILINE_MOCK_XS,
  NULL_RESPONSE_XS,
  OVERPADDED_LONG_MOCK_XS,
  UNDERPADDED_MOCK_XS,
  UNALIGNED_INNER_FENCED_MOCK_XS,
  UNALIGNED_INNER_UNFENCED_MOCK_XS,
  UNFENCED_INPUT_ARRAY_XS,
  UNFENCED_INPUT_OBJECT_XS,
  UNFENCED_FUNCTION_RUN_MULTILINE_MOCK_XS,
  UNFENCED_MULTILINE_ARRAY_XS,
  UNFENCED_MULTILINE_OBJECT_XS,
  VALID_FUNCTION_RUN_COMPACT_MOCK_XS,
  VALID_SIBLING_FENCES_XS,
  ZERO_DEFAULT_FIXED_XS,
  ZERO_DEFAULT_XS,
  wrapInputDecls,
  wrapTestBlocks,
  wrapMockBlock,
  wrapAssign,
  wrapVarValue,
  EXPECT_EQUAL_NULL_XS,
  EXPECT_THROW_EMPTY_XS,
  inlinePiped,
  wrappedPiped,
  inlineAssignObj,
  wrappedAssignObj,
  inlineAssignArr,
  wrappedAssignArr,
  JSON_PAD_63,
  JSON_PAD_64,
  PIPE_33,
  PIPE_34,
  ISSUED_ITEM_FILTERS,
  formattingOptInRules,
  INDENT_TRANSACTION_XS,
  INDENT_FLAT_NESTED_XS,
  INDENT_FLAT_NESTED_DEEP_XS,
  INDENT_TRANSACTION_FIXED_XS,
  INDENT_NESTED_XS,
  INDENT_NESTED_FIXED_XS,
  INDENT_FOREACH_XS,
  INDENT_PIPE_BLANK_XS,
  INDENT_PIPE_BLANK_DEEP_XS,
  INDENT_CHAIN_GROUPS_XS,
  INDENT_CHAIN_GROUPS_BROKEN_XS,
  INDENT_FOREACH_FIXED_XS,
  INDENT_FOREACH_ARRAY_XS,
  INDENT_FOREACH_ARRAY_DEEP_XS,
  INDENT_GROUPED_OBJECT_XS,
  INDENT_GROUPED_OBJECT_DEEP_XS,
  INDENT_GROUPED_OBJECT_SHALLOW_SEP_XS,
  INDENT_NESTED_PARENS_XS,
  INDENT_NESTED_PARENS_SHALLOW_XS,
  INDENT_FENCE_XS,
  INDENT_FENCE_FIXED_XS,
  INDENT_FENCE_OUTDENTED_XS,
  INDENT_FENCE_OUTDENTED_FIXED_XS,
  INDENT_FENCE_OVERINDENTED_XS,
  INDENT_FENCE_RELATIVE_XS,
  INDENT_FENCE_PIPE_XS,
  INDENT_FENCE_NESTED_CHAIN_XS,
  INDENT_FENCE_NESTED_CHAIN_DEEP_XS,
  INDENT_FENCE_INLINE_XS,
  INDENT_FENCE_INLINE_FIXED_XS,
  INDENT_FENCE_INLINE_CLOSER_XS,
  INDENT_FENCE_INLINE_CLOSER_FIXED_XS,
  INDENT_FENCE_SUPPRESSED_XS,
  INDENT_FENCE_BODY_SUPPRESSED_XS,
  INDENT_FENCE_BODY_SUPPRESSED_FIXED_XS,
  INDENT_OPAQUE_BLANK_XS,
  INDENT_OPAQUE_BLANK_FIXED_XS,
  INDENT_TRIPLE_XS,
  INDENT_TRIPLE_FIXED_XS,
  INDENT_TRIPLE_SKIP_XS,
  INDENT_TRIPLE_SKIP_FIXED_XS,
  SEPARATOR_XS,
  SEPARATOR_FIXED_XS,
  INDENT_FLAT_SEPARATOR_XS,
  INDENT_FLAT_SEPARATOR_SHALLOW_XS,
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

describe("fixFile", () => {
  it("strips a trailing newline and reports a correction", () => {
    const file = { path: "nl.xs", text: `${CLEAN_XS}\n` };
    const result = fixFile(file, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, CLEAN_XS);
    assert.equal(result.corrections.length, 1);
    assert.equal(result.corrections[0].ruleId, "no_trailing_newline");
    assert.equal(result.corrections[0].file, "nl.xs");
  });

  it("strips spaces and tabs after the closing brace", () => {
    const file = { path: "ws.xs", text: `${CLEAN_XS}  \t \n` };
    const result = fixFile(file, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, CLEAN_XS);
    assert.equal(result.corrections.length, 1);
    assert.equal(result.corrections[0].ruleId, "no_trailing_newline");
  });

  it("makes no change to an already-clean file", () => {
    const result = fixFile({ path: "clean.xs", text: CLEAN_XS }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, CLEAN_XS);
    assert.deepEqual(result.corrections, []);
  });

  it("does not fix a suppressed no_trailing_newline violation", () => {
    const text = `// xanoscriptlint:disable no_trailing_newline\n${CLEAN_XS}\n`;
    const result = fixFile({ path: "suppressed.xs", text }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
    assert.deepEqual(result.corrections, []);
  });

  it("does not rewrite an unfixable file that does not end with }", () => {
    const text = "not a closing brace\n";
    const result = fixFile({ path: "bad.xs", text }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
    assert.deepEqual(result.corrections, []);
  });

  it("does not run the fixer when the rule is disabled", () => {
    const file = { path: "nl.xs", text: `${CLEAN_XS}\n` };
    const result = fixFile(file, config({ disabled_rules: ["no_trailing_newline"] }));
    assert.equal(result.changed, false);
    assert.equal(result.text, file.text);
    assert.deepEqual(result.corrections, []);
  });

  it("rewrites response = null when no_null_response is opted in", () => {
    const file = { path: "null.xs", text: NULL_RESPONSE_XS };
    const result = fixFile(file, config({ opt_in_rules: ["no_null_response"] }));
    assert.equal(result.changed, true);
    assert.equal(result.text, NULL_RESPONSE_XS.replace("response = null", "response = {}"));
    assert.equal(result.corrections.length, 1);
    assert.equal(result.corrections[0].ruleId, "no_null_response");
    assert.equal(result.corrections[0].file, "null.xs");
  });

  it("does not rewrite response = null when no_null_response is off", () => {
    const file = { path: "null.xs", text: NULL_RESPONSE_XS };
    const result = fixFile(file, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, NULL_RESPONSE_XS);
    assert.deepEqual(result.corrections, []);
  });

  it("does not rewrite response = null inside a string literal", () => {
    const text = `function "x" {\n  value = "response = null"\n}`;
    const result = fixFile(
      { path: "quoted.xs", text },
      config({ opt_in_rules: ["no_null_response"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
    assert.deepEqual(result.corrections, []);
  });

  it("does not rewrite no_expect_equal_null when that rule is opted in", () => {
    const result = fixFile(
      { path: "expect-null.xs", text: EXPECT_EQUAL_NULL_XS },
      config({ opt_in_rules: ["no_expect_equal_null"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, EXPECT_EQUAL_NULL_XS);
    assert.equal(
      result.corrections.filter((correction) => correction.ruleId === "no_expect_equal_null")
        .length,
      0,
    );
  });

  it("does not rewrite no_empty_expect_throw when that rule is opted in", () => {
    const result = fixFile(
      { path: "expect-throw.xs", text: EXPECT_THROW_EMPTY_XS },
      config({ opt_in_rules: ["no_empty_expect_throw"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, EXPECT_THROW_EMPTY_XS);
    assert.equal(
      result.corrections.filter((correction) => correction.ruleId === "no_empty_expect_throw")
        .length,
      0,
    );
  });

  it("aligns object colons and normalizes the space after the colon", () => {
    const result = fixFile({ path: "mock.xs", text: UNDERPADDED_MOCK_XS }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, ALIGNED_MOCK_XS);
    assert.equal(result.corrections.length, 1);
    assert.equal(result.corrections[0].ruleId, "align_object_colons");
    assert.equal(result.corrections[0].file, "mock.xs");

    const over = fixFile({ path: "over.xs", text: OVERPADDED_LONG_MOCK_XS }, config());
    assert.equal(over.changed, true);
    assert.equal(over.text, ALIGNED_MOCK_XS);

    const spaced = fixFile({ path: "spaces.xs", text: AFTER_COLON_SPACES_MOCK_XS }, config());
    assert.equal(spaced.changed, true);
    assert.equal(spaced.text, ALIGNED_MOCK_XS);

    const multiline = wrapMockBlock(
      `        ${MOCK_SHORT_NAME}: \`\`\`
          [
            {id: 1}
          ]
          \`\`\`
        ${MOCK_LONG_NAME}: []`,
    );
    const fixedMulti = fixFile({ path: "multi.xs", text: multiline }, config());
    assert.equal(fixedMulti.changed, true);
    assert.match(fixedMulti.text, /\[\s+\{id: 1\}\s+\]/);
    assert.doesNotMatch(fixedMulti.text, new RegExp(`${MOCK_SHORT_NAME}:\`\`\``));
  });

  it("preserves each line terminator when aligning object colons", () => {
    const underLines = UNDERPADDED_MOCK_XS.split("\n");
    const alignedLines = ALIGNED_MOCK_XS.split("\n");
    let mixed = "";
    let expected = "";
    for (let i = 0; i < underLines.length; i += 1) {
      const ending = i < underLines.length - 1 ? (i % 2 === 0 ? "\r\n" : "\n") : "";
      mixed += `${underLines[i]}${ending}`;
      expected += `${alignedLines[i]}${ending}`;
    }
    const result = fixFile({ path: "mixed.xs", text: mixed }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("does not rewrite aligned objects or a disabled align_object_colons rule", () => {
    const clean = fixFile({ path: "ok.xs", text: ALIGNED_MOCK_XS }, config());
    assert.equal(clean.changed, false);
    assert.equal(clean.text, ALIGNED_MOCK_XS);

    const off = fixFile(
      { path: "mock.xs", text: UNDERPADDED_MOCK_XS },
      config({ disabled_rules: ["align_object_colons"] }),
    );
    assert.equal(off.changed, false);
    assert.equal(off.text, UNDERPADDED_MOCK_XS);
  });

  it("aligns input blocks, nested objects independently, and inline pairs", () => {
    const input = `function "example" {
  input {
  }

  stack {
    function.run "Orders/dispatch" {
      input = {
        user_id: $input.user_id
        award_uuid: $input.award_uuid
        reason: $input.reason
      }
    } as $dispatch
  }

  response = $dispatch
}`;
    const fixedInput = fixFile({ path: "input.xs", text: input }, config());
    assert.equal(fixedInput.changed, true);
    assert.match(fixedInput.text, /user_id {3}: \$input\.user_id/);
    assert.match(fixedInput.text, /award_uuid: \$input\.award_uuid/);

    const nested = `function "example" {
  input {
  }

  stack {
    db.add job {
      data = {
        short: "keep_parent_assignment_wrapped"
        nested: {
          inner_longer: 2
          x: 3
        }
      }
    }
  }

  response = $job
}`;
    const fixedNested = fixFile({ path: "nested.xs", text: nested }, config());
    assert.equal(fixedNested.changed, true);
    assert.match(fixedNested.text, /short : "keep_parent_assignment_wrapped"/);
    assert.match(fixedNested.text, /nested: \{/);
    assert.match(fixedNested.text, /inner_longer: 2/);
    assert.match(fixedNested.text, /x {11}: 3/);
    assert.doesNotMatch(fixedNested.text, /short\s{2,}:/);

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
    const fixedInline = fixFile({ path: "inline.xs", text: inline }, config());
    assert.equal(fixedInline.changed, true);
    assert.match(fixedInline.text, /input = \{user_id: 1, amount: 2\}/);
  });

  it("does not fix a suppressed align_object_colons violation", () => {
    const text = `function "example" {
  input {
  }

  stack {
    function.run "Orders/dispatch" {
      input = {
        // xanoscriptlint:disable:next align_object_colons
        id: 1
        extra_long_name: 2
      }
    } as $dispatch
  }

  response = $dispatch
}`;
    const result = fixFile({ path: "suppressed.xs", text }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
    assert.deepEqual(result.corrections, []);
  });

  it("does not fix a suppressed no_null_response violation", () => {
    const text = `function "x" {\n  // xanoscriptlint:disable:next no_null_response\n  response = null\n}`;
    const result = fixFile(
      { path: "suppressed.xs", text },
      config({ opt_in_rules: ["no_null_response"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
    assert.deepEqual(result.corrections, []);
  });

  it("rewrites only unsuppressed response = null lines", () => {
    const text = `function "x" {
  // xanoscriptlint:disable:next no_null_response
  response = null
  response = null
}`;
    const result = fixFile(
      { path: "mixed.xs", text },
      config({ opt_in_rules: ["no_null_response"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(
      result.text,
      `function "x" {
  // xanoscriptlint:disable:next no_null_response
  response = null
  response = {}
}`,
    );
    assert.equal(result.corrections.length, 1);
    assert.equal(result.corrections[0].ruleId, "no_null_response");
    assert.equal(result.corrections[0].line, 4);
  });

  it("fences unfenced multiline mock objects and arrays", () => {
    const object = fixFile(
      { path: "obj.xs", text: UNFENCED_MULTILINE_OBJECT_XS },
      config(),
    );
    assert.equal(object.changed, true);
    assert.equal(object.text, FENCED_MULTILINE_OBJECT_XS);
    assert.equal(object.corrections.length, 1);
    assert.equal(object.corrections[0].ruleId, "fence_multiline_values");
    assert.equal(object.corrections[0].file, "obj.xs");
    assert.equal(object.corrections[0].line, 8);

    const array = fixFile(
      { path: "arr.xs", text: UNFENCED_MULTILINE_ARRAY_XS },
      config(),
    );
    assert.equal(array.changed, true);
    assert.equal(array.text, FENCED_MULTILINE_ARRAY_XS);

    const again = fixFile({ path: "obj.xs", text: object.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, FENCED_MULTILINE_OBJECT_XS);
  });

  it("fences unfenced multiline input objects and arrays", () => {
    const object = fixFile({ path: "in-obj.xs", text: UNFENCED_INPUT_OBJECT_XS }, config());
    assert.equal(object.changed, true);
    assert.equal(object.text, FENCED_INPUT_OBJECT_XS);
    assert.equal(object.corrections[0]?.ruleId, "fence_multiline_values");
    assert.equal(object.corrections[0]?.line, 8);

    const array = fixFile({ path: "in-arr.xs", text: UNFENCED_INPUT_ARRAY_XS }, config());
    assert.equal(array.changed, true);
    assert.equal(array.text, FENCED_INPUT_ARRAY_XS);
  });

  it("preserves each line terminator when fencing multiline mocks", () => {
    const underLines = UNFENCED_MULTILINE_ARRAY_XS.split("\n");
    const endings = underLines.map((_, i) =>
      i < underLines.length - 1 ? (i % 2 === 0 ? "\r\n" : "\n") : "",
    );
    let mixed = "";
    for (let i = 0; i < underLines.length; i += 1) {
      mixed += `${underLines[i]}${endings[i]}`;
    }

    const result = fixFile({ path: "mixed.xs", text: mixed }, config());
    assert.equal(result.changed, true);

    const keyIndex = underLines.findIndex((line) => line.includes(": ["));
    const keyEnding = endings[keyIndex];
    const parts: string[] = [];
    for (let i = 0; i < underLines.length; i += 1) {
      if (i === keyIndex) {
        parts.push(`${underLines[i].replace(/: \[$/, ": ```")}${endings[i]}`);
        parts.push(`          [${keyEnding}`);
        continue;
      }
      if (i === keyIndex + 1) {
        parts.push(`            {id: 8}${endings[i]}`);
        continue;
      }
      if (i === keyIndex + 2) {
        parts.push(`          ]${endings[i]}`);
        parts.push(`          \`\`\`${endings[i]}`);
        continue;
      }
      parts.push(`${underLines[i]}${endings[i]}`);
    }
    assert.equal(result.text, parts.join(""));
  });

  it("keeps the closing fence at EOF when the mock value has no trailing newline", () => {
    const text = `function "example" {
  stack {
    db.query item {
      mock = {
        "checkout lists open carts": [
          {id: 8}
        ]`;
    const result = fixFile({ path: "eof.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(
      result.text,
      `function "example" {
  stack {
    db.query item {
      mock = {
        "checkout lists open carts": \`\`\`
          [
            {id: 8}
          ]
          \`\`\``,
    );
    assert.equal(result.text.endsWith("```"), true);
    assert.doesNotMatch(result.text, /\]```/);
  });

  it("aligns and fences a misaligned multiline mock in one pass", () => {
    const result = fixFile(
      { path: "both.xs", text: MISALIGNED_UNFENCED_MULTILINE_XS },
      config(),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, ALIGNED_FENCED_MULTILINE_XS);
    assert.equal(
      result.corrections.some((c) => c.ruleId === "align_object_colons"),
      true,
    );
    assert.equal(
      result.corrections.some((c) => c.ruleId === "fence_multiline_values"),
      true,
    );
  });

  it("aligns and fences a misaligned multiline input value in one pass", () => {
    const result = fixFile({ path: "in-both.xs", text: MISALIGNED_UNFENCED_INPUT_XS }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, ALIGNED_FENCED_INPUT_XS);
    assert.equal(
      result.corrections.some((c) => c.ruleId === "align_object_colons"),
      true,
    );
    assert.equal(
      result.corrections.some((c) => c.ruleId === "fence_multiline_values"),
      true,
    );
  });

  it("fences an unaligned inner mock object without aligning colons inside the fence", () => {
    const result = fixFile(
      { path: "inner.xs", text: UNALIGNED_INNER_UNFENCED_MOCK_XS },
      config(),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, UNALIGNED_INNER_FENCED_MOCK_XS);
    assert.equal(
      result.corrections.some((c) => c.ruleId === "fence_multiline_values"),
      true,
    );
    assert.equal(
      result.corrections.some((c) => c.ruleId === "align_object_colons"),
      false,
    );
    const again = fixFile({ path: "inner.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, UNALIGNED_INNER_FENCED_MOCK_XS);
  });

  it("does not rewrite fenced mocks, disabled fence_multiline_values, or suppressed lines", () => {
    const clean = fixFile({ path: "ok.xs", text: FENCED_MULTILINE_OBJECT_XS }, config());
    assert.equal(clean.changed, false);
    assert.equal(clean.text, FENCED_MULTILINE_OBJECT_XS);

    const off = fixFile(
      { path: "obj.xs", text: UNFENCED_MULTILINE_OBJECT_XS },
      config({ disabled_rules: ["fence_multiline_values"] }),
    );
    assert.equal(off.changed, false);
    assert.equal(off.text, UNFENCED_MULTILINE_OBJECT_XS);

    const suppressedText = `function "example" {
  input {
  }

  stack {
    db.query item {
      mock = {
        // xanoscriptlint:disable:next fence_multiline_values
        "checkout applies gift wrap": {
          issued: []
        }
      }
    }
  }

  response = $item
}`;
    const suppressed = fixFile({ path: "suppressed.xs", text: suppressedText }, config());
    assert.equal(suppressed.changed, false);
    assert.equal(suppressed.text, suppressedText);
  });

  it("reports a non-canonical multiline mock without rewriting it", () => {
    const result = fixFile(
      { path: "odd.xs", text: NONCANONICAL_MULTILINE_MOCK_XS },
      config(),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, NONCANONICAL_MULTILINE_MOCK_XS);
  });

  it("does not share one fence body across sibling mock keys", () => {
    const aligned = fixFile({ path: "siblings.xs", text: VALID_SIBLING_FENCES_XS }, config());
    assert.doesNotMatch(
      aligned.text,
      /:\s*```\n[^\n]*:\s*```/,
    );
    assert.equal((aligned.text.match(/```/g) ?? []).length, 4);
    assert.match(aligned.text, /id {5}: 1/);
    assert.match(aligned.text, /coupon_code/);

    const invalid = fixFile({ path: "double.xs", text: INVALID_DOUBLE_OPENER_XS }, config());
    assert.match(invalid.text, /:\s*```\n[^\n]*:\s*```/);
  });

  it("does not fence function.run mocks or outdent mock from input", () => {
    const compact = fixFile(
      { path: "run.xs", text: VALID_FUNCTION_RUN_COMPACT_MOCK_XS },
      config(),
    );
    assert.doesNotMatch(compact.text, /```/);
    assert.match(compact.text, /\{queued: \[\], sent: \[\], done: false\}/);
    const compactLines = compact.text.split("\n");
    const inputLine = compactLines.find((line) => line.trimStart().startsWith("input ="));
    const mockLine = compactLines.find((line) => line.trimStart().startsWith("mock ="));
    assert.equal(inputLine !== undefined && mockLine !== undefined, true);
    assert.equal(inputLine?.match(/^ */)?.[0].length, mockLine?.match(/^ */)?.[0].length);

    const multiline = fixFile(
      { path: "run-multi.xs", text: UNFENCED_FUNCTION_RUN_MULTILINE_MOCK_XS },
      config(),
    );
    assert.doesNotMatch(multiline.text, /```/);
    assert.match(multiline.text, /"checkout empty cart"\s*:\s*\{\n/);

    const outdented = fixFile(
      { path: "outdent.xs", text: INVALID_FUNCTION_RUN_OUTDENTED_MOCK_XS },
      config(),
    );
    assert.equal(outdented.changed, true);
    const fixedLines = outdented.text.split("\n");
    const fixedInput = fixedLines.find((line) => line.trimStart().startsWith("input ="));
    const fixedMock = fixedLines.find((line) => line.trimStart().startsWith("mock ="));
    assert.equal(fixedInput !== undefined && fixedMock !== undefined, true);
    assert.equal(fixedInput?.match(/^ */)?.[0].length, fixedMock?.match(/^ */)?.[0].length);
    assert.match(outdented.text, /function\.run[^\n]*\{\n(?:.*\n)* *mock = \{/);

    const suppressedOutdent = `function "example" {
  input {
  }

  stack {
    db.query item {
      mock = {
        "checkout applies gift wrap": {
          queued: []
          sent: []
          extra: "keep_parent_assignment_wrapped"
        }
      }
    }
    conditional {
      if ($ok) {
        foreach ($items) {
          each {
            function.run "Orders/apply_discounts" {
              input = {
                user_id: $cart_user_id
                reason : "manual"
                extra  : "keep_parent_assignment_wrapped"
              }

              // xanoscriptlint:disable:next fence_multiline_values
          mock = {
            "checkout empty cart": {queued: [], sent: [], done: false, extra: "keep_parent_assignment_wrapped"}
          }
            } as $discount_result
          }
        }
      }
    }
  }

  response = $ok
}`;
    const kept = fixFile({ path: "suppressed-outdent.xs", text: suppressedOutdent }, config());
    assert.equal(kept.changed, true);
    assert.match(kept.text, /"checkout applies gift wrap": ```/);
    assert.match(kept.text, /\n {10}mock = \{\n/);
  });

  it("unfences a one-line fence body onto the key line", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(path.join(fixtures, "violations/fence_single_line.xs"), "utf8");
    const after = readFileSync(path.join(fixtures, "fixed/fence_single_line.xs"), "utf8");
    const result = fixFile(
      { path: "one-line.xs", text: before },
      config({ only_rules: ["fence_multiline_values"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, after);
    assert.deepEqual(
      result.corrections.map((correction) => correction.line),
      [10, 22, 25, 39],
    );
    assert.equal(result.corrections[0]?.ruleId, "fence_multiline_values");

    const again = fixFile(
      { path: "one-line.xs", text: result.text },
      config({ only_rules: ["fence_multiline_values"] }),
    );
    assert.equal(again.changed, false);

    const aligned = fixFile(
      { path: "one-line.xs", text: before },
      config({ disabled_rules: ["no_trailing_newline"] }),
    );
    assert.equal(aligned.changed, true);
    assert.equal(aligned.text, after);
    assert.match(aligned.text, /source {7}: \{localized: \{en_US: \{title: "Live"\}\}\}/);
    assert.match(aligned.text, /draft_source : \{localized: \{en_US: \{title: "Draft Title"\}\}\}/);
  });

  it("unfences a one-line fence and fences a sibling multiline value in one pass", () => {
    const text = `function "example" {
  input {
  }

  stack {
    db.query item {
      mock = {
        "checkout applies gift wrap": {
          issued: []
        }
        "checkout empty": \`\`\`
          []
          \`\`\`
      }
    }
  }

  response = $item
}`;
    const expected = `function "example" {
  input {
  }

  stack {
    db.query item {
      mock = {
        "checkout applies gift wrap": \`\`\`
          {
            issued: []
          }
          \`\`\`
        "checkout empty": []
      }
    }
  }

  response = $item
}`;
    const result = fixFile(
      { path: "mixed-fence.xs", text },
      config({ only_rules: ["fence_multiline_values"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    const again = fixFile(
      { path: "mixed-fence.xs", text: result.text },
      config({ only_rules: ["fence_multiline_values"] }),
    );
    assert.equal(again.changed, false);
  });

  it("preserves CRLF when unfencing a one-line fence at EOF", () => {
    const source = `function "example" {
  stack {
    db.query item {
      mock = {
        "checkout empty": \`\`\`
          []
          \`\`\``;
    const expected = `function "example" {
  stack {
    db.query item {
      mock = {
        "checkout empty": []`;
    const result = fixFile(
      { path: "crlf-unfence.xs", text: source.replace(/\n/g, "\r\n") },
      config({ only_rules: ["fence_multiline_values"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected.replace(/\n/g, "\r\n"));
  });

  it("does not unfence a suppressed one-line fence", () => {
    const text = `function "example" {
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
    const result = fixFile({ path: "suppressed-unfence.xs", text }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("reindents an outdented function.run mock before unfencing a one-line body", () => {
    const text = `function "example" {
  input {
  }

  stack {
    function.run "Orders/dispatch" {
      input = {id: 1}

  mock = {
    "checkout empty cart": \`\`\`
      {queued: [], sent: [], done: false}
      \`\`\`
  }
    } as $dispatch
  }

  response = $ok
}`;
    const result = fixFile(
      { path: "outdent-unfence.xs", text },
      config({ only_rules: ["fence_multiline_values"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(
      result.text,
      `function "example" {
  input {
  }

  stack {
    function.run "Orders/dispatch" {
      input = {id: 1}

      mock = {
        "checkout empty cart": {queued: [], sent: [], done: false}
      }
    } as $dispatch
  }

  response = $ok
}`,
    );
    const again = fixFile(
      { path: "outdent-unfence.xs", text: result.text },
      config({ only_rules: ["fence_multiline_values"] }),
    );
    assert.equal(again.changed, false);
  });

  it("does not produce a one-line fence body with every opt-in rule enabled", () => {
    const allRules = builtinRules.filter((rule) => !rule.defaultEnabled).map((rule) => rule.id);
    const allConfig = config({ opt_in_rules: allRules });
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const files: string[] = [];
    const stack = [fixtures];
    while (stack.length > 0) {
      const dir = stack.pop() ?? "";
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          stack.push(full);
        } else if (entry.name.endsWith(".xs")) {
          files.push(full);
        }
      }
    }
    const samples = [
      ...files.map((filePath) => ({
        path: filePath,
        text: readFileSync(filePath, "utf8"),
      })),
      {
        path: "short-wrapped-mock.xs",
        text: `function "example" {
  input {
  }

  stack {
    db.query item {
      mock = {
        queued: []
      }
    }
  }

  response = $item
}`,
      },
      {
        path: "short-multiline-fence.xs",
        text: wrapMockBlock(`        "checkout applies gift wrap": \`\`\`
          {
            id: 12
          }
          \`\`\``),
      },
      { path: "run-compact.xs", text: VALID_FUNCTION_RUN_COMPACT_MOCK_XS },
    ];
    for (const file of samples) {
      const result = fixFile(file, allConfig);
      const hits = lintFile({ path: file.path, text: result.text }, allConfig).filter(
        (violation) =>
          violation.ruleId === "fence_multiline_values" &&
          violation.message.startsWith("single-line"),
      );
      assert.deepEqual(hits, [], file.path);
    }
  });

  it("does not rewrite a tab-indented multiline value", () => {
    const text = wrapMockBlock(
      `        "checkout lists open carts": [
\t  {id: 8}
        ]`,
    );
    const result = fixFile({ path: "tabs.xs", text }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("does not rewrite data or join multiline values", () => {
    const text = `function "example" {
  input {
  }

  stack {
    db.add job {
      data = {
        input: {
          round_uuid : $round
          extra_field: "keep_parent_assignment_wrapped"
        }
      }
    }
    db.query item {
      join = {
        other: {
          table      : "other"
          extra_field: "keep_parent_assignment_wrapped"
        }
      }
    }
  }

  response = $job
}`;
    const result = fixFile({ path: "data.xs", text }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("strips a zero numeric default and quotes a negative numeric default", () => {
    const zero = fixFile({ path: "zero.xs", text: ZERO_DEFAULT_XS }, config());
    assert.equal(zero.changed, true);
    assert.equal(zero.text, ZERO_DEFAULT_FIXED_XS);
    assert.equal(zero.corrections.length, 6);
    assert.equal(zero.corrections[0]?.ruleId, "no_zero_numeric_default");
    assert.equal(zero.corrections[0]?.file, "zero.xs");
    assert.equal(zero.corrections[0]?.line, 3);

    const again = fixFile({ path: "zero.xs", text: zero.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, ZERO_DEFAULT_FIXED_XS);

    const negative = fixFile({ path: "neg.xs", text: NEGATIVE_DEFAULT_XS }, config());
    assert.equal(negative.changed, true);
    assert.equal(negative.text, NEGATIVE_DEFAULT_FIXED_XS);
    assert.equal(negative.corrections.length, 6);
    assert.equal(negative.corrections[0]?.ruleId, "quote_negative_numeric_default");
    assert.equal(negative.corrections[0]?.line, 3);

    const againNeg = fixFile({ path: "neg.xs", text: negative.text }, config());
    assert.equal(againNeg.changed, false);
    assert.equal(againNeg.text, NEGATIVE_DEFAULT_FIXED_XS);
  });

  it("unquotes identifier test names and mock keys", () => {
    const result = fixFile({ path: "bare.xs", text: BARE_TEST_NAME_XS }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, BARE_TEST_NAME_FIXED_XS);
    assert.equal(result.corrections.length, 2);
    assert.equal(result.corrections[0]?.ruleId, "unquote_bare_test_names");
    assert.equal(result.corrections[0]?.file, "bare.xs");
    assert.equal(result.corrections[0]?.line, 9);
    assert.equal(result.corrections[1]?.line, 20);

    const again = fixFile({ path: "bare.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, BARE_TEST_NAME_FIXED_XS);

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
    const inlineFixed = `function "example" {
  input {
  }

  stack {
    db.query item {
      mock = {inventory_restock_applies: {id: 2}}
    }
  }

  response = $item
}`;
    const inline = fixFile({ path: "inline.xs", text: inlineFile }, config());
    assert.equal(inline.changed, true);
    assert.equal(inline.text, inlineFixed);

    const aligned = fixFile(
      { path: "misaligned.xs", text: BARE_TEST_NAME_MISALIGNED_XS },
      config(),
    );
    assert.equal(aligned.changed, true);
    assert.equal(aligned.text, BARE_TEST_NAME_MISALIGNED_FIXED_XS);
    assert.equal(
      aligned.corrections.some((c) => c.ruleId === "unquote_bare_test_names"),
      true,
    );
    assert.equal(
      aligned.corrections.some((c) => c.ruleId === "align_object_colons"),
      true,
    );
  });

  it("does not rewrite a suppressed unquote_bare_test_names violation", () => {
    const suppressed = wrapTestBlocks(
      `  // xanoscriptlint:disable:next unquote_bare_test_names
  test "inventory_restock_applies" {
    input = {id: 2}
  }
`,
    );
    const kept = fixFile({ path: "suppressed.xs", text: suppressed }, config());
    assert.equal(kept.changed, false);
    assert.equal(kept.text, suppressed);

    const mixed = wrapTestBlocks(
      `  // xanoscriptlint:disable:next unquote_bare_test_names
  test "inventory_restock_applies" {
    input = {id: 2}
  }

  test "catalog_restock_succeeds" {
    input = {id: 3}
  }
`,
    );
    const mixedFixed = wrapTestBlocks(
      `  // xanoscriptlint:disable:next unquote_bare_test_names
  test "inventory_restock_applies" {
    input = {id: 2}
  }

  test catalog_restock_succeeds {
    input = {id: 3}
  }
`,
    );
    const result = fixFile({ path: "mixed.xs", text: mixed }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, mixedFixed);
    assert.equal(result.corrections.length, 1);
    assert.equal(result.corrections[0]?.ruleId, "unquote_bare_test_names");
    assert.equal(result.corrections[0]?.line, 15);
  });

  it("preserves line endings and suppressions when rewriting numeric defaults", () => {
    const zeroLines = ZERO_DEFAULT_XS.split("\n");
    const fixedLines = ZERO_DEFAULT_FIXED_XS.split("\n");
    let mixed = "";
    let expected = "";
    for (let i = 0; i < zeroLines.length; i += 1) {
      const ending = i < zeroLines.length - 1 ? (i % 2 === 0 ? "\r\n" : "\n") : "";
      mixed += `${zeroLines[i]}${ending}`;
      expected += `${fixedLines[i]}${ending}`;
    }
    const mixedResult = fixFile({ path: "mixed.xs", text: mixed }, config());
    assert.equal(mixedResult.changed, true);
    assert.equal(mixedResult.text, expected);

    const suppressed = wrapInputDecls(
      `    // xanoscriptlint:disable:next no_zero_numeric_default
    int retry_count?=0
    int page?=1`,
    );
    const kept = fixFile({ path: "suppressed.xs", text: suppressed }, config());
    assert.equal(kept.changed, false);
    assert.equal(kept.text, suppressed);

    const negativeSuppressed = wrapInputDecls(
      `    // xanoscriptlint:disable:next quote_negative_numeric_default
    int quantity?=-1
    int page?=1`,
    );
    const keptNeg = fixFile({ path: "suppressed-neg.xs", text: negativeSuppressed }, config());
    assert.equal(keptNeg.changed, false);
    assert.equal(keptNeg.text, negativeSuppressed);
  });

  it("strips a negative zero instead of quoting it", () => {
    const text = wrapInputDecls(`    int offset?=-0`);
    const result = fixFile({ path: "negzero.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, wrapInputDecls(`    int offset?`));
    assert.equal(
      result.corrections.some((c) => c.ruleId === "no_zero_numeric_default"),
      true,
    );
    assert.equal(
      result.corrections.some((c) => c.ruleId === "quote_negative_numeric_default"),
      false,
    );
  });

  it("unquotes a bare-identifier enum default", () => {
    const result = fixFile({ path: "enum.xs", text: ENUM_DEFAULT_XS }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, ENUM_DEFAULT_FIXED_XS);
    assert.equal(result.corrections.length, 3);
    assert.equal(result.corrections[0]?.ruleId, "unquote_enum_defaults");
    assert.equal(result.corrections[0]?.file, "enum.xs");
    assert.equal(result.corrections[0]?.line, 3);
    assert.equal(result.corrections[1]?.line, 6);
    assert.equal(result.corrections[2]?.line, 9);

    const again = fixFile({ path: "enum.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, ENUM_DEFAULT_FIXED_XS);
  });

  it("does not rewrite a suppressed unquote_enum_defaults violation", () => {
    const suppressed = wrapInputDecls(
      `    // xanoscriptlint:disable:next unquote_enum_defaults
    enum shipping_speed?="standard" {
      values = ["standard", "express"]
    }`,
    );
    const kept = fixFile({ path: "suppressed.xs", text: suppressed }, config());
    assert.equal(kept.changed, false);
    assert.equal(kept.text, suppressed);

    const mixed = wrapInputDecls(
      `    // xanoscriptlint:disable:next unquote_enum_defaults
    enum shipping_speed?="standard" {
      values = ["standard", "express"]
    }
    enum fulfillment_mode?="pickup" {
      values = ["pickup", "delivery"]
    }`,
    );
    const mixedFixed = wrapInputDecls(
      `    // xanoscriptlint:disable:next unquote_enum_defaults
    enum shipping_speed?="standard" {
      values = ["standard", "express"]
    }
    enum fulfillment_mode?=pickup {
      values = ["pickup", "delivery"]
    }`,
    );
    const result = fixFile({ path: "mixed.xs", text: mixed }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, mixedFixed);
    assert.equal(result.corrections.length, 1);
    assert.equal(result.corrections[0]?.ruleId, "unquote_enum_defaults");
    assert.equal(result.corrections[0]?.line, 7);
  });

  it("wraps an over-threshold enum values array without a separator", () => {
    const text = wrapInputDecls(inlineEnumDecl("enum lane", ENUM_V64));
    const expected = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64));
    const result = fixFile({ path: "wrap.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections.length, 1);
    assert.equal(result.corrections[0]?.ruleId, "wrap_enum_values");
    assert.equal(result.corrections[0]?.line, 4);

    const again = fixFile({ path: "wrap.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("wraps an over-threshold enum values array and inserts a separator when a comment precedes it", () => {
    const text = wrapInputDecls(`    // lane\n${inlineEnumDecl("enum lane", ENUM_V64)}`);
    const expected = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64, true, "lane"));
    const result = fixFile({ path: "wrap-comment.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections.length, 1);
    assert.equal(result.corrections[0]?.ruleId, "wrap_enum_values");
    assert.equal(result.corrections[0]?.line, 5);

    const again = fixFile({ path: "wrap-comment.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("wraps an inline enum that already has a separator in one pass", () => {
    const withBlank = inlineEnumDecl("enum lane", ENUM_V64).replace(
      /\n {4}\}$/,
      "\n    \n    }",
    );
    const plain = fixFile(
      { path: "inline-sep.xs", text: wrapInputDecls(withBlank) },
      config({ only_rules: ["wrap_enum_values"] }),
    );
    const expectedPlain = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64));
    assert.equal(plain.changed, true);
    assert.equal(plain.text, expectedPlain);
    const againPlain = fixFile(
      { path: "inline-sep.xs", text: plain.text },
      config({ only_rules: ["wrap_enum_values"] }),
    );
    assert.equal(againPlain.changed, false);

    const commented = wrapInputDecls(`    // lane\n${withBlank}`);
    const expectedCommented = wrapInputDecls(
      wrappedEnumDecl("enum lane", ENUM_V64, true, "lane"),
    );
    const result = fixFile(
      { path: "inline-sep-comment.xs", text: commented },
      config({ only_rules: ["wrap_enum_values"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expectedCommented);
    const again = fixFile(
      { path: "inline-sep-comment.xs", text: result.text },
      config({ only_rules: ["wrap_enum_values"] }),
    );
    assert.equal(again.changed, false);
  });

  it("collapses an under-threshold wrapped enum values array", () => {
    const text = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V63, true));
    const expected = wrapInputDecls(inlineEnumDecl("enum lane", ENUM_V63));
    const result = fixFile({ path: "inline.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "wrap_enum_values");

    const again = fixFile({ path: "inline.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("wraps an over-threshold piped assignment and is idempotent", () => {
    const text = wrapVarValue(inlinePiped("{}", PIPE_34));
    const expected = wrapVarValue(wrappedPiped("{}", PIPE_34));
    const result = fixFile({ path: "wrap-pipe.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "wrap_piped_values");
    assert.equal(result.corrections[0]?.line, 7);

    const again = fixFile({ path: "wrap-pipe.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("collapses an under-threshold wrapped piped assignment", () => {
    const text = wrapVarValue(wrappedPiped("{}", PIPE_33));
    const expected = wrapVarValue(inlinePiped("{}", PIPE_33));
    const result = fixFile({ path: "inline-pipe.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "wrap_piped_values");

    const again = fixFile({ path: "inline-pipe.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("collapses a wrapped grouped-base piped assignment and is idempotent", () => {
    const text = wrapVarValue(wrappedPiped("{value_awarded: 0}", ...ISSUED_ITEM_FILTERS));
    const expected = wrapVarValue(inlinePiped("{value_awarded: 0}", ...ISSUED_ITEM_FILTERS));
    const result = fixFile({ path: "issued-pipe.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "wrap_piped_values");

    const again = fixFile({ path: "issued-pipe.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("strips separator spaces when wrapping a piped assignment", () => {
    const text = wrapVarValue(`$cart |to_text |to_lower |trim`);
    const expected = wrapVarValue(wrappedPiped("$cart", "|to_text", "|to_lower", "|trim"));
    const result = fixFile({ path: "spaces-pipe.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("wraps a |name:(chain) argument when the inner pipe portion reaches 34", () => {
    const inner33 = `$order.ts${PIPE_33}`;
    const inner34 = `$order.ts${PIPE_34}`;
    const text = wrapVarValue(
      inlinePiped("[]", `|push:(${inner33})`, `|push:(${inner34})`),
    );
    const expected = wrapVarValue(
      `[]
        |push:($order.ts${PIPE_33})
        |push:($order.ts
          ${PIPE_34}
        )`,
    );
    const result = fixFile({ path: "inner.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "wrap_piped_values");

    const again = fixFile({ path: "inner.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("preserves CRLF when wrapping piped values", () => {
    const source = wrapVarValue(inlinePiped("{}", PIPE_34));
    const expected = wrapVarValue(wrappedPiped("{}", PIPE_34));
    const crlf = source.replace(/\n/g, "\r\n");
    const result = fixFile({ path: "crlf-pipe.xs", text: crlf }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected.replace(/\n/g, "\r\n"));
  });

  it("does not rewrite a suppressed wrap_piped_values violation", () => {
    const text = `function "example" {
  input {
  }

  stack {
    var $order {
      // xanoscriptlint:disable:next wrap_piped_values
      value = {}${PIPE_34}
    }
  }

  response = $order
}`;
    const result = fixFile({ path: "suppressed-pipe.xs", text }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("preserves CRLF when wrapping enum values", () => {
    const source = wrapInputDecls(inlineEnumDecl("enum lane", ENUM_V64));
    const expected = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64));
    const crlf = source.replace(/\n/g, "\r\n");
    const result = fixFile({ path: "crlf.xs", text: crlf }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected.replace(/\n/g, "\r\n"));
  });

  it("preserves CRLF when inserting a wrapped enum separator", () => {
    const source = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64, false, "lane"));
    const expected = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64, true, "lane"));
    const crlf = source.replace(/\n/g, "\r\n");
    const result = fixFile(
      { path: "crlf-sep.xs", text: crlf },
      config({ only_rules: ["wrap_enum_values"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected.replace(/\n/g, "\r\n"));
  });

  it("does not fence or realign an enum when wrapping alongside mock objects", () => {
    const text = `function "example" {
  input {
${inlineEnumDecl("enum lane", ENUM_V64)}
  }

  stack {
    db.query item {
      mock = {
        ${MOCK_SHORT_NAME}: {id: 1}
        ${MOCK_LONG_NAME}: {id: 2}
      }
    }
  }

  response = $ok
}`;
    const result = fixFile({ path: "both.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(
      result.corrections.some((c) => c.ruleId === "wrap_enum_values"),
      true,
    );
    assert.equal(
      result.corrections.some((c) => c.ruleId === "align_object_colons"),
      true,
    );
    assert.equal(
      result.corrections.some((c) => c.ruleId === "fence_multiline_values"),
      false,
    );
    assert.equal(result.text.includes("```"), false);
    assert.equal(result.text.includes(wrappedEnumDecl("enum lane", ENUM_V64)), true);
    assert.match(result.text, /"checkout short"\s+: \{id: 1\}/);
  });

  it("collapses an under-threshold assignment object and is idempotent", () => {
    const text = wrapAssign("input", wrappedAssignObj(JSON_PAD_63));
    const expected = wrapAssign("input", inlineAssignObj(JSON_PAD_63));
    const result = fixFile({ path: "collapse.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "collapse_assignment_values");
    const again = fixFile({ path: "collapse.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("collapses a short non-ASCII assignment and leaves a unicode mask wrapped", () => {
    const cafe = wrapAssign("input", wrappedAssignObj("café"));
    const cafeFixed = fixFile({ path: "cafe.xs", text: cafe }, config());
    assert.equal(cafeFixed.changed, true);
    assert.equal(cafeFixed.text, wrapAssign("input", inlineAssignObj("café")));
    assert.equal(cafeFixed.corrections[0]?.ruleId, "collapse_assignment_values");

    const mask = "••••••••••••";
    const wrapped = wrapAssign(
      "value",
      `{
        Authorization: "${mask}"
      }`,
    );
    const maskFixed = fixFile({ path: "mask.xs", text: wrapped }, config());
    assert.equal(maskFixed.changed, false);
    assert.equal(maskFixed.text, wrapped);
  });

  it("preserves repeated spaces inside quoted scalars when collapsing", () => {
    const text = wrapAssign("input", wrappedAssignObj("a  b"));
    const expected = wrapAssign("input", inlineAssignObj("a  b"));
    const result = fixFile({ path: "quoted-spaces.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.match(result.text, /"a {2}b"/);
  });

  it("collapses an under-threshold assignment array", () => {
    const text = wrapAssign("output", wrappedAssignArr("x"));
    const expected = wrapAssign("output", inlineAssignArr("x"));
    const result = fixFile({ path: "arr-in.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("does not collapse when JSON width reaches the threshold", () => {
    const text = wrapAssign("input", wrappedAssignObj(JSON_PAD_64));
    const result = fixFile(
      { path: "keep.xs", text },
      config({ only_rules: ["collapse_assignment_values"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("collapses a parent and keeps nested containers inline", () => {
    const text = wrapAssign(
      "input",
      `{
        outer: {inner_a: 1, inner_b: 2}
      }`,
    );
    const result = fixFile({ path: "nested.xs", text }, config());
    assert.equal(result.changed, true);
    assert.match(result.text, /input = \{outer: \{inner_a: 1, inner_b: 2\}\}/);
    assert.doesNotMatch(result.text, /inner_a:\n/);
  });

  it("preserves CRLF when collapsing assignment values", () => {
    const source = wrapAssign("input", wrappedAssignObj(JSON_PAD_63));
    const expected = wrapAssign("input", inlineAssignObj(JSON_PAD_63));
    const crlf = source.replace(/\n/g, "\r\n");
    const result = fixFile({ path: "crlf-assign.xs", text: crlf }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected.replace(/\n/g, "\r\n"));
  });

  it("does not rewrite a piped container", () => {
    const text = `function "example" {
  input {
  }

  stack {
    var $url {
      value = ["${"a".repeat(70)}"]|join:"/"
    }
  }

  response = $url
}`;
    const result = fixFile({ path: "pipe.xs", text }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("inserts a blank line before guid after a block closer", () => {
    const text = `function "example" {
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
    const expected = `function "example" {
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
    const result = fixFile({ path: "guid.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections.length, 1);
    assert.equal(result.corrections[0]?.ruleId, "guid_placement");
    assert.equal(result.corrections[0]?.line, 15);

    const again = fixFile({ path: "guid.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("removes a blank line before guid after a single-line value", () => {
    const text = `function "example" {
  input {
  }

  stack {
  }

  response = $ok

  guid = "g1"
}`;
    const expected = `function "example" {
  input {
  }

  stack {
  }

  response = $ok
  guid = "g1"
}`;
    const result = fixFile({ path: "guid.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "guid_placement");
  });

  it("collapses extra blank lines above guid to one", () => {
    const text = `function "example" {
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
    const expected = `function "example" {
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
    const result = fixFile({ path: "guid.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("preserves CRLF when fixing guid placement", () => {
    const text = `function "example" {
  response = $ok

  guid = "g1"
}`;
    const expected = `function "example" {
  response = $ok
  guid = "g1"
}`;
    const result = fixFile({ path: "guid-crlf.xs", text: text.replace(/\n/g, "\r\n") }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected.replace(/\n/g, "\r\n"));
  });

  it("removes a blank line between a comment and guid after a single-line value", () => {
    const afterComment = `function "example" {
  response = $ok
  // note

  guid = "g1"
}`;
    const beforeComment = `function "example" {
  response = $ok

  // note
  guid = "g1"
}`;
    const expected = `function "example" {
  response = $ok
  // note
  guid = "g1"
}`;
    const after = fixFile({ path: "guid-comment-after.xs", text: afterComment }, config());
    assert.equal(after.changed, true);
    assert.equal(after.text, expected);
    assert.equal(after.corrections[0]?.ruleId, "guid_placement");

    const before = fixFile({ path: "guid-comment-before.xs", text: beforeComment }, config());
    assert.equal(before.changed, true);
    assert.equal(before.text, expected);
  });

  it("inserts a blank line before guid when a comment follows a block closer", () => {
    const text = `function "example" {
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
    const expected = `function "example" {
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
    const result = fixFile({ path: "guid-closer-comment.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "guid_placement");
  });

  it("does not fix a suppressed guid_placement violation", () => {
    const text = `function "example" {
  response = $ok
  // xanoscriptlint:disable:next guid_placement

  guid = "g1"
}`;
    const result = fixFile({ path: "guid-suppressed.xs", text }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, text);

    const off = fixFile(
      {
        path: "guid-off.xs",
        text: `function "example" {
  response = $ok

  guid = "g1"
}`,
      },
      config({ disabled_rules: ["guid_placement"] }),
    );
    assert.equal(off.changed, false);
  });

  it("moves lock after field_value in db.get", () => {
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
    const expected = `function "example" {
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
    const result = fixFile(
      { path: "lock-get.xs", text },
      config({ only_rules: ["lock_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections.length, 1);
    assert.equal(result.corrections[0]?.ruleId, "lock_placement");
    assert.equal(result.corrections[0]?.line, 10);

    const again = fixFile(
      { path: "lock-get.xs", text: result.text },
      config({ only_rules: ["lock_placement"] }),
    );
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("keeps lock outside a multiline field_value array of bare values", () => {
    const text = `function "example" {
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
    const expected = `function "example" {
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
    const result = fixFile(
      { path: "lock-field-value-array.xs", text },
      config({ only_rules: ["lock_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("moves lock first in db.query", () => {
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
    const expected = `function "example" {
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
    const result = fixFile(
      { path: "lock-query.xs", text },
      config({ only_rules: ["lock_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "lock_placement");
    assert.equal(result.corrections[0]?.line, 11);

    const again = fixFile(
      { path: "lock-query.xs", text: result.text },
      config({ only_rules: ["lock_placement"] }),
    );
    assert.equal(again.changed, false);
  });

  it("still moves a db.query lock after a quoted fence delimiter", () => {
    const text = `function "example" {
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
    const expected = `function "example" {
  input {
  }

  stack {
    db.query ticket_batch {
      lock = true
      where = $db.ticket_batch.note == "mark with \`\`\`"
      return = {type: "list"}
    } as $locked_rows
  }

  response = $ok
}`;
    const result = fixFile(
      { path: "lock-quoted-fence.xs", text },
      config({ only_rules: ["lock_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("keeps wrapped where, output, and mock siblings intact when moving lock", () => {
    const text = `function "example" {
  input {
  }

  stack {
    db.query ticket_batch {
      where = $db.ticket_batch.batch_ref in $list_refs &&
        $db.ticket_batch.hold_count > 0
      sort = {id: "asc"}
      return = {type: "list"}
      output = [
        "id"
        "batch_ref"
        "hold_count"
      ]
      mock = {
        id: 1
      }
      lock = true
    } as $locked_rows
    db.get seat_reservation {
      field_name = "seat_code"
      field_value = "absent"
      output = [
        "id"
        "seat_code"
      ]
      mock = {
        id: 9
      }
      lock = true
    } as $missing
  }

  response = $ok
}`;
    const expected = `function "example" {
  input {
  }

  stack {
    db.query ticket_batch {
      lock = true
      where = $db.ticket_batch.batch_ref in $list_refs &&
        $db.ticket_batch.hold_count > 0
      sort = {id: "asc"}
      return = {type: "list"}
      output = [
        "id"
        "batch_ref"
        "hold_count"
      ]
      mock = {
        id: 1
      }
    } as $locked_rows
    db.get seat_reservation {
      field_name = "seat_code"
      field_value = "absent"
      lock = true
      output = [
        "id"
        "seat_code"
      ]
      mock = {
        id: 9
      }
    } as $missing
  }

  response = $ok
}`;
    const result = fixFile(
      { path: "lock-wrapped.xs", text },
      config({ only_rules: ["lock_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("moves an attached comment with lock", () => {
    const text = `function "example" {
  input {
  }

  stack {
    db.get seat_reservation {
      field_name = "seat_code"
      field_value = "absent"
      output = ["id"]
      // keep the row held
      lock = true
    } as $missing
  }

  response = $ok
}`;
    const expected = `function "example" {
  input {
  }

  stack {
    db.get seat_reservation {
      field_name = "seat_code"
      field_value = "absent"
      // keep the row held
      lock = true
      output = ["id"]
    } as $missing
  }

  response = $ok
}`;
    const result = fixFile(
      { path: "lock-comment.xs", text },
      config({ only_rules: ["lock_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("leaves region and disable:previous directives in place and moves disable:next with lock", () => {
    const text = `function "example" {
  input {
  }

  stack {
    db.get seat_reservation {
      field_name = "seat_code"
      field_value = "absent"
      output = ["id"]
      // xanoscriptlint:disable:previous wrap_assignment_arrays
      // xanoscriptlint:disable wrap_assignment_arrays
      // xanoscriptlint:enable wrap_assignment_arrays
      // xanoscriptlint:disable:next wrap_assignment_arrays
      lock = true
    } as $missing
  }

  response = $ok
}`;
    const expected = `function "example" {
  input {
  }

  stack {
    db.get seat_reservation {
      field_name = "seat_code"
      field_value = "absent"
      // xanoscriptlint:disable:next wrap_assignment_arrays
      lock = true
      output = ["id"]
      // xanoscriptlint:disable:previous wrap_assignment_arrays
      // xanoscriptlint:disable wrap_assignment_arrays
      // xanoscriptlint:enable wrap_assignment_arrays
    } as $missing
  }

  response = $ok
}`;
    const result = fixFile(
      { path: "lock-suppress-directives.xs", text },
      config({ only_rules: ["lock_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("does not fix a suppressed lock_placement violation", () => {
    const text = `function "example" {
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
    const result = fixFile(
      { path: "lock-suppressed.xs", text },
      config({ only_rules: ["lock_placement"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);

    const off = fixFile(
      {
        path: "lock-off.xs",
        text: `function "example" {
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
}`,
      },
      config({ disabled_rules: ["lock_placement"] }),
    );
    assert.equal(off.changed, false);
  });

  it("wraps an over-threshold tags array without inserting blanks", () => {
    const text = `function "example" {
  response = $ok
${inlineTagsLine(TAGS_V64)}
  guid = "g1"
}`;
    const expected = `function "example" {
  response = $ok
${wrappedTagsBlock(TAGS_V64)}
  guid = "g1"
}`;
    const result = fixFile(
      { path: "wrap-tags.xs", text },
      config({ only_rules: ["wrap_tags_values"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "wrap_tags_values");

    const again = fixFile(
      { path: "wrap-tags.xs", text: result.text },
      config({ only_rules: ["wrap_tags_values"] }),
    );
    assert.equal(again.changed, false);
  });

  it("collapses an under-threshold wrapped tags array without removing blanks", () => {
    const text = `function "example" {
  response = $ok
${wrappedTagsBlock(TAGS_V63)}

  guid = "g1"
}`;
    const expected = `function "example" {
  response = $ok
${inlineTagsLine(TAGS_V63)}

  guid = "g1"
}`;
    const result = fixFile(
      { path: "inline-tags.xs", text },
      config({ only_rules: ["wrap_tags_values"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "wrap_tags_values");
  });

  it("moves tags before llm and keeps a short array inline", () => {
    const text = `agent widget_drafter {
  canonical = "wDft"
  llm = {
    type: "openai"
    system_prompt: "draft"
  }
  tools = [
    {name: "validate_widget"}
  ]

${inlineTagsLine(TAGS_AGENT)}
  guid = "g1"
}`;
    const expected = `agent widget_drafter {
  canonical = "wDft"
${inlineTagsLine(TAGS_AGENT)}
  llm = {
    type: "openai"
    system_prompt: "draft"
  }
  tools = [
    {name: "validate_widget"}
  ]

  guid = "g1"
}`;
    const result = fixFile(
      { path: "agent-tags.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "tags_placement");
  });

  it("moves a four-tag array before llm without wrapping", () => {
    const text = `agent widget_advisor {
  canonical = "PLACEHOLDER"
  llm = {
    type: "openai"
    system_prompt: "advise"
  }
  tools = [
    {name: "record_widget_suggestion"}
  ]

${inlineTagsLine(TAGS_ADVISOR)}
  guid = "g1"
}`;
    const expected = `agent widget_advisor {
  canonical = "PLACEHOLDER"
${inlineTagsLine(TAGS_ADVISOR)}
  llm = {
    type: "openai"
    system_prompt: "advise"
  }
  tools = [
    {name: "record_widget_suggestion"}
  ]

  guid = "g1"
}`;
    const result = fixFile(
      { path: "advisor-tags.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("inserts a blank line after a wrapped tags array before guid", () => {
    const text = `tool compute_widget_ledger {
  input {
  }

  stack {
  }

  response = $ledger
${wrappedTagsBlock(TAGS_LEDGER)}
  guid = "g1"
}`;
    const expected = `tool compute_widget_ledger {
  input {
  }

  stack {
  }

  response = $ledger
${wrappedTagsBlock(TAGS_LEDGER)}

  guid = "g1"
}`;
    const result = fixFile(
      { path: "ledger-tags.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("does not insert a blank line after a trailing wrapped tags array", () => {
    const text = `function "example" {
  response = $ok
${wrappedTagsBlock(TAGS_V64)}
}`;
    const result = fixFile(
      { path: "trailing-tags.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);

    const extraBlank = `function "example" {
  response = $ok
${wrappedTagsBlock(TAGS_V64)}

}`;
    const extra = fixFile(
      { path: "trailing-tags-blank.xs", text: extraBlank },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(extra.changed, true);
    assert.equal(extra.text, text);
  });

  it("moves tags before external_access", () => {
    const text = `query "admin/encryption_test" verb=POST {
  response = $result
  external_access = false
${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`;
    const expected = `query "admin/encryption_test" verb=POST {
  response = $result
${inlineTagsLine(TAGS_SHORT)}
  external_access = false
  guid = "g1"
}`;
    const result = fixFile(
      { path: "external-access-tags.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "tags_placement");

    const again = fixFile(
      { path: "external-access-tags.xs", text: result.text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("inserts a blank line after a wrapped tags array before external_access", () => {
    const text = `query "admin/encryption_test" verb=POST {
  response = $result
${wrappedTagsBlock(TAGS_V64)}
  external_access = false
  guid = "g1"
}`;
    const expected = `query "admin/encryption_test" verb=POST {
  response = $result
${wrappedTagsBlock(TAGS_V64)}

  external_access = false
  guid = "g1"
}`;
    const result = fixFile(
      { path: "external-access-wrapped-tags.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);

    const again = fixFile(
      { path: "external-access-wrapped-tags.xs", text: result.text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("moves tags before history", () => {
    const text = `query "cms/page_snapshot" verb=GET {
  response = $page
  history = false
${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`;
    const expected = `query "cms/page_snapshot" verb=GET {
  response = $page
${inlineTagsLine(TAGS_SHORT)}
  history = false
  guid = "g1"
}`;
    const result = fixFile(
      { path: "history-tags.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "tags_placement");

    const again = fixFile(
      { path: "history-tags.xs", text: result.text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("inserts a blank line after a wrapped tags array before history", () => {
    const text = `query "cms/page_snapshot" verb=GET {
  response = $page
${wrappedTagsBlock(TAGS_V64)}
  history = false
  guid = "g1"
}`;
    const expected = `query "cms/page_snapshot" verb=GET {
  response = $page
${wrappedTagsBlock(TAGS_V64)}

  history = false
  guid = "g1"
}`;
    const result = fixFile(
      { path: "history-wrapped-tags.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);

    const again = fixFile(
      { path: "history-wrapped-tags.xs", text: result.text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("moves tags before history when history precedes external_access", () => {
    const text = `query "cms/page_snapshot" verb=GET {
  response = $page
  history = false
  external_access = false
${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`;
    const expected = `query "cms/page_snapshot" verb=GET {
  response = $page
${inlineTagsLine(TAGS_SHORT)}
  history = false
  external_access = false
  guid = "g1"
}`;
    const result = fixFile(
      { path: "history-before-external-access-tags.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);

    const again = fixFile(
      { path: "history-before-external-access-tags.xs", text: result.text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("leaves mcp_server_trigger tags immediately before actions", () => {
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
    const result = fixFile(
      { path: "mcp-server-trigger-tags.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("moves mcp_server_trigger tags before actions", () => {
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
    const expected = `mcp_server_trigger check_visitor {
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
    const result = fixFile(
      { path: "mcp-server-trigger-tags-after-actions.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(result.corrections[0]?.ruleId, "tags_placement");

    const again = fixFile(
      { path: "mcp-server-trigger-tags-after-actions.xs", text: result.text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("leaves table_trigger tags after actions", () => {
    const text = `table_trigger on_insert {
  stack {
  }

  actions = {insert: true}
  tags = ["books", "demo"]
  guid = "example-guid-2"
}`;
    const result = fixFile(
      { path: "table-trigger-tags.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("moves table_trigger tags before guid when they precede actions", () => {
    const text = `table_trigger on_insert {
  stack {
  }

  tags = ["books", "demo"]
  actions = {insert: true}
  guid = "example-guid-2"
}`;
    const expected = `table_trigger on_insert {
  stack {
  }

  actions = {insert: true}
  tags = ["books", "demo"]
  guid = "example-guid-2"
}`;
    const result = fixFile(
      { path: "table-trigger-tags-before-actions.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);

    const again = fixFile(
      { path: "table-trigger-tags-before-actions.xs", text: result.text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("moves mcp_server_trigger tags before guid when actions is absent", () => {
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
  guid = "example-guid-1"
  tags = ["books", "demo"]
}`;
    const expected = `mcp_server_trigger check_visitor {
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
    const result = fixFile(
      { path: "mcp-server-trigger-tags-after-guid.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);

    const again = fixFile(
      { path: "mcp-server-trigger-tags-after-guid.xs", text: result.text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("moves tags before tests and leaves guid spacing intact", () => {
    const text = `function "Widgets/cascade_complete" {
  input {
  }

  stack {
  }

  response = $result

  test lower_stronger {
    input = {
      ok: true
    }
  }

${inlineTagsLine(TAGS_SHORT)}
  guid = "g1"
}`;
    const expected = `function "Widgets/cascade_complete" {
  input {
  }

  stack {
  }

  response = $result
${inlineTagsLine(TAGS_SHORT)}

  test lower_stronger {
    input = {
      ok: true
    }
  }

  guid = "g1"
}`;
    const result = fixFile(
      { path: "cascade-tags.xs", text },
      config({ only_rules: ["tags_placement"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("wraps tags then places them in one formatting pass", () => {
    const text = `agent widget_advisor {
  canonical = "PLACEHOLDER"
  llm = {type: "openai", system_prompt: "advise"}
  tools = [{name: "record_widget_suggestion"}]
${inlineTagsLine(TAGS_ADVISOR)}
  guid = "g1"
}`;
    const expected = `agent widget_advisor {
  canonical = "PLACEHOLDER"
${wrappedTagsBlock(TAGS_ADVISOR)}

  llm = {type: "openai", system_prompt: "advise"}
  tools = [{name: "record_widget_suggestion"}]
  guid = "g1"
}`;
    const result = fixFile({ path: "converge-tags.xs", text }, config());
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(
      result.corrections.some((c) => c.ruleId === "wrap_tags_values"),
      true,
    );
    assert.equal(
      result.corrections.some((c) => c.ruleId === "tags_placement"),
      true,
    );

    const again = fixFile({ path: "converge-tags.xs", text: result.text }, config());
    assert.equal(again.changed, false);
    assert.equal(again.text, expected);
  });

  it("does not rewrite a suppressed wrap_tags_values violation", () => {
    const text = `function "example" {
  response = $ok
  // xanoscriptlint:disable:next wrap_tags_values
${inlineTagsLine(TAGS_V64)}
  guid = "g1"
}`;
    const result = fixFile({ path: "suppressed-tags.xs", text }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("reindents a db.transaction body and is idempotent", () => {
    const opted = { only_rules: ["indentation"] };
    const result = fixFile({ path: "tx.xs", text: INDENT_TRANSACTION_XS }, config(opted));
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_TRANSACTION_FIXED_XS);
    assert.equal(
      result.corrections.every((c) => c.ruleId === "indentation"),
      true,
    );
    const again = fixFile({ path: "tx.xs", text: result.text }, config(opted));
    assert.equal(again.changed, false);
    assert.equal(again.text, INDENT_TRANSACTION_FIXED_XS);
  });

  it("flattens a nested object whose longest key exceeds the parent", () => {
    const opted = { only_rules: ["indentation"] };
    const clean = fixFile({ path: "flat.xs", text: INDENT_FLAT_NESTED_XS }, config(opted));
    assert.equal(clean.changed, false);
    const result = fixFile(
      { path: "deep.xs", text: INDENT_FLAT_NESTED_DEEP_XS },
      config(opted),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_FLAT_NESTED_XS);
  });

  it("drops chain indent after a multi-group pipe closer", () => {
    const opted = { only_rules: ["indentation"] };
    const clean = fixFile({ path: "groups.xs", text: INDENT_CHAIN_GROUPS_XS }, config(opted));
    assert.equal(clean.changed, false);
    const result = fixFile(
      { path: "groups-broken.xs", text: INDENT_CHAIN_GROUPS_BROKEN_XS },
      config(opted),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_CHAIN_GROUPS_XS);
  });

  it("keeps a pipe chain across a blank line between filters", () => {
    const opted = { only_rules: ["indentation"] };
    const clean = fixFile({ path: "pipe-blank.xs", text: INDENT_PIPE_BLANK_XS }, config(opted));
    assert.equal(clean.changed, false);
    const result = fixFile(
      { path: "pipe-blank-deep.xs", text: INDENT_PIPE_BLANK_DEEP_XS },
      config(opted),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_PIPE_BLANK_XS);
  });

  it("reindents pipe continuations from the chain opener", () => {
    const result = fixFile(
      { path: "each.xs", text: INDENT_FOREACH_XS },
      config({ only_rules: ["indentation"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_FOREACH_FIXED_XS);
  });

  it("reindents foreach ([ items to one level and is idempotent", () => {
    const opted = { only_rules: ["indentation"] };
    const clean = fixFile({ path: "foreach-array.xs", text: INDENT_FOREACH_ARRAY_XS }, config(opted));
    assert.equal(clean.changed, false);
    const result = fixFile(
      { path: "foreach-array-deep.xs", text: INDENT_FOREACH_ARRAY_DEEP_XS },
      config(opted),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_FOREACH_ARRAY_XS);
    const again = fixFile({ path: "foreach-array.xs", text: result.text }, config(opted));
    assert.equal(again.changed, false);
    assert.equal(again.text, INDENT_FOREACH_ARRAY_XS);
  });

  it("reindents a grouped ({ object to one level", () => {
    const opted = { only_rules: ["indentation"] };
    const clean = fixFile(
      { path: "grouped-object.xs", text: INDENT_GROUPED_OBJECT_XS },
      config(opted),
    );
    assert.equal(clean.changed, false);
    const result = fixFile(
      { path: "grouped-object-deep.xs", text: INDENT_GROUPED_OBJECT_DEEP_XS },
      config(opted),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_GROUPED_OBJECT_XS);
  });

  it("keeps stacked parens when code sits between same-line openers", () => {
    const opted = { only_rules: ["indentation"] };
    const clean = fixFile({ path: "nested-parens.xs", text: INDENT_NESTED_PARENS_XS }, config(opted));
    assert.equal(clean.changed, false);
    const result = fixFile(
      { path: "nested-parens-shallow.xs", text: INDENT_NESTED_PARENS_SHALLOW_XS },
      config(opted),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_NESTED_PARENS_XS);
  });

  it("leaves blank lines inside a shifted fence or triple-quoted body", () => {
    const result = fixFile(
      { path: "opaque-blank.xs", text: INDENT_OPAQUE_BLANK_XS },
      config({ only_rules: ["indentation"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_OPAQUE_BLANK_FIXED_XS);
  });

  it("shifts a fence body with its opener", () => {
    const result = fixFile(
      { path: "fence.xs", text: INDENT_FENCE_XS },
      config({ only_rules: ["indentation"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_FENCE_FIXED_XS);
  });

  it("reindents an outdented fence body to the opener indent plus two", () => {
    const opted = { only_rules: ["indentation"] };
    const result = fixFile(
      { path: "fence-out.xs", text: INDENT_FENCE_OUTDENTED_XS },
      config(opted),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_FENCE_OUTDENTED_FIXED_XS);
    const again = fixFile({ path: "fence-out.xs", text: result.text }, config(opted));
    assert.equal(again.changed, false);
  });

  it("dedents an over-indented fence body and keeps relative offsets", () => {
    const result = fixFile(
      { path: "fence-over.xs", text: INDENT_FENCE_OVERINDENTED_XS },
      config({ only_rules: ["indentation"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_FENCE_OUTDENTED_FIXED_XS);
  });

  it("leaves a correctly indented fence body, including relative offsets, unchanged", () => {
    const opted = { only_rules: ["indentation"] };
    const relative = fixFile(
      { path: "fence-rel.xs", text: INDENT_FENCE_RELATIVE_XS },
      config(opted),
    );
    assert.equal(relative.changed, false);
    const piped = fixFile({ path: "fence-pipe.xs", text: INDENT_FENCE_PIPE_XS }, config(opted));
    assert.equal(piped.changed, false);
  });

  it("keeps a nested-chain fence body at the opener indent", () => {
    const opted = { only_rules: ["indentation"] };
    const clean = fixFile(
      { path: "fence-nested.xs", text: INDENT_FENCE_NESTED_CHAIN_XS },
      config(opted),
    );
    assert.equal(clean.changed, false);
    const result = fixFile(
      { path: "fence-nested-deep.xs", text: INDENT_FENCE_NESTED_CHAIN_DEEP_XS },
      config(opted),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_FENCE_NESTED_CHAIN_XS);
  });

  it("shifts an inline fence with its opener instead of rebasing the body", () => {
    const opted = { only_rules: ["indentation"] };
    const result = fixFile(
      { path: "fence-inline.xs", text: INDENT_FENCE_INLINE_XS },
      config(opted),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_FENCE_INLINE_FIXED_XS);
    const closer = fixFile(
      { path: "fence-inline-closer.xs", text: INDENT_FENCE_INLINE_CLOSER_XS },
      config(opted),
    );
    assert.equal(closer.changed, true);
    assert.equal(closer.text, INDENT_FENCE_INLINE_CLOSER_FIXED_XS);
  });

  it("does not reindent a fence body whose opener is suppressed", () => {
    const result = fixFile(
      { path: "fence-suppressed.xs", text: INDENT_FENCE_SUPPRESSED_XS },
      config({ only_rules: ["indentation"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, INDENT_FENCE_SUPPRESSED_XS);
  });

  it("leaves a whole fence unmoved when one body line is suppressed", () => {
    const result = fixFile(
      { path: "fence-body-suppressed.xs", text: INDENT_FENCE_BODY_SUPPRESSED_XS },
      config({ only_rules: ["indentation"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_FENCE_BODY_SUPPRESSED_FIXED_XS);
  });

  it("shifts a triple-quoted body with its opener", () => {
    const result = fixFile(
      { path: "triple.xs", text: INDENT_TRIPLE_XS },
      config({ only_rules: ["indentation"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_TRIPLE_FIXED_XS);
  });

  it("skips an opener whose body would shift past column 0", () => {
    const opted = { only_rules: ["indentation"] };
    const result = fixFile({ path: "skip.xs", text: INDENT_TRIPLE_SKIP_XS }, config(opted));
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_TRIPLE_SKIP_FIXED_XS);
    assert.deepEqual(
      result.corrections.map((correction) => correction.line),
      [6, 10],
    );
    assert.match(result.text, /value = """/);
    const again = fixFile({ path: "skip.xs", text: result.text }, config(opted));
    assert.equal(again.changed, false);
  });

  it("reindents a nested object and aligns its colons in one pass", () => {
    const result = fixFile(
      { path: "nested.xs", text: INDENT_NESTED_XS },
      config({ only_rules: ["indentation", "align_object_colons"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_NESTED_FIXED_XS);
    assert.equal(
      result.corrections.some((c) => c.ruleId === "indentation"),
      true,
    );
    assert.equal(
      result.corrections.some((c) => c.ruleId === "align_object_colons"),
      true,
    );
    const again = fixFile(
      { path: "nested.xs", text: result.text },
      config({ only_rules: ["indentation", "align_object_colons"] }),
    );
    assert.equal(again.changed, false);
  });

  it("does not rewrite a suppressed indentation line", () => {
    const text = `function "example" {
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
    const expected = `function "example" {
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
    const result = fixFile(
      { path: "suppressed-indent.xs", text },
      config({ only_rules: ["indentation"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
  });

  it("gives a flattened object's separator the opener line's indent", () => {
    const opted = { only_rules: ["separator_indentation"] };
    const clean = fixFile(
      { path: "flat-sep.xs", text: INDENT_FLAT_SEPARATOR_XS },
      config(opted),
    );
    assert.equal(clean.changed, false);
    const result = fixFile(
      { path: "flat-sep-shallow.xs", text: INDENT_FLAT_SEPARATOR_SHALLOW_XS },
      config(opted),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, INDENT_FLAT_SEPARATOR_XS);

    const groupedClean = fixFile(
      { path: "grouped-sep.xs", text: INDENT_GROUPED_OBJECT_XS },
      config(opted),
    );
    assert.equal(groupedClean.changed, false);
    const grouped = fixFile(
      { path: "grouped-sep-shallow.xs", text: INDENT_GROUPED_OBJECT_SHALLOW_SEP_XS },
      config(opted),
    );
    assert.equal(grouped.changed, true);
    assert.equal(grouped.text, INDENT_GROUPED_OBJECT_XS);
  });

  it("rewrites whitespace-only lines to the enclosing opener indent", () => {
    const opted = { only_rules: ["separator_indentation"] };
    const result = fixFile({ path: "sep.xs", text: SEPARATOR_XS }, config(opted));
    assert.equal(result.changed, true);
    assert.equal(result.text, SEPARATOR_FIXED_XS);
    const again = fixFile({ path: "sep.xs", text: result.text }, config(opted));
    assert.equal(again.changed, false);
  });

  it("fills empty lines inside a \"\"\" body to the opener indent plus two", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(
      path.join(fixtures, "violations/separator_triple_empty.xs"),
      "utf8",
    );
    const after = readFileSync(path.join(fixtures, "fixed/separator_triple_empty.xs"), "utf8");
    const opted = { only_rules: ["separator_indentation"] };
    const result = fixFile({ path: "triple-empty.xs", text: before }, config(opted));
    assert.equal(result.changed, true);
    assert.equal(result.text, after);
    assert.deepEqual(
      result.corrections.map((correction) => correction.line),
      [6, 11, 25],
    );
    assert.equal(result.corrections[0]?.ruleId, "separator_indentation");
    const again = fixFile({ path: "triple-empty.xs", text: result.text }, config(opted));
    assert.equal(again.changed, false);
  });

  it("reindents a \"\"\" opener and then fills empty body lines in one pass", () => {
    const text = `agent example {
  llm = {
    type         : "openai"
  system_prompt: """
    Translate.

          
    Return only the text.
    """
  }
}`;
    const expected = `agent example {
  llm = {
    type         : "openai"
    system_prompt: """
      Translate.
      
          
      Return only the text.
      """
  }
}`;
    const result = fixFile(
      { path: "triple-both.xs", text },
      config({ only_rules: ["indentation", "separator_indentation"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(
      result.corrections.some((c) => c.ruleId === "indentation"),
      true,
    );
    assert.equal(
      result.corrections.some((c) => c.ruleId === "separator_indentation"),
      true,
    );
  });

  it("reindents code and then rewidths separators in one pass", () => {
    const text = `function "example" {
  input {
  }

  stack {
  var $ok {
    value = 1
  }

  var $next {
    value = 2
  }
  }

  response = $ok
}`;
    const expected = `function "example" {
  input {
  }

  stack {
    var $ok {
      value = 1
    }
  
    var $next {
      value = 2
    }
  }

  response = $ok
}`;
    const result = fixFile(
      { path: "both.xs", text },
      config({ only_rules: ["indentation", "separator_indentation"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(
      result.corrections.some((c) => c.ruleId === "indentation"),
      true,
    );
    assert.equal(
      result.corrections.some((c) => c.ruleId === "separator_indentation"),
      true,
    );
  });

  it("does not rewrite a suppressed separator line", () => {
    const text = `function "example" {
  input {
  }
  // xanoscriptlint:disable separator_indentation
  
  stack {
  }

  response = $ok
}`;
    const result = fixFile(
      { path: "suppressed-sep.xs", text },
      config({ only_rules: ["separator_indentation"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("removes forbidden statement blanks and reports each site", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(path.join(fixtures, "violations/statement_spacing.xs"), "utf8");
    const after = readFileSync(path.join(fixtures, "fixed/statement_spacing.xs"), "utf8");
    const result = fixFile(
      { path: "space.xs", text: before },
      config({ only_rules: ["statement_spacing"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, after);
    assert.deepEqual(
      result.corrections.map((correction) => correction.line),
      [5, 8, 13, 18, 28, 35, 43],
    );
    assert.equal(result.corrections[0]?.ruleId, "statement_spacing");

    const again = fixFile(
      { path: "space.xs", text: result.text },
      config({ only_rules: ["statement_spacing"] }),
    );
    assert.equal(again.changed, false);
  });

  it("fixes wrapped enum separators and wraps a commented over-threshold enum", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(path.join(fixtures, "violations/wrap_enum_separator.xs"), "utf8");
    const after = readFileSync(path.join(fixtures, "fixed/wrap_enum_separator.xs"), "utf8");
    const result = fixFile(
      { path: "enum-sep.xs", text: before },
      config({ only_rules: ["wrap_enum_values"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, after);
    assert.deepEqual(
      result.corrections.map((correction) => correction.line),
      [5, 12, 21],
    );
    assert.equal(result.corrections[0]?.ruleId, "wrap_enum_values");

    const again = fixFile(
      { path: "enum-sep.xs", text: result.text },
      config({ only_rules: ["wrap_enum_values"] }),
    );
    assert.equal(again.changed, false);
  });

  it("wraps over-threshold assignment arrays and inserts a sibling separator", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(
      path.join(fixtures, "violations/wrap_assignment_arrays.xs"),
      "utf8",
    );
    const after = readFileSync(path.join(fixtures, "fixed/wrap_assignment_arrays.xs"), "utf8");
    const result = fixFile(
      { path: "wrap-assign.xs", text: before },
      config({ only_rules: ["wrap_assignment_arrays"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, after);
    assert.deepEqual(
      result.corrections.map((correction) => correction.line),
      [9, 14, 20, 25],
    );
    assert.equal(result.corrections[0]?.ruleId, "wrap_assignment_arrays");

    const again = fixFile(
      { path: "wrap-assign.xs", text: result.text },
      config({ only_rules: ["wrap_assignment_arrays"] }),
    );
    assert.equal(again.changed, false);

    const allRules = builtinRules.filter((rule) => !rule.defaultEnabled).map((rule) => rule.id);
    const withAll = fixFile(
      { path: "wrap-assign.xs", text: after },
      config({ opt_in_rules: allRules }),
    );
    assert.equal(withAll.changed, false);
    assert.equal(withAll.text, after);
  });

  it("does not rewrite a suppressed wrap_assignment_arrays violation", () => {
    const text = `function "example" {
  input {
  }

  stack {
    db.query item {
      // xanoscriptlint:disable:next wrap_assignment_arrays
${inlineOutputLine(OUTPUT_V64)}
    } as $item
  }

  response = $item
}`;
    const result = fixFile({ path: "suppressed-assign.xs", text }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("unfences a short assignment fence and is idempotent", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(
      path.join(fixtures, "violations/unfence_assignment_values.xs"),
      "utf8",
    );
    const after = readFileSync(path.join(fixtures, "fixed/unfence_assignment_values.xs"), "utf8");
    const result = fixFile(
      { path: "unfence.xs", text: before },
      config({ only_rules: ["unfence_assignment_values"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, after);
    assert.deepEqual(
      result.corrections.map((correction) => correction.line),
      [7, 16, 25, 34, 43, 52, 63, 74, 82, 90],
    );
    assert.equal(result.corrections[0]?.ruleId, "unfence_assignment_values");

    const again = fixFile(
      { path: "unfence.xs", text: result.text },
      config({ only_rules: ["unfence_assignment_values"] }),
    );
    assert.equal(again.changed, false);

    const allRules = builtinRules.filter((rule) => !rule.defaultEnabled).map((rule) => rule.id);
    const withAll = fixFile(
      { path: "unfence.xs", text: after },
      config({ opt_in_rules: allRules }),
    );
    assert.equal(withAll.changed, false);
    assert.equal(withAll.text, after);
  });

  it("does not rewrite a suppressed unfence_assignment_values violation", () => {
    const text = `function "example" {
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
    const result = fixFile({ path: "suppressed-unfence.xs", text }, config());
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("inserts, removes, and reduces wrapped enum separators", () => {
    const missing = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64, false, "lane"));
    const expectedMissing = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64, true, "lane"));
    const inserted = fixFile(
      { path: "need-sep.xs", text: missing },
      config({ only_rules: ["wrap_enum_values"] }),
    );
    assert.equal(inserted.changed, true);
    assert.equal(inserted.text, expectedMissing);
    assert.equal(inserted.corrections.length, 1);
    assert.equal(inserted.corrections[0]?.line, 5);

    const extra = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64, true));
    const expectedExtra = wrapInputDecls(wrappedEnumDecl("enum lane", ENUM_V64));
    const removed = fixFile(
      { path: "drop-sep.xs", text: extra },
      config({ only_rules: ["wrap_enum_values"] }),
    );
    assert.equal(removed.changed, true);
    assert.equal(removed.text, expectedExtra);
    assert.equal(removed.corrections.length, 1);
    assert.equal(removed.corrections[0]?.line, 4);

    const withOne = wrappedEnumDecl("enum lane", ENUM_V64, true, "lane");
    const withTwo = withOne.replace("      ]\n    \n    }", "      ]\n    \n    \n    }");
    const reduced = fixFile(
      { path: "two-sep.xs", text: wrapInputDecls(withTwo) },
      config({ only_rules: ["wrap_enum_values"] }),
    );
    assert.equal(reduced.changed, true);
    assert.equal(reduced.text, wrapInputDecls(withOne));
  });

  it("removes every blank in a forbidden gap and keeps CRLF endings", () => {
    const text = [
      'function "example" {',
      "  input {",
      "    int id",
      "",
      "",
      "    text name",
      "  }",
      "",
      "  stack {",
      "  }",
      "",
      "  response = $ok",
      "}",
    ].join("\r\n");
    const result = fixFile(
      { path: "crlf.xs", text },
      config({ only_rules: ["statement_spacing"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(/(?<!\r)\n/.test(result.text), false);
    assert.match(result.text, /int id\r\n {4}text name/);
    assert.match(result.text, /\}\r\n\r\n {2}stack \{/);
  });

  it("leaves a suppressed statement blank in place", () => {
    const text = `function "example" {
  input {
    int id

    text name
    // xanoscriptlint:disable:previous statement_spacing
  }

  stack {
  }

  response = $ok
}`;
    const result = fixFile(
      { path: "kept.xs", text },
      config({ only_rules: ["statement_spacing"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("drops the blank after a collapse turns a statement into one line", () => {
    const text = `function "example" {
  input {
  }

  stack {
    function.run "Orders/dispatch" {
      input = {
        id: 1
      }

      mock = {ok: true}
    } as $dispatch
  }

  response = $dispatch
}`;
    const expected = `function "example" {
  input {
  }

  stack {
    function.run "Orders/dispatch" {
      input = {id: 1}
      mock = {ok: true}
    } as $dispatch
  }

  response = $dispatch
}`;
    const result = fixFile(
      { path: "collapse.xs", text },
      config({ only_rules: ["collapse_assignment_values", "statement_spacing"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, expected);
    assert.equal(
      result.corrections.some((correction) => correction.ruleId === "statement_spacing"),
      true,
    );
  });

  it("rewrites zero_object_literal_layout to a seed plus |set: and is idempotent", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(
      path.join(fixtures, "violations/zero_object_literal_layout.xs"),
      "utf8",
    );
    const after = readFileSync(
      path.join(fixtures, "fixed/zero_object_literal_layout.xs"),
      "utf8",
    );
    const result = fixFile(
      { path: "zero-layout.xs", text: before },
      config({ only_rules: ["zero_object_literal_layout"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, after);
    assert.deepEqual(
      result.corrections.map((correction) => correction.line),
      [7, 16, 24, 33, 36, 42, 49, 63],
    );
    assert.equal(result.corrections[0]?.ruleId, "zero_object_literal_layout");

    const leftover = lintFile(
      { path: "zero-layout.xs", text: result.text },
      config({ only_rules: ["zero_object_literal_layout"] }),
    ).filter((violation) => violation.ruleId === "zero_object_literal_layout");
    assert.deepEqual(
      leftover.map((violation) => violation.line),
      [28, 47],
    );

    const again = fixFile(
      { path: "zero-layout.xs", text: result.text },
      config({ only_rules: ["zero_object_literal_layout"] }),
    );
    assert.equal(again.changed, false);

    const allRules = builtinRules.filter((rule) => !rule.defaultEnabled).map((rule) => rule.id);
    const withAll = fixFile(
      { path: "zero-layout.xs", text: after },
      config({ opt_in_rules: allRules }),
    );
    assert.equal(withAll.changed, false);
    assert.equal(withAll.text, after);
  });

  it("does not rewrite a comment-bearing native object for zero_object_literal_layout", () => {
    const text = wrapVarValue(`{
        lead: 0
        // keep
        next: 30
      }`);
    const result = fixFile(
      { path: "comment-object.xs", text },
      config({ only_rules: ["zero_object_literal_layout"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("does not rewrite a filter after an array field for zero_object_literal_layout", () => {
    const text = wrapVarValue(`{
        items: [1, 2, 3]|count
        used : 0
        limit: 30
      }`);
    const result = fixFile(
      { path: "array-filter.xs", text },
      config({ only_rules: ["zero_object_literal_layout"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("does not rewrite a nested field filter in a filter arg for zero_object_literal_layout", () => {
    const text = wrapVarValue(`{
        items: [1]|set:"nested":{inner: [2]|count}
        used : 0
        limit: 30
      }`);
    const result = fixFile(
      { path: "nested-filter.xs", text },
      config({ only_rules: ["zero_object_literal_layout"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("does not rewrite a dotted key onto |set: for zero_object_literal_layout", () => {
    const pad = "x".repeat(20);
    const text = wrapVarValue(`{
        lead: 0
        pad : "${pad}"
        account.name: 1
      }`);
    const result = fixFile(
      { path: "dotted-key.xs", text },
      config({ only_rules: ["zero_object_literal_layout"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("preserves escaped quoted keys when rewriting onto |set:", () => {
    const pad = "x".repeat(28);
    const text = wrapVarValue(`{
        lead: 0
        pad : "${pad}"
        "a\\"b": 1
      }`);
    const result = fixFile(
      { path: "escaped-key.xs", text },
      config({ only_rules: ["zero_object_literal_layout"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(
      result.text,
      wrapVarValue(`{lead: 0, pad: "${pad}"}|set:"a\\"b":1`),
    );
  });

  it("does not rewrite a suppressed zero_object_literal_layout violation", () => {
    const text = `function "example" {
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
    const result = fixFile(
      { path: "suppressed-zero-layout.xs", text },
      config({ only_rules: ["zero_object_literal_layout"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
  });

  it("wraps over-threshold assignment objects and inserts a sibling separator", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(
      path.join(fixtures, "violations/wrap_assignment_objects.xs"),
      "utf8",
    );
    const after = readFileSync(path.join(fixtures, "fixed/wrap_assignment_objects.xs"), "utf8");
    const result = fixFile(
      { path: "wrap-obj.xs", text: before },
      config({ only_rules: ["wrap_assignment_objects"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, after);
    assert.equal(result.corrections[0]?.ruleId, "wrap_assignment_objects");
    const again = fixFile(
      { path: "wrap-obj.xs", text: result.text },
      config({ only_rules: ["wrap_assignment_objects"] }),
    );
    assert.equal(again.changed, false);

    const allRules = builtinRules.filter((rule) => !rule.defaultEnabled).map((rule) => rule.id);
    const withAll = fixFile(
      { path: "wrap-obj.xs", text: after },
      config({ opt_in_rules: allRules }),
    );
    assert.equal(withAll.changed, false);
    assert.equal(withAll.text, after);
  });

  it("rewrites index entries and field arrays in both directions", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(path.join(fixtures, "violations/wrap_index_entries.xs"), "utf8");
    const after = readFileSync(path.join(fixtures, "fixed/wrap_index_entries.xs"), "utf8");
    const result = fixFile(
      { path: "wrap-index.xs", text: before },
      config({ only_rules: ["wrap_index_entries"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, after);
    assert.equal(result.corrections[0]?.ruleId, "wrap_index_entries");
    const again = fixFile(
      { path: "wrap-index.xs", text: result.text },
      config({ only_rules: ["wrap_index_entries"] }),
    );
    assert.equal(again.changed, false);
  });

  it("strips == true from if/elseif conditions", () => {
    const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
    const before = readFileSync(
      path.join(fixtures, "violations/no_equal_true_condition.xs"),
      "utf8",
    );
    const after = readFileSync(
      path.join(fixtures, "fixed/no_equal_true_condition.xs"),
      "utf8",
    );
    const result = fixFile(
      { path: "eq-true.xs", text: before },
      config({ only_rules: ["no_equal_true_condition"] }),
    );
    assert.equal(result.changed, true);
    assert.equal(result.text, after);
    assert.equal(result.corrections[0]?.ruleId, "no_equal_true_condition");
    const again = fixFile(
      { path: "eq-true.xs", text: result.text },
      config({ only_rules: ["no_equal_true_condition"] }),
    );
    assert.equal(again.changed, false);
  });

  it("does not strip == true on a multiline-string closer line", () => {
    const text = `function "example" {
  input {
  }

  stack {
    var $js {
      value = """
        if ($row.flag == true) """
    }
  }

  response = $js
}`;
    const result = fixFile(
      { path: "eq-true-closer.xs", text },
      config({ only_rules: ["no_equal_true_condition"] }),
    );
    assert.equal(result.changed, false);
    assert.equal(result.text, text);
    assert.match(result.text, /if \(\$row\.flag == true\) """/);
  });
});
