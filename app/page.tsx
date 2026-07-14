'use client'
import { useState, type FormEvent } from 'react';

const keypadButtons = [
  ['7', '8', '9', '/'],
  ['4', '5', '6', '*'],
  ['1', '2', '3', '-'],
  ['0', '.', '(', ')'],
];

const specialButtons = [
  { label: 'π', value: 'Math.PI' },
  { label: '%', value: '/100' },
  { label: '√', value: 'sqrt(' },
  { label: '∛', value: 'cbrt(' },
  { label: 'x²', value: '^2' },
  { label: 'x³', value: '^3' },
  { label: 'x', value: 'x' },
  { label: 'exp', value: 'exp(' },
  { label: '!', value: '!' },
  { label: 'sin', value: 'sin(' },
  { label: 'cos', value: 'cos(' },
  { label: 'tan', value: 'tan(' },
  { label: 'log', value: 'log(' },
  { label: 'ln', value: 'ln(' },
];

export default function MathCalculator() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<number | string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const insertSymbol = (value: string) => {
    setInput((current) => current + value);
  };

  const clearInput = () => {
    setInput('');
    setResult(null);
  };

  const deleteLast = () => {
    setInput((current) => current.slice(0, -1));
  };

  const formatNumber = (value: number) => {
    if (Math.abs(value) < 1e-9) {
      return '0';
    }

    const rounded = Number(value.toFixed(6));
    return String(rounded);
  };

  const factorial = (value: number) => {
    if (value < 0) {
      throw new Error('Factorial is not defined for negative values');
    }
    let result = 1;
    for (let i = 2; i <= value; i += 1) {
      result *= i;
    }
    return result;
  };

  const evaluateNumericExpression = (expression: string) => {
    const sanitized = expression
      .replace(/sqrt\(/g, 'Math.sqrt(')
      .replace(/cbrt\(/g, 'Math.cbrt(')
      .replace(/sin\(/g, 'Math.sin(')
      .replace(/cos\(/g, 'Math.cos(')
      .replace(/tan\(/g, 'Math.tan(')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/ln\(/g, 'Math.log(')
      .replace(/exp\(/g, 'Math.exp(')
      .replace(/Math\.PI/g, 'Math.PI')
      .replace(/\^/g, '**')
      .replace(/[\{\[]/g, '(')
      .replace(/[\}\]]/g, ')');

    const withFactorial = sanitized.replace(/(\d+)!/g, (_match, value) => `factorial(${value})`);
    return Function(`"use strict"; const factorial = ${factorial.toString()}; return (${withFactorial})`)();
  };

  const normalizeCoefficientText = (text: string) => {
    let coefficient = text.replace(/\s+/g, '');
    if (coefficient.endsWith('*')) {
      coefficient = coefficient.slice(0, -1);
    }
    if (coefficient.startsWith('*')) {
      coefficient = coefficient.slice(1);
    }
    return coefficient;
  };

  const parsePolynomialExpression = (expression: string) => {
    const normalized = expression.replace(/\s+/g, '').replace(/x²/g, 'x^2');
    const terms = normalized.match(/([+-]?[^+-]+)/g) ?? ['0'];
    const coefficients = { a: 0, b: 0, c: 0 };

    terms.forEach((term) => {
      const cleanTerm = term.replace(/^[+]/, '');
      if (!cleanTerm) {
        return;
      }

      const sign = cleanTerm.startsWith('-') ? -1 : 1;
      const withoutSign = cleanTerm.replace(/^[+-]/, '');
      if (!withoutSign) {
        return;
      }

      if (withoutSign.includes('x^2')) {
        let coefficientText = withoutSign.replace(/x\^2/, '');
        coefficientText = normalizeCoefficientText(coefficientText);
        const coefficient = coefficientText === '' ? 1 : evaluateNumericExpression(coefficientText);
        coefficients.a += sign * coefficient;
      } else if (withoutSign.includes('x')) {
        let coefficientText = withoutSign.replace(/x/, '');
        coefficientText = normalizeCoefficientText(coefficientText);
        const coefficient = coefficientText === '' ? 1 : evaluateNumericExpression(coefficientText);
        coefficients.b += sign * coefficient;
      } else {
        coefficients.c += sign * evaluateNumericExpression(withoutSign);
      }
    });

    return coefficients;
  };

  const parseLinearExpression = (expression: string) => {
    const normalized = expression.replace(/\s+/g, '').replace(/[\{\[]/g, '(').replace(/[\}\]]/g, ')');
    const terms = normalized
      .replace(/^-/, '0-')
      .replace(/-/g, '+-')
      .split('+')
      .filter(Boolean);

    const coefficients: Record<string, number> = {};
    let constant = 0;

    terms.forEach((term) => {
      if (!term) return;

      const sign = term.startsWith('-') ? -1 : 1;
      const pureTerm = term.startsWith('-') ? term.slice(1) : term;
      if (!pureTerm) return;

      if (/[A-Za-z]+\(/.test(pureTerm) || /[A-Za-z]+\^\d+/.test(pureTerm) || /[A-Za-z]²/.test(pureTerm) || /[A-Za-z]³/.test(pureTerm)) {
        throw new Error('Non-linear expression detected');
      }

      const variableMatches = [...pureTerm.matchAll(/[A-Za-z]+/g)].map((match) => match[0]);
      const uniqueVariables = Array.from(new Set(variableMatches));

      if (uniqueVariables.length === 0) {
        constant += sign * evaluateNumericExpression(pureTerm);
        return;
      }

      if (uniqueVariables.length > 1) {
        throw new Error('Complex or non-linear term detected');
      }

      const variable = uniqueVariables[0];
      const coefficientExpression = pureTerm.replace(new RegExp(variable, 'g'), '(1)');
      const coefficient = evaluateNumericExpression(coefficientExpression);
      coefficients[variable] = (coefficients[variable] ?? 0) + sign * coefficient;
    });

    return { coefficients, constant };
  };

  const parseEquation = (equation: string) => {
    const [leftPart, rightPart] = equation.split('=');
    if (rightPart === undefined) {
      throw new Error('Invalid equation format');
    }

    const left = parseLinearExpression(leftPart);
    const right = parseLinearExpression(rightPart);
    const variableNames = new Set([...Object.keys(left.coefficients), ...Object.keys(right.coefficients)]);
    const coefficients: Record<string, number> = {};

    variableNames.forEach((variable) => {
      coefficients[variable] = (left.coefficients[variable] ?? 0) - (right.coefficients[variable] ?? 0);
    });

    return { coefficients, constant: right.constant - left.constant };
  };

  const findSmallIntegerSolution = (
    equations: Array<{ coefficients: Record<string, number>; constant: number }>,
    variables: string[],
  ) => {
    const maxValue = 10;
    let bestSolution: Record<string, number> | null = null;
    let bestScore = Infinity;
    const current: Record<string, number> = {};

    const testAssignment = () => {
      const valid = equations.every((equation) => {
        const sum = variables.reduce(
          (partial, variable) => partial + (equation.coefficients[variable] ?? 0) * current[variable],
          0,
        );
        return Math.abs(sum - equation.constant) < 1e-9;
      });
      if (!valid) return;
      const score = variables.reduce((total, variable) => total + Math.abs(current[variable]), 0);
      if (score < bestScore) {
        bestScore = score;
        bestSolution = { ...current };
      }
    };

    const search = (index: number) => {
      if (index === variables.length) {
        testAssignment();
        return;
      }

      for (let value = -maxValue; value <= maxValue; value += 1) {
        current[variables[index]] = value;
        search(index + 1);
      }
    };

    search(0);
    return bestSolution;
  };

  type LinearSystemSolution =
    | { status: 'none' }
    | { status: 'unique'; solution: Record<string, number> }
    | { status: 'infinite'; solution?: Record<string, number>; parametric?: string[] };

  const solveLinearSystem = (
    equations: Array<{ coefficients: Record<string, number>; constant: number }>,
  ): LinearSystemSolution => {
    const variableSet = new Set<string>();
    equations.forEach((equation) => {
      Object.keys(equation.coefficients).forEach((variable) => variableSet.add(variable));
    });
    const variables = Array.from(variableSet).sort();
    const rows = equations.length;
    const cols = variables.length;
    const eps = 1e-9;
    const augmented = equations.map((equation) => {
      return variables.map((variable) => equation.coefficients[variable] ?? 0).concat(equation.constant);
    });

    const pivotColumns = Array(cols).fill(-1);
    let pivotRow = 0;

    for (let col = 0; col < cols && pivotRow < rows; col += 1) {
      let maxRow = pivotRow;
      for (let row = pivotRow + 1; row < rows; row += 1) {
        if (Math.abs(augmented[row][col]) > Math.abs(augmented[maxRow][col])) {
          maxRow = row;
        }
      }

      if (Math.abs(augmented[maxRow][col]) < eps) {
        continue;
      }

      [augmented[pivotRow], augmented[maxRow]] = [augmented[maxRow], augmented[pivotRow]];
      const divisor = augmented[pivotRow][col];
      for (let c = col; c <= cols; c += 1) {
        augmented[pivotRow][c] /= divisor;
      }

      for (let row = 0; row < rows; row += 1) {
        if (row !== pivotRow) {
          const factor = augmented[row][col];
          for (let c = col; c <= cols; c += 1) {
            augmented[row][c] -= factor * augmented[pivotRow][c];
          }
        }
      }

      pivotColumns[col] = pivotRow;
      pivotRow += 1;
    }

    for (let row = pivotRow; row < rows; row += 1) {
      const rowSum = variables.reduce((sum, _variable, column) => sum + Math.abs(augmented[row][column]), 0);
      if (rowSum < eps && Math.abs(augmented[row][cols]) > eps) {
        return { status: 'none' as const };
      }
    }

    if (pivotRow === cols) {
      const solution: Record<string, number> = {};
      for (let col = 0; col < cols; col += 1) {
        const row = pivotColumns[col];
        solution[variables[col]] = row >= 0 ? augmented[row][cols] : 0;
      }
      return { status: 'unique' as const, solution };
    }

    const integerSolution = findSmallIntegerSolution(equations, variables);
    if (integerSolution) {
      return { status: 'infinite' as const, solution: integerSolution };
    }

    const parametric: string[] = [];
    const freeVariables = variables.filter((_, index) => pivotColumns[index] === -1);

    for (let col = 0; col < cols; col += 1) {
      const row = pivotColumns[col];
      if (row < 0) continue;
      let expression = formatNumber(augmented[row][cols]);
      for (let freeIndex = 0; freeIndex < cols; freeIndex += 1) {
        if (pivotColumns[freeIndex] !== -1) continue;
        const coefficient = -augmented[row][freeIndex];
        if (Math.abs(coefficient) < eps) continue;
        const sign = coefficient >= 0 ? ' + ' : ' - ';
        expression += `${sign}${formatNumber(Math.abs(coefficient))}*${variables[freeIndex]}`;
      }
      parametric.push(`${variables[col]} = ${expression}`);
    }

    return { status: 'infinite' as const, parametric };
  };

  const substituteX = (expression: string, xValue: number) =>
    expression.replace(/(^|[^A-Za-z0-9_])x(?=[^A-Za-z0-9_]|$)/g, (_match, prefix) => `${prefix}(${xValue})`);

  const solveEquation = (equation: string) => {
    const normalized = equation.replace(/\s+/g, '');
    const equationLines = normalized.split(/[;\n]+/).map((line) => line.trim()).filter(Boolean);
    const isQuadratic = /(?:\^2|²|\^3|³)/.test(normalized);

    if (equationLines.length > 0) {
      try {
        const linearEquations = equationLines.map(parseEquation);
        const solved = solveLinearSystem(linearEquations);

        if (solved.status === 'none') {
          return 'No solution';
        }

        if (solved.status === 'unique' && solved.solution) {
          return Object.entries(solved.solution)
            .map(([variable, value]) => `${variable} = ${formatNumber(value)}`)
            .join(' | ');
        }

        if (solved.status === 'infinite') {
          if (solved.solution) {
            return `Infinite solutions. Example integer solution: ${Object.entries(solved.solution)
              .map(([variable, value]) => `${variable} = ${formatNumber(value)}`)
              .join(' | ')}`;
          }

          if (solved.parametric) {
            return `Infinite solutions. ${solved.parametric.join(' | ')}`;
          }
        }
      } catch {
      }
    }

    if (isQuadratic) {
      const [leftPart, rightPart] = normalized.split('=');
      const rightExpression = rightPart || '0';

      const f = (xValue: number) => {
        const leftValue = evaluateNumericExpression(substituteX(leftPart, xValue));
        const rightValue = evaluateNumericExpression(substituteX(rightExpression, xValue));
        return leftValue - rightValue;
      };

      const f0 = f(0);
      const f1 = f(1);
      const f2 = f(2);
      const a = (f2 - 2 * f1 + f0) / 2;
      const b = f1 - f0 - a;
      const c = f0;

      const epsilon = 1e-9;

      if (Math.abs(a) < epsilon) {
        if (Math.abs(b) < epsilon) {
          return c === 0 ? 'Infinite solutions' : 'No solution';
        }

        const solution = -c / b;
        return `x = ${formatNumber(solution)}`;
      }

      const discriminant = b * b - 4 * a * c;

      if (discriminant < -epsilon) {
        return 'No real solution';
      }

      if (Math.abs(discriminant) < epsilon) {
        const solution = -b / (2 * a);
        return `x = ${formatNumber(solution)}`;
      }

      const root1 = (-b + Math.sqrt(discriminant)) / (2 * a);
      const root2 = (-b - Math.sqrt(discriminant)) / (2 * a);

      return `x1 = ${formatNumber(root1)} | x2 = ${formatNumber(root2)}`;
    }

    throw new Error('Unable to solve equation');
  };

  const evaluateExpression = (expression: string) => {
    const sanitizedInput = expression
      .replace(/sqrt\(/g, 'Math.sqrt(')
      .replace(/cbrt\(/g, 'Math.cbrt(')
      .replace(/sin\(/g, 'Math.sin(')
      .replace(/cos\(/g, 'Math.cos(')
      .replace(/tan\(/g, 'Math.tan(')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/ln\(/g, 'Math.log(')
      .replace(/exp\(/g, 'Math.exp(')
      .replace(/Math\.PI/g, 'Math.PI')
      .replace(/\^/g, '**')
      .replace(/\bx\b/g, 'x')
      .replace(/[\{\[]/g, '(')
      .replace(/[\}\]]/g, ')');

    const withFactorial = sanitizedInput.replace(/(\d+)!/g, (_match, value) => `factorial(${value})`);
    return Function(`"use strict"; const factorial = ${factorial.toString()}; return (${withFactorial})`)();
  };

  const handleCalculate = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!input.trim()) {
      setResult('Enter an expression');
      return;
    }

    if (input.includes('=')) {
      try {
        setResult(solveEquation(input));
      } catch {
        setResult('Error in equation');
      }
      return;
    }

    try {
      const calculated = evaluateExpression(input);
      setResult(calculated);
    } catch {
      setResult('Error in expression');
    }
  };

  return (
    <div className={`flex min-h-screen flex-col items-center justify-center px-4 py-8 ${isDarkMode ? 'bg-gray-950 text-white' : 'bg-gray-100 text-gray-900'}`}>
      <div className="mb-6 flex w-full max-w-2xl items-center justify-between gap-4">
        <div className="text-left">
          <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Math Calculator</h1>
          <p className={`mt-2 text-sm sm:text-base ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            A practical calculator for students, with scientific functions, mobile-friendly buttons, and support for everyday math operations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsDarkMode((current) => !current)}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${isDarkMode ? 'bg-gray-800 text-gray-100 hover:bg-gray-700' : 'bg-white text-gray-800 shadow hover:bg-gray-100'}`}
        >
          {isDarkMode ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>

      <form onSubmit={handleCalculate} className={`w-full max-w-2xl rounded-lg p-6 shadow-md ${isDarkMode ? 'bg-gray-900' : 'bg-white'}`}>
        <div className="mb-4">
          <input
            aria-label="Mathematical expression"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Insert a mathematical expression or equation."
            className={`w-full rounded border p-3 text-lg ${isDarkMode ? 'border-gray-700 bg-gray-800 text-white' : 'border-gray-300 bg-white text-gray-900'}`}
          />
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {specialButtons.map((button) => (
            <button
              key={button.label}
              type="button"
              onClick={() => insertSymbol(button.value)}
              className={`rounded border px-3 py-2 text-sm font-semibold ${isDarkMode ? 'border-blue-400 text-blue-300 hover:bg-gray-800' : 'border-blue-500 text-blue-600 hover:bg-blue-50'}`}
            >
              {button.label}
            </button>
          ))}
        </div>

        <div className="mb-4 grid grid-cols-4 gap-2">
          {keypadButtons.flat().map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => insertSymbol(value)}
              className={`rounded p-3 text-lg font-semibold ${isDarkMode ? 'bg-gray-800 text-gray-100 hover:bg-gray-700' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'}`}
            >
              {value}
            </button>
          ))}
          <button type="button" onClick={deleteLast} className="rounded bg-yellow-500 p-3 text-lg font-semibold text-white hover:bg-yellow-600">
            ⌫
          </button>
          <button type="button" onClick={clearInput} className="rounded bg-red-500 p-3 text-lg font-semibold text-white hover:bg-red-600">
            C
          </button>
          <button type="button" onClick={() => insertSymbol('+')} className="rounded bg-purple-600 p-3 text-lg font-semibold text-white hover:bg-purple-700">
            +
          </button>
          <button type="submit" className="rounded bg-blue-500 p-3 text-lg font-semibold text-white hover:bg-blue-600">
            =
          </button>
        </div>

        {result !== null && (
          <div className={`mt-4 rounded-lg border p-4 ${isDarkMode ? 'border-blue-800 bg-blue-950/40' : 'border-blue-100 bg-blue-50'}`}>
            <p className={`text-sm font-semibold uppercase tracking-wide ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>Result</p>
            <p className={`mt-1 text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{result}</p>
          </div>
        )}
      </form>
    </div>
  );
}
