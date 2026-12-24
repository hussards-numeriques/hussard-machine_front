import {
  formatAffine,
  formatBinary,
  formatInteger,
  formatPercent,
  OPERATOR_SYMBOLS,
} from '../lib/mathFormat';
import type {
  AffineExpression,
  ArithmeticOperator,
  ExpressionNode,
  QuestionPrompt,
} from '../types';
import type { MethodNotion } from './registry';
import type { Say } from './texts/fr';
import {
  calculate,
  jumpSteps,
  roundAbove,
  step,
  written,
  type ExplainTrick,
  type Picture,
  type TrickStep,
} from './trick';

export interface Method {
  examples: QuestionPrompt[];
  explain: ExplainTrick;
}

type PromptOf<T extends QuestionPrompt['type']> = Extract<QuestionPrompt, { type: T }>;

const forPrompt =
  <T extends QuestionPrompt['type']>(
    type: T,
    explain: (prompt: PromptOf<T>) => TrickStep[]
  ): ExplainTrick =>
  (prompt) =>
    prompt.type === type ? explain(prompt as PromptOf<T>) : [];

const forOperands = (explain: (left: number, right: number) => TrickStep[]): ExplainTrick =>
  forPrompt('operation', ({ left, right }) => explain(left, right));

const operations = (operator: ArithmeticOperator, ...pairs: [number, number][]): QuestionPrompt[] =>
  pairs.map(([left, right]) => ({ type: 'operation', operator, left, right }));

const complements = (...pairs: [number, number][]): QuestionPrompt[] =>
  pairs.map(([left, result]) => ({ type: 'missing_operand', operator: 'add', left, result }));

const equal = (left: string, right: number): string => `${left} = ${formatInteger(right)}`;

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);

const addAll = (say: Say, values: number[]): TrickStep[] =>
  values.length < 2
    ? []
    : [{ say, math: equal(values.map(formatInteger).join(' + '), sum(values)) }];

const unitsOf = (value: number): number => value % 10;
const tensOf = (value: number): number => value - unitsOf(value);

const additionWithin20 = forOperands((left, right) => {
  const [large, small] = left >= right ? [left, right] : [right, left];
  if (large < 10 && large + small <= 10) return [step('fromLargest', 'add', large, small)];
  if (large < 10) {
    return jumpSteps(large, [
      { say: 'toTen', to: 10 },
      { say: 'addRest', to: large + small },
    ]);
  }
  const units = unitsOf(large) + small;
  return [
    step('addUnits', 'add', unitsOf(large), small),
    step('putTenBack', 'add', tensOf(large), units),
  ];
});

const additionRoundTens = forOperands((left, right) => {
  const tens = step('addTens', 'add', tensOf(left), right);
  return unitsOf(left) === 0
    ? [tens]
    : [tens, step('putUnitsBack', 'add', tensOf(left) + right, unitsOf(left))];
});

const additionBridgingTen = forOperands((left, right) =>
  jumpSteps(left, [
    { say: 'nextTen', to: roundAbove(left) },
    { say: 'addRest', to: left + right },
  ])
);

const additionAboveRound = forOperands((left, right) =>
  jumpSteps(left, [
    { say: 'addRoundBelow', to: left + right - 1 },
    { say: 'addOne', to: left + right },
  ])
);

const additionTwoDigits = forOperands((left, right) => {
  const tens = tensOf(left) + tensOf(right);
  const units = unitsOf(left) + unitsOf(right);
  return [
    step('addTens', 'add', tensOf(left), tensOf(right)),
    step('addUnits', 'add', unitsOf(left), unitsOf(right)),
    step('addParts', 'add', tens, units),
  ];
});

const additionPlaceValue = forOperands((left, right) => [
  step(right < 10 ? 'zeroForTens' : 'keepHundreds', 'add', left, right),
]);

const subtractionWithin20 = forOperands((left, right) => {
  const units = unitsOf(left);
  if (left <= 10 || right >= 10) {
    return [step('countUp', 'add', right, left - right)];
  }
  if (units === 0) {
    return [step('breakTen', 'subtract', 10, right), step('putTenBack', 'add', 10, 10 - right)];
  }
  if (right > units) {
    return jumpSteps(left, [
      { say: 'downToTen', to: 10 },
      { say: 'takeRest', to: left - right },
    ]);
  }
  return [
    step('takeUnits', 'subtract', units, right),
    step('putTenBack', 'add', 10, units - right),
  ];
});

