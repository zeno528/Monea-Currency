const task = await taskSpace("monea-calculator-regression");
const page = task.page("p1");
await page.goto("http://localhost:8790/");
await page.snapshot();
await page.click('[data-amount="from-amount"]');
await page.keyboard.type("200");
await page.keyboard.type("+");
await page.evaluate(() => {
  if (document.querySelector("#from-amount").value !== "200") throw Error("Pending formula changed the amount");
  if (document.querySelector("#calc-result").textContent !== "200+" || document.querySelector("#calc-expression").textContent) throw Error("待输入时应只显示一次当前算式");
});
await page.keyboard.type("10%");
await page.waitForFunction(() => {
  const output = document.querySelector("#to-amount").value;
  return output && !document.querySelector(".rate-summary").classList.contains("is-loading")
    && document.querySelector("#calc-preview").textContent.includes(output);
});
await page.evaluate(() => {
  if (document.querySelector("#from-amount").value !== "220") throw Error("Live percentage did not fill the amount");
  if (document.querySelector("#calc-result").textContent !== "220" || document.querySelector("#calc-expression").textContent !== "200+10%") throw Error("算式与结果未分层显示");
});
await page.click('[data-calc-key="clear"]');
await page.evaluate(() => {
  if (document.querySelector("#from-amount").value !== "0" || document.querySelector("#to-amount").value !== "0.00") throw Error("AC did not reset both amounts");
});
await page.keyboard.type("1/0");
await page.evaluate(() => {
  if (document.querySelector("#from-amount").value !== "1") throw Error("Invalid formula overwrote the last valid amount");
  if (!document.querySelector("#calc-preview").textContent.includes("已保留")) throw Error("无效算式仍显示换算值");
});
await page.keyboard.press("Enter");
await page.waitForFunction(() => !document.querySelector("#calculator").open);
await page.evaluate(() => {
  if (document.querySelector("#from-amount").value !== "1" || document.documentElement.classList.contains("calculator-open")) throw Error("Enter failed to preserve the amount or release the scroll lock");
});
await page.click('[data-amount="from-amount"]');
await page.keyboard.type("900719925474099");
await page.keyboard.type("3");
await page.evaluate(() => {
  if (document.querySelector("#from-amount").value !== "900,719,925,474,099") throw Error("Precision-losing result was filled");
  if (!document.querySelector("#calc-expression").textContent.includes("精度")) throw Error("Precision error is missing");
});
await page.click('[data-calc-key="clear"]');
await page.keyboard.type("1000000000001");
await page.evaluate(() => {
  if (document.querySelector("#from-amount").value !== "1,000,000,000,001") throw Error("The old trillion limit returned");
});
await page.keyboard.press("Escape");
await page.waitForFunction(() => !document.querySelector("#calculator").open);
await page.click('[data-amount="to-amount"]');
await page.keyboard.type("250");
await page.evaluate(() => {
  if (document.querySelector("#to-amount").value !== "250") throw Error("Reverse live filling failed");
});
await page.keyboard.press("Enter");
await page.waitForFunction(() => !document.querySelector("#calculator").open);
await page.click("#clear-amounts");
await page.evaluate(() => {
  if (document.querySelector("#from-amount").value || document.querySelector("#to-amount").value) throw Error("两侧金额未清空");
  if (document.activeElement.id !== "to-amount") throw Error("清空后未保留反向输入焦点");
});
await page.keyboard.type("5");
await page.waitForFunction(() => document.querySelector("#from-amount").value !== "");
await page.cdp("Emulation.setDeviceMetricsOverride", { width: 320, height: 568, deviceScaleFactor: 1, mobile: true });
await page.click('[data-amount="to-amount"]');
await page.waitForFunction(() => {
  const panel = document.querySelector("#calculator");
  return panel.classList.contains("is-open") && !panel.getAnimations().length;
});
await page.click('[data-calc-key="back"]');
await page.evaluate(() => {
  if (document.querySelector("#to-amount").value !== "0" || document.querySelector("#from-amount").value !== "0.00") throw Error("退格删完后未同步归零");
});
for (const [width, height] of [[320, 568], [667, 375]]) {
  await page.cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: true });
  await page.evaluate(() => {
    const panel = document.querySelector("#calculator");
    const equals = panel.querySelector('[data-calc-key="="]').getBoundingClientRect();
    if (panel.scrollHeight > panel.clientHeight || equals.bottom > innerHeight || equals.right > innerWidth) throw Error("计算器键盘超出屏幕");
  });
}
await page.click("#calc-close");
await page.waitForFunction(() => !document.querySelector("#calculator").open);
await task.finish({ keep: [] });
console.log("Calculator browser regression passed");
