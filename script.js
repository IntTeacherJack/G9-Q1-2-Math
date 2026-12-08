const app = document.querySelector('#app');

const normalise = (value) => value.toLowerCase().replace(/\s+/g, '').replace(/,/g, '').replace(/×|\*/g, 'x').replace(/÷/g, '/').replace(/−/g, '-');
const numeric = (value) => {
  const clean = normalise(value).replace(/[£$]/g, '').replace(/^[a-z]=/, '').replace(/%$/, '');
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(clean)) {
    const [a, b] = clean.split('/').map(Number); return a / b;
  }
  return Number(clean);
};
const matchNumber = (expected, tolerance = 0.0001) => (value) => Math.abs(numeric(value) - expected) <= tolerance;
const matchAny = (...answers) => (value) => answers.map(normalise).includes(normalise(value));
const matchSet = (...answers) => (value) => {
  const entered = value.toLowerCase().split(/[;,]|\band\b/).map(normalise).filter(Boolean).sort().join('|');
  return answers.map(normalise).sort().join('|') === entered;
};
const matchNumberSet = (...answers) => (value) => {
  const entered = value.toLowerCase().split(/[;,]|\band\b/).map(normalise).filter(Boolean).map(numeric).sort((a, b) => a - b);
  return entered.length === answers.length && entered.every((item, index) => Math.abs(item - [...answers].sort((a, b) => a - b)[index]) < 0.0001);
};
const matchAlgebraForm = (...forms) => (value) => forms.map(normalise).includes(normalise(value));
const matchRatio = (left, right) => (value) => {
  const parts = normalise(value).replace(/[£$]/g, '').split(':').map(Number);
  return parts.length === 2 && parts.every(Number.isFinite) && parts[0] > 0 && parts[1] > 0 && Math.abs(parts[0] / parts[1] - left / right) < 0.0001;
};
const matchStandardForm = (coefficient, exponent) => (value) => {
  const input = normalise(value).replace(/\^/g, '^');
  const match = input.match(/^(-?\d+(?:\.\d+)?)(?:x)?10\^?(-?\d+)$/);
  return Boolean(match) && Math.abs(Number(match[1]) - coefficient) < 0.0001 && Number(match[2]) === exponent;
};