const subtractionRoundTens = forOperands((left, right) => {
  const tens = step('takeTens', 'subtract', tensOf(left), right);
  return unitsOf(left) === 0
    ? [tens]
    : [tens, step('putUnitsBack', 'add', tensOf(left) - right, unitsOf(left))];
});

const subtractionBridgingTen = forOperands((left, right) =>
  unitsOf(left) === 0
    ? [step('breakTen', 'subtract', 10, right), step('addTensBack', 'add', left - 10, 10 - right)]
    : jumpSteps(left, [
        { say: 'downToTen', to: tensOf(left) },
        { say: 'takeRest', to: left - right },
      ])
);

const subtractionNearRound = forOperands((left, right) =>
  jumpSteps(left, [
    { say: 'takeRoundAbove', to: left - roundAbove(right) },
    { say: 'giveBack', to: left - right },
  ])
);

const subtractionAboveRound = forOperands((left, right) =>
  jumpSteps(left, [
    { say: 'takeRoundBelow', to: left - right + 1 },
    { say: 'takeOne', to: left - right },
  ])
);

const subtractionPlaceValue = forOperands((left, right) => [
  {
    say: 'splitHundreds',
    math: `${formatInteger(left)} = ${formatBinary('add', left - right, right)}`,
  },
  step('removeRest', 'subtract', left, right),
]);

const splitProduct = (height: number, widths: [number, number], says: [Say, Say]): TrickStep[] => [
  step(says[0], 'multiply', widths[0], height, { kind: 'area', height, widths, filled: 1 }),
  step(says[1], 'multiply', widths[1], height, { kind: 'area', height, widths, filled: 2 }),
  step('addParts', 'add', widths[0] * height, widths[1] * height),
];

const multiplicationDecomposition = forOperands((left, right) =>
  splitProduct(right, [tensOf(left), unitsOf(left)], ['timesTens', 'timesUnits'])
);

const multiplicationBy4Or8 = forOperands((left, right) => [
  step('double', 'multiply', left, 2),
  step('doubleAgain', 'multiply', left * 2, 2),
  ...(right === 8 ? [step('doubleAgain', 'multiply', left * 4, 2)] : []),
]);

const multiplicationByRoundTens = forOperands((left, right) => [
  step('forgetZero', 'multiply', left, right / 10),
  step('putZeroBack', 'multiply', (left * right) / 10, 10),
]);

const multiplicationBy5 = forOperands((left) => [
  step('times10', 'multiply', left, 10),
  step('half', 'divide', left * 10, 2),
]);

const multiplicationBy15 = forOperands((left) => {
  const area = (filled: 1 | 2): Picture => ({
    kind: 'area',
    height: left,
    widths: [10, 5],
    filled,
  });
  return [
    step('times10', 'multiply', left, 10, area(1)),
    step('halfIsTimes5', 'divide', left * 10, 2, area(2)),
    step('addParts', 'add', left * 10, left * 5),
  ];
});

const multiplicationBy25 = forOperands((left) => [
  step('times100', 'multiply', left, 100),
  step('half', 'divide', left * 100, 2),
  step('halfAgain', 'divide', left * 50, 2),
]);

const multiplicationBy50 = forOperands((left) => [
  step('times100', 'multiply', left, 100),
  step('half', 'divide', left * 100, 2),
]);

const multiplicationNearRound = forOperands((left, right) => [
  step('timesRound', 'multiply', left, right + 1),
  step('onceTooMany', 'subtract', left * (right + 1), left),
]);

const multiplicationAboveRound = forOperands((left, right) => [
  step('timesRound', 'multiply', left, right - 1),
  step('onceMissing', 'add', left * (right - 1), left),
]);

const differenceOfSquares = forOperands((left, right) => {
  const middle = (left + right) / 2;
  const gap = Math.abs(left - right) / 2;
  return [
    {
      say: 'middle',
      math: `${formatBinary('multiply', left, right)} = (${formatBinary('add', middle, gap)}) × (${formatBinary('subtract', middle, gap)})`,
    },
    step('squareMiddle', 'multiply', middle, middle),
    step('takeGapSquare', 'subtract', middle * middle, gap * gap),
  ];
});

