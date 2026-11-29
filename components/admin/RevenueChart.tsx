"use client";

import { useId, useState } from "react";
import { DAY_LABELS, formatRupiah, formatRupiahShort } from "@/lib/data";

type Props = {
  data: number[];
  label: string;
};

/**
 * Grafik batang 7 hari (SVG — volume data kecil).
 * Menyediakan tabel data sebagai alternatif yang bisa dibaca screen reader.
 */
export function RevenueChart({ data, label }: Props) {
  const gradientId = useId();
  const [active, setActive] = useState<number | null>(null);

  const max = Math.max(...data, 1);
  const width = 720;
  const height = 220;
  const padX = 16;
  const padTop = 16;
  const padBottom = 34;
  const chartHeight = height - padTop - padBottom;
  const slot = (width - padX * 2) / data.length;
  const barWidth = Math.min(46, slot * 0.52);

  return (
    <div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full"
          role="img"
          aria-label={`${label}. Grafik batang 7 hari terakhir.`}
          onMouseLeave={() => setActive(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>

          {/* Garis bantu horizontal */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padTop + chartHeight * (1 - ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="#e7e5e4"
                  strokeWidth={1}
                  strokeDasharray={ratio === 0 ? undefined : "4 6"}
                />
                <text
                  x={padX}
                  y={y - 6}
                  fontSize={11}
                  fill="#a8a29e"
                  textAnchor="start"
                >
                  {formatRupiahShort(max * ratio)}
                </text>
              </g>
            );
          })}

          {data.map((value, index) => {
            const barHeight = Math.max((value / max) * chartHeight, 4);
            const x = padX + slot * index + (slot - barWidth) / 2;
            const y = padTop + chartHeight - barHeight;
            const isActive = active === index;

            return (
              <g key={index}>
                {/* Area hover (target sentuh lebar) */}
                <rect
                  x={padX + slot * index}
                  y={padTop}
                  width={slot}
                  height={chartHeight}
                  fill="transparent"
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                  tabIndex={0}
                  role="button"
                  aria-label={`${DAY_LABELS[index]}: ${formatRupiah(value)}`}
                  className="cursor-pointer outline-none focus-visible:[&>rect]:fill-primary-soft"
                />
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={8}
                  fill={`url(#${gradientId})`}
                  opacity={active === null || isActive ? 1 : 0.45}
                  className="pointer-events-none transition-opacity duration-200"
                />
                <text
                  x={x + barWidth / 2}
                  y={height - 12}
                  fontSize={12}
                  fill={isActive ? "#1c1917" : "#78716c"}
                  fontWeight={isActive ? 700 : 500}
                  textAnchor="middle"
                  className="pointer-events-none"
                >
                  {DAY_LABELS[index]}
                </text>
                {isActive && (
                  <text
                    x={x + barWidth / 2}
                    y={y - 8}
                    fontSize={12}
                    fill="#1c1917"
                    fontWeight={700}
                    textAnchor="middle"
                    className="pointer-events-none"
                  >
                    {formatRupiahShort(value)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Fallback tabel yang bisa dibaca assistive tech */}
      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">Hari</th>
            <th scope="col">Pendapatan</th>
          </tr>
        </thead>
        <tbody>
          {data.map((value, index) => (
            <tr key={index}>
              <th scope="row">{DAY_LABELS[index]}</th>
              <td>{formatRupiah(value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