const q2Topics = [
  {
    id: 'interest', title: 'Compound interest', short: 'Repeated percentage growth and depreciation.', calculator: 'Calculator allowed',
    skills: ['Use a multiplier for each period of change.', 'Raise the multiplier to the number of periods.', 'Round money to the nearest penny only at the end.'],
    base: { prompt: '£800 is invested at <span class="math">5%</span> compound interest per year. Calculate its value after <span class="math">3</span> years.', answer: matchNumber(926.1), answerText: '£926.10', hint: 'Give your answer in pounds to the nearest penny.', worked: '<span class="math">800 × 1.05³ = £926.10</span>. The multiplier is <span class="math">1.05</span>, used once for each year.' },
    success: { prompt: 'A bicycle worth £1,200 depreciates by <span class="math">12%</span> each year. Find its value after <span class="math">2</span> years.', answer: matchNumber(929.28), answerText: '£929.28', hint: 'Give your answer in pounds to the nearest penny.', worked: 'A <span class="math">12%</span> decrease uses multiplier <span class="math">0.88</span>. <span class="math">1200 × 0.88² = £929.28</span>.' },
    review: { prompt: 'A savings account contains £500. It increases by <span class="math">10%</span> in year 1 and by <span class="math">10%</span> in year 2. What is the balance after year 2?', answer: matchNumber(605), answerText: '£605', hint: 'Do not add 20% to the starting amount.', worked: '<span class="math">500 × 1.10 × 1.10 = £605</span>. The second increase is calculated on the new balance, not the original £500.' }
  },
  {
    id: 'linear', title: 'Linear equations & rearranging', short: 'Solve equations and make a chosen variable the subject.', calculator: 'No calculator',
    skills: ['Use inverse operations in the correct order.', 'Collect like terms before isolating a variable.', 'Perform the same operation on both sides.'],
    base: { prompt: 'Solve <span class="math">5x − 7 = 3x + 9</span>.', answer: matchNumber(8), answerText: 'x = 8', hint: 'Enter the value of x.', worked: '<span class="math">5x − 3x = 9 + 7</span>, so <span class="math">2x = 16</span> and <span class="math">x = 8</span>.' },
    success: { prompt: 'Make <span class="math">y</span> the subject of <span class="math">3x + 2y = 14</span>.', answer: matchAlgebraForm('y=(14-3x)/2', 'y=(14-3x)÷2', 'y=7-1.5x', 'y=-1.5x+7', 'y=7-3x/2', 'y=7-(3x/2)', 'y=7-3/2x', 'y=7-(3/2)x', 'y=-3x/2+7', 'y=-(3x/2)+7', 'y=-3/2x+7', 'y=-(3/2)x+7'), answerText: 'y = (14 − 3x) / 2', hint: 'Use / for division. Equivalent simplified forms are accepted.', worked: 'Subtract <span class="math">3x</span>: <span class="math">2y = 14 − 3x</span>. Then divide every term by <span class="math">2</span>. This can also be simplified to <span class="math">y = 7 − 1.5x</span>.' },
    review: { prompt: 'Solve <span class="math">4(x + 2) = 28</span>.', answer: matchNumber(5), answerText: 'x = 5', hint: 'Enter the value of x.', worked: 'First divide by <span class="math">4</span>: <span class="math">x + 2 = 7</span>. Then subtract <span class="math">2</span>.' }
  },
  {
    id: 'simultaneous', title: 'Simultaneous equations', short: 'Use elimination or substitution to find a pair of values.', calculator: 'No calculator',
    skills: ['Choose an efficient elimination or substitution method.', 'Substitute back to find the second variable.', 'Check both values in both original equations.'],
    base: { prompt: 'Solve simultaneously: <span class="math">x + y = 11</span> and <span class="math">x − y = 3</span>.', answer: matchSet('x=7', 'y=4'), answerText: 'x = 7, y = 4', hint: 'Enter both values as x=…; y=… or x=…, y=….', worked: 'Add the equations: <span class="math">2x = 14</span>, so <span class="math">x = 7</span>. Substitute into <span class="math">x + y = 11</span> to get <span class="math">y = 4</span>.' },
    success: { prompt: 'Solve simultaneously: <span class="math">2x + y = 11</span> and <span class="math">x − y = 1</span>.', answer: matchSet('x=4', 'y=3'), answerText: 'x = 4, y = 3', hint: 'Enter both values as x=…; y=… or x=…, y=….', worked: 'Add the equations to eliminate <span class="math">y</span>: <span class="math">3x = 12</span>, so <span class="math">x = 4</span>. Then <span class="math">4 − y = 1</span>, giving <span class="math">y = 3</span.' },
    review: { prompt: 'Solve simultaneously: <span class="math">x + y = 9</span> and <span class="math">x = y + 1</span>.', answer: matchSet('x=5', 'y=4'), answerText: 'x = 5, y = 4', hint: 'Enter both values as x=…; y=… or x=…, y=….', worked: '<span class="math">(y + 1) + y = 9</span>, so <span class="math">2y = 8</span> and <span class="math">y = 4</span>. Therefore <span class="math">x = 5</span>.' }
  },
  {
    id: 'inequalities', title: 'Linear inequalities', short: 'Solve and state inequalities correctly.', calculator: 'No calculator',
    skills: ['Solve using inverse operations.', 'Reverse the inequality sign when multiplying or dividing by a negative.', 'State the full solution set.'],
    base: { prompt: 'Solve <span class="math">3x − 4 &lt; 11</span>.', answer: matchAny('x<5', 'x&lt;5'), answerText: 'x < 5', hint: 'Use <, >, <= or >=.', worked: 'Add <span class="math">4</span>: <span class="math">3x &lt; 15</span>. Divide by positive <span class="math">3</span>, so the sign stays the same: <span class="math">x &lt; 5</span>.' },
    success: { prompt: 'Solve <span class="math">−2x + 6 ≥ 14</span>.', answer: matchAny('x<=-4', 'x≤-4', 'x&lt;=-4'), answerText: 'x ≤ −4', hint: 'Use <= for “less than or equal to”.', worked: '<span class="math">−2x ≥ 8</span>. Dividing by <span class="math">−2</span> reverses the sign: <span class="math">x ≤ −4</span>.' },
    review: { prompt: 'Solve <span class="math">−3x &lt; 12</span>.', answer: matchAny('x>-4', 'x&gt;-4'), answerText: 'x > −4', hint: 'Remember what happens when you divide by a negative.', worked: 'Divide by <span class="math">−3</span> and reverse the sign: <span class="math">x > −4</span>.' }
  },
  {
    id: 'quadratic-formula', title: 'Quadratic formula', short: 'Substitute coefficients and interpret two roots.', calculator: 'Calculator allowed',
    skills: ['Identify a, b and c correctly.', 'Substitute negative values carefully.', 'Give both solutions from the ± sign.'],
    base: { prompt: 'Solve <span class="math">x² − 5x + 6 = 0</span> using the quadratic formula.', answer: matchNumberSet(2, 3), answerText: 'x = 2 or x = 3', hint: 'Enter both roots, separated with a comma or semicolon.', worked: '<span class="math">a=1, b=−5, c=6</span>. <span class="math">x = [5 ± √(25−24)] / 2 = [5 ± 1]/2</span>, giving <span class="math">2</span> and <span class="math">3</span>.' },
    success: { prompt: 'Solve <span class="math">2x² + 3x − 2 = 0</span> using the quadratic formula.', answer: matchNumberSet(-2, .5), answerText: 'x = −2 or x = 0.5', hint: 'Enter both roots, separated with a comma or semicolon. Fractions are accepted.', worked: '<span class="math">a=2, b=3, c=−2</span>. <span class="math">x = [−3 ± √(9+16)]/4 = [−3 ± 5]/4</span>, giving <span class="math">−2</span> and <span class="math">0.5</span>.' },
    review: { prompt: 'For <span class="math">x² + 4x − 12 = 0</span>, what is the value of <span class="math">b</span> in <span class="math">ax² + bx + c = 0</span>?', answer: matchNumber(4), answerText: 'b = 4', hint: 'Enter the coefficient of x, including its sign.', worked: 'The middle term is <span class="math">+4x</span>, so <span class="math">b = 4</span>. Always copy the sign together with the coefficient.' }
  },
  {
    id: 'quadratic-inequalities', title: 'Quadratic inequalities', short: 'Use roots and sign regions to select intervals.', calculator: 'No calculator',
    skills: ['Find or use the roots of the quadratic.', 'Test which regions satisfy the inequality.', 'Write the correct interval(s), including endpoints when needed.'],
    base: { prompt: 'Solve <span class="math">(x − 2)(x − 5) &gt; 0</span>.', answer: matchAny('x<2orx>5', 'x&lt;2orx&gt;5', 'x<2,x>5', 'x&lt;2,x&gt;5'), answerText: 'x < 2 or x > 5', hint: 'Use < and >, and write “or” between intervals.', worked: 'The roots are <span class="math">2</span> and <span class="math">5</span>. A positive upward-opening quadratic is positive outside its roots, so <span class="math">x &lt; 2</span> or <span class="math">x > 5</span>.' },
    success: { prompt: 'Solve <span class="math">(x + 1)(x − 4) ≤ 0</span>.', answer: matchAny('-1<=x<=4', '-1≤x≤4'), answerText: '−1 ≤ x ≤ 4', hint: 'Use <= for “less than or equal to”.', worked: 'The roots are <span class="math">−1</span> and <span class="math">4</span>. The product is non-positive between the roots, including both roots.' },
    review: { prompt: 'The roots of <span class="math">(x − 1)(x − 6)</span> are 1 and 6. Where is the expression negative?', answer: matchAny('1<x<6', '1&lt;x&lt;6'), answerText: '1 < x < 6', hint: 'Think about the region between two roots.', worked: 'Between the roots, one factor is positive and one is negative, so their product is negative: <span class="math">1 &lt; x &lt; 6</span>.' }
  },
  {
    id: 'linear-fibonacci', title: 'Linear & Fibonacci sequences', short: 'Find nth terms and generate Fibonacci terms.', calculator: 'No calculator',
    skills: ['Recognise a constant difference.', 'Use the difference as the coefficient of n.', 'Generate Fibonacci terms by adding the previous two terms.'],
    base: { prompt: 'Find the <span class="math">n</span>th term of the linear sequence: <span class="math">7, 11, 15, 19, …</span>.', answer: matchAny('4n+3', '3+4n'), answerText: '4n + 3', hint: 'Use n for the term number.', worked: 'The common difference is <span class="math">4</span>, so start with <span class="math">4n</span>. At <span class="math">n=1</span>, <span class="math">4n=4</span>; add <span class="math">3</span> to get <span class="math">7</span>.' },
    success: { prompt: 'A Fibonacci sequence begins <span class="math">1, 1, 2, 3, 5, …</span>. What is the 8th term?', answer: matchNumber(21), answerText: '21', hint: 'Each term is the sum of the two preceding terms.', worked: 'Continue: <span class="math">8, 13, 21</span>. The 8th term is <span class="math">21</span>.' },
    review: { prompt: 'The sequence is <span class="math">10, 14, 18, 22, …</span>. What is its common difference?', answer: matchNumber(4), answerText: '4', hint: 'Subtract adjacent terms.', worked: '<span class="math">14−10 = 4</span>, and the same increase repeats. The common difference is <span class="math">4</span>.' }
  },
  {
    id: 'quadratic-cubic', title: 'Quadratic & cubic sequences', short: 'Use finite differences to identify sequence type.', calculator: 'No calculator',
    skills: ['Calculate first and second differences.', 'Recognise constant second differences as quadratic.', 'Recognise constant third differences as cubic.'],
    base: { prompt: 'The sequence is <span class="math">3, 8, 15, 24, 35, …</span>. Is it linear, quadratic, or cubic?', answer: matchAny('quadratic'), answerText: 'quadratic', hint: 'Use differences to decide.', worked: 'First differences are <span class="math">5, 7, 9, 11</span>. Second differences are <span class="math">2, 2, 2</span>, which are constant, so it is quadratic.' },
    success: { prompt: 'The sequence is <span class="math">1, 8, 27, 64, 125, …</span>. Is it linear, quadratic, or cubic?', answer: matchAny('cubic'), answerText: 'cubic', hint: 'Compare first, second, and third differences.', worked: 'The terms are <span class="math">1³, 2³, 3³, 4³, 5³</span>. Its third differences are constant, so it is cubic.' },
    review: { prompt: 'For the sequence <span class="math">2, 6, 10, 14, …</span>, what is the first difference?', answer: matchNumber(4), answerText: '4', hint: 'Subtract adjacent terms.', worked: '<span class="math">6−2 = 4</span> and <span class="math">10−6 = 4</span>. The constant first difference is <span class="math">4</span>, so this is linear.' }
  }
];

