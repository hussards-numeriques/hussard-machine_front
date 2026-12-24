import React, { useId } from 'react';
import { formatInteger, OPERATOR_SYMBOLS } from '../lib/mathFormat';
import { cn } from '../lib/utils';
import type { Jump, Picture } from './trick';

const LINE_Y = 104;
const LABEL_Y = LINE_Y + 26;
const LINE_START = 44;
const LINE_END = 316;
const MIN_GAP = 52;
const ARC = { fill: 'none', strokeWidth: 4, pathLength: 1, strokeDasharray: 1 };

const placeOnLine = (jumps: Jump[]): Map<number, number> => {
  const values = [...new Set(jumps.flatMap(({ from, to }) => [from, to]))].sort((a, b) => a - b);
  const first = values[0];
  const range = values[values.length - 1] - first;
  const free = LINE_END - LINE_START - MIN_GAP * (values.length - 1);
  return new Map(
    values.map((value, index) => [
      value,
      LINE_START + MIN_GAP * index + (free * (value - first)) / range,
    ])
  );
};

const signed = ({ from, to }: Jump): string =>
  `${to < from ? OPERATOR_SYMBOLS.subtract : OPERATOR_SYMBOLS.add}${formatInteger(Math.abs(to - from))}`;

const goesBack = (jumps: Jump[], index: number): boolean =>
  index > 0 && jumps[index].to > jumps[index].from !== jumps[0].to > jumps[0].from;

const JumpArc: React.FC<{
  jump: Jump;
  positions: Map<number, number>;
  below: boolean;
  animated: boolean;
  arrow: string;
}> = ({ jump, positions, below, animated, arrow }) => {
  const from = positions.get(jump.from) ?? LINE_START;
  const to = positions.get(jump.to) ?? LINE_END;
  const middle = (from + to) / 2;
  const height = Math.min(134, 50 + Math.abs(to - from) / 2.6);
  const path = below
    ? `M${from} ${LINE_Y + 34}Q${middle} ${LINE_Y + 62} ${to} ${LINE_Y + 34}`
    : `M${from} ${LINE_Y - 8}Q${middle} ${LINE_Y - 8 - height} ${to} ${LINE_Y - 8}`;
  return (
    <>
      <path
        {...ARC}
        d={path}
        markerEnd={arrow}
        className={cn(
          below ? 'stroke-rose-500' : 'stroke-primary',
          animated && 'animate-draw-line'
        )}
      />
      <text
        x={middle}
        y={below ? LINE_Y + 76 : LINE_Y - 20 - height / 2}
        textAnchor="middle"
        fontSize={22}
        className={below ? 'fill-rose-500' : 'fill-primary'}
      >
        {signed(jump)}
      </text>
    </>
  );
};

const JumpLine: React.FC<{ jumps: Jump[] }> = ({ jumps }) => {
  const arrowId = useId();
  const positions = placeOnLine(jumps);
  const goal = jumps[jumps.length - 1].to;
  return (
    <svg viewBox="0 0 360 190" aria-hidden="true" className="h-full w-full font-black">
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="4"
          markerHeight="4"
          orient="auto"
          className="fill-slate-700"
        >
          <path d="M0 0 10 5 0 10z" />
        </marker>
      </defs>
      <path d={`M8 ${LINE_Y}H352`} strokeWidth="4" className="stroke-slate-300" />
      {jumps.map((jump, index) => (
        <JumpArc
          key={index}
          jump={jump}
          positions={positions}
          below={goesBack(jumps, index)}
          animated={index === jumps.length - 1}
          arrow={`url(#${arrowId})`}
        />
      ))}
      {[...positions].map(([value, x]) => (
        <g key={value}>
          <circle cx={x} cy={LINE_Y} r={5} className="fill-slate-600" />
          <text
            x={x}
            y={LABEL_Y}
            textAnchor="middle"
            fontSize={18}
            className={value === goal ? 'fill-emerald-600' : 'fill-slate-600'}
          >
            {formatInteger(value)}
          </text>
        </g>
      ))}
    </svg>
  );
};

const AREA_WIDTH = 260;
const AREA_LEFT = 70;
const AREA_TOP = 40;
const AREA_HEIGHT = 110;

const SplitArea: React.FC<{ height: number; widths: [number, number]; filled: 1 | 2 }> = ({
  height,
  widths,
  filled,
}) => {
  const first = AREA_WIDTH * Math.min(0.72, Math.max(0.5, widths[0] / (widths[0] + widths[1])));
  const parts = [
    { x: AREA_LEFT, width: first, value: widths[0], color: 'fill-primary/80' },
    {
      x: AREA_LEFT + first,
      width: AREA_WIDTH - first,
      value: widths[1],
      color: 'fill-secondary',
    },
  ];
  return (
    <svg viewBox="0 0 360 170" aria-hidden="true" className="h-full w-full font-black">
      <text
        x={AREA_LEFT - 14}
        y={AREA_TOP + AREA_HEIGHT / 2 + 8}
        textAnchor="end"
        fontSize={24}
        className="fill-slate-700"
      >
        {formatInteger(height)}
      </text>
      {parts.map(({ x, width, value, color }, index) => (
        <g key={index}>
          <text
            x={x + width / 2}
            y={AREA_TOP - 12}
            textAnchor="middle"
            fontSize={24}
            className="fill-slate-700"
          >
            {formatInteger(value)}
          </text>
          <rect
            x={x}
            y={AREA_TOP}
            width={width}
            height={AREA_HEIGHT}
            strokeWidth={3}
            className={cn('stroke-white', index < filled ? color : 'fill-slate-200')}
          />
          {index < filled && (
            <text
              x={x + width / 2}
              y={AREA_TOP + AREA_HEIGHT / 2 + 8}
              textAnchor="middle"
              fontSize={24}
              className={index === 0 ? 'fill-white' : 'fill-slate-800'}
            >
              {formatInteger(value * height)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
};

const PartsBar: React.FC<{ parts: number; filled: number }> = ({ parts, filled }) => (
  <div aria-hidden="true" className="flex h-16 w-full max-w-xs overflow-hidden rounded-xl">
    {Array.from({ length: parts }, (_, index) => (
      <span
        key={index}
        className={cn(
          'flex-1 border-white [&:not(:last-child)]:border-r-2',
          index < filled ? 'bg-primary' : 'bg-slate-200'
        )}
      />
    ))}
  </div>
);

export const LessonPicture: React.FC<{ picture: Picture }> = ({ picture }) => {
  switch (picture.kind) {
    case 'line':
      return <JumpLine jumps={picture.jumps} />;
    case 'area':
      return <SplitArea height={picture.height} widths={picture.widths} filled={picture.filled} />;
    case 'bar':
      return <PartsBar parts={picture.parts} filled={picture.filled} />;
  }
};
