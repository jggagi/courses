import { expect, test, type Page } from "@playwright/test";
import { STORAGE_KEY } from "../../src/persistence/store";

test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } });

async function fitsScreen(page: Page) {
  const overflow = await page.evaluate(() =>
    [document.documentElement, document.querySelector("main")!].map(node => node.scrollWidth - node.clientWidth),
  );
  expect(Math.max(...overflow)).toBeLessThanOrEqual(1);
}

async function jump(page: Page, label: string, id: string) {
  const guide = page.getByRole("navigation", { name: "本节导航" });
  await guide.getByRole("button", { name: label, exact: true }).tap();
  await expect(page.locator("#" + id)).toBeFocused();
  await expect(page.locator("#" + id)).toBeInViewport();
  await expect(guide).toBeInViewport();
  const targetTop = await page.locator("#" + id).evaluate(el => el.getBoundingClientRect().top);
  const guideEnd = await guide.evaluate(el => el.getBoundingClientRect().bottom);
  expect(targetTop).toBeGreaterThanOrEqual(guideEnd - 1);
}

for (const [width, height] of [[320, 568], [375, 812], [430, 932], [844, 390]]) {
  test(`首屏直达正文，目录切换和返回 · ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/#/lesson/M01-A");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    const menu = page.getByRole("button", { name: "目录", exact: true });
    const drawer = page.getByRole("dialog", { name: "课程目录与工具" });
    await expect(drawer).toBeHidden();
    await fitsScreen(page);
    await menu.tap();
    await expect(drawer).toBeVisible();
    await expect(drawer.locator(".lesson-link")).toHaveCount(24);
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await menu.tap();
    await drawer.locator('a[href="#/lesson/M01-B"]').tap();
    await expect(drawer).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("预算不是一句话，是一个几何对象");
    await menu.tap();
    await drawer.getByRole("link", { name: "本地记录", exact: true }).tap();
    await page.locator(".handoff summary").tap();
    await expect(page.locator(".handoff ol")).toContainText("两份进度不会合并");
    await fitsScreen(page);
  });
}

test("开场判断可改选，不给练习计次，跳转保留笔记和正式作答", async ({ page }) => {
  await page.goto("/#/lesson/M01-A");
  const note = page.getByLabel("本节学习笔记", { exact: true });
  await note.fill("synthetic · 比较可改变的收益");
  const record = () => page.evaluate((key: string) => localStorage.getItem(key), STORAGE_KEY);
  const before = await record();
  const opening = page.locator(".opening-case");
  await opening.getByRole("button", { name: "票价和见面的价值" }).tap();
  await expect(opening).toContainText("再想想这一步");
  await opening.getByRole("button", { name: /出行和见面各自/ }).tap();
  await expect(opening).toContainText("判断正确");
  await opening.locator("summary").tap();
  await expect(opening.locator("details p")).toBeVisible();
  await jump(page, "推导", "lesson-derivation");
  await jump(page, "实验", "lesson-experiment");
  await jump(page, "自测", "lesson-checks");
  expect(await record()).toBe(before);
  const check = page.locator(".check").filter({ has: page.getByRole("radio", { name: /比较后续体验/ }) });
  await check.getByRole("radio", { name: /比较后续体验/ }).tap();
  await check.getByRole("button", { name: "检查答案" }).tap();
  await expect(check.getByRole("status")).toContainText("本次答案符合模型");
  await jump(page, "回顾", "lesson-recap");
  await jump(page, "开篇", "lesson-start");
  await expect(page).toHaveURL(/#\/lesson\/M01-A$/);
  await expect(note).toHaveValue("synthetic · 比较可改变的收益");
  await page.reload();
  await expect(note).toHaveValue("synthetic · 比较可改变的收益");
  await expect(check.getByRole("status")).toContainText("已记录 1 次");
  await expect(opening.locator(".case-response")).toHaveCount(0);
});

test("小屏图表局部放大、数据表横滑，切回桌面恢复侧栏", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#/lesson/M03-B");
  await jump(page, "实验", "lesson-experiment");
  const lab = page.getByTestId("ML03");
  await lab.getByRole("button", { name: "跳过预测并运行" }).tap();
  const chart = lab.locator(".chart-viewport").first();
  await chart.getByRole("button", { name: "放大图表" }).tap();
  const scroller = chart.locator(".chart-scroll");
  expect(await scroller.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
  const table = lab.locator(".table-scroll").first();
  expect(await table.evaluate(el => { el.scrollLeft = 40; return el.scrollLeft; })).toBeGreaterThan(0);
  await fitsScreen(page);
  await chart.getByRole("button", { name: "适应屏幕" }).tap();
  expect(await scroller.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await jump(page, "开篇", "lesson-start");
  await page.getByRole("button", { name: "目录", exact: true }).tap();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.locator("aside")).toBeVisible();
  await expect(page.locator(".lesson-guide")).toBeHidden();
  await expect(page.locator("dialog.course-drawer")).toHaveCount(0);
  await expect(lab.getByRole("img")).toHaveCount(2);
  await fitsScreen(page);
});

test("从全文搜索进入情境，选修推导按需打开，实验跳转保留无效草稿", async ({ page }) => {
  await page.goto("/#/search");
  await page.getByLabel("检索范围").selectOption("full");
  await page.getByLabel("搜索词", { exact: true }).fill("碎屏险");
  await page.getByRole("button", { name: "搜索", exact: true }).tap();
  await page.getByRole("link", { name: /M10-B · 信息不对称/ }).tap();
  await expect(page.locator(".opening-case")).toContainText("碎屏险");
  await page.goto("/#/lesson/M08-B");
  await jump(page, "推导", "lesson-derivation");
  await expect(page.locator("#lesson-derivation details")).toHaveAttribute("open", "");
  await page.goto("/#/lesson/M04-B");
  await jump(page, "实验", "lesson-experiment");
  const lab = page.getByTestId("ML04");
  await lab.getByRole("button", { name: "调整 B" }).tap();
  await expect(page.locator("#ML04-scenario")).toBeFocused();
  const field = lab.getByTestId("input-B-F");
  await expect(field).toHaveAttribute("inputmode", "decimal");
  await field.fill("");
  await lab.getByRole("button", { name: "预测与运行" }).tap();
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(lab.getByRole("button", { name: "跳过预测并运行" })).toBeDisabled();
  await fitsScreen(page);
});

test("手机键盘没有负号时可以切换符号，改答后不会沿用旧反馈", async ({ page }) => {
  await page.goto("/#/lesson/M04-B");
  await jump(page, "自测", "lesson-checks");
  const question = page.locator(".checks .check").filter({ has: page.getByRole("spinbutton") });
  const field = question.getByRole("spinbutton");
  await field.fill("2");
  await question.getByRole("button", { name: "切换答案正负号" }).tap();
  await expect(field).toHaveValue("-2");
  await question.getByRole("button", { name: "检查答案" }).tap();
  await expect(question.getByRole("status")).toContainText("本次答案符合模型");
  await field.fill("2");
  await expect(question.getByRole("status")).toContainText("答案已修改");
  await expect(question.locator(".feedback")).toHaveCount(0);
});
