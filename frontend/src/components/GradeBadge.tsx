import type { GradeCode } from "../types";
import { GRADE_NAMES } from "../constants";

const STYLES: Record<GradeCode, { bg: string; fg: string }> = {
  A: { bg: "var(--green)", fg: "var(--midnight)" },
  B: { bg: "var(--marigold)", fg: "var(--midnight)" },
  C: { bg: "var(--cerulean)", fg: "#fff" },
  Parts: { bg: "var(--raspberry)", fg: "#fff" },
};

export default function GradeBadge({ grade }: { grade: GradeCode }) {
  const style = STYLES[grade];
  return (
    <span className="grade-badge" style={{ background: style.bg, color: style.fg }}>
      {grade} · {GRADE_NAMES[grade]}
    </span>
  );
}