const q1Topics = [
  {
    id: 'estimation', title: 'Estimation & significant figures', short: 'Round sensibly and estimate calculations.', calculator: 'No calculator',
    skills: ['Round to the stated number of significant figures.', 'Use compatible rounded values to estimate.', 'State the requested degree of accuracy.'],
    base: { prompt: 'Write <span class="math">0.006784</span> correct to <span class="math">2</span> significant figures.', answer: matchNumber(.0068), answerText: '0.0068', hint: 'State the answer as a decimal.', worked: 'The first two significant figures are <span class="math">6</span> and <span class="math">7</span>. The next digit is <span class="math">8</span>, so round up: <span class="math">0.0068</span>.' },
    success: { prompt: 'Estimate <span class="math">19.8 × 4.07</span> by rounding each number to <span class="math">1</span> significant figure.', answer: matchNumber(80), answerText: '80', hint: 'Enter the estimated value.', worked: '<span class="math">19.8 ≈ 20</span> and <span class="math">4.07 ≈ 4</span>. Therefore <span class="math">20 × 4 = 80</span>.' },
    review: { prompt: 'Write <span class="math">4876</span> correct to <span class="math">2</span> significant figures.', answer: matchNumber(4900), answerText: '4900', hint: 'Use a whole number.', worked: 'The first two significant figures are <span class="math">4</span> and <span class="math">8</span>. The next digit is <span class="math">7</span>, so <span class="math">48</span> rounds to <span class="math">49</span>: <span class="math">4900</span>.' }
  },
  {
    id: 'hcf-lcm', title: 'HCF & LCM', short: 'Find highest common factors and lowest common multiples.', calculator: 'No calculator',
    skills: ['Use prime factors or factor lists accurately.', 'Identify factors shared by all numbers for HCF.', 'Use every required prime factor for LCM.'],
    base: { prompt: 'Find the highest common factor of <span class="math">36</span> and <span class="math">48</span>.', answer: matchNumber(12), answerText: '12', hint: 'Enter one number.', worked: '<span class="math">36 = 2² × 3²</span> and <span class="math">48 = 2⁴ × 3</span>. The shared factors are <span class="math">2² × 3 = 12</span>.' },
    success: { prompt: 'Find the lowest common multiple of <span class="math">12</span> and <span class="math">18</span>.', answer: matchNumber(36), answerText: '36', hint: 'Enter one number.', worked: '<span class="math">12 = 2² × 3</span> and <span class="math">18 = 2 × 3²</span>. Use the greatest powers: <span class="math">2² × 3² = 36</span>.' },
    review: { prompt: 'Which is larger for the pair <span class="math">8</span> and <span class="math">12</span>: their HCF or their LCM?', answer: matchAny('lcm', 'the lcm'), answerText: 'the LCM', hint: 'Enter HCF or LCM.', worked: 'The HCF is <span class="math">4</span>; the LCM is <span class="math">24</span>. Therefore the LCM is larger.' }
  },
  {
    id: 'indices', title: 'Indices', short: 'Use index laws, including zero, negative and fractional powers.', calculator: 'No calculator',
    skills: ['Add powers when multiplying like bases.', 'Use a negative index as a reciprocal.', 'Interpret fractional indices as roots and powers.'],
    base: { prompt: 'Simplify <span class="math">x³ × x⁵</span>.', answer: matchAny('x^8', 'x⁸'), answerText: 'x⁸', hint: 'Use ^ for a power if typing it.', worked: 'When multiplying powers with the same base, add the indices: <span class="math">x³ × x⁵ = x⁸</span>.' },
    success: { prompt: 'Evaluate <span class="math">16<sup>3/4</sup></span>.', answer: matchNumber(8), answerText: '8', hint: 'Enter one number.', worked: '<span class="math">16<sup>1/4</sup> = 2</span>, then <span class="math">2³ = 8</span>. Therefore <span class="math">16<sup>3/4</sup> = 8</span>.' },
    review: { prompt: 'Write <span class="math">5⁻²</span> as a fraction.', answer: matchAny('1/25'), answerText: '1/25', hint: 'Use / for a fraction.', worked: 'A negative power means reciprocal: <span class="math">5⁻² = 1/5² = 1/25</span>.' }
  },
  {
    id: 'standard-form', title: 'Standard form', short: 'Write and calculate using a × 10ⁿ.', calculator: 'Calculator allowed',
    skills: ['Use a coefficient at least 1 and less than 10.', 'Move the decimal point in the correct direction.', 'Use the correct integer power of 10.'],
    base: { prompt: 'Write <span class="math">4,560,000</span> in standard form.', answer: matchStandardForm(4.56, 6), answerText: '4.56 × 10⁶', hint: 'Use the format a×10^n, where a is at least 1 and less than 10.', worked: 'Move the decimal point <span class="math">6</span> places left: <span class="math">4,560,000 = 4.56 × 10⁶</span>.' },
    success: { prompt: 'Write <span class="math">3.2 × 10⁵ + 4.5 × 10⁵</span> in standard form.', answer: matchStandardForm(7.7, 5), answerText: '7.7 × 10⁵', hint: 'Use the format a×10^n, where a is at least 1 and less than 10.', worked: 'The powers match, so add the coefficients: <span class="math">(3.2 + 4.5) × 10⁵ = 7.7 × 10⁵</span>.' },
    review: { prompt: 'Write <span class="math">0.00083</span> in standard form.', answer: matchStandardForm(8.3, -4), answerText: '8.3 × 10⁻⁴', hint: 'Use the format a×10^n, where a is at least 1 and less than 10.', worked: 'Move the decimal point <span class="math">4</span> places right to get <span class="math">8.3</span>, so the power is negative: <span class="math">8.3 × 10⁻⁴</span>.' }
  },
  {
    id: 'expand-factorise', title: 'Expanding & factorising', short: 'Expand brackets and factorise common factors or simple quadratics.', calculator: 'No calculator',
    skills: ['Multiply every term when expanding brackets.', 'Factorise using the highest common factor.', 'Find two numbers with the correct product and sum.'],
    base: { prompt: 'Expand <span class="math">3(x + 4)</span>.', answer: matchAny('3x+12', '12+3x'), answerText: '3x + 12', hint: 'Use x for multiplication by a variable.', worked: 'Multiply both terms by <span class="math">3</span>: <span class="math">3 × x + 3 × 4 = 3x + 12</span>.' },
    success: { prompt: 'Factorise <span class="math">x² + 7x + 12</span>.', answer: matchAny('(x+3)(x+4)', '(x+4)(x+3)'), answerText: '(x + 3)(x + 4)', hint: 'Use brackets and x.', worked: 'Find two numbers that multiply to <span class="math">12</span> and add to <span class="math">7</span>: <span class="math">3</span> and <span class="math">4</span>.' },
    review: { prompt: 'Factorise <span class="math">6x + 15</span>.', answer: matchAny('3(2x+5)', '(2x+5)3'), answerText: '3(2x + 5)', hint: 'Factor out the highest common factor.', worked: 'The highest common factor is <span class="math">3</span>: <span class="math">6x + 15 = 3(2x + 5)</span>.' }
  },
  {
    id: 'surds', title: 'Surds', short: 'Simplify and combine surds.', calculator: 'No calculator',
    skills: ['Extract square factors from a surd.', 'Combine only like surds.', 'Keep exact surd form rather than rounding.'],
    base: { prompt: 'Simplify <span class="math">√72</span>.', answer: matchAny('6√2', '6sqrt2', '6root2'), answerText: '6√2', hint: 'Use √ from the notation tools, or type sqrt.', worked: '<span class="math">72 = 36 × 2</span>, so <span class="math">√72 = √36 × √2 = 6√2</span>.' },
    success: { prompt: 'Simplify <span class="math">3√5 + 2√5</span>.', answer: matchAny('5√5', '5sqrt5', '5root5'), answerText: '5√5', hint: 'Use √ from the notation tools, or type sqrt.', worked: 'These are like surds, so add the coefficients: <span class="math">3√5 + 2√5 = 5√5</span>.' },
    review: { prompt: 'Simplify <span class="math">√50</span>.', answer: matchAny('5√2', '5sqrt2', '5root2'), answerText: '5√2', hint: 'Use √ from the notation tools, or type sqrt.', worked: '<span class="math">50 = 25 × 2</span>, so <span class="math">√50 = 5√2</span>.' }
  },
  {
    id: 'rationalising', title: 'Rationalising surds', short: 'Remove surds from a denominator.', calculator: 'No calculator',
    skills: ['Choose a factor that removes the denominator surd.', 'Multiply numerator and denominator by the same expression.', 'Simplify the resulting fraction.'],
    base: { prompt: 'Rationalise the denominator of <span class="math">3/√2</span>.', answer: matchAny('3√2/2', '(3√2)/2', '3sqrt2/2'), answerText: '3√2 / 2', hint: 'Use √ from the notation tools, or type sqrt.', worked: 'Multiply top and bottom by <span class="math">√2</span>: <span class="math">3√2 / 2</span>.' },
    success: { prompt: 'Rationalise the denominator of <span class="math">5/(2√3)</span>.', answer: matchAny('5√3/6', '(5√3)/6', '5sqrt3/6'), answerText: '5√3 / 6', hint: 'Use √ from the notation tools, or type sqrt.', worked: 'Multiply top and bottom by <span class="math">√3</span>: <span class="math">5√3 / (2 × 3) = 5√3/6</span>.' },
    review: { prompt: 'Complete: <span class="math">√7 × √7 =</span> ?', answer: matchNumber(7), answerText: '7', hint: 'Enter one number.', worked: '<span class="math">√7 × √7 = 7</span>. This is why multiplying by the denominator surd can remove it.' }
  },
  {
    id: 'ratio', title: 'Ratio', short: 'Simplify and share amounts in a ratio.', calculator: 'No calculator',
    skills: ['Simplify a ratio by a common factor.', 'Find the total number of parts.', 'Share a quantity in proportional parts.'],
    base: { prompt: 'Simplify the ratio <span class="math">18 : 24</span>.', answer: matchRatio(3, 4), answerText: '3 : 4', hint: 'Use a colon between the two parts.', worked: 'Divide both parts by their HCF, <span class="math">6</span>: <span class="math">18:24 = 3:4</span>.' },
    success: { prompt: 'Share £56 in the ratio <span class="math">3 : 4</span>. Enter the two amounts in the same order.', answer: matchRatio(3, 4), answerText: '£24 : £32', hint: 'Use a colon between the two amounts.', worked: 'There are <span class="math">7</span> parts. One part is <span class="math">£56 ÷ 7 = £8</span>. The shares are <span class="math">3 × £8 = £24</span> and <span class="math">4 × £8 = £32</span>.' },
    review: { prompt: 'Red and blue counters are in the ratio <span class="math">2:5</span>. Which colour has more counters?', answer: matchAny('blue', 'blue counters'), answerText: 'blue', hint: 'Enter red or blue.', worked: 'The blue part has <span class="math">5</span> equal shares, while red has <span class="math">2</span>, so blue has more.' }
  },
  {
    id: 'percentages', title: 'Percentages', short: 'Calculate percentages of amounts and connect forms.', calculator: 'No calculator',
    skills: ['Convert a percentage to a fraction or decimal.', 'Find a percentage of an amount.', 'Use efficient percentage methods.'],
    base: { prompt: 'Find <span class="math">15%</span> of <span class="math">£80</span>.', answer: matchNumber(12), answerText: '£12', hint: 'Enter the amount in pounds.', worked: '<span class="math">10%</span> of £80 is £8 and <span class="math">5%</span> is £4, so <span class="math">15%</span> is <span class="math">£12</span>.' },
    success: { prompt: 'A class has 32 students. <span class="math">37.5%</span> are left-handed. How many students are left-handed?', answer: matchNumber(12), answerText: '12', hint: 'Enter one number.', worked: '<span class="math">37.5% = 3/8</span>. <span class="math">3/8 × 32 = 12</span>.' },
    review: { prompt: 'Write <span class="math">25%</span> as a decimal.', answer: matchNumber(.25), answerText: '0.25', hint: 'Enter a decimal.', worked: '<span class="math">25% = 25/100 = 0.25</span>.' }
  },
  {
    id: 'percentage-change', title: 'Percentage change & reverse percentages', short: 'Use multipliers for increase, decrease and reverse change.', calculator: 'Calculator allowed',
    skills: ['Use a multiplier for a percentage increase or decrease.', 'Distinguish an increase multiplier from a decrease multiplier.', 'Reverse a change by dividing by its multiplier.'],
    base: { prompt: 'Increase <span class="math">£240</span> by <span class="math">15%</span>.', answer: matchNumber(276), answerText: '£276', hint: 'Enter the new amount in pounds.', worked: 'An increase of <span class="math">15%</span> uses multiplier <span class="math">1.15</span>: <span class="math">240 × 1.15 = £276</span>.' },
    success: { prompt: 'After a <span class="math">20%</span> discount, a jacket costs £64. Find its original price.', answer: matchNumber(80), answerText: '£80', hint: 'Enter the original amount in pounds.', worked: 'A <span class="math">20%</span> discount leaves <span class="math">80%</span>, or multiplier <span class="math">0.8</span>. Original price <span class="math">= 64 ÷ 0.8 = £80</span>.' },
    review: { prompt: 'Which multiplier represents a <span class="math">12%</span> decrease?', answer: matchNumber(.88), answerText: '0.88', hint: 'Enter a decimal.', worked: 'After a <span class="math">12%</span> decrease, <span class="math">88%</span> remains. The multiplier is <span class="math">0.88</span>.' }
  },
  {
    id: 'simple-interest', title: 'Simple interest', short: 'Calculate interest using the original principal.', calculator: 'Calculator allowed',
    skills: ['Use interest = principal × rate × time.', 'Keep the rate as a decimal or percentage consistently.', 'Add interest to the principal for the final amount.'],
    base: { prompt: '£600 is invested at <span class="math">4%</span> simple interest per year for <span class="math">3</span> years. Find the total value.', answer: matchNumber(672), answerText: '£672', hint: 'Enter the total amount in pounds.', worked: 'Interest each year is <span class="math">4%</span> of £600, which is £24. Over 3 years: <span class="math">3 × £24 = £72</span>. Total: <span class="math">£600 + £72 = £672</span>.' },
    success: { prompt: 'Calculate the simple interest on £1,250 at <span class="math">6%</span> per year for <span class="math">2</span> years.', answer: matchNumber(150), answerText: '£150', hint: 'Enter the interest only, in pounds.', worked: '<span class="math">1250 × 0.06 × 2 = £150</span>. This question asks for the interest, not the final total.' },
    review: { prompt: 'At simple interest, is the percentage each year calculated from the original amount or the new balance?', answer: matchAny('original amount', 'original', 'the original amount'), answerText: 'the original amount', hint: 'Enter original amount or new balance.', worked: 'Simple interest is calculated from the original principal each year. The balance does not become the basis for the next year.' }
  }
];

