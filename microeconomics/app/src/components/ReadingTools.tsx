import { useId, useState, type ReactNode } from "react";

export function ChartViewport({ title, children }: { title: string; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const chartId = useId();
  return (
    <div className="chart-viewport">
      <div className="chart-tools no-print">
        <button
          type="button"
          className="secondary"
          aria-controls={chartId}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >{expanded ? "适应屏幕" : "放大图表"}</button>
        {expanded && <span>左右滑动查看</span>}
      </div>
      <div
        id={chartId}
        className={expanded ? "chart-scroll enlarged" : "chart-scroll"}
        tabIndex={expanded ? 0 : undefined}
        role={expanded ? "region" : undefined}
        aria-label={expanded ? title + " · 可横向滚动" : undefined}
      >
        {children}
      </div>
    </div>
  );
}

// Keep both sets of controls mounted, including invalid drafts and their messages.
export function ParameterJumps({ id }: { id: string }) {
  return (
    <nav className="parameter-jumps no-print" aria-label="实验内导航">
      {["基准 A", "调整 B", "预测与运行"].map((label, index) => (
        <button
          className="secondary"
          type="button"
          key={label}
          onClick={() => {
            const part = ["baseline", "scenario", "predict"][index];
            const target = document.getElementById(id + "-" + part);
            target?.focus({ preventScroll: true });
            target?.scrollIntoView({ block: "start" });
          }}
        >{label}</button>
      ))}
    </nav>
  );
}

export function ScrollTable({ label, className, children }: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label={label + "，小屏可横向滚动"}>
      <table className={className}>{children}</table>
    </div>
  );
}
