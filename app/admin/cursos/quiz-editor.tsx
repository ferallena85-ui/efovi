"use client";

import { useRef, useState } from "react";
import type { CourseQuizQuestion } from "../../lib/course-content";

const headers = ["Nº", "Pregunta", "Opción 1", "Opción 2", "Opción 3", "Opción 4", "Respuesta correcta"];
const fieldClass = "mt-1 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-violet-500";

function emptyQuestion(): CourseQuizQuestion {
  return { id: crypto.randomUUID(), prompt: "", options: ["", ""], correct_option: 0 };
}

function QuestionFields({ question, index, onChange, onRemove }: { question: CourseQuizQuestion; index: number; onChange: (value: CourseQuizQuestion) => void; onRemove: () => void }) {
  function removeOption(optionIndex: number) {
    if (question.options.length <= 2) return;
    const options = question.options.filter((_, index) => index !== optionIndex);
    const correct = question.correct_option === optionIndex ? 0 : question.correct_option > optionIndex ? question.correct_option - 1 : question.correct_option;
    onChange({ ...question, options, correct_option: Math.min(correct, options.length - 1) });
  }
  return <fieldset className="rounded-2xl border border-violet-100 bg-violet-50 p-4 sm:p-5">
    <div className="flex items-center justify-between gap-3"><legend className="font-black text-violet-950">Pregunta {index + 1}</legend><button type="button" onClick={onRemove} className="text-sm font-black text-red-700">Eliminar pregunta</button></div>
    <label className="mt-4 block text-sm font-bold">Texto de la pregunta<input value={question.prompt} onChange={(event) => onChange({ ...question, prompt: event.target.value })} className={fieldClass}/></label>
    <div className="mt-4 space-y-3">
      {question.options.map((option, optionIndex) => <div key={optionIndex} className="flex items-center gap-2 rounded-xl bg-white p-3">
        <input type="radio" name={`correct-${question.id}`} checked={question.correct_option === optionIndex} onChange={() => onChange({ ...question, correct_option: optionIndex })} aria-label={`Marcar opción ${optionIndex + 1} como correcta`} className="h-4 w-4 accent-violet-700"/>
        <input value={option} onChange={(event) => onChange({ ...question, options: question.options.map((item, index) => index === optionIndex ? event.target.value : item) })} placeholder={`Opción ${optionIndex + 1}`} className="min-w-0 flex-1 rounded-lg border border-slate-200 p-2.5 outline-none focus:border-violet-500"/>
        {question.correct_option === optionIndex ? <span className="hidden text-xs font-black text-emerald-700 sm:inline">Correcta</span> : null}
        {question.options.length > 2 ? <button type="button" onClick={() => removeOption(optionIndex)} className="rounded-lg px-2 py-1 text-sm font-black text-red-700" aria-label={`Eliminar opción ${optionIndex + 1}`}>✕</button> : null}
      </div>)}
    </div>
    {question.options.length < 4 ? <button type="button" onClick={() => onChange({ ...question, options: [...question.options, ""] })} className="mt-3 rounded-full bg-white px-4 py-2 text-sm font-black text-violet-800">+ Agregar opción</button> : null}
  </fieldset>;
}