const quarters = {
  q1: { label: 'GRADE 9 · QUARTER 1', title: 'Math Check — Quarter 1', topics: q1Topics },
  q2: { label: 'GRADE 9 · QUARTER 2', title: 'Math Check — Quarter 2', topics: q2Topics }
};
const state = { view: 'home', quarter: 'q2', topicId: null, step: 0, answers: [], results: { q1: {}, q2: {} } };
const currentQuarter = () => quarters[state.quarter];
const currentTopics = () => currentQuarter().topics;
const topicById = (id) => currentTopics().find((topic) => topic.id === id);
const escapeHTML = (text) => text.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]));

function layout(content, action = '') {
  document.title = currentQuarter().title;
  app.innerHTML = `<header class="masthead"><button class="wordmark" data-home>Math Check<span>${currentQuarter().label}</span></button><nav class="quarter-nav" aria-label="Choose quarter"><button class="quarter-tab ${state.quarter === 'q1' ? 'active' : ''}" data-quarter="q1">Quarter 1</button><button class="quarter-tab ${state.quarter === 'q2' ? 'active' : ''}" data-quarter="q2">Quarter 2</button></nav>${action}</header>${content}`;
  app.querySelectorAll('[data-home]').forEach((button) => button.addEventListener('click', showHome));
  app.querySelectorAll('[data-quarter]').forEach((button) => button.addEventListener('click', () => switchQuarter(button.dataset.quarter)));
}

