import { quickCases } from "./quick-cases";
import type { CatalogLesson, CourseModule } from "./types";
import type { LessonId } from "../persistence/store";

// Keep the phone-readable handout usable directly on GitHub, without the app.
export function renderMobileReader(catalog: CatalogLesson[], modules: CourseModule[]) {
  const site = "https://microeconomics-phase1.jggagi.chatgpt.site/";
  const lines = [
    "# 口袋微观经济学",
    "",
    "每节课用一个生活情境练习判断。先选 A 或 B，想好理由再展开解析。接着只改一个条件，看看原来的推理还能用到哪一步。",
    "",
    "全部情境均为虚构，练习册不记录答案。每道题下方可以进入对应的完整课程，使用原有的访问权限。课程进度保存在打开课程的浏览器里。",
    "",
    "## 选一个问题开始",
    "",
    ...modules.map(m => `- [${m.id}](#${m.id.toLowerCase()})　${m.title}`),
    "",
  ];
  for (const m of modules) {
    lines.push("## " + m.id, "", "**" + m.title + "**", "");
    for (const lesson of catalog.filter(item => item.moduleId === m.id)) {
      const item = quickCases[lesson.id as LessonId];
      lines.push(
        "### " + lesson.id + "　" + lesson.title,
        "",
        item.prompt,
        "",
        "- **A**　" + item.options[0],
        "- **B**　" + item.options[1],
        "",
        "<details><summary>展开判断与理由</summary>",
        "",
        "**选 " + (item.answer === 0 ? "A" : "B") + "。** " + item.explanation,
        "",
        "</details>",
        "",
        "**换个条件**　" + item.variation,
        "",
        "<details><summary>核对第二步</summary>",
        "",
        item.variationAnswer,
        "",
        "</details>",
        "",
        `[进入 ${lesson.id} 正文与实验](${site}#/lesson/${lesson.id}) · [返回目录](#选一个问题开始)`,
        "",
      );
    }
  }
  return lines.join("\n");
}
