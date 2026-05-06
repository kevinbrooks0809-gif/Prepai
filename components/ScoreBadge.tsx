interface ScoreBadgeProps {
  label: string;
  score: number | undefined | null;
  large?: boolean;
}

export default function ScoreBadge({ label, score, large = false }: ScoreBadgeProps) {
  const s = score ?? 0;
  const color =
    s >= 8
      ? "text-green-600 bg-green-50"
      : s >= 6
      ? "text-blue-600 bg-blue-50"
      : s >= 4
      ? "text-amber-600 bg-amber-50"
      : "text-red-600 bg-red-50";

  return (
    <div className={`rounded-xl p-4 ${color} ${large ? "col-span-2" : ""}`}>
      <p className="text-xs font-medium opacity-70 mb-1">{label}</p>
      <div className="flex items-baseline gap-1">
        <span className={`font-bold ${large ? "text-3xl" : "text-2xl"}`}>
          {score != null ? score : "—"}
        </span>
        <span className="text-xs opacity-60">/10</span>
      </div>
    </div>
  );
}