function switchQuarter(quarter) { state.quarter = quarter; state.view = 'home'; state.topicId = null; showHome(); }
function statusFor(topic) { return state.results[state.quarter][topic.id]?.status || 'not-started'; }
function statusLabel(status) { return ({ 'not-started': 'Not started', ready: 'Ready', review: 'Review', priority: 'Priority review' })[status]; }
function completedCount() { return Object.keys(state.results[state.quarter]).length; }

function showHome() {
  state.view = 'home'; state.topicId = null;
  const topics = currentTopics();
  const cards = topics.map((topic, index) => `<button class="topic-card" data-topic="${topic.id}"><span class="topic-number">TOPIC ${String(index + 1).padStart(2, '0')}</span><h3>${topic.title}</h3><p>${topic.short}</p><span class="status ${statusFor(topic)}">${statusLabel(statusFor(topic))}</span></button>`).join('');
  layout(`<section class="intro-grid"><div><p class="kicker">STUDY SELF-CHECK · ${currentQuarter().label}</p><h1>Prepare with purpose.</h1><p class="lead">Use this short diagnostic to identify what you already understand and where to focus your revision before the test. Each topic has two questions: a core check and a follow-up suited to your first answer.</p><div class="button-row"><button class="button" id="start-all">Begin complete self-check</button><button class="button secondary" id="view-summary">View revision summary</button></div></div><aside class="note-panel"><h3>Before you begin</h3><p>Work independently. Give your final answer, then use the worked feedback to check your method.</p><ul><li>${topics.length} curriculum topics</li><li>About ${state.quarter === 'q1' ? '25–35' : '15–25'} minutes for the full check</li><li>Your work is not saved or sent anywhere</li></ul></aside></section><section><div class="section-heading"><h2>Choose a topic</h2><p>${completedCount()} of ${topics.length} topics checked</p></div><div class="topic-list">${cards}</div></section>`);
  document.querySelectorAll('[data-topic]').forEach((button) => button.addEventListener('click', () => startTopic(button.dataset.topic)));
  document.querySelector('#start-all').addEventListener('click', () => startTopic(nextUnfinishedTopic()?.id || topics[0].id, true));
  document.querySelector('#view-summary').addEventListener('click', showSummary);
}