const divisionDecomposition = forOperands((left, right) => {
  const easy = tensOf(left / right);
  const rest = left - easy * right;
  return [
    step('easyMultiple', 'divide', easy * right, right),
    ...(rest === 0
      ? []
      : [step('divideRest', 'divide', rest, right), step('addParts', 'add', easy, rest / right)]),
  ];
});

const divisionBy4Or8 = forOperands((left, right) => [
  step('half', 'divide', left, 2),
  step('halfAgain', 'divide', left / 2, 2),
  ...(right === 8 ? [step('halfAgain', 'divide', left / 4, 2)] : []),
]);

const divisionBy5 = forOperands((left) => [
  step('double', 'multiply', left, 2),
  step('divide10', 'divide', left * 2, 10),
]);

const divisionBy25Or50 = forOperands((left, right) => [
  step('double', 'multiply', left, 2),
  ...(right === 25 ? [step('doubleAgain', 'multiply', left * 2, 2)] : []),
  step('divide100', 'divide', (left * 100) / right, 100),
]);

const complementOf = (explain: (left: number, target: number) => TrickStep[]): ExplainTrick =>
  forPrompt('missing_operand', ({ left, result }) => explain(left, result));

const complementOfUnits = (left: number, target: number): TrickStep[] => [
  step('lookUnits', 'add', unitsOf(left), 10 - unitsOf(left)),
  step('sameJump', 'add', left, target - left),
];

const complementTo20 = complementOf((left, target) => {
  if (left > 10) return complementOfUnits(left, target);
  if (left === 10) return [step('tenMore', 'add', 10, 10)];
  return [
    ...jumpSteps(left, [
      { say: 'jumpToTen', to: 10 },
      { say: 'tenMore', to: 20 },
    ]),
    ...addAll('addJumps', [10 - left, 10]),
  ];
});

const complementRoundTens = complementOf((left, target) => {
  if (target <= 100) {
    return [
      step('countInTens', 'add', left / 10, (target - left) / 10),
      step('putZeroBack', 'add', left, target - left),
    ];
  }
  const nextHundred = Math.ceil(left / 100) * 100;
  const stops = [
    { say: 'nextHundred' as const, to: nextHundred },
    { say: 'lastJump' as const, to: target },
  ];
  return complementByJumps(left, stops);
});

const complementByJumps = (left: number, stops: { say: Say; to: number }[]): TrickStep[] => {
  const useful = stops.filter(({ to }, index) => to !== (index ? stops[index - 1].to : left));
  const lengths = useful.map(({ to }, index) => to - (index ? useful[index - 1].to : left));
  return [...jumpSteps(left, useful), ...addAll('addJumps', lengths)];
};

const complementToNextHundred = complementOf((left, target) =>
  complementByJumps(left, [
    { say: 'nextTen', to: Math.ceil(left / 10) * 10 },
    { say: 'nextHundred', to: target },
  ])
);

const complementToNextThousand = complementOf((left, target) => {
  const digits = String(left % 1000)
    .padStart(3, '0')
    .split('')
    .map(Number);
  const last = digits.length - 1 - [...digits].reverse().findIndex((digit) => digit !== 0);
  return [
    ...digits.slice(0, last).map((digit) => step('toNine', 'add', digit, 9 - digit)),
    step('lastToTen', 'add', digits[last], 10 - digits[last]),
    step('readDigits', 'add', left, target - left),
  ];
});

const HALF_SAYS = ['halfUnits', 'halfTens', 'halfHundreds'] as const;

const halvesBySplitting = forPrompt('half', ({ value }) => {
  const parts = [2, 1, 0]
    .map((rank) => ({ rank, part: (Math.floor(value / 10 ** rank) % 10) * 10 ** rank }))
    .filter(({ part }) => part > 0);
  return [
    ...parts.map(({ rank, part }) => step(HALF_SAYS[rank], 'divide', part, 2)),
    ...addAll(
      'addParts',
      parts.map(({ part }) => part / 2)
    ),
  ];
});

const multiplicationByPowerOf10 = forOperands((left, right) => [
  step(right === 100 ? 'writeTwoZeros' : 'writeZero', 'multiply', left, right),
]);

const valueOf = (node: ExpressionNode): number =>
  node.kind === 'number'
    ? node.value
    : calculate(node.operator, valueOf(node.left), valueOf(node.right));

