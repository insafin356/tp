import { useState } from 'react';
import { AppProvider, useApp } from '@/store/AppState';
import bgGas from '@/assets/bg-gas.jpg';
import CalcPage from '@/pages/CalcPage';import TotalsPage from '@/pages/TotalsPage';
import JustificationPage from '@/pages/JustificationPage';
import EhzPage from '@/pages/EhzPage';
import RefsPage from '@/pages/RefsPage';
import HistoryPage from '@/pages/HistoryPage';
import RegressionPage from '@/pages/RegressionPage';

type Tab = 'calc' | 'totals' | 'just' | 'ehz' | 'refs' | 'history' | 'regress';

const TABS: { id: Tab; label: string }[] = [
  { id: 'calc', label: 'Расчет' },
  { id: 'totals', label: 'Итоги' },
  { id: 'just', label: 'Обоснование' },
  { id: 'refs', label: 'Справочники' },
  { id: 'history', label: 'История' },
  { id: 'regress', label: 'Сверка' },
];

function Landing({ onSelect }: { onSelect: (mode: 'tp' | 'stroy') => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 py-8">
      <h1 className="iv-title"><img src={import.meta.env.BASE_URL+"icon-192.png"} width={44} height={44} alt=""/>
        ТП — расчёт стоимости подключения и строительства газопровода
      </h1>
      <p className="text-center text-sm text-muted-foreground">Выберите задачу для нового расчёта</p>
      <button
        onClick={() => onSelect('tp')}
        className="v3-landing w-full max-w-md rounded-xl border-2 border-primary bg-card p-5 text-left shadow-sm transition-colors hover:bg-primary/5"
      >
        <span className="v3-glyph"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M2 13h8v6h4v-6h8v-3h-8V5h-4v5H2z"/></svg></span><div className="text-base font-bold text-primary">Расчет стоимости ТП</div>
        <div className="mt-1 text-sm text-muted-foreground">
          Технологическое присоединение: с налогом на прибыль и ставками C7.1 / C7.2
          (мониторинг выполнения ТУ и фактическое подключение).
        </div>
      </button>
      <button
        onClick={() => onSelect('stroy')}
        className="v3-landing w-full max-w-md rounded-xl border-2 border-primary bg-card p-5 text-left shadow-sm transition-colors hover:bg-primary/5"
      >
        <span className="v3-glyph"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M2 21h20M4 20V4h11v16M15 10h5v10M8 8h3m-3 4h3m-3 4h3"/></svg></span><div className="text-base font-bold text-primary">Расчет стоимости строительства</div>
        <div className="mt-1 text-sm text-muted-foreground">
          Без налога на прибыль и без ставок C7.1 / C7.2. Уменьшенный вид итогов и экспорта.
        </div>
      </button>
    </div>
  );
}

function ModeSwitch({ mode, onChange }: { mode: 'tp' | 'stroy'; onChange: (m: 'tp' | 'stroy') => void }) {
  const base = 'shrink-0 rounded-md px-3 py-1 text-xs font-medium transition-colors';
  return (
    <div className="tp-modes mt-2 flex gap-1">
      <button
        aria-pressed={mode==='tp'} onClick={() => onChange('tp')}
        className={`${base} ${mode === 'tp' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}
      >
        Подключение
      </button>
      <button
        aria-pressed={mode==='stroy'} onClick={() => onChange('stroy')}
        className={`${base} ${mode === 'stroy' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}
      >
        Строительство
      </button>
    </div>
  );
}

function Shell() {
  const [more,setMore]=useState(false);
  const [tab, setTab] = useState<Tab>('calc');
  const { input, setInput, totals, hasErrors } = useApp();
  const mode = input.mode ?? null;

  if (mode === null) {
    return (
      <div className="mx-auto flex min-h-screen max-w-[1120px] flex-col">
        <div
          aria-hidden
          className="app-bg no-print"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.93), rgba(255,255,255,0.85)), url(${bgGas})`,
          }}
        />
        <Landing onSelect={(m) => setInput((p) => ({ ...p, mode: m }))} />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[1120px] flex-col">
      <div
        aria-hidden
        className="app-bg no-print"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.93), rgba(255,255,255,0.85)), url(${bgGas})`,
        }}
      />
      <header className="sticky top-0 z-10 border-b bg-background/95 px-4 py-3 backdrop-blur no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-3 text-lg font-semibold leading-snug sm:text-xl">
            <img src={`${import.meta.env.BASE_URL}icon-192.png`} width={44} height={44} alt="" className="shrink-0 rounded-[10px]" />
            ТП · Газопровод
          </h1>
          
        </div>
        <nav aria-label="Разделы" className={more ? "tp-nav expanded" : "tp-nav"}>
          {TABS.map((t) => (
            <button
              key={t.id}
              aria-current={tab===t.id?"page":undefined} onClick={() => {setTab(t.id);setMore(false)}}
              className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                tab === t.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              {t.label}
            </button>
          ))}
          <button type="button" className="tp-more" aria-expanded={more} onClick={()=>setMore(!more)}>{more?'Свернуть':tab==='history'?'История ▾':tab==='refs'?'Справочники ▾':tab==='regress'?'Сверка ▾':'Ещё ▾'}</button>
        </nav>
        <ModeSwitch mode={mode} onChange={(m) => setInput((p) => ({ ...p, mode: m }))} />
      </header>
      {tab==='calc' && <button className="su-total" onClick={()=>setTab('totals')}><span>Итоги →</span><strong>{hasErrors?'Проверьте ввод':totals.grand.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' тыс. ₽'}</strong></button>}
      <p className="no-print px-4 pt-3 text-sm text-muted-foreground">{mode==='tp'?'Расчёт стоимости технологического присоединения':'Расчёт стоимости строительства газопровода'}</p>
      <main className="flex-1 px-4 pt-4">
        {tab === 'calc' && <CalcPage />}
        {tab === 'totals' && <TotalsPage />}
        {tab === 'just' && <JustificationPage />}
        {tab === 'ehz' && <EhzPage />}
        {tab === 'refs' && <RefsPage />}
        {tab === 'history' && <HistoryPage />}
        {tab === 'regress' && <RegressionPage />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

