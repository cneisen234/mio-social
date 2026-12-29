import { hoursRows } from "@/lib/time";

const LOOKS = {
  band: { row: "border-b border-bone/18 pb-1.5", days: "", time: "font-bold" },
  footer: { row: "", days: "text-bone/82", time: "font-semibold" },
};

/** The week's hours in short: days with the same hours share a line. */
export default function HoursList({ look }: { look: keyof typeof LOOKS }) {
  const { row, days, time } = LOOKS[look];
  return (
    <dl className="space-y-1.5">
      {hoursRows().map((r) => (
        <div key={r.days} className={`flex justify-between gap-4 ${row}`}>
          <dt className={days}>{r.days}</dt>
          <dd className={time}>{r.time}</dd>
        </div>
      ))}
    </dl>
  );
}