const operationPriority = forPrompt('expression', ({ expression }) => {
  if (expression.kind === 'number') return [];
  const inner = expression.left.kind === 'operation' ? expression.left : expression.right;
  if (inner.kind === 'number') return [];
  const left = valueOf(expression.left);
  const right = valueOf(expression.right);
  const takesNegative = expression.operator === 'subtract' && right < 0;
  return [
    step(
      inner.operator === 'multiply' ? 'productFirst' : 'parenthesesFirst',
      inner.operator,
      valueOf(inner.left),
      valueOf(inner.right)
    ),
    takesNegative
      ? step('minusNegative', 'add', left, -right)
      : step('finish', expression.operator, left, right),
  ];
});

const relativeSum = (left: number, right: number): TrickStep[] => {
  if (left === 0 || right === 0) return [step('addZero', 'add', left, right)];
  if (left + right === 0) return [step('cancel', 'add', left, right)];
  if (left > 0 && right > 0) return [step('finish', 'add', left, right)];
  const large = Math.max(Math.abs(left), Math.abs(right));
  const small = Math.min(Math.abs(left), Math.abs(right));
  return left > 0 === right > 0
    ? [step('sameSigns', 'add', large, small), step('keepSign', 'add', left, right)]
    : [step('oppositeSigns', 'subtract', large, small), step('strongerSign', 'add', left, right)];
};

const relativeSubtraction = forOperands((left, right) => [
  {
    say: 'addOpposite',
    math: `${formatBinary('subtract', left, right)} = ${formatBinary('add', left, -right)}`,
  },
  ...relativeSum(left, -right),
]);

const signSteps = (operator: ArithmeticOperator, left: number, right: number): TrickStep[] => {
  if (left === 0) return [step('withoutSigns', operator, left, right)];
  return [
    step('withoutSigns', operator, Math.abs(left), Math.abs(right)),
    step(left > 0 === right > 0 ? 'positive' : 'negative', operator, left, right),
  ];
};

const relativeProduct = (operator: ArithmeticOperator): ExplainTrick =>
  forOperands((left, right) => signSteps(operator, left, right));

const missingFactor = forPrompt('missing_operand', ({ left, result }) =>
  left > 0 && result > 0
    ? [
        step('inverseDivide', 'divide', result, left),
        step('checkProduct', 'multiply', left, result / left),
      ]
    : [
        { say: 'inverseDivide', math: `? = ${formatBinary('divide', result, left)}` },
        ...signSteps('divide', result, left),
      ]
);

const solveSteps = ({ coefficient, constant }: AffineExpression, right: number): TrickStep[] => {
  const rest = right - constant;
  const unknown = formatAffine({ coefficient, constant: 0 });
  const undo = constant > 0 ? 'subtract' : 'add';
  return [
    ...(constant === 0
      ? []
      : [
          {
            say: 'undoConstant' as const,
            math: `${unknown} = ${written(undo, right, Math.abs(constant))}`,
          },
        ]),
    ...(coefficient === 1
      ? []
      : [{ say: 'undoCoefficient' as const, math: `x = ${written('divide', rest, coefficient)}` }]),
  ];
};

const linearEquation = forPrompt('linear_equation', ({ left, right }) => {
  if (right.coefficient === 0) return solveSteps(left, right.constant);
  const [most, least] = left.coefficient > right.coefficient ? [left, right] : [right, left];
  const gathered = {
    coefficient: most.coefficient - least.coefficient,
    constant: most.constant,
  };
  return [
    { say: 'gatherX', math: equal(formatAffine(gathered), least.constant) },
    ...solveSteps(gathered, least.constant),
  ];
});

const functionImage = forPrompt('function_image', ({ function: { coefficient, constant }, x }) => [
  step('replaceX', 'multiply', coefficient, x),
  ...(constant === 0
    ? []
    : [step('finish', constant > 0 ? 'add' : 'subtract', coefficient * x, Math.abs(constant))]),
]);

const functionAntecedent = forPrompt('function_antecedent', ({ function: affine, image }) => [
  { say: 'writeEquation', math: equal(formatAffine(affine), image) },
  ...solveSteps(affine, image),
]);

const quarterOfQuantity = forPrompt('fraction_of_quantity', ({ quantity }) => [
  step('half', 'divide', quantity, 2, { kind: 'bar', parts: 2, filled: 1 }),
  step('halfAgain', 'divide', quantity / 2, 2, { kind: 'bar', parts: 4, filled: 1 }),
]);

