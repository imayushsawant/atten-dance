import type { ClassDetails } from '@/lib/api';

export function CommunityClassFields({ values }: { values?: Partial<ClassDetails> }) {
  const savedYear = values?.year && /^[1-9]\d{3}$/.test(values.year) ? values.year : '';
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 8 }, (_, index) => String(currentYear + index));

  return (
    <div className="grid gap-3">
      <label className="grid gap-1 text-sm">
        College or campus
        <input type="text" name="college" required maxLength={120} pattern=".*\S.*" defaultValue={values?.college} />
      </label>
      <label className="grid gap-1 text-sm">
        Department or branch
        <input type="text" name="department" required maxLength={120} pattern=".*\S.*" defaultValue={values?.department} />
      </label>
      <label className="grid gap-1 text-sm">
        Expected Graduation Year
        <select name="year" required defaultValue={savedYear}>
          <option value="" disabled>Select a year</option>
          {savedYear && !years.includes(savedYear) && <option value={savedYear}>{savedYear}</option>}
          {years.map(year => <option key={year} value={year}>{year}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        Official semester number
        <input type="number" name="semesterNumber" min={1} max={99} step={1} required
          placeholder="e.g. 5" defaultValue={values?.semesterNumber} />
      </label>
    </div>
  );
}
