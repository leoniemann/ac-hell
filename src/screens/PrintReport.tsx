import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { buildReport, type ReportData } from '../lib/exportReport';

export default function PrintReport() {
  const [params] = useSearchParams();
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';
  const [report, setReport] = useState<ReportData | null>(null);

  useEffect(() => {
    buildReport(from, to).then(setReport);
  }, [from, to]);

  if (!report) return <div className="p-8 text-center text-muted">Building report…</div>;

  return (
    <div className="max-w-3xl mx-auto bg-white text-ink px-8 py-10 font-sans print:px-0">
      <div className="flex justify-between items-start mb-8 print:hidden">
        <div />
        <button onClick={() => window.print()} className="bg-sage text-white font-semibold text-[14px] px-5 py-2.5 rounded-full">
          Print / Save as PDF
        </button>
      </div>

      <h1 className="font-serif text-[26px] font-semibold mb-1">Mend — ACL Recovery Report</h1>
      <div className="text-[13px] text-muted mb-8">
        {from} to {to} · generated {new Date(report.generatedAt).toLocaleDateString()}
      </div>

      <Section title="Adherence">
        <Table
          headers={['Plan', 'Complete', 'Total']}
          rows={report.adherence.map((a) => [a.plan, String(a.complete), String(a.total)])}
        />
      </Section>

      <Section title="Pain, Swelling & ROM">
        <Table
          headers={['Date', 'Pain', 'Swelling', 'Flexion°', 'Extension°']}
          rows={report.metrics.map((m) => [m.date, m.pain?.toString() ?? '—', m.swelling?.toString() ?? '—', m.flexion?.toString() ?? '—', m.extension?.toString() ?? '—'])}
        />
      </Section>

      <Section title="Strength & LSI Tests">
        <Table
          headers={['Date', 'Test', 'Injured', 'Uninjured', 'Unit', 'LSI %']}
          rows={report.strengthTests.map((t) => [t.date, t.test, String(t.injured), String(t.uninjured), t.unit, t.lsi != null ? `${t.lsi}%` : '—'])}
        />
      </Section>

      <Section title="Milestones">
        <Table headers={['Date', 'Phase', 'Criterion']} rows={report.milestones.map((m) => [m.date, m.phase, m.text])} />
      </Section>

      <Section title="Exercise Logs">
        <Table
          headers={['Date', 'Exercise', 'Sets', 'Reps', 'Weight', 'Notes']}
          rows={report.exerciseLogs.map((l) => [l.date, l.exercise, l.sets?.toString() ?? '—', l.reps?.toString() ?? '—', l.weight?.toString() ?? '—', l.notes])}
        />
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8 break-inside-avoid">
      <h2 className="font-serif text-[17px] font-semibold mb-2.5 text-sage-dark">{title}</h2>
      {children}
    </div>
  );
}

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  if (rows.length === 0) return <div className="text-[13px] text-muted">No data in this range.</div>;
  return (
    <table className="w-full text-[12.5px] border-collapse">
      <thead>
        <tr>
          {headers.map((h) => (
            <th key={h} className="text-left border-b border-line py-1.5 pr-3 text-muted font-semibold">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j} className="border-b border-line py-1.5 pr-3">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
