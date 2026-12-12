import React, { useEffect, useState } from 'react';
import type { Footage } from './Documentary';

type Props = { from: number; to: number; ready: boolean; add: (shot: Footage) => void };

export function FootagePicker({ from, to, ready, add }: Props) {
  const [kind, setKind] = useState<'archive' | 'reconstruction'>('archive');
  const [file, setFile] = useState<File>();
  const [url, setUrl] = useState('');
  const [duration, measure] = useState(0);
  const [start, setStart] = useState(0);
  const [credit, setCredit] = useState('');
  const [source, setSource] = useState('');
  const [rights, setRights] = useState('');
  useEffect(() => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  const fits = ready && duration > 0 && start >= 0 && start + to - from <= duration + 0.001;
  return (
    <details>
      <summary>إضافة مقطع أرشيفي أو إعادة تمثيل</summary>
      <p>
        تأكد من المصدر وحقوق الاستخدام. سيُعرض المقطع بأبعاده الأصلية دون صوته. ضع الملف داخل مجلد public
        قبل التصيير.
      </p>
      <form
        className="footage"
        onSubmit={(e) => {
          e.preventDefault();
          if (!file || !fits) return;
          const clip = { from, to, file: file.name, start };
          if (kind === 'archive') {
            if (![source, rights, credit].every((v) => v.trim())) return;
            add({ ...clip, footage: kind, credit, source, rights });
          } else add({ ...clip, footage: kind });
          setStart(Math.round((start + to - from) * 25) / 25);
        }}
      >
        <select
          aria-label="Source type"
          value={kind}
          onChange={(e) => setKind(e.target.value as typeof kind)}
        >
          <option value="archive">مادة أرشيفية</option>
          <option value="reconstruction">إعادة تمثيل</option>
        </select>
        <input
          type="file"
          accept="video/*"
          required
          onChange={(e) => {
            setFile(e.target.files?.[0]);
            measure(0);
            setStart(0);
            setCredit('');
            setRights('');
            setSource('');
          }}
        />
        {file && url && (
          <>
            <video
              key={url}
              controls
              muted
              playsInline
              preload="metadata"
              src={url}
              onLoadedMetadata={(e) => measure(e.currentTarget.duration)}
            />
            <label>
              بداية المقتطف بالثواني{' '}
              <input
                type="number"
                min="0"
                step=".04"
                required
                value={start}
                onChange={(e) => setStart(Number(e.target.value))}
              />
            </label>
            {kind === 'archive' && (
              <>
                <input
                  required
                  aria-label="Credit"
                  placeholder="نسبة المصدر كما ستظهر على الشاشة"
                  value={credit}
                  onChange={(e) => setCredit(e.target.value)}
                />
                <input
                  required
                  aria-label="Source"
                  placeholder="رابط المصدر أو رقم الوثيقة"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                />
                <input
                  required
                  aria-label="Rights"
                  placeholder="الرخصة أو مرجع الإذن بالاستخدام"
                  value={rights}
                  onChange={(e) => setRights(e.target.value)}
                />
              </>
            )}
            {duration > 0 && !fits && <p>تأكد من توقيت نهاية المشهد وأن المقتطف يغطي مدته.</p>}
            <button disabled={!fits}>إضافة المقتطف</button>
          </>
        )}
      </form>
    </details>
  );
}
