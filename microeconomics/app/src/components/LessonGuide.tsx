import { useEffect, useRef, useState } from "react";
import { quickCases } from "../content/quick-cases";
import type { LessonId } from "../persistence/store";

const stages = [
  ["lesson-start", "开篇"],
  ["lesson-derivation", "推导"],
  ["lesson-experiment", "实验"],
  ["lesson-checks", "自测"],
  ["lesson-recap", "回顾"],
] as const;

export function LessonGuide() {
  const nav = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<string>(stages[0][0]);
  useEffect(() => {
    const targets = stages.map(([id]) => document.getElementById(id));
    let frame = 0;
    function update() {
      frame = 0;
      if (!nav.current?.offsetHeight) return;
      const line = nav.current.getBoundingClientRect().bottom + 24;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const last = targets.filter(node => node && node.getBoundingClientRect().top <= line).at(-1);
      setCurrent(atEnd ? stages[4][0] : last?.id ?? stages[0][0]);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <nav className="lesson-guide no-print" aria-label="本节导航" ref={nav}>
      {stages.map(([id, label]) => (
        <button
          key={id}
          type="button"
          aria-current={id === current ? "location" : undefined}
          onClick={() => {
            const target = document.getElementById(id);
            if (!target) return;
            const optional = target.querySelector<HTMLDetailsElement>(":scope > details.advanced");
            if (optional) optional.open = true;
            target.focus({ preventScroll: true });
            if (id === "lesson-start") window.scrollTo(0, 0);
            else target.scrollIntoView({ block: "start" });
          }}
        >{label}</button>
      ))}
    </nav>
  );
}

export function OpeningCase({ id }: { id: LessonId }) {
  const item = quickCases[id];
  const [choice, setChoice] = useState<number>();
  return (
    <section className="opening-case no-print" aria-labelledby="opening-question">
      <div className="case-kicker"><strong>先想一想</strong><span>假设情境 · 不计分</span></div>
      <h2 id="opening-question">{item.prompt}</h2>
      <div className="case-options">
        {item.options.map((option, index) => (
          <button
            type="button"
            key={option}
            aria-pressed={choice === index}
            onClick={() => setChoice(index)}
          >
            <span aria-hidden="true">{index === 0 ? "A" : "B"}</span>
            {option}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {choice !== undefined && (
          <div className="case-response">
            <strong>{choice === item.answer ? "判断正确" : "再想想这一步"} · 选 {item.answer === 0 ? "A" : "B"}</strong>
            <p>{item.explanation}</p>
            <p><strong>换个条件</strong>　{item.variation}</p>
            <details>
              <summary>看看条件变化后的推理</summary>
              <p>{item.variationAnswer}</p>
            </details>
          </div>
        )}
      </div>
    </section>
  );
}
