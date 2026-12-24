import React, { useId } from 'react';
import { formatInteger, OPERATOR_SYMBOLS } from '../lib/mathFormat';
import type { TrickStep } from './trick';

const LINE_Y = 104;
const LABEL_Y = LINE_Y + 26;
const START_X = 40;
const ROUND_X = 278;
const FIX_WIDTH = 46;
const ARC = { fill: 'none', strokeWidth: 4, pathLength: 1, strokeDasharray: 1 };

const signed = ({ operator, right }: TrickStep): string =>
  `${OPERATOR_SYMBOLS[operator]}${formatInteger(right)}`;

const Label: React.FC<{ x: number; y: number; size: number; color: string; text: string }> = ({
  x,
  y,
  size,
  color,
  text,
}) => (
  <text x={x} y={y} textAnchor="middle" fontSize={size} className={color}>
    {text}
  </text>
);

export const NearRoundLine: React.FC<{ jump: TrickStep; fix?: TrickStep }> = ({ jump, fix }) => {
  const arrowId = useId();
  const arrow = `url(#${arrowId})`;
  const fixX = ROUND_X + (fix?.operator === 'subtract' ? -FIX_WIDTH : FIX_WIDTH);
  const jumpMiddle = (START_X + ROUND_X) / 2;
  const fixMiddle = (ROUND_X + fixX) / 2;
  const fixColor = fix?.operator === 'subtract' ? 'rose' : 'emerald';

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
      <path
        {...ARC}
        d={`M${START_X} ${LINE_Y - 8}Q${jumpMiddle} -30 ${ROUND_X} ${LINE_Y - 8}`}
        markerEnd={arrow}
        className={fix ? 'stroke-primary' : 'stroke-primary animate-draw-line'}
      />
      <Label x={jumpMiddle} y={68} size={26} color="fill-primary" text={signed(jump)} />
      <Label
        x={START_X}
        y={LABEL_Y}
        size={18}
        color="fill-slate-600"
        text={formatInteger(jump.left)}
      />
      <Label
        x={ROUND_X}
        y={LABEL_Y}
        size={18}
        color="fill-slate-600"
        text={formatInteger(jump.result)}
      />
      {fix && (
        <>
          <path
            {...ARC}
            d={`M${ROUND_X} ${LINE_Y + 34}Q${fixMiddle} ${LINE_Y + 62} ${fixX} ${LINE_Y + 34}`}
            markerEnd={arrow}
            className={`animate-draw-line ${fixColor === 'rose' ? 'stroke-rose-500' : 'stroke-emerald-600'}`}
          />
          <Label
            x={fixMiddle}
            y={LINE_Y + 76}
            size={22}
            color={fixColor === 'rose' ? 'fill-rose-500' : 'fill-emerald-600'}
            text={signed(fix)}
          />
          <Label
            x={fixX}
            y={LABEL_Y}
            size={18}
            color="fill-emerald-600"
            text={formatInteger(fix.result)}
          />
        </>
      )}
    </svg>
  );
};
