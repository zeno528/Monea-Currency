// 常规结果保留两位小数，小额改用有效数字，避免把非零结果显示成零。
export function formatConvertedAmount(amount: number): string {
  return amount.toLocaleString("en-US", amount > 0 && amount < 0.1
    ? { maximumSignificantDigits: 4 }
    : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export const AMOUNT_CLIENT = String.raw`
    var formatConvertedAmount = ${formatConvertedAmount.toString()};

    function parseAmount(value) { return parseFloat(String(value).replace(/,/g, "")); }

    // 只保留数字和第一个小数点，其余字符（字母、符号、逗号、多余小数点）一律剔除。
    function sanitizeAmount(text) {
      var cleaned = text.replace(/[^0-9.]/g, "");
      var dot = cleaned.indexOf(".");
      return dot === -1 ? cleaned : cleaned.slice(0, dot + 1) + cleaned.slice(dot + 1).replace(/\./g, "");
    }

    function groupAmountText(text) {
      var dots = text.split(".");
      var whole = dots[0], groups = [];
      for (var end = whole.length; end > 0; end -= 3) groups.unshift(whole.slice(Math.max(0, end - 3), end));
      return groups.join(",") + (dots.length === 2 ? "." + dots[1] : "");
    }

    function formatAmountWhileTyping(input) {
      var previous = input.value;
      var caret = input.selectionStart === null ? previous.length : input.selectionStart;
      var raw = sanitizeAmount(previous);
      var rawBeforeCaret = sanitizeAmount(previous.slice(0, caret));
      var formatted = groupAmountText(raw);
      input.value = formatted;
      var seen = 0, nextCaret = 0;
      while (nextCaret < formatted.length && seen < rawBeforeCaret.length) {
        if (formatted[nextCaret] !== ",") seen++;
        nextCaret++;
      }
      input.setSelectionRange(nextCaret, nextCaret);
    }

    // 失焦只整理输入文本，避免再次舍入换算结果或计算器回填值。
    function normalizeAmount(input) {
      var raw = input.value.replace(/,/g, "").replace(/\.$/, "");
      input.value = groupAmountText(raw.replace(/^0+(?=\d)/, "").replace(/^\./, "0."));
    }
`;
