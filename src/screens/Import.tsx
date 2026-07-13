import { useState } from 'react';
import Papa from 'papaparse';
import { TopBar } from '../components/TopBar';
import { PrimaryButton, GhostChip, CheckDot } from '../components/ui';
import { upsertDailyMetric, addExerciseLog, findOrCreateExerciseByName, createExercise } from '../db/repo';
import { useNavigate } from 'react-router-dom';

type Mode = 'logs' | 'exercises';

interface ParsedRow {
  raw: Record<string, string>;
  ok: boolean;
  reason?: string;
  summary: string;
}

const LOGS_TEMPLATE = 'date,pain,swelling,rom_flexion,rom_extension,exercise,sets,reps,weight,notes\n2026-01-15,3,mild,,,Quad sets,3,15,,felt good\n2026-01-16,2,none,110,0,,,,,\n';
const EXERCISES_TEMPLATE = 'name,type,sets,reps,hold_time_sec,equipment,notes\nBanded lateral walks,strength,3,15,2,red band,keep hips level\n';

function download(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function isValidDate(s: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(s).getTime());
}

export default function Import() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('logs');
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [importing, setImporting] = useState(false);

  function handleFile(file: File) {
    setFileName(file.name);
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, '_'),
      complete: (results) => {
        const parsed: ParsedRow[] = results.data.map((raw) => {
          if (mode === 'logs') {
            const date = (raw.date ?? '').trim();
            if (!isValidDate(date)) {
              return { raw, ok: false, reason: 'Unrecognized date format', summary: date || '—' };
            }
            const parts = [];
            if (raw.pain) parts.push(`Pain ${raw.pain}`);
            if (raw.swelling) parts.push(`Swelling ${raw.swelling}`);
            if (raw.exercise) parts.push(raw.exercise);
            return { raw, ok: true, summary: parts.join(', ') || 'Entry' };
          }
          const name = (raw.name ?? '').trim();
          if (!name) {
            return { raw, ok: false, reason: 'Missing exercise name', summary: '—' };
          }
          return { raw, ok: true, summary: `${name} · ${raw.type || 'strength'}` };
        });
        setRows(parsed);
      },
    });
  }

  const validCount = rows.filter((r) => r.ok).length;

  async function confirmImport() {
    setImporting(true);
    for (const row of rows) {
      if (!row.ok) continue;
      if (mode === 'logs') {
        const date = row.raw.date.trim();
        const hasMetric = row.raw.pain || row.raw.swelling || row.raw.rom_flexion || row.raw.rom_extension;
        if (hasMetric) {
          await upsertDailyMetric({
            date,
            painScore: row.raw.pain ? Number(row.raw.pain) : null,
            swellingScore: row.raw.swelling && !Number.isNaN(Number(row.raw.swelling)) ? Number(row.raw.swelling) : null,
            romFlexion: row.raw.rom_flexion ? Number(row.raw.rom_flexion) : null,
            romExtension: row.raw.rom_extension ? Number(row.raw.rom_extension) : null,
          });
        }
        if (row.raw.exercise) {
          const exercise = await findOrCreateExerciseByName(row.raw.exercise);
          await addExerciseLog(null, {
            exerciseId: exercise.id,
            date,
            sets: row.raw.sets ? Number(row.raw.sets) : null,
            reps: row.raw.reps ? Number(row.raw.reps) : null,
            weight: row.raw.weight ? Number(row.raw.weight) : null,
            rpe: null,
            painDuring: null,
            notes: row.raw.notes || undefined,
            complete: true,
          });
        }
      } else {
        await createExercise({
          name: row.raw.name.trim(),
          type: (row.raw.type as any) || 'strength',
          phaseTags: [],
          defaultSets: row.raw.sets ? Number(row.raw.sets) : null,
          defaultReps: row.raw.reps ? Number(row.raw.reps) : null,
          defaultHoldTimeSec: row.raw.hold_time_sec ? Number(row.raw.hold_time_sec) : null,
          equipment: row.raw.equipment || undefined,
          physioNotes: row.raw.notes || undefined,
        });
      }
    }
    setImporting(false);
    navigate(mode === 'logs' ? '/trends' : '/exercises');
  }

  return (
    <div className="pb-8">
      <TopBar title="Import data" subtitle="Bring in past logs or a physio exercise list" />

      <div className="px-5 mb-5 flex gap-2">
        <GhostChip active={mode === 'logs'} onClick={() => { setMode('logs'); setRows([]); setFileName(null); }}>
          Historical logs
        </GhostChip>
        <GhostChip active={mode === 'exercises'} onClick={() => { setMode('exercises'); setRows([]); setFileName(null); }}>
          Bulk exercise list
        </GhostChip>
      </div>

      <div className="px-5 mb-5">
        <button
          onClick={() => download(mode === 'logs' ? 'mend_logs_template.csv' : 'mend_exercises_template.csv', mode === 'logs' ? LOGS_TEMPLATE : EXERCISES_TEMPLATE)}
          className="text-[12.5px] text-sage font-semibold underline"
        >
          Download CSV template
        </button>
      </div>

      <div className="px-5 mb-5">
        <label className="block border-[1.5px] border-dashed border-hairline rounded-2xl px-4 py-6 text-center cursor-pointer bg-white">
          {fileName ? (
            <>
              <div className="text-[14px] font-semibold text-ink mb-1">{fileName}</div>
              <div className="text-[12px] text-muted">{rows.length} rows detected</div>
            </>
          ) : (
            <div className="text-[13.5px] font-medium text-muted">Tap to choose a CSV file</div>
          )}
          <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
        </label>
      </div>

      {rows.length > 0 && (
        <>
          <div className="px-5 mb-2.5 flex justify-between items-baseline">
            <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide">Preview</div>
            {rows.length - validCount > 0 && (
              <div className="text-[12px] text-rust font-semibold">{rows.length - validCount} row{rows.length - validCount === 1 ? '' : 's'} flagged</div>
            )}
          </div>
          <div className="px-5 mb-5">
            <div className="bg-white rounded-[18px] border border-line overflow-hidden max-h-[300px] overflow-y-auto">
              {rows.map((r, i) => (
                <div key={i} className={`flex items-center gap-2.5 px-4 py-3 ${i < rows.length - 1 ? 'border-b border-line' : ''}`}>
                  <CheckDot checked={r.ok} size={18} />
                  <div className="flex-1 min-w-0 text-[13px] text-ink truncate">{r.summary}</div>
                  {!r.ok && <div className="text-[11.5px] text-rust flex-shrink-0">{r.reason}</div>}
                </div>
              ))}
            </div>
          </div>

          <div className="px-5">
            <PrimaryButton onClick={confirmImport} disabled={validCount === 0 || importing}>
              {importing ? 'Importing…' : `Confirm import (${validCount})`}
            </PrimaryButton>
          </div>
        </>
      )}
    </div>
  );
}
