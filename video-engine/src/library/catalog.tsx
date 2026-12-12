import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Artwork, library, names, Asset } from './assets';
import { FootagePicker } from './FootagePicker';
import { InkArtwork } from './Ink';
import { groups, isModel } from './groups';
import { Shot, exportPlan, frameTime, endOfAudio } from './plan';
import lines from './arabic.json';

const categories: Record<string, Asset[]> = {
  'كل المشاهد': names,
  ...groups,
  'ثلاثي الأبعاد': names.filter(isModel),
};
const Cards = React.memo(function Cards({
  items,
  name,
  choose,
}: {
  items: Asset[];
  name: Asset;
  choose: (n: Asset) => void;
}) {
  return (
    <nav>
      {items.map((n) => (
        <button key={n} aria-pressed={n === name} onClick={() => choose(n)}>
          <div className="thumb">
            <Artwork name={n} t={0.69} />
          </div>
          <span>
            {library[n][1]}
            <small>
              {library[n][2]} {isModel(n) ? ' · 3D' : ''}
            </small>
          </span>
        </button>
      ))}
      {!items.length && <p>لا توجد نتائج. يمكنك كتابة وصف لقطة جديدة في مخطط الحلقة.</p>}
    </nav>
  );
});

function Catalog() {
  const [name, select] = useState<Asset>('blood');
  const [playing, play] = useState(true);
  const [seconds, setSeconds] = useState(4);
  const [t, set] = useState(0);
  const [category, filter] = useState('كل المشاهد');
  const [query, search] = useState('');
  const [style, mode] = useState<'svg' | 'blender' | 'flow' | 'ink'>('svg');
  const use3D = style === 'blender' || style === 'flow';
  const sourceSeconds = style === 'flow' ? 6 : 4;
  const [missing, error] = useState(false);
  const [shots, plan] = useState<Shot[]>([]);
  const [file, loadFile] = useState<File>();
  const [length, measure] = useState(0);
  const [mark, position] = useState(0);
  const audio = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    measure(0);
    position(0);
    if (!file || !audio.current) return;
    const url = URL.createObjectURL(file);
    audio.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const [request, describe] = useState('');
  const progress = useRef(0);
  const video = useRef<HTMLVideoElement>(null);
  const from = shots.at(-1)?.to ?? 0;
  const until = file
    ? length && mark >= length - 0.04
      ? endOfAudio(length)
      : frameTime(mark)
    : frameTime(from + seconds);
  const ready = until - from >= 0.5199 && (!file || length > 0);
  const scene: Shot =
    style === 'flow'
      ? { footage: 'simulation', model: 'flow', from, to: until }
      : style === 'ink'
        ? { animation: 'balance', renderer: 'ink', from, to: until }
        : use3D && isModel(name)
          ? { animation: name, renderer: 'blender', from, to: until }
          : { animation: name, from, to: until };
  function append(shot: Shot) {
    if (!ready) return;
    audio.current?.pause();
    plan([...shots, shot]);
  }
  const items = React.useMemo(
    () =>
      categories[category].filter((n) =>
        [n, library[n][1], library[n][2], lines[n]]
          .join(' ')
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
    [category, query],
  );
  function seek(value: number) {
    progress.current = value;
    set(value);
    const v = video.current;
    if (v && v.readyState >= 1) v.currentTime = value * v.duration;
  }
  const choose = React.useCallback(
    (n: Asset) => {
      select(n);
      mode(category === 'ثلاثي الأبعاد' ? 'blender' : 'svg');
      error(false);
      seek(0);
      play(true);
    },
    [category],
  );
  useEffect(() => {
    if (!playing || missing) return;
    const v = video.current;
    if (use3D && v) {
      v.playbackRate = sourceSeconds / seconds;
      let raf = 0;
      const update = () => {
        progress.current = Math.min(1, v.currentTime / sourceSeconds);
        set(progress.current);
        if (!v.ended) raf = requestAnimationFrame(update);
      };
      v.play().catch((e) => {
        if (e.name !== 'AbortError') play(false);
      });
      update();
      return () => {
        v.pause();
        cancelAnimationFrame(raf);
      };
    }
    let last = performance.now(),
      handle = 0;
    const draw = (now: number) => {
      const v = progress.current + Math.max(0, now - last) / (seconds * 1000);
      last = now;
      seek(Math.min(1, v));
      if (v >= 1) play(false);
      else handle = requestAnimationFrame(draw);
    };
    handle = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(handle);
  }, [playing, seconds, name, missing, style]);
  const data = exportPlan(shots, file?.name ?? '', length);
  const draft = 'storyboard' in data;
  function save() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = draft ? 'storyboard.json' : 'episode.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <header>
        <strong>العلم في حكاية</strong>
        <span>مكتبة الحركة · {names.length} مشهدًا</span>
      </header>
      <main>
        <section>
          <div className="stage">
            {style === 'ink' ? (
              <InkArtwork t={8 * t} />
            ) : !use3D ? (
              <Artwork name={name} t={t} />
            ) : missing ? (
              <p>ملف النموذج غير متاح. شغّل أداة إنتاج النماذج أو اختر الرسم المتحرك.</p>
            ) : (
              <video
                key={name + style}
                ref={video}
                preload="auto"
                muted
                playsInline
                onError={() => error(true)}
                onEnded={() => {
                  progress.current = 1;
                  set(1);
                  play(false);
                }}
                src={'../public/models/' + (style === 'flow' ? 'flow' : name) + '.mp4'}
              />
            )}
          </div>
          <div className="controls" dir="ltr">
            <button
              disabled={missing}
              onClick={() => {
                if (t >= 1) seek(0);
                play(!playing);
              }}
            >
              {playing ? 'Pause' : t >= 1 ? 'Replay' : 'Play'}
            </button>
            <input
              aria-label="Position"
              type="range"
              min="0"
              max="1"
              step=".001"
              value={t}
              onChange={(e) => {
                play(false);
                seek(+e.target.value);
              }}
            />
            <output>{(t * seconds).toFixed(1)}s</output>
            <select aria-label="Duration" value={seconds} onChange={(e) => setSeconds(+e.target.value)}>
              {[3, 4, 6, 8, 12, 16].map((n) => (
                <option key={n} value={n}>
                  {n}s
                </option>
              ))}
            </select>
          </div>
          <div className="row">
            <h2>{library[name][1]}</h2>
            {(isModel(name) || name === 'balance') && (
              <select
                aria-label="Style"
                value={style}
                onChange={(e) => {
                  mode(e.target.value as typeof style);
                  error(false);
                  seek(0);
                  play(true);
                }}
              >
                <option value="svg">رسم متحرّك</option>
                {isModel(name) && <option value="blender">نموذج ثلاثي الأبعاد</option>}
                {name === 'blood' && <option value="flow">داخل الوعاء · تصوير سينمائي</option>}
                {name === 'balance' && <option value="ink">رسم بالحبر</option>}
              </select>
            )}
          </div>
          <p>{lines[name]}</p>
          <details>
            <summary>توقيت المشاهد على تسجيل صوتي واحد</summary>
            <p>
              اختر تسجيلًا محليًا، ثم أوقفه عند نهاية كل مشهد واضغط «أضف المشهد». لا يُرفع الصوت إلى
              الإنترنت. ضع نسخة بنفس الاسم داخل مجلد public قبل التصيير.
            </p>
            <input
              key={file?.name ?? 'empty'}
              type="file"
              accept="audio/*"
              onChange={(e) => loadFile(e.target.files?.[0])}
            />
            {file && (
              <>
                <p>{file.name}</p>
                <audio
                  aria-label="Narration"
                  ref={audio}
                  controls
                  onLoadedMetadata={(e) => measure(e.currentTarget.duration)}
                  onPause={(e) => position(e.currentTarget.currentTime)}
                  onSeeked={(e) => position(e.currentTarget.currentTime)}
                  onTimeUpdate={(e) => position(e.currentTarget.currentTime)}
                  onEnded={(e) => position(e.currentTarget.duration)}
                />
                <button onClick={() => loadFile(undefined)}>فصل التسجيل</button>
              </>
            )}
          </details>
          {file && (
            <p>
              نهاية المشهد السابق {from} ث · موضع التسجيل {until} ث
            </p>
          )}
          {ready ? (
            <pre dir="ltr">{JSON.stringify(scene)}</pre>
          ) : (
            <p>حرّك التسجيل إلى نهاية المشهد التالي، بعد نصف ثانية على الأقل.</p>
          )}
          <div className="row">
            <button disabled={missing || !ready} onClick={() => append(scene)}>
              أضف المشهد
            </button>
            <a href="library-ar.mp4">معاينة بصوت ماجد</a>
          </div>
          <FootagePicker from={from} to={until} ready={ready} add={append} />
          <details open={shots.length > 0 || undefined}>
            <summary>
              مخطط الحلقة · {shots.length} مشاهد · {from} ثانية
            </summary>
            <p>
              أضف وصفًا لأي لقطة تحتاج إلى رسم جديد. تبقى هذه الخطة مسوّدة حتى تكتمل الرسوم. احفظها قبل
              إغلاق الصفحة.
            </p>
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                if (!request.trim()) return;
                if (ready) {
                  append({ custom: request.trim(), from, to: until });
                  describe('');
                }
              }}
            >
              <input
                aria-label="Custom scene"
                value={request}
                onChange={(e) => describe(e.target.value)}
                placeholder="وصف لقطة جديدة"
              />
              <button disabled={!ready}>أضف لقطة جديدة</button>
            </form>
            <ol>
              {shots.map((s, i) => (
                <li key={i}>
                  {'animation' in s
                    ? library[s.animation][1]
                    : 'footage' in s
                      ? s.footage === 'simulation'
                        ? 'داخل الوعاء'
                        : s.file
                      : s.custom}{' '}
                  · {s.from}–{s.to} ث
                </li>
              ))}
            </ol>
            {!!shots.length && (
              <div className="row">
                <button onClick={() => plan(shots.slice(0, -1))}>تراجع</button>
                <button onClick={save}>{draft ? 'حفظ المسوّدة' : 'حفظ ملف الحلقة'}</button>
              </div>
            )}
          </details>
        </section>
        <aside>
          <select
            aria-label="Category"
            value={category}
            onChange={(e) => {
              filter(e.target.value);
              search('');
            }}
          >
            {Object.keys(categories).map((c) => (
              <option key={c} value={c}>
                {c} · {categories[c].length}
              </option>
            ))}
          </select>
          <input
            type="search"
            aria-label="Search"
            placeholder="ابحث بالعربية أو الإنجليزية"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <Cards items={items} name={name} choose={choose} />
        </aside>
      </main>
    </>
  );
}
createRoot(document.getElementById('root')!).render(<Catalog />);
