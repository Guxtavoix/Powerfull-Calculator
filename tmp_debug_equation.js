const expression = 'x+8*2=20';

const formatNumber = (value) => {
  if (Math.abs(value) < 1e-9) return '0';
  const rounded = Number(value.toFixed(6));
  return String(rounded);
};

const factorial = (value) => {
  if (value < 0) throw new Error('Factorial is not defined for negative values');
  let result = 1;
  for (let i = 2; i <= value; i += 1) result *= i;
  return result;
};

const evaluateNumericExpression = (expression) => {
  const sanitized = expression
    .replace(/sqrt\(/g, 'Math.sqrt(')
    .replace(/cbrt\(/g, 'Math.cbrt(')
    .replace(/sin\(/g, 'Math.sin(')
    .replace(/cos\(/g, 'Math.cos(')
    .replace(/tan\(/g, 'Math.tan(')
    .replace(/log\(/g, 'Math.log10(')
    .replace(/ln\(/g, 'Math.log(')
    .replace(/exp\(/g, 'Math.exp(')
    .replace(/Math\\.PI/g, 'Math.PI')
    .replace(/\^/g, '**')
    .replace(/[\{\[]/g, '(')
    .replace(/[\}\]]/g, ')');
  const withFactorial = sanitized.replace(/(\d+)!/g, (_match, value) => `factorial(${value})`);
  return Function(`"use strict"; const factorial = ${factorial.toString()}; return (${withFactorial})`)();
};

const normalizeCoefficientText = (text) => {
  let coefficient = text.replace(/\s+/g, '');
  if (coefficient.endsWith('*')) coefficient = coefficient.slice(0, -1);
  if (coefficient.startsWith('*')) coefficient = coefficient.slice(1);
  return coefficient;
};

const parsePolynomialExpression = (expression) => {
  const normalized = expression.replace(/\s+/g, '').replace(/x²/g, 'x^2');
  const terms = normalized.match(/([+-]?[^+-]+)/g) ?? ['0'];
  const coefficients = { a: 0, b: 0, c: 0 };

  terms.forEach((term) => {
    const cleanTerm = term.replace(/^[+]/, '');
    if (!cleanTerm) return;
    const sign = cleanTerm.startsWith('-') ? -1 : 1;
    const withoutSign = cleanTerm.replace(/^[+-]/, '');
    if (!withoutSign) return;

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

const solveEquation = (equation) => {
  const normalized = equation.replace(/\s+/g, '');
  const [leftPart, rightPart] = normalized.split('=');
  const leftCoefficients = parsePolynomialExpression(leftPart);
  const rightCoefficients = parsePolynomialExpression(rightPart || '0');
  console.log('leftCoefficients:', leftCoefficients);
  console.log('rightCoefficients:', rightCoefficients);

  const a = leftCoefficients.a - rightCoefficients.a;
  const b = leftCoefficients.b - rightCoefficients.b;
  const c = leftCoefficients.c - rightCoefficients.c;
  console.log({a,b,c});

  const epsilon = 1e-9;
  if (Math.abs(a) < epsilon) {
    if (Math.abs(b) < epsilon) {
      return c === 0 ? 'Infinite solutions' : 'No solution';
    }
    const solution = -c / b;
    return `x = ${formatNumber(solution)}`;
  }
  const discriminant = b * b - 4 * a * c;
  if (discriminant < -epsilon) return 'No real solution';
  if (Math.abs(discriminant) < epsilon) {
    const solution = -b / (2 * a);
    return `x = ${formatNumber(solution)}`;
  }
  const root1 = (-b + Math.sqrt(discriminant)) / (2 * a);
  const root2 = (-b - Math.sqrt(discriminant)) / (2 * a);
  return `x1 = ${formatNumber(root1)} | x2 = ${formatNumber(root2)}`;
};

console.log('result:', solveEquation(expression));
