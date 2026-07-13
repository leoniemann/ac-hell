import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopBar } from '../components/TopBar';
import { PrimaryButton, SecondaryButton } from '../components/ui';
import { buildReport, reportToCsv } from '../lib/exportReport';
import { format, subDays } from 'date-fns';

function download(filename: string, content: string, type = 'text/csv') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Export() {
  const navigate = useNavigate();
  const [from, setFrom] = useState(format(subDays(new Date(), 90), 'yyyy-MM-dd'));
  const [to, setTo] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [busy, setBusy] = useState(false);

  async function exportCsv() {
    setBusy(true);
    const report = await buildReport(from, to);
    download(`mend_report_${from}_to_${to}.csv`, reportToCsv(report));
    setBusy(false);
  }

  function openPrintable() {
    navigate(`/export/report?from=${from}&to=${to}`);
  }

  return (
    <div className="pb-8">
      <TopBar title="Export report" subtitle="For physio appointments" />

      <div className="px-5 mb-6 flex gap-2.5">
        <label className="flex-1 bg-white border border-line rounded-2xl px-4 py-3">
          <div className="text-[11.5px] text-muted mb-1">From</div>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full text-[14px] outline-none" />
        </label>
        <label className="flex-1 bg-white border border-line rounded-2xl px-4 py-3">
          <div className="text-[11.5px] text-muted mb-1">To</div>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-full text-[14px] outline-none" />
        </label>
      </div>

      <div className="px-5 mb-3">
        <p className="text-[13px] text-muted leading-relaxed mb-4">
          Summarizes adherence, pain/swelling trend, ROM progress, strength/LSI results and milestones for the selected range.
        </p>
        <div className="flex flex-col gap-2.5">
          <PrimaryButton onClick={exportCsv} disabled={busy}>
            Export CSV
          </PrimaryButton>
          <SecondaryButton onClick={openPrintable}>Open printable report (PDF via print)</SecondaryButton>
        </div>
      </div>
    </div>
  );
}