const fractionOfQuantity = forPrompt(
  'fraction_of_quantity',
  ({ numerator, denominator, quantity }) => [
    step('divideByBottom', 'divide', quantity, denominator, {
      kind: 'bar',
      parts: denominator,
      filled: 1,
    }),
    ...(numerator === 1
      ? []
      : [
          step('timesTop', 'multiply', quantity / denominator, numerator, {
            kind: 'bar',
            parts: denominator,
            filled: numerator,
          }),
        ]),
  ]
);

const percentageOfQuantity = forPrompt('percentage_of_quantity', ({ rate, quantity }) => {
  const tenth = step('tenPercent', 'divide', quantity, 10, { kind: 'bar', parts: 10, filled: 1 });
  const half = step('fiftyPercent', 'divide', quantity, 2, { kind: 'bar', parts: 2, filled: 1 });
  const quarter = step('twentyFivePercent', 'divide', quantity / 2, 2, {
    kind: 'bar',
    parts: 4,
    filled: 1,
  });
  switch (rate) {
    case 5:
      return [
        tenth,
        step('fivePercent', 'divide', quantity / 10, 2, { kind: 'bar', parts: 20, filled: 1 }),
      ];
    case 10:
      return [tenth];
    case 20:
      return [
        tenth,
        step('twentyPercent', 'multiply', quantity / 10, 2, { kind: 'bar', parts: 10, filled: 2 }),
      ];
    case 25:
      return [half, quarter];
    case 50:
      return [half];
    case 75:
      return [
        half,
        quarter,
        step('seventyFivePercent', 'add', quantity / 2, quantity / 4, {
          kind: 'bar',
          parts: 4,
          filled: 3,
        }),
      ];
    default:
      return [
        {
          say: 'tenPercent',
          math: `${formatPercent(rate)} ${OPERATOR_SYMBOLS.multiply} ${equal(formatInteger(quantity), (rate * quantity) / 100)}`,
        },
      ];
  }
});

const LANDMARK_OF_TWO = 5;

const powers = forPrompt('power', ({ base, exponent }) => {
  const start = base === 2 && exponent > LANDMARK_OF_TWO ? LANDMARK_OF_TWO : 2;
  const first: TrickStep =
    start === 2
      ? step('firstFactors', 'multiply', base, base)
      : {
          say: 'landmark',
          math: equal(
            Array.from({ length: start }, () => base).join(` ${OPERATOR_SYMBOLS.multiply} `),
            base ** start
          ),
        };
  const others = Array.from({ length: exponent - start }, (_, index) =>
    step('sameFactorAgain', 'multiply', base ** (start + index), base)
  );
  return [first, ...others];
});

const euclideanRemainder = forPrompt('euclidean_division', ({ dividend, divisor }) => {
  const quotient = Math.floor(dividend / divisor);
  return [
    step('closestMultiple', 'multiply', quotient, divisor),
    step('gapIsRemainder', 'subtract', dividend, quotient * divisor),
  ];
});

const divisionLine = (dividend: number, divisor: number): string =>
  `${formatInteger(dividend)} = ${formatInteger(divisor)} × ${formatInteger(Math.floor(dividend / divisor))} + ${formatInteger(dividend % divisor)}`;

const euclidSteps = (large: number, small: number, say: Say): TrickStep[] => {
  const rest = large % small;
  return rest === 0
    ? [{ say: 'euclidEnd', math: equal(formatBinary('multiply', small, large / small), large) }]
    : [{ say, math: divisionLine(large, small) }, ...euclidSteps(small, rest, 'euclidAgain')];
};

const gcd = forPrompt('gcd', ({ left, right }) =>
  euclidSteps(Math.max(left, right), Math.min(left, right), 'euclid')
);

const number = (value: number): ExpressionNode => ({ kind: 'number', value });

const node = (
  operator: ArithmeticOperator,
  left: ExpressionNode,
  right: ExpressionNode
): ExpressionNode => ({ kind: 'operation', operator, left, right });

const expression = (value: ExpressionNode): QuestionPrompt => ({
  type: 'expression',
  expression: value,
});