function nextUnfinishedTopic() { return currentTopics().find((topic) => !state.results[state.quarter][topic.id]); }
function startTopic(id, fullCheck = false) {
  state.view = fullCheck ? 'all' : 'topic'; state.topicId = id; state.step = 0; state.answers = []; renderQuestion();
}
function currentQuestion(topic) { return state.step === 0 ? topic.base : (state.answers[0].correct ? topic.success : topic.review); }

function renderQuestion() {
  const topics = currentTopics(); const topic = topicById(state.topicId); const question = currentQuestion(topic); const allLabel = state.view === 'all' ? `Complete self-check · Topic ${topics.indexOf(topic) + 1} of ${topics.length}` : 'Topic self-check';
  const answerValue = state.answers[state.step]?.value || '';
  layout(`<section class="content-grid"><article class="paper-panel"><p class="kicker">${allLabel}</p><h2>${topic.title}</h2><div class="progress-label"><span>Question ${state.step + 1} of 2</span><span>${state.step === 0 ? 'Core check' : 'Follow-up check'}</span></div><div class="progress-track" aria-label="Question progress"><span style="width:${(state.step + 1) * 50}%"></span></div><div class="question-meta"><span class="tag">${topic.calculator}</span><span class="tag">Final answer only</span></div><div class="question-text">${question.prompt}</div><form class="answer-form" id="answer-form"><label for="answer">Your answer</label><input id="answer" name="answer" autocomplete="off" value="${escapeHTML(answerValue)}" aria-describedby="answer-help notation-help" /><div class="notation-tools" aria-label="Maths notation tools"><span id="notation-help">Maths notation — select a symbol to insert it at your cursor</span><div class="symbol-row">${symbolButtons()}</div></div><p id="answer-help" class="helper">${question.hint} You may type your answer or use the notation buttons; equivalent forms are accepted where appropriate.</p><p class="error" id="form-error" hidden>Please enter an answer before checking.</p><div class="button-row"><button class="button" type="submit">Check answer</button><button class="button secondary" type="button" id="leave-topic">Return to topics</button></div></form></article><aside class="note-panel"><h3>What this checks</h3><ul>${topic.skills.map((skill) => `<li>${skill}</li>`).join('')}</ul><p class="small">Your final result will tell you whether this is ready for the test or needs revision.</p></aside></section>`);
  document.querySelector('#answer-form').addEventListener('submit', submitAnswer);
  document.querySelector('#leave-topic').addEventListener('click', showHome);
  document.querySelectorAll('[data-symbol]').forEach((button) => button.addEventListener('click', () => insertSymbol(button.dataset.symbol)));
  document.querySelector('#answer').focus();
}

