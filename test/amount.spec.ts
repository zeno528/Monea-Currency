import { expect, it } from "vitest";
import { formatConvertedAmount } from "../src/ui/client/amount";

it.each([
  [0, "0.00"],
  [0.00000000012345, "0.0000000001235"],
  [0.001, "0.001"],
  [0.00149819, "0.001498"],
  [0.01, "0.01"],
  [0.1, "0.10"],
  [1234.567, "1,234.57"],
] as const)("换算结果 %s 显示为 %s", (amount, expected) => {
  expect(formatConvertedAmount(amount)).toBe(expected);
});
