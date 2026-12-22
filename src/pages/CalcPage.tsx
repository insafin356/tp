import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/store/AppState';
import { computeRows, computeTotals, emptyInput, sectionDiamOptions } from '@/engine/engine';
import { fmt } from '@/lib/format';
import { useMemo, useState } from 'react';
import { NumberField, PointConnection, SectionGroup } from './components';

export default function CalcPage() {
  const { input, setInput, totals, rows, hasErrors, ref } = useApp();
  const set = (patch: Partial<typeof input>) => setInput((prev) => ({ ...prev, ...patch }));
  const [confirmClear, setConfirmClear] = useState(false);

  const diam = useMemo(() => ({
    steelAbove: sectionDiamOptions(ref, 'steelAbove'),
    steelOpen: sectionDiamOptions(ref, 'steelOpen'),
    casing: sectionDiamOptions(ref, 'casing'),
    steelHDD: sectionDiamOptions(ref, 'steelHDD'),
    pullST: sectionDiamOptions(ref, 'pullST'),
    pipesST: sectionDiamOptions(ref, 'pipesST'),
    tpOpen: sectionDiamOptions(ref, 'tpOpen'),
    tpHDD: sectionDiamOptions(ref, 'tpHDD'),
    peOpen: sectionDiamOptions(ref, 'peOpen'),
    peHDD: sectionDiamOptions(ref, 'peHDD'),
    pullPE: sectionDiamOptions(ref, 'pullPE'),
    pipesPE: sectionDiamOptions(ref, 'pipesPE'),
  }), [ref]);

  const [undo,setUndo]=useState<{restored:typeof input,clean:typeof input}|null>(null);
  const clearAll = () => {
    const restored=input;
    const clean={ ...emptyInput(),mode:input.mode };
    setInput(()=>clean);
    setUndo({restored,clean});window.setTimeout(()=>setUndo(u=>u?.clean===clean?null:u),20000);
    setConfirmClear(false);
  };

  const ehzRow = rows.find((r) => r.key === 'ehz');
  const filledCount = rows.length;
  const pair=useMemo(()=> {
    const byMode=(mode:'tp'|'stroy')=>{
      const source={...input,mode},lines=computeRows(ref,source);
      if(!lines.length||lines.some(r=>r.error))return null;
      const t=computeTotals(ref,source,lines);
      return mode==='tp'&&(t.c71Rate===null||t.c72Rate===null)?null:t.grand;
    };
    return [byMode('stroy'),byMode('tp')];
  },[input,ref]);
  const [step41,go41]=useState(-1);
  const phase=input.mode==='stroy'&&step41===4?5:step41;
  const steps=['Сталь','ПЭ для ТП','Полиэтилен','Дополнительно','Присоединение','Проверка'];
  const move41=(i:number)=>{
    go41(i);
    requestAnimationFrame(()=>{
      if(i>=0&&i<4)jumpSection([0,6,8,12][i]);
      else if(i>=4)document.getElementById(i===4?'point41':'check41')?.scrollIntoView({block:'start'});
    })
  }
  const jumpSection=(index:number)=>{
    const el=document.querySelectorAll<HTMLDetailsElement>('.iv-calc>details.v3-fold')[index];
    if(!el)return;
    el.open=true;el.querySelector('summary')?.focus({preventScroll:true});el.scrollIntoView({block:'start'});
  };

  const sectionCost=(key:string)=>{
   const lines=rows.filter(r=>r.key.replace(/[0-9]+$/,'')===key);
   if(!lines.length)return 'Нет позиций';
   return 'Позиций · '+lines.length+' · '+(lines.some(r=>r.error)?'Проверьте ввод':fmt(lines.reduce((s,r)=>s+r.total,0))+' тыс. ₽ с НДС')
  };

  return (
    <div className="space-y-4 pb-4 iv-calc">
      <Card className="border-primary/40 bg-primary/5">
        <CardContent className="pt-4">
          {undo && JSON.stringify(undo.clean)===JSON.stringify(input) && <Button onClick={()=>{setInput(()=>undo.restored);setUndo(null)}}>Вернуть очищенный расчёт</Button>}
          <details className="mb-3 text-sm"><summary>Реквизиты и действия <small id="tp-save-state"></small></summary><label>Расчёт подготовил<Input value={input.preparedBy} onChange={e=>set({preparedBy:e.target.value})}/></label>            {confirmClear ? (
              <div className="flex shrink-0 gap-1 pt-4">
                <Button size="sm" variant="destructive" onClick={clearAll}>Очистить</Button>
                <Button size="sm" variant="outline" onClick={() => setConfirmClear(false)}>Отмена</Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="mt-4 shrink-0 text-muted-foreground"
                onClick={() => setConfirmClear(true)}
              >
                Очистить данные
              </Button>
            )}
</details>
          <div className="tp-object flex items-start justify-between gap-2">
            <div className="flex-1">
              <Label className="text-xs text-muted-foreground">Объект</Label>
              <textarea rows={2} className="w-full rounded-md border bg-transparent p-2 text-sm" aria-label="Объект"
                value={input.objectName}
                onChange={(e) => set({ objectName: e.target.value })}
                placeholder="Строительство наружного газопровода до границы земельного участка"
              />
            </div>
          </div>
          <div className="sum42 mt-3 grid grid-cols-2 gap-2 text-sm">
            <div>
              <div className="text-xs text-muted-foreground">СМР + ПИР без НДС</div>
              <div className="text-lg font-semibold">{fmt(totals.base)} тыс. ₽</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">{!hasErrors&&totals.totalWithVat>0?<button type="button" className="jump44" aria-label="Итого по расчёту, перейти к составу работ" onClick={()=>{const target=document.getElementById('split44');target?.focus({preventScroll:true});target?.scrollIntoView({block:'center'})}}>Итого по расчёту ↓</button>:'Итого по расчёту'}</div>
              <div className="text-lg font-semibold text-primary">{fmt(totals.grand)} тыс. ₽</div>
            </div>
          </div>
          {hasErrors && (
            <p className="mt-2 text-xs font-medium text-destructive">
              Есть строки с ошибками подбора — проверьте диаметры (раздел «Проверка» ниже).
            </p>
          )}
        </CardContent>
      </Card>

      <section className="iv-screen v3-box">
      <h3>Разделы расчёта {phase>=0&&<small className="step43">Шаг {phase+1-(input.mode==='stroy'&&phase===5?1:0)} из {input.mode==='stroy'?5:6}</small>}</h3>
      <div className="route42"><select className="select42" aria-label="Раздел расчёта" value={phase} onChange={e=>move41(Number(e.target.value))}><option value={-1}>Все разделы</option>{steps.map((text,i)=>i===4&&input.mode==='stroy'?null:<option key={text} value={i}>{text}</option>)}</select>
      <button type="button" className="iv-btn" onClick={()=>move41(phase===-1?0:phase)}>{phase===-1?'По шагам':'К разделу'}</button></div>
      {phase!==-1&&<p className="text-sm">Заполните нужные позиции. При смене раздела введённые объёмы сохраняются в расчёте.</p>}
      <button className="iv-btn" type="button" onClick={()=>{go41(-1);document.querySelectorAll<HTMLDetailsElement>('.iv-calc>details.v3-fold').forEach(el=>{if(el.classList.contains('tp-section'))el.open=!!el.querySelector('.v3-sub')?.textContent?.startsWith('Позиций')})}}>Развернуть заполненные</button>
      {filledCount>0&&!hasErrors&&<details className="mt-4"><summary className="cursor-pointer">Сравнить режимы · тыс. ₽ с НДС</summary>
      <div className="iv-grid">{pair.map((sum,i)=><div className="iv-tile" key={i}><small>{i?'Подключение':'Строительство'}</small><strong>{sum===null?'—':fmt(sum)}</strong></div>)}</div>
      <small>{pair[1]===null?'Проверьте параметры точки присоединения и наличие ставок C7.1 и C7.2.':'При тех же объёмах. Подключение учитывает налог на прибыль и ставки C7.'}</small>
      </details>}
      {rows.some(r=>/^(steel|pe|tp)/.test(r.key))&&<details className="mt-4"><summary className="cursor-pointer">Схема участков</summary>
      <small>Порядок строк расчёта, без привязки к местности</small>
      {rows.filter(r=>/^(steel|pe|tp)/.test(r.key)).map(r=><div key={r.key} className="iv-row"><span style={{borderLeft:'4px solid var(--su-a)',paddingLeft:10}}>{r.label} · Ø {r.diam}</span><b>{r.volume} {r.unit}</b></div>)}</details>}
      </section>
      <div className="flex flex-wrap gap-2 text-[11px] font-medium">
        <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-1 text-blue-900">■ ПЭ (полиэтилен)</span>
        <span className="rounded-full border border-green-200 bg-green-50 px-2 py-1 text-green-900">■ Сталь</span>
        <span className="rounded-full border border-[#92D050] bg-[#E2F0D9] px-2 py-1 text-green-950">■ ТП</span>
      </div>

      <details hidden={phase!==-1&&phase!==0} className="v3-fold tp-section" open><summary><span className="v3-glyph"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 6h20v4H2zM6 10v8m12-8v8M2 18h20"/></svg></span><span>Монтаж надземного газопровода (сталь)<small className="v3-sub">{sectionCost("steelAbove")}</small></span></summary><SectionGroup
        title="Монтаж надземного газопровода (сталь)"
        hint="Справочники 1 и 2, до 3 участков"
        value={input.steelAbove}
        onChange={(v) => set({ steelAbove: v })}
        tone="steel"
        diamOptions={diam.steelAbove}
      /></details>
      <details hidden={phase!==-1&&phase!==0} className="v3-fold tp-section" ><summary><span className="v3-glyph"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 5h5l2 14h6l2-14h5M15 13a3 3 0 1 1-6 0 3 3 0 1 1 6 0"/></svg></span><span>Укладка СТ подземного газопровода (открытый способ)<small className="v3-sub">{sectionCost("steelOpen")}</small></span></summary><SectionGroup
        title="Укладка СТ подземного газопровода (открытый способ)"
        value={input.steelOpen}
        onChange={(v) => set({ steelOpen: v })}
        tone="steel"
        diamOptions={diam.steelOpen}
      /></details>
      <details hidden={phase!==-1&&phase!==0} className="v3-fold tp-section" ><summary><span className="v3-glyph"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 10h20v5H2zM6 7v11m12-11v11"/></svg></span><span>Устройство стального футляра<small className="v3-sub">{sectionCost("casing")}</small></span></summary><SectionGroup
        title="Устройство стального футляра"
        value={input.casing}
        onChange={(v) => set({ casing: v })}
        tone="steel"
        diamOptions={diam.casing}
      /></details>
      <details hidden={phase!==-1&&phase!==0} className="v3-fold tp-section" ><summary><span className="v3-glyph"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 5h20M3 9c5 0 4 10 9 10s5-10 9-10M6 4v3m12-3v3"/></svg></span><span>Устройство ННБ (сталь)<small className="v3-sub">{sectionCost("steelHDD")}</small></span></summary><SectionGroup
        title="Устройство ННБ (сталь)"
        hint="Справочник 3"
        value={input.steelHDD}
        onChange={(v) => set({ steelHDD: v })}
        tone="steel"
        diamOptions={diam.steelHDD}
      /></details>
      <details hidden={phase!==-1&&phase!==0} className="v3-fold tp-section" ><summary><span className="v3-glyph"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 10h20v5H2zM6 7v11m12-11v11"/></svg></span><span>Протаскивание в футляр СТ труб<small className="v3-sub">{sectionCost("pullST")}</small></span></summary><SectionGroup
        title="Протаскивание в футляр СТ труб"
        hint="Справочник 5"
        value={input.pullST}
        onChange={(v) => set({ pullST: v })}
        tone="steel"
        diamOptions={diam.pullST}
      /></details>
      <details hidden={phase!==-1&&phase!==0} className="v3-fold tp-section" ><summary><span className="v3-glyph"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 10h20v5H2zM6 7v11m12-11v11"/></svg></span><span>Стоимость СТ труб<small className="v3-sub">{sectionCost("pipesST")}</small></span></summary><SectionGroup
        title="Стоимость СТ труб"
        value={input.pipesST}
        onChange={(v) => set({ pipesST: v })}
        tone="steel"
        diamOptions={diam.pipesST}
      /></details>
      <details hidden={phase!==-1&&phase!==1} className="v3-fold tp-section" ><summary><span className="v3-glyph"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 5h5l2 14h6l2-14h5M15 13a3 3 0 1 1-6 0 3 3 0 1 1 6 0"/></svg></span><span>Укладка ПЭ газопровода ТП (открытый способ)<small className="v3-sub">{sectionCost("tpOpen")}</small></span></summary><SectionGroup
        title="Укладка ПЭ газопровода ТП (открытый способ)"
        hint="Справочник 6"
        value={input.tpOpen}
        onChange={(v) => set({ tpOpen: v })}
        tone="tp"
        diamOptions={diam.tpOpen}
      /></details>
      <details hidden={phase!==-1&&phase!==1} className="v3-fold tp-section" ><summary><span className="v3-glyph"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 5h20M3 9c5 0 4 10 9 10s5-10 9-10M6 4v3m12-3v3"/></svg></span><span>ННБ ТП ПЭ<small className="v3-sub">{sectionCost("tpHDD")}</small></span></summary><SectionGroup
        title="ННБ ТП ПЭ"
        value={input.tpHDD}
        onChange={(v) => set({ tpHDD: v })}
        tone="tp"
        diamOptions={diam.tpHDD}
      /></details>
      <details hidden={phase!==-1&&phase!==2} className="v3-fold tp-section" ><summary><span className="v3-glyph"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 5h5l2 14h6l2-14h5M15 13a3 3 0 1 1-6 0 3 3 0 1 1 6 0"/></svg></span><span>Укладка ПЭ газопровода (открытый способ)<small className="v3-sub">{sectionCost("peOpen")}</small></span></summary><SectionGroup
        title="Укладка ПЭ газопровода (открытый способ)"
        value={input.peOpen}
        onChange={(v) => set({ peOpen: v })}
        tone="pe"
        diamOptions={diam.peOpen}
      /></details>
      <details hidden={phase!==-1&&phase!==2} className="v3-fold tp-section" ><summary><span className="v3-glyph"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 5h20M3 9c5 0 4 10 9 10s5-10 9-10M6 4v3m12-3v3"/></svg></span><span>Устройство ННБ (ПЭ)<small className="v3-sub">{sectionCost("peHDD")}</small></span></summary><SectionGroup
        title="Устройство ННБ (ПЭ)"
        value={input.peHDD}
        onChange={(v) => set({ peHDD: v })}
        tone="pe"
        diamOptions={diam.peHDD}
      /></details>
      <details hidden={phase!==-1&&phase!==2} className="v3-fold tp-section" ><summary><span className="v3-glyph"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 10h20v5H2zM6 7v11m12-11v11"/></svg></span><span>Протаскивание в футляр ПЭ труб<small className="v3-sub">{sectionCost("pullPE")}</small></span></summary><SectionGroup
        title="Протаскивание в футляр ПЭ труб"
        value={input.pullPE}
        onChange={(v) => set({ pullPE: v })}
        tone="pe"
        diamOptions={diam.pullPE}
      /></details>
      <details hidden={phase!==-1&&phase!==2} className="v3-fold tp-section" ><summary><span className="v3-glyph"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M2 10h20v5H2zM6 7v11m12-11v11"/></svg></span><span>Стоимость ПЭ труб<small className="v3-sub">{sectionCost("pipesPE")}</small></span></summary><SectionGroup
        title="Стоимость ПЭ труб"
        hint="Участки 2 и 3 — с коэффициентом 1,1 (как в Excel)"
        value={input.pipesPE}
        onChange={(v) => set({ pipesPE: v })}
        tone="pe"
        diamOptions={diam.pipesPE}
      /></details>

      <details hidden={phase!==-1&&phase!==3} className="v3-fold"><summary>Дополнительно · оборудование, ЭХЗ и валка</summary><Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Оборудование и дополнительные работы</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Монтаж ГРПБ, шт" value={input.grpb} onChange={(v) => set({ grpb: v })} />
            <NumberField label="Монтаж ГРПШ, шт" value={input.grpsh} onChange={(v) => set({ grpsh: v })} />
          </div>
          <NumberField
            label="ЭХЗ, м (условная длина)"
            value={input.ehzLen}
            onChange={(v) => set({ ehzLen: v })}
            hint="Стоимость = длина × 8 500 ₽/м × 1,1."
          />
          {ehzRow && (
            <p className="text-xs text-muted-foreground">
              Стоимость ЭХЗ в расчёте: {fmt(ehzRow.total)} тыс. ₽ (СМР {fmt(ehzRow.smr)} + ПИР {fmt(ehzRow.pir)})
            </p>
          )}
          <div>
            <Label className="text-xs text-muted-foreground">Тип территории</Label>
            <Select
              value={input.areaType}
              onValueChange={(v) => set({ areaType: v as typeof input.areaType })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Лесопарковые зоны населенных пунктов">Лесопарковые зоны населенных пунктов</SelectItem>
                <SelectItem value="Лесной фонд">Лесной фонд</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <NumberField
            label="Площадь (валка/озеленение/уход), м²"
            value={input.treesArea}
            onChange={(v) => set({ treesArea: v })}
            hint={
              input.areaType === 'Лесной фонд'
                ? 'Лесной фонд: компенсация = 1/3 стоимости, трёхлетний уход не начисляется.'
                : 'Компенсационное озеленение и трёхлетний уход начисляются на ту же площадь.'
            }
          />
        </CardContent>
      </Card></details>
      {!hasErrors && totals.totalWithVat>0 && <section className="v3-box" id="split44" tabIndex={-1}><h3>Состав работ с НДС · тыс. ₽</h3>
      {([['СМР',totals.smrWithVat],['ПИР',totals.pirWithVat]] as const).map(([label,n])=><div key={label} className="v3-track">{label} · <b>{fmt(n)}</b> · {(100*n/totals.totalWithVat).toLocaleString('ru-RU',{maximumFractionDigits:1})}%<progress aria-label={label} max={totals.totalWithVat} value={Math.max(n,0)}/></div>)}<small>Только СМР и ПИР. Все начисления — в «Итогах».</small></section>}
      {input.mode !== 'stroy'  && (
        <div id="point41" hidden={phase!==-1&&phase!==4}><div className="iv-tile pro41"><b>Точка присоединения · условная схема</b>
<svg viewBox="0 0 300 56" width="100%" aria-hidden="true" style={{maxWidth:420}}><path d="M25 5V52M25 30H276" stroke="currentColor" strokeWidth="4"/><circle cx="25" cy="30" r="9" fill="var(--su-a)"/><path d="M254 26L275 6L296 26V50H254Z" fill="var(--su-bg)" stroke="currentColor" strokeWidth="2"/><text x="60" y="21" fill="currentColor" fontSize="13">К объекту</text></svg></div>
        <PointConnection point={input.point} onChange={(p) => set({ point: p })} /></div>
      )}

      <div id="check41" className="iv-tools" aria-label="Переход между разделами">{phase!==-1&&<><button className="iv-btn" onClick={()=>move41(phase===5&&input.mode==='stroy'?3:phase-1)}>Назад</button><button className="iv-btn" onClick={()=>move41(phase===5?-1:phase===3&&input.mode==='stroy'?5:phase+1)}>{phase===5?'Все разделы':'Далее'}</button></>}</div>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Проверка строк расчёта</CardTitle>
        </CardHeader>
        <CardContent>
          {filledCount === 0 ? (
            <p className="text-sm text-muted-foreground">Заполненных строк нет.</p>
          ) : (
            <div className="space-y-1">
              {rows.map((r) => (
                <div key={r.key} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate">
                    {r.error ? (
                      <span className="text-destructive">{r.label}: {r.error}</span>
                    ) : (
                      <span>{r.label}</span>
                    )}
                  </span>
                  <span className="shrink-0 font-medium">
                    {Number.isFinite(r.total) ? `${fmt(r.total)} тыс. ₽` : '—'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