function symbolButtons() {
  const symbols = [
    ['+', 'plus'], ['−', 'minus'], ['×', 'multiply'], ['÷', 'divide'], ['=', 'equals'],
    ['<', 'less than'], ['>', 'greater than'], ['≤', 'less than or equal to'], ['≥', 'greater than or equal to'],
    ['(', 'open bracket'], [')', 'close bracket'], ['^', 'power'], ['²', 'squared'], ['√', 'square root'], [';', 'separate answers']
  ];
  return symbols.map(([symbol, name]) => `<button class="symbol-key" type="button" data-symbol="${symbol}" aria-label="Insert ${name}" title="Insert ${name}">${symbol}</button>`).join('');
}

function insertSymbol(symbol) {
  const input = document.querySelector('#answer');
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? input.value.length;
  input.value = `${input.value.slice(0, start)}${symbol}${input.value.slice(end)}`;
  const cursor = start + symbol.length;
  input.focus(); input.setSelectionRange(cursor, cursor); input.dispatchEvent(new Event('input', { bubbles: true }));
}

function submitAnswer(event) {
  event.preventDefault(); const input = document.querySelector('#answer'); const value = input.value.trim();
  if (!value) { document.querySelector('#form-error').hidden = false; input.focus(); return; }
  const topic = topicById(state.topicId); const question = currentQuestion(topic); const correct = question.answer(value);
  state.answers[state.step] = { value, correct, question };
  showFeedback(correct, question);
}

