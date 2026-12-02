"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Upload, X } from "lucide-react";
import { Alert, Badge, Button, LinkButton, Select } from "./ui";
import { IMPORT_COLUMNS, validateStudent, type StudentInput } from "@/lib/students";

type RawRow = Record<string, string>;

function parseCsv(text: string): { headers: string[]; rows: RawRow[] } {
  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let inQuotes = false;
  const input = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (inQuotes) {
      if (char === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += char;
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const cleaned = rows.filter((r) => r.some((cell) => cell.trim() !== ""));
  if (cleaned.length === 0) return { headers: [], rows: [] };
  const headers = cleaned[0].map((h) => h.trim());
  const dataRows = cleaned.slice(1).map((cells) => {
    const obj: RawRow = {};
    headers.forEach((header, index) => {
      obj[header] = (cells[index] ?? "").trim();
    });
    return obj;
  });
  return { headers, rows: dataRows };
}

async function parseXlsx(file: File): Promise<{ headers: string[]; rows: RawRow[] }> {
  const ExcelJS = (await import("exceljs")).default;
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await file.arrayBuffer());
  const sheet = workbook.worksheets[0];
  if (!sheet) return { headers: [], rows: [] };
  const matrix: string[][] = [];
  sheet.eachRow((row) => {
    const values: string[] = [];
    for (let i = 1; i <= sheet.columnCount; i++) {
      const value = row.getCell(i).value;
      if (value === null || value === undefined) values.push("");
      else if (value instanceof Date) values.push(value.toISOString().slice(0, 10));
      else if (typeof value === "object" && "text" in (value as unknown as Record<string, unknown>)) values.push(String((value as { text: string }).text));
      else values.push(String(value).trim());
    }
    matrix.push(values);
  });
  const cleaned = matrix.filter((r) => r.some((cell) => cell && cell.trim() !== ""));
  if (cleaned.length === 0) return { headers: [], rows: [] };
  const headers = cleaned[0].map((h) => String(h ?? "").trim());
  const rows = cleaned.slice(1).map((cells) => {
    const obj: RawRow = {};
    headers.forEach((header, index) => {
      obj[header] = String(cells[index] ?? "").trim();
    });
    return obj;
  });
  return { headers, rows };
}

type Mapping = Record<string, string>;

const normalise = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

export function ImportWizard() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<RawRow[]>([]);
  const [mapping, setMapping] = useState<Mapping>({});
  const [error, setError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number; skipped: number; total: number; errors: { row: number; message: string }[] } | null>(null);

  const handleFile = async (file: File) => {
    setError(null);
    setResult(null);
    setParsing(true);
    setFileName(file.name);
    try {
      const isCsv = /\.csv$/i.test(file.name);
      const parsed = isCsv ? parseCsv(await file.text()) : await parseXlsx(file);
      if (parsed.headers.length === 0) throw new Error("The file appears to be empty.");
      setHeaders(parsed.headers);
      setRows(parsed.rows);
      const auto: Mapping = {};
      for (const column of IMPORT_COLUMNS) {
        const match = parsed.headers.find((header) => {
          const normalised = normalise(header);
          return column.aliases.some((alias) => normalise(alias) === normalised) || normalise(column.label) === normalised;
        });
        if (match) auto[column.key as string] = match;
      }
      setMapping(auto);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that file.");
      setHeaders([]);
      setRows([]);
    } finally {
      setParsing(false);
    }
  };

  const mapped = useMemo(() => {
    return rows.map((row) => {
      const object: Record<string, unknown> = {};
      for (const column of IMPORT_COLUMNS) {
        const source = mapping[column.key as string];
        if (!source) continue;
        let value = row[source] ?? "";
        value = value.replace(/\u0000/g, "").trim();
        if (column.key === "gender") {
          const lower = value.toLowerCase();
          value = lower.startsWith("m") ? "Male" : lower.startsWith("f") ? "Female" : lower ? "Other" : "";
        }
        if (column.key === "bloodGroup") value = value.toUpperCase().replace(/\s/g, "");
        if (column.key === "dob") {
          if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            // already ISO
          } else {
            const match = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(value);
            if (match) value = `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
          }
        }
        object[column.key as string] = value;
      }
      return object as unknown as StudentInput;
    });
  }, [rows, mapping]);

  const requiredMissing = !mapping.fullName || !mapping.admissionNo;

  const validation = useMemo(() => {
    const seen = new Set<string>();
    return mapped.map((row, index) => {
      const errors = validateStudent(row);
      const key = (row.admissionNo || "").toLowerCase();
      if (key && seen.has(key)) errors.push("Duplicate admission number within this file.");
      if (key) seen.add(key);
      return { index: index + 2, row, errors };
    });
  }, [mapped]);

  const validRows = validation.filter((item) => item.errors.length === 0).map((item) => item.row);
  const invalidCount = validation.length - validRows.length;

  const importRows = async () => {
    setImporting(true);
    setError(null);
    try {
      const res = await fetch("/api/students/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: validRows }),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) throw new Error(data.error || "Import failed.");
      setResult({ imported: data.imported, skipped: data.skipped, total: data.total, errors: data.errors ?? [] });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="card-base p-5">
          <h2 className="text-[14px] font-semibold text-slate-900">1. Choose your file</h2>
          <p className="mt-1 text-[13px] text-slate-500">Excel (.xlsx) or CSV. The first row must contain column headings.</p>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-4 flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50/60 px-4 py-8 text-center transition hover:border-royal-300 hover:bg-royal-50/40"
          >
            {fileName ? (
              <>
                <FileSpreadsheet size={22} className="text-royal-700" />
                <span className="text-[13px] font-medium text-slate-800">{fileName}</span>
                <span className="text-[11.5px] text-slate-500">{rows.length} data rows · click to choose another file</span>
              </>
            ) : (
              <>
                <Upload size={22} className="text-slate-400" />
                <span className="text-[13px] font-medium text-slate-700">Click to upload a spreadsheet</span>
                <span className="text-[11.5px] text-slate-500">Maximum 2,000 students per file</span>
              </>
            )}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void handleFile(file);
              event.target.value = "";
            }}
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-[12px] text-slate-500">Not sure about the format?</p>
            <LinkButton href="/api/students/sample" variant="secondary" size="sm">
              <Download size={14} /> Sample CSV
            </LinkButton>
          </div>
          {parsing ? <p className="mt-3 text-[12.5px] text-slate-500">Reading file…</p> : null}
          {error ? <div className="mt-3"><Alert tone="error">{error}</Alert></div> : null}
        </div>

        <div className="card-base p-5">
          <h2 className="text-[14px] font-semibold text-slate-900">2. Map columns</h2>
          <p className="mt-1 text-[13px] text-slate-500">Match your spreadsheet columns to student fields. Auto-matched where possible.</p>
          {headers.length === 0 ? (
            <p className="mt-6 text-[12.5px] text-slate-400">Upload a file to configure column mapping.</p>
          ) : (
            <div className="thin-scroll mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
              {IMPORT_COLUMNS.map((column) => (
                <div key={column.key as string} className="grid grid-cols-[1fr_1fr] items-center gap-2">
                  <label className="text-[12px] text-slate-600" htmlFor={`map-${column.key}`}>
                    {column.label}
                    {column.key === "fullName" || column.key === "admissionNo" ? <span className="text-red-500"> *</span> : null}
                  </label>
                  <Select
                    id={`map-${column.key}`}
                    value={mapping[column.key as string] ?? ""}
                    onChange={(event) =>
                      setMapping((current) => ({ ...current, [column.key as string]: event.target.value }))
                    }
                    className="h-8 py-1 text-[12px]"
                  >
                    <option value="">Not imported</option>
                    {headers.map((header) => (
                      <option key={header} value={header}>{header}</option>
                    ))}
                  </Select>
                </div>
              ))}
            </div>
          )}
          {requiredMissing && headers.length > 0 ? (
            <div className="mt-3"><Alert tone="warning">Map both Student Full Name and Admission Number to continue.</Alert></div>
          ) : null}
        </div>
      </div>

      {rows.length > 0 ? (
        <div className="card-base overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
            <div>
              <h2 className="text-[14px] font-semibold text-slate-900">3. Review &amp; import</h2>
              <p className="mt-0.5 text-[12px] text-slate-500">
                {validRows.length} ready to import
                {invalidCount > 0 ? ` · ${invalidCount} row${invalidCount === 1 ? "" : "s"} need attention` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {invalidCount > 0 ? <Badge tone="amber"><AlertTriangle size={12} /> {invalidCount} skipped</Badge> : null}
              <Badge tone="green"><CheckCircle2 size={12} /> {validRows.length} valid</Badge>
              <Button size="sm" onClick={importRows} loading={importing} disabled={requiredMissing || validRows.length === 0}>
                Import {validRows.length} student{validRows.length === 1 ? "" : "s"}
              </Button>
            </div>
          </div>

          {result ? (
            <div className="border-b border-slate-100 p-4">
              <Alert tone={result.imported > 0 ? "success" : "warning"} title={`Import finished`}>
                {result.imported} imported, {result.skipped} skipped out of {result.total} rows.
                {result.errors.length > 0 ? (
                  <ul className="mt-2 max-h-32 space-y-0.5 overflow-y-auto text-[12px]">
                    {result.errors.map((item) => (
                      <li key={`${item.row}-${item.message}`}>Row {item.row}: {item.message}</li>
                    ))}
                  </ul>
                ) : null}
              </Alert>
            </div>
          ) : null}

          <div className="max-h-[420px] overflow-auto">
            <table className="w-full min-w-[760px] text-left text-[12.5px]">
              <thead className="sticky top-0 border-b border-slate-100 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Row</th>
                  <th className="px-3 py-2 font-medium">Name</th>
                  <th className="px-3 py-2 font-medium">Admission</th>
                  <th className="px-3 py-2 font-medium">Class</th>
                  <th className="px-3 py-2 font-medium">DOB</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {validation.slice(0, 100).map((item) => (
                  <tr key={item.index} className={item.errors.length ? "bg-red-50/40" : ""}>
                    <td className="px-3 py-2 text-slate-400">{item.index}</td>
                    <td className="px-3 py-2 font-medium text-slate-800">{item.row.fullName || <span className="text-red-500">Missing</span>}</td>
                    <td className="px-3 py-2 text-slate-600">{item.row.admissionNo || <span className="text-red-500">Missing</span>}</td>
                    <td className="px-3 py-2 text-slate-600">
                      {item.row.className ? `${item.row.className}${item.row.section ? ` - ${item.row.section}` : ""}` : "—"}
                    </td>
                    <td className="px-3 py-2 text-slate-600">{item.row.dob || "—"}</td>
                    <td className="px-3 py-2">
                      {item.errors.length ? (
                        <span className="text-[11.5px] text-red-600">{item.errors[0]}</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11.5px] text-emerald-700"><CheckCircle2 size={12} /> Valid</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-2.5 text-[11.5px] text-slate-500">
            <p>Previewing the first 100 rows. Invalid rows are skipped, never partially imported.</p>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800"
              onClick={() => {
                setRows([]);
                setHeaders([]);
                setFileName("");
                setMapping({});
                setResult(null);
              }}
            >
              <X size={12} /> Clear file
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
