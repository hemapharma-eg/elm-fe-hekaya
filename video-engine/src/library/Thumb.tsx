import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Cairo';

const { fontFamily } = loadFont('normal', { weights: ['900'], subsets: ['arabic'] });
const ar = (s: string | number) => String(s).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);

// Bold 1280×720 thumbnail: one huge number, 2–3 big words, one clear object, strong contrast.
export type ThumbProps = {
  img: string; // background picture (file in public/)
  number?: number | string; // the big number from the title, e.g. 10
  line1: string; // 1–3 words, the main hook (≤ ~12 letters reads best)
  line2?: string; // small second line (optional)
  object?: string; // optional cut-out PNG (transparent background) placed on the picture side
  tag?: string; // small corner label, e.g. 'معجزة قرآنية'
  accent?: string; // colour of the number and the tag (default gold)
  textSide?: 'right' | 'left'; // where the text sits (default right, the picture/object on the other side)
};

export function BoldThumb({
  img,
  number,
  line1,
  line2,
  object,
  tag,
  accent = '#ffcd2e',
  textSide = 'right',
}: ThumbProps) {
  const right = textSide === 'right';
  // Thick black outline drawn with shadows (a CSS text stroke breaks the joins between Arabic letters).
  const ring = [0, 45, 90, 135, 180, 225, 270, 315].map(
    (a) =>
      `${(5 * Math.cos((a * Math.PI) / 180)).toFixed(1)}px ${(5 * Math.sin((a * Math.PI) / 180)).toFixed(1)}px 0 #000`,
  );
  const outline = [...ring, '0 10px 0 #000', '0 16px 34px #000c'].join(', ');
  return (
    <AbsoluteFill style={{ background: '#000', fontFamily, direction: 'rtl', overflow: 'hidden' }}>
      <Img
        src={staticFile(img)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'contrast(1.18) saturate(1.3) brightness(0.95)',
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(${right ? 270 : 90}deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.75) 38%, transparent 68%)`,
        }}
      />
      {object && (
        <Img
          src={staticFile(object)}
          style={{
            position: 'absolute',
            bottom: 0,
            [right ? 'left' : 'right']: 20,
            height: 640,
            filter:
              'drop-shadow(0 0 6px #fff) drop-shadow(0 0 26px ' +
              accent +
              ') drop-shadow(0 20px 30px #000)',
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          [right ? 'right' : 'left']: 50,
          width: 720,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: right ? 'flex-start' : 'flex-end',
        }}
      >
        {number !== undefined && (
          <div
            style={{
              fontSize: 300,
              lineHeight: 0.95,
              fontWeight: 900,
              color: accent,
              textShadow: outline,
            }}
          >
            {ar(number)}
          </div>
        )}
        <div
          style={{
            fontSize: line1.length > 12 ? 104 : 130,
            lineHeight: 1.12,
            fontWeight: 900,
            color: '#fff',
            textShadow: outline,
            maxWidth: 720,
          }}
        >
          {line1}
        </div>
        {line2 && (
          <div
            style={{
              marginTop: 14,
              fontSize: 58,
              fontWeight: 900,
              color: '#111',
              background: accent,
              padding: '2px 26px 8px',
              borderRadius: 14,
              boxShadow: '0 8px 24px #000c',
            }}
          >
            {line2}
          </div>
        )}
      </div>
      {tag && (
        <div
          style={{
            position: 'absolute',
            top: 26,
            [right ? 'left' : 'right']: 26,
            fontSize: 34,
            fontWeight: 900,
            color: '#fff',
            background: '#e62117',
            padding: '4px 22px 8px',
            borderRadius: 12,
            boxShadow: '0 6px 20px #000a',
          }}
        >
          {tag}
        </div>
      )}
    </AbsoluteFill>
  );
}
