import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../api/axios';
import { formatDate } from '../utils/format';

const labelFor = (patient) =>
  patient ? `${patient.firstName} ${patient.lastName} (${patient.patientNumber})` : '';

const PatientPicker = ({ selected, onSelect, label = 'Patient', required = true, hint }) => {
  const [query, setQuery] = useState(labelFor(selected));
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [failed, setFailed] = useState(false);
  const skipSearch = useRef(false);

  useEffect(() => {
    if (!selected) return;
    setQuery(labelFor(selected));
    skipSearch.current = true;
  }, [selected]);

  useEffect(() => {
    if (skipSearch.current) {
      skipSearch.current = false;
      return undefined;
    }
    if (query.trim().length < 2) {
      setResults([]);
      setSearching(false);
      setFailed(false);
      return undefined;
    }

    let active = true;
    setSearching(true);
    setFailed(false);
    const timer = setTimeout(() => {
      api
        .get('/patients', { params: { search: query.trim(), limit: 8 } })
        .then((res) => active && setResults(res.data.patients ?? []))
        .catch(() => active && setFailed(true))
        .finally(() => active && setSearching(false));
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const pick = (patient) => {
    onSelect(patient);
    setOpen(false);
    setResults([]);
    skipSearch.current = true;
  };

  return (
    <div className="field relative">
      <label className="label" htmlFor="patient-picker">
        {label}
        {required && <span className="label-req">*</span>}
      </label>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" aria-hidden="true" />
        <input
          id="patient-picker"
          className="input pl-9"
          placeholder="Search by name or patient number"
          value={query}
          role="combobox"
          aria-expanded={open}
          aria-controls="patient-picker-results"
          autoComplete="off"
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            if (selected) onSelect(null);
          }}
          onFocus={() => setOpen(true)}
        />
      </div>

      {hint && !selected && <p className="mt-1.5 text-[11px] text-faint">{hint}</p>}

      {open && query.trim().length >= 2 && (
        <ul
          id="patient-picker-results"
          role="listbox"
          className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-md border border-line bg-surface shadow-lg"
        >
          {searching && <li className="px-3 py-2.5 text-xs text-muted">Searching…</li>}
          {!searching && failed && <li className="px-3 py-2.5 text-xs text-alert">Patient search is unavailable.</li>}
          {!searching && !failed && results.length === 0 && (
            <li className="px-3 py-2.5 text-xs text-muted">No patient matches “{query.trim()}”.</li>
          )}
          {!searching &&
            !failed &&
            results.map((patient) => (
              <li key={patient.id} role="option" aria-selected={false}>
                <button
                  type="button"
                  onClick={() => pick(patient)}
                  className="flex w-full items-center justify-between gap-3 border-b border-line-soft px-3 py-2 text-left last:border-b-0 hover:bg-pine-tint"
                >
                  <span className="text-[13px] font-medium text-ink">
                    {patient.firstName} {patient.lastName}
                  </span>
                  <span className="flex-none font-mono text-[11px] text-muted">
                    {patient.patientNumber} · {formatDate(patient.dateOfBirth)}
                  </span>
                </button>
              </li>
            ))}
        </ul>
      )}

      {selected && (
        <div className="mt-2.5 rounded-md border border-line bg-[#F1F6F2] px-3 py-2.5">
          <p className="text-[13px] font-semibold text-ink">
            {selected.firstName} {selected.lastName}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-muted">
            {selected.patientNumber} · Born {formatDate(selected.dateOfBirth)}
          </p>
        </div>
      )}
    </div>
  );
};

export default PatientPicker;