const equation = (
  [leftCoefficient, leftConstant]: [number, number],
  [rightCoefficient, rightConstant]: [number, number]
): QuestionPrompt => ({
  type: 'linear_equation',
  left: { coefficient: leftCoefficient, constant: leftConstant },
  right: { coefficient: rightCoefficient, constant: rightConstant },
});

const fraction = (numerator: number, denominator: number, quantity: number): QuestionPrompt => ({
  type: 'fraction_of_quantity',
  numerator,
  denominator,
  quantity,
});

const percentage = (rate: number, quantity: number): QuestionPrompt => ({
  type: 'percentage_of_quantity',
  rate,
  quantity,
});

export const METHODS: Record<MethodNotion, Method> = {
  addition_within_20: {
    examples: operations('add', [8, 5], [13, 4]),
    explain: additionWithin20,
  },
  addition_round_tens: {
    examples: operations('add', [34, 50], [30, 40]),
    explain: additionRoundTens,
  },
  addition_bridging_ten: {
    examples: operations('add', [47, 8], [36, 7]),
    explain: additionBridgingTen,
  },
  addition_above_round: {
    examples: operations('add', [47, 11], [36, 21], [254, 101]),
    explain: additionAboveRound,
  },
  addition_two_digits: {
    examples: operations('add', [35, 24], [47, 38]),
    explain: additionTwoDigits,
  },
  addition_place_value: {
    examples: operations('add', [300, 40], [300, 47], [300, 7]),
    explain: additionPlaceValue,
  },
  subtraction_within_20: {
    examples: operations('subtract', [14, 6], [18, 5], [20, 7], [16, 13]),
    explain: subtractionWithin20,
  },
  subtraction_round_tens: {
    examples: operations('subtract', [86, 30], [70, 40]),
    explain: subtractionRoundTens,
  },
  subtraction_bridging_ten: {
    examples: operations('subtract', [52, 7], [40, 6]),
    explain: subtractionBridgingTen,
  },
  subtraction_near_round: {
    examples: operations('subtract', [62, 9], [75, 28], [354, 99]),
    explain: subtractionNearRound,
  },
  subtraction_above_round: {
    examples: operations('subtract', [68, 11], [75, 31], [354, 101]),
    explain: subtractionAboveRound,
  },
  subtraction_place_value: {
    examples: operations('subtract', [340, 40], [347, 47]),
    explain: subtractionPlaceValue,
  },
  multiplication_decomposition: {
    examples: operations('multiply', [14, 6], [23, 4], [47, 5]),
    explain: multiplicationDecomposition,
  },
  multiplication_by_4_or_8: {
    examples: operations('multiply', [23, 4], [15, 8]),
    explain: multiplicationBy4Or8,
  },
  multiplication_by_round_tens: {
    examples: operations('multiply', [6, 40], [12, 30]),
    explain: multiplicationByRoundTens,
  },
  multiplication_by_5: {
    examples: operations('multiply', [24, 5], [37, 5]),
    explain: multiplicationBy5,
  },
  multiplication_by_15: {
    examples: operations('multiply', [12, 15], [24, 15]),
    explain: multiplicationBy15,
  },
  multiplication_by_25: {
    examples: operations('multiply', [12, 25], [7, 25]),
    explain: multiplicationBy25,
  },
  multiplication_by_50: {
    examples: operations('multiply', [14, 50], [7, 50]),
    explain: multiplicationBy50,
  },
  multiplication_near_round: {
    examples: operations('multiply', [23, 9], [14, 19], [6, 99]),
    explain: multiplicationNearRound,
  },
  multiplication_above_round: {
    examples: operations('multiply', [23, 11], [14, 21], [6, 101]),
    explain: multiplicationAboveRound,
  },
  difference_of_squares: {
    examples: operations('multiply', [21, 19], [17, 13]),
    explain: differenceOfSquares,
  },
  division_decomposition: {
    examples: operations('divide', [96, 4], [84, 6]),
    explain: divisionDecomposition,
  },
  division_by_4_or_8: {
    examples: operations('divide', [92, 4], [120, 8]),
    explain: divisionBy4Or8,
  },
  division_by_5: {
    examples: operations('divide', [135, 5], [420, 5]),
    explain: divisionBy5,
  },
  division_by_25_or_50: {
    examples: operations('divide', [350, 50], [175, 25]),
    explain: divisionBy25Or50,
  },
  complement_to_20: { examples: complements([13, 20], [7, 20]), explain: complementTo20 },
  complement_to_next_ten: {
    examples: complements([74, 80], [58, 60]),
    explain: complementOf(complementOfUnits),
  },
  complement_round_tens: {
    examples: complements([30, 80], [340, 500]),
    explain: complementRoundTens,
  },
  complement_to_next_hundred: {
    examples: complements([67, 100], [342, 400]),
    explain: complementToNextHundred,
  },
  complement_to_next_thousand: {
    examples: complements([437, 1000], [4370, 5000]),
    explain: complementToNextThousand,
  },
  halves_by_splitting: {
    examples: [
      { type: 'half', value: 46 },
      { type: 'half', value: 470 },
    ],
    explain: halvesBySplitting,
  },
  multiplication_by_power_of_10: {
    examples: operations('multiply', [42, 10], [6, 100]),
    explain: multiplicationByPowerOf10,
  },
  operation_priority: {
    examples: [
      expression(node('add', number(2), node('multiply', number(8), number(3)))),
      expression(node('multiply', node('add', number(7), number(3)), number(5))),
    ],
    explain: operationPriority,
  },
  relative_addition: {
    examples: operations('add', [-7, 12], [-8, -5]),
    explain: forOperands(relativeSum),
  },
  relative_subtraction: {
    examples: operations('subtract', [3, 9], [-4, -10]),
    explain: relativeSubtraction,
  },
  relative_operation_priority: {
    examples: [
      expression(node('subtract', node('multiply', number(3), number(-2)), number(2))),
      expression(node('subtract', node('multiply', number(4), number(5)), number(-6))),
    ],
    explain: operationPriority,
  },
  relative_multiplication: {
    examples: operations('multiply', [-6, 9], [-6, -9]),
    explain: relativeProduct('multiply'),
  },
  relative_division: {
    examples: operations('divide', [-72, 9], [-72, -9]),
    explain: relativeProduct('divide'),
  },
  missing_factor: {
    examples: [
      { type: 'missing_operand', operator: 'multiply', left: 5, result: 35 },
      { type: 'missing_operand', operator: 'multiply', left: 3, result: -12 },
    ],
    explain: missingFactor,
  },
  equation_one_step: {
    examples: [equation([1, 5], [0, 12]), equation([3, 0], [0, 18])],
    explain: linearEquation,
  },
  equation_two_steps: {
    examples: [equation([3, 5], [0, 20]), equation([4, -3], [0, 21])],
    explain: linearEquation,
  },
  equation_both_sides: {
    examples: [equation([4, 3], [2, 11]), equation([2, 9], [5, -3])],
    explain: linearEquation,
  },
  quarter_of_quantity: {
    examples: [fraction(1, 4, 84), fraction(1, 4, 120)],
    explain: quarterOfQuantity,
  },
  fraction_of_quantity: {
    examples: [fraction(2, 3, 24), fraction(3, 4, 120)],
    explain: fractionOfQuantity,
  },
  percentage_of_quantity: {
    examples: [percentage(10, 240), percentage(20, 60), percentage(75, 80)],
    explain: percentageOfQuantity,
  },
  powers: {
    examples: [
      { type: 'power', base: 3, exponent: 4 },
      { type: 'power', base: 2, exponent: 7 },
    ],
    explain: powers,
  },
  euclidean_remainder: {
    examples: [
      { type: 'euclidean_division', dividend: 47, divisor: 5, asked: 'remainder' },
      { type: 'euclidean_division', dividend: 80, divisor: 6, asked: 'remainder' },
    ],
    explain: euclideanRemainder,
  },
  gcd: {
    examples: [
      { type: 'gcd', left: 36, right: 48 },
      { type: 'gcd', left: 60, right: 100 },
    ],
    explain: gcd,
  },
  function_image: {
    examples: [
      { type: 'function_image', function: { coefficient: 3, constant: -2 }, x: 4 },
      { type: 'function_image', function: { coefficient: -2, constant: 5 }, x: -3 },
    ],
    explain: functionImage,
  },
  function_antecedent: {
    examples: [
      { type: 'function_antecedent', function: { coefficient: 2, constant: 5 }, image: 11 },
      { type: 'function_antecedent', function: { coefficient: 4, constant: -3 }, image: 21 },
    ],
    explain: functionAntecedent,
  },
};