function showFeedback(correct, question) {
  const topic = topicById(state.topicId); const isLast = state.step === 1;
  layout(`<section class="content-grid"><article class="paper-panel"><p class="kicker">${topic.title} · Question ${state.step + 1} of 2</p><h2>${correct ? 'Good mathematical thinking.' : 'Use this as a revision clue.'}</h2><div class="feedback ${correct ? 'correct' : 'incorrect'}"><p><strong>${correct ? 'Correct.' : 'Not quite.'}</strong> The expected answer is <strong>${question.answerText}</strong>.</p><p>${question.worked}</p></div>${isLast ? `<div class="button-row"><button class="button" id="topic-result">See topic result</button></div>` : `<div class="button-row"><button class="button" id="next-question">Continue to the follow-up question</button></div>`}</article><aside class="note-panel"><h3>Remember</h3><p>Feedback is most useful when you compare the method with your own working, even if your final answer was correct.</p></aside></section>`);
  document.querySelector(isLast ? '#topic-result' : '#next-question').addEventListener('click', () => isLast ? showTopicResult() : (state.step = 1, renderQuestion()));
}

function showTopicResult() {
  const topic = topicById(state.topicId); const score = state.answers.filter((answer) => answer.correct).length;
  const status = score === 2 ? 'ready' : score === 1 ? 'review' : 'priority';
  state.results[state.quarter][topic.id] = { status, score };
  const message = status === 'ready' ? 'You answered both checks correctly. Keep this topic warm with a short mixed-practice question before the test.' : status === 'review' ? 'You have part of this topic in place. Review the targeted skills below, then retry a few questions.' : 'This is a priority area for revision. Begin with the skills below before attempting more mixed exam questions.';
  layout(`<section class="content-grid"><article class="paper-panel topic-result ${status}"><p class="kicker">TOPIC RESULT</p><h2>${statusLabel(status)}</h2><p>${message}</p><h3>Focus your revision on</h3><ul>${topic.skills.map((skill) => `<li>${skill}</li>`).join('')}</ul><div class="button-row"><button class="button" id="continue">${state.view === 'all' && nextUnfinishedTopic() ? 'Continue to next topic' : 'View revision summary'}</button><button class="button secondary" id="topics">Choose another topic</button></div></article><aside class="note-panel"><h3>Your result</h3><p><strong>${score} out of 2</strong> checks correct.</p><span class="status ${status}">${statusLabel(status)}</span></aside></section>`);
  document.querySelector('#topics').addEventListener('click', showHome);
  document.querySelector('#continue').addEventListener('click', () => {
    const next = nextUnfinishedTopic(); if (state.view === 'all' && next) startTopic(next.id, true); else showSummary();
  });
}

function showSummary() {
  const topics = currentTopics(); const results = state.results[state.quarter]; const completed = topics.filter((topic) => results[topic.id]);
  const order = { priority: 0, review: 1, ready: 2 };
  const items = [...completed].sort((a, b) => order[results[a.id].status] - order[results[b.id].status]).map((topic) => {
    const result = results[topic.id]; return `<article class="summary-item"><header><div><p class="topic-number">${result.score} OF 2 CHECKS CORRECT</p><h3>${topic.title}</h3></div><span class="status ${result.status}">${statusLabel(result.status)}</span></header><p>${result.status === 'ready' ? 'Maintain this skill with a short practice question before the test.' : result.status === 'review' ? 'Revisit the points below, then complete a couple of fresh practice questions.' : 'Make this an early revision priority; rebuild the foundations before moving to challenging problems.'}</p><ul>${topic.skills.map((skill) => `<li>${skill}</li>`).join('')}</ul></article>`;
  }).join('');
  const missing = topics.filter((topic) => !results[topic.id]);
  layout(`<section class="content-grid"><article class="paper-panel"><p class="kicker">${currentQuarter().label} · YOUR REVISION PLAN</p><h1>Revision summary</h1><p class="lead">Use this page to decide what to revise next. It only reflects the ${currentQuarter().label.toLowerCase()} topics you have completed in this browser session.</p>${completed.length ? `<div class="summary-list">${items}</div><section class="plan-lines"><h2>My next steps</h2><p>First topic I will revise: __________________________________________</p><p>Practice or resource I will use: ____________________________________</p><p>When I will complete it: __________________________________________</p></section><div class="button-row no-print"><button class="button" id="print">Print revision plan</button><button class="button secondary" id="back-topics">Return to topics</button></div>` : `<div class="empty-summary"><p>No topic results yet.</p><button class="button" id="start-first">Start a topic</button></div>`}</article><aside class="note-panel no-print"><h3>Progress so far</h3><p><strong>${completed.length} of ${topics.length}</strong> topics checked.</p>${missing.length ? `<p class="small">Still to check:</p><ul>${missing.map((topic) => `<li>${topic.title}</li>`).join('')}</ul>` : '<p>All topics have been checked. Use the printout to plan revision.</p>'}</aside></section>`, `<button class="header-action no-print" id="header-print">Print summary</button>`);
  document.querySelector('#print')?.addEventListener('click', () => window.print()); document.querySelector('#header-print')?.addEventListener('click', () => window.print());
  document.querySelector('#back-topics')?.addEventListener('click', showHome); document.querySelector('#start-first')?.addEventListener('click', () => startTopic(topics[0].id));
}

showHome();