export function QuizEditor({ questions, onChange, onSave, busy, setMessage }: { questions: CourseQuizQuestion[]; onChange: (value: CourseQuizQuestion[]) => void; onSave: () => void; busy: boolean; setMessage: (value: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [imported, setImported] = useState<CourseQuizQuestion[] | null>(null);

  async function downloadTemplate() {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Cuestionario", { views: [{ state: "frozen", ySplit: 1 }] });
    sheet.addRow(headers);
    sheet.columns = [{ width: 8 }, { width: 42 }, { width: 26 }, { width: 26 }, { width: 26 }, { width: 26 }, { width: 21 }];
    const header = sheet.getRow(1);
    header.height = 28;
    header.eachCell((cell) => { cell.font = { bold: true, color: { argb: "FFFFFFFF" } }; cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF5B21B6" } }; cell.alignment = { vertical: "middle", horizontal: "center" }; });
    for (let row = 2; row <= 51; row++) { sheet.getCell(row, 1).value = row - 1; sheet.getCell(row, 7).dataValidation = { type: "whole", operator: "between", formulae: [1, 4], allowBlank: true, showErrorMessage: true, errorTitle: "Valor inválido", error: "Ingresá 1, 2, 3 o 4." }; }
    const instructions = workbook.addWorksheet("Instrucciones");
    instructions.getColumn(1).width = 95;
    instructions.addRows([["Cómo completar el modelo"], ["• Escribí una pregunta por fila."], ["• Completá entre 2 y 4 opciones."], ["• En Respuesta correcta ingresá 1, 2, 3 o 4."], ["• La opción marcada como correcta debe contener texto."], ["• No cambies los nombres de las columnas de la hoja Cuestionario."]]);
    instructions.getCell("A1").font = { bold: true, size: 16, color: { argb: "FF4C1D95" } };
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([new Uint8Array(buffer)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob), anchor = document.createElement("a");
    anchor.href = url; anchor.download = "modelo-cuestionario-efovi.xlsx"; anchor.click(); URL.revokeObjectURL(url);
  }

  async function importExcel(file: File) {
    if (!file.name.toLowerCase().endsWith(".xlsx")) { setMessage("Seleccioná un archivo .xlsx válido."); return; }
    if (file.size > 3 * 1024 * 1024) { setMessage("El Excel supera el máximo permitido de 3 MB."); return; }
    try {
      const ExcelJS = await import("exceljs"), workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const sheet = workbook.getWorksheet("Cuestionario") ?? workbook.worksheets[0];
      if (!sheet) throw new Error("El archivo no contiene hojas.");
      const actualHeaders = headers.map((_, index) => sheet.getRow(1).getCell(index + 1).text.trim());
      const headerErrors = headers.flatMap((value, index) => actualHeaders[index] === value ? [] : [`Columna ${index + 1}: se esperaba “${value}”.`]);
      if (headerErrors.length) { setMessage(`Encabezados incorrectos: ${headerErrors.join(" ")}`); return; }
      const next: CourseQuizQuestion[] = [], errors: string[] = [];
      for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber++) {
        const row = sheet.getRow(rowNumber), prompt = row.getCell(2).text.trim();
        const rawOptions = [3, 4, 5, 6].map((column) => row.getCell(column).text.trim());
        const correctRaw = row.getCell(7).text.trim();
        if (![prompt, ...rawOptions, correctRaw].some(Boolean)) continue;
        const filled = rawOptions.map((value, index) => ({ value, index })).filter((item) => item.value);
        const correctNumber = Number(correctRaw), correctOriginalIndex = correctNumber - 1;
        if (!prompt) errors.push(`Fila ${rowNumber}: la pregunta está vacía.`);
        if (filled.length < 2) errors.push(`Fila ${rowNumber}: se necesitan al menos dos opciones de respuesta.`);
        if (!Number.isInteger(correctNumber) || correctNumber < 1 || correctNumber > 4) errors.push(`Fila ${rowNumber}: Respuesta correcta debe ser 1, 2, 3 o 4.`);
        else if (!rawOptions[correctOriginalIndex]) errors.push(`Fila ${rowNumber}: la respuesta correcta indica opción ${correctNumber}, pero Opción ${correctNumber} está vacía.`);
        if (prompt && filled.length >= 2 && Number.isInteger(correctNumber) && correctNumber >= 1 && correctNumber <= 4 && rawOptions[correctOriginalIndex]) next.push({ id: crypto.randomUUID(), prompt, options: filled.map((item) => item.value), correct_option: filled.findIndex((item) => item.index === correctOriginalIndex) });
      }
      if (errors.length) { setImported(null); setMessage(`No se importó el archivo. ${errors.join(" ")}`); return; }
      if (!next.length) { setMessage("El Excel no contiene preguntas para importar."); return; }
      setImported(next); setMessage(`${next.length} pregunta${next.length === 1 ? "" : "s"} validada${next.length === 1 ? "" : "s"}. Elegí cómo incorporarlas.`);
    } catch (error) { setImported(null); setMessage(error instanceof Error ? `No pudimos leer el Excel: ${error.message}` : "No pudimos leer el Excel."); }
    finally { if (fileRef.current) fileRef.current.value = ""; }
  }

  const renderQuestions = (items: CourseQuizQuestion[], change: (value: CourseQuizQuestion[]) => void) => <div className="space-y-4">{items.map((question, index) => <QuestionFields key={question.id} question={question} index={index} onChange={(value) => change(items.map((item, itemIndex) => itemIndex === index ? value : item))} onRemove={() => change(items.filter((_, itemIndex) => itemIndex !== index))}/>)}</div>;

  return <section className="rounded-2xl border border-violet-100 bg-white p-4 sm:p-5">
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><h4 className="text-lg font-black text-violet-950">Cuestionario / Evaluación</h4><p className="mt-1 text-sm text-slate-600">Creá preguntas manualmente o importalas desde Excel. Cada pregunta admite entre 2 y 4 opciones y una única respuesta correcta.</p></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => void downloadTemplate()} className="min-h-11 rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-black text-violet-800">Descargar modelo Excel</button><label className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-violet-100 px-4 py-2 text-sm font-black text-violet-900">Importar preguntas desde Excel<input ref={fileRef} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only" onChange={(event) => event.target.files?.[0] && void importExcel(event.target.files[0])}/></label></div></div>
    <div className="mt-5">{renderQuestions(questions, onChange)}</div>
    <button type="button" onClick={() => onChange([...questions, emptyQuestion()])} className="mt-4 min-h-11 rounded-full bg-violet-100 px-5 py-2 text-sm font-black text-violet-900">+ Agregar pregunta</button>
    {imported ? <section className="mt-6 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4"><h5 className="font-black text-amber-950">Vista previa de la importación</h5><p className="mt-1 text-sm text-amber-900">Revisá y editá estas preguntas antes de incorporarlas. Todavía no fueron guardadas.</p><div className="mt-4">{renderQuestions(imported, setImported)}</div><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => { onChange([...questions, ...imported]); setImported(null); setMessage("Preguntas importadas agregadas. Guardá el cuestionario para persistirlas."); }} className="rounded-full bg-violet-800 px-5 py-2.5 text-sm font-black text-white">Agregar a las actuales</button><button type="button" onClick={() => { onChange(imported); setImported(null); setMessage("Vista previa aplicada como reemplazo. Guardá el cuestionario para confirmar."); }} className="rounded-full border border-red-300 bg-white px-5 py-2.5 text-sm font-black text-red-700">Reemplazar cuestionario actual</button><button type="button" onClick={() => { setImported(null); setMessage("Importación cancelada."); }} className="rounded-full border bg-white px-5 py-2.5 text-sm font-black">Cancelar</button></div></section> : null}
    <div className="mt-6 border-t border-violet-100 pt-5"><button type="button" disabled={busy} onClick={onSave} className="min-h-11 rounded-full bg-violet-800 px-6 py-3 text-sm font-black text-white disabled:opacity-50">{busy ? "Guardando…" : "Guardar cuestionario"}</button></div>
  </section>;
}
