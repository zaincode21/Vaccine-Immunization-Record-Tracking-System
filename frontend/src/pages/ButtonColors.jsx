import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, RotateCcw, SwatchBook } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Toast from '../components/Toast';
import {
  BUTTON_COLOR_PAGES,
  DEFAULT_BUTTON_COLORS,
  readButtonColors,
  writeButtonColors,
} from '../utils/buttonColors';
import { useAuth } from '../context/AuthContext';

const COLOR_OPTIONS = [
  { key: 'primary', title: 'Primary buttons', hint: 'Main actions', previewClass: 'btn-primary' },
  { key: 'secondary', title: 'Secondary buttons', hint: 'Cancel, edit, and outline actions', previewClass: 'btn-ghost' },
  { key: 'danger', title: 'Destructive buttons', hint: 'Delete or cancel actions', previewClass: 'btn-danger' },
];

const ButtonColors = () => {
  const { user } = useAuth();
  const [selectedPage, setSelectedPage] = useState(BUTTON_COLOR_PAGES[0].key);
  const [allColors, setAllColors] = useState(() => readButtonColors(user?.id));
  const [toast, setToast] = useState(null);
  const page = BUTTON_COLOR_PAGES.find((item) => item.key === selectedPage) || BUTTON_COLOR_PAGES[0];
  const pageColors = { ...DEFAULT_BUTTON_COLORS, ...(allColors[selectedPage] || {}) };

  const updateColor = (key, value) => {
    setAllColors((current) => ({
      ...current,
      [selectedPage]: { ...DEFAULT_BUTTON_COLORS, ...(current[selectedPage] || {}), [key]: value },
    }));
  };

  const save = () => {
    try {
      writeButtonColors(user?.id, allColors);
      setToast({ message: `Button colors saved for ${page.label}`, type: 'success' });
    } catch {
      setToast({ message: 'Could not save button colors in this browser', type: 'error' });
    }
  };

  const resetPage = () => {
    setAllColors((current) => {
      const next = { ...current };
      delete next[selectedPage];
      try {
        writeButtonColors(user?.id, next);
      } catch {
        setToast({ message: 'Could not reset button colors', type: 'error' });
      }
      return next;
    });
  };

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <PageHeader
        title="Button colors"
        description="Choose a page, then customize its primary, secondary, and destructive buttons."
        backTo="/settings"
        backLabel="Settings"
        actions={(
          <Link to="/settings" className="btn-ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to settings
          </Link>
        )}
      />

      <section className="panel mt-5 p-5" aria-labelledby="select-page-title">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-pine-tint text-pine">
            <SwatchBook className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="select-page-title" className="section-title">Select a page</h2>
            <p className="mt-1 text-xs text-muted">Color changes apply to matching button styles on that page.</p>
            <select
              className="input mt-4 max-w-md"
              value={selectedPage}
              onChange={(event) => setSelectedPage(event.target.value)}
              aria-label="Choose a page to customize"
            >
              {BUTTON_COLOR_PAGES.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </div>
        </div>
      </section>

      <section className="mt-5" aria-labelledby="page-buttons-title">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="page-buttons-title" className="section-title">Buttons on {page.label}</h2>
            <p className="mt-1 text-xs text-muted">Examples: {page.primary}; {page.secondary}; {page.danger}.</p>
          </div>
          <button type="button" className="btn-ghost" onClick={resetPage}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset this page
          </button>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          {COLOR_OPTIONS.map((option) => (
            <article key={option.key} className="panel p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[13px] font-semibold text-ink">{option.title}</h3>
                  <p className="mt-1 text-xs text-muted">{option.hint}</p>
                </div>
                <label className="color-swatch" style={{ '--swatch-color': pageColors[option.key] }}>
                  <span className="sr-only">Choose {option.title.toLowerCase()} color</span>
                  <input
                    type="color"
                    aria-label={`Choose ${option.title.toLowerCase()} color`}
                    value={pageColors[option.key]}
                    onChange={(event) => updateColor(option.key, event.target.value)}
                  />
                </label>
              </div>
              <div className="mt-5 flex min-h-12 items-center justify-between gap-3 rounded-md bg-paper p-3">
                <span className="font-mono text-xs uppercase text-muted">{pageColors[option.key]}</span>
                <button
                  type="button"
                  className={option.previewClass}
                  style={option.key === 'secondary'
                    ? { color: pageColors[option.key], borderColor: pageColors[option.key] }
                    : { backgroundColor: pageColors[option.key] }}
                >
                  {option.key === 'primary' ? 'Primary action' : option.key === 'secondary' ? 'Secondary' : 'Delete'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-5 flex justify-end">
        <button type="button" className="btn-primary" onClick={save}>
          <Check className="h-4 w-4" aria-hidden="true" />
          Save colors
        </button>
      </div>
    </div>
  );
};

export default ButtonColors;
