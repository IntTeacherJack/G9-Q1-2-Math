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
    base: { prompt: '£950 is invested at <span class="math">4%</span> compound interest per year. Calculate its value after <span class="math">2</span> years.', answer: matchNumber(1026.88), answerText: '£1,026.88', hint: 'Give your answer in pounds to the nearest penny.', worked: '<span class="math">950 × 1.04² = £1,026.88</span>. The multiplier is <span class="math">1.04</span>, used once for each year.' },
    success: { prompt: 'A laptop worth £1,500 depreciates by <span class="math">15%</span> each year. Find its value after <span class="math">2</span> years.', answer: matchNumber(1083.75), answerText: '£1,083.75', hint: 'Give your answer in pounds to the nearest penny.', worked: 'A <span class="math">15%</span> decrease uses multiplier <span class="math">0.85</span>. <span class="math">1500 × 0.85² = £1,083.75</span>.' },
    review: { prompt: 'A savings account contains £400. It increases by <span class="math">8%</span> in each of two years. What is the balance after year 2?', answer: matchNumber(466.56), answerText: '£466.56', hint: 'Do not add 16% to the starting amount.', worked: '<span class="math">400 × 1.08 × 1.08 = £466.56</span>. The second increase is calculated on the new balance, not the original £400.' }
  },
  {
    id: 'linear', title: 'Linear equations & rearranging', short: 'Solve equations and make a chosen variable the subject.', calculator: 'No calculator',
    skills: ['Use inverse operations in the correct order.', 'Collect like terms before isolating a variable.', 'Perform the same operation on both sides.'],
    base: { prompt: 'Solve <span class="math">7x + 5 = 3x + 21</span>.', answer: matchNumber(4), answerText: 'x = 4', hint: 'Enter the value of x.', worked: '<span class="math">7x − 3x = 21 − 5</span>, so <span class="math">4x = 16</span> and <span class="math">x = 4</span>.' },
    success: { prompt: 'Make <span class="math">y</span> the subject of <span class="math">4x + 3y = 18</span>.', answer: matchAlgebraForm('y=(18-4x)/3', 'y=6-4x/3', 'y=6-(4x/3)', 'y=6-4/3x', 'y=6-(4/3)x', 'y=-4x/3+6', 'y=-(4x/3)+6', 'y=-4/3x+6', 'y=-(4/3)x+6'), answerText: 'y = (18 − 4x) / 3', hint: 'Use / for division. Equivalent simplified forms are accepted.', worked: 'Subtract <span class="math">4x</span>: <span class="math">3y = 18 − 4x</span>. Divide by <span class="math">3</span>; this can be written as <span class="math">y = 6 − 4x/3</span>.' },
    review: { prompt: 'Solve <span class="math">5(x − 1) = 30</span>.', answer: matchNumber(7), answerText: 'x = 7', hint: 'Enter the value of x.', worked: 'First divide by <span class="math">5</span>: <span class="math">x − 1 = 6</span>. Then add <span class="math">1</span>.' }
  },
  {
    id: 'simultaneous', title: 'Simultaneous equations', short: 'Use elimination or substitution to find a pair of values.', calculator: 'No calculator',
    skills: ['Choose an efficient elimination or substitution method.', 'Substitute back to find the second variable.', 'Check both values in both original equations.'],
    base: { prompt: 'Solve simultaneously: <span class="math">x + y = 13</span> and <span class="math">x − y = 5</span>.', answer: matchSet('x=9', 'y=4'), answerText: 'x = 9, y = 4', hint: 'Enter both values as x=…; y=… or x=…, y=….', worked: 'Add the equations: <span class="math">2x = 18</span>, so <span class="math">x = 9</span>. Substitute into <span class="math">x + y = 13</span> to get <span class="math">y = 4</span>.' },
    success: { prompt: 'Solve simultaneously: <span class="math">3x + y = 17</span> and <span class="math">x − y = 3</span>.', answer: matchSet('x=5', 'y=2'), answerText: 'x = 5, y = 2', hint: 'Enter both values as x=…; y=… or x=…, y=….', worked: 'Add the equations to eliminate <span class="math">y</span>: <span class="math">4x = 20</span>, so <span class="math">x = 5</span>. Then <span class="math">5 − y = 3</span>, giving <span class="math">y = 2</span>.' },
    review: { prompt: 'Solve simultaneously: <span class="math">x + y = 10</span> and <span class="math">x = y + 2</span>.', answer: matchSet('x=6', 'y=4'), answerText: 'x = 6, y = 4', hint: 'Enter both values as x=…; y=… or x=…, y=….', worked: '<span class="math">(y + 2) + y = 10</span>, so <span class="math">2y = 8</span> and <span class="math">y = 4</span>. Therefore <span class="math">x = 6</span>.' }
  },
  {
    id: 'inequalities', title: 'Linear inequalities', short: 'Solve and state inequalities correctly.', calculator: 'No calculator',
    skills: ['Solve using inverse operations.', 'Reverse the inequality sign when multiplying or dividing by a negative.', 'State the full solution set.'],
    base: { prompt: 'Solve <span class="math">4x + 3 &lt; 19</span>.', answer: matchAny('x<4', 'x&lt;4'), answerText: 'x < 4', hint: 'Use <, >, <= or >=.', worked: 'Subtract <span class="math">3</span>: <span class="math">4x &lt; 16</span>. Divide by positive <span class="math">4</span>, so the sign stays the same: <span class="math">x &lt; 4</span>.' },
    success: { prompt: 'Solve <span class="math">−3x + 2 ≥ 14</span>.', answer: matchAny('x<=-4', 'x≤-4', 'x&lt;=-4'), answerText: 'x ≤ −4', hint: 'Use <= for “less than or equal to”.', worked: '<span class="math">−3x ≥ 12</span>. Dividing by <span class="math">−3</span> reverses the sign: <span class="math">x ≤ −4</span>.' },
    review: { prompt: 'Solve <span class="math">−4x &lt; 20</span>.', answer: matchAny('x>-5', 'x&gt;-5'), answerText: 'x > −5', hint: 'Remember what happens when you divide by a negative.', worked: 'Divide by <span class="math">−4</span> and reverse the sign: <span class="math">x > −5</span>.' }
  },
  {
    id: 'quadratic-formula', title: 'Quadratic formula', short: 'Substitute coefficients and interpret two roots.', calculator: 'Calculator allowed',
    skills: ['Identify a, b and c correctly.', 'Substitute negative values carefully.', 'Give both solutions from the ± sign.'],
    base: { prompt: 'Solve <span class="math">x² − 7x + 10 = 0</span> using the quadratic formula.', answer: matchNumberSet(2, 5), answerText: 'x = 2 or x = 5', hint: 'Enter both roots, separated with a comma or semicolon.', worked: '<span class="math">a=1, b=−7, c=10</span>. <span class="math">x = [7 ± √(49−40)] / 2 = [7 ± 3]/2</span>, giving <span class="math">2</span> and <span class="math">5</span>.' },
    success: { prompt: 'Solve <span class="math">2x² − x − 3 = 0</span> using the quadratic formula.', answer: matchNumberSet(-1, 1.5), answerText: 'x = −1 or x = 1.5', hint: 'Enter both roots, separated with a comma or semicolon. Fractions are accepted.', worked: '<span class="math">a=2, b=−1, c=−3</span>. <span class="math">x = [1 ± √(1+24)]/4 = [1 ± 5]/4</span>, giving <span class="math">−1</span> and <span class="math">1.5</span>.' },
    review: { prompt: 'For <span class="math">x² − 6x − 7 = 0</span>, what is the value of <span class="math">b</span> in <span class="math">ax² + bx + c = 0</span>?', answer: matchNumber(-6), answerText: 'b = −6', hint: 'Enter the coefficient of x, including its sign.', worked: 'The middle term is <span class="math">−6x</span>, so <span class="math">b = −6</span>. Always copy the sign together with the coefficient.' }
  },
  {
    id: 'quadratic-inequalities', title: 'Quadratic inequalities', short: 'Use roots and sign regions to select intervals.', calculator: 'No calculator',
    skills: ['Find or use the roots of the quadratic.', 'Test which regions satisfy the inequality.', 'Write the correct interval(s), including endpoints when needed.'],
    base: { prompt: 'Solve <span class="math">(x − 1)(x − 6) &gt; 0</span>.', answer: matchAny('x<1orx>6', 'x&lt;1orx&gt;6', 'x<1,x>6', 'x&lt;1,x&gt;6'), answerText: 'x < 1 or x > 6', hint: 'Use < and >, and write “or” between intervals.', worked: 'The roots are <span class="math">1</span> and <span class="math">6</span>. A positive upward-opening quadratic is positive outside its roots, so <span class="math">x &lt; 1</span> or <span class="math">x > 6</span>.' },
    success: { prompt: 'Solve <span class="math">(x + 2)(x − 3) ≤ 0</span>.', answer: matchAny('-2<=x<=3', '-2≤x≤3'), answerText: '−2 ≤ x ≤ 3', hint: 'Use <= for “less than or equal to”.', worked: 'The roots are <span class="math">−2</span> and <span class="math">3</span>. The product is non-positive between the roots, including both roots.' },
    review: { prompt: 'The roots of <span class="math">(x − 2)(x − 7)</span> are 2 and 7. Where is the expression negative?', answer: matchAny('2<x<7', '2&lt;x&lt;7'), answerText: '2 < x < 7', hint: 'Think about the region between two roots.', worked: 'Between the roots, one factor is positive and one is negative, so their product is negative: <span class="math">2 &lt; x &lt; 7</span>.' }
  },
  {
    id: 'linear-fibonacci', title: 'Linear & Fibonacci sequences', short: 'Find nth terms and generate Fibonacci terms.', calculator: 'No calculator',
    skills: ['Recognise a constant difference.', 'Use the difference as the coefficient of n.', 'Generate Fibonacci terms by adding the previous two terms.'],
    base: { prompt: 'Find the <span class="math">n</span>th term of the linear sequence: <span class="math">5, 9, 13, 17, …</span>.', answer: matchAny('4n+1', '1+4n'), answerText: '4n + 1', hint: 'Use n for the term number.', worked: 'The common difference is <span class="math">4</span>, so start with <span class="math">4n</span>. At <span class="math">n=1</span>, <span class="math">4n=4</span>; add <span class="math">1</span> to get <span class="math">5</span>.' },
    success: { prompt: 'A Fibonacci sequence begins <span class="math">1, 1, 2, 3, 5, …</span>. What is the 9th term?', answer: matchNumber(34), answerText: '34', hint: 'Each term is the sum of the two preceding terms.', worked: 'Continue: <span class="math">8, 13, 21, 34</span>. The 9th term is <span class="math">34</span>.' },
    review: { prompt: 'The sequence is <span class="math">6, 11, 16, 21, …</span>. What is its common difference?', answer: matchNumber(5), answerText: '5', hint: 'Subtract adjacent terms.', worked: '<span class="math">11−6 = 5</span>, and the same increase repeats. The common difference is <span class="math">5</span>.' }
  },
  {
    id: 'quadratic-cubic', title: 'Quadratic & cubic sequences', short: 'Use finite differences to identify sequence type.', calculator: 'No calculator',
    skills: ['Calculate first and second differences.', 'Recognise constant second differences as quadratic.', 'Recognise constant third differences as cubic.'],
    base: { prompt: 'The sequence is <span class="math">2, 7, 14, 23, 34, …</span>. Is it linear, quadratic, or cubic?', answer: matchAny('quadratic'), answerText: 'quadratic', hint: 'Use differences to decide.', worked: 'First differences are <span class="math">5, 7, 9, 11</span>. Second differences are <span class="math">2, 2, 2</span>, which are constant, so it is quadratic.' },
    success: { prompt: 'The sequence is <span class="math">8, 27, 64, 125, 216, …</span>. Is it linear, quadratic, or cubic?', answer: matchAny('cubic'), answerText: 'cubic', hint: 'Compare first, second, and third differences.', worked: 'The terms are <span class="math">2³, 3³, 4³, 5³, 6³</span>. Its third differences are constant, so it is cubic.' },
    review: { prompt: 'For the sequence <span class="math">3, 9, 15, 21, …</span>, what is the first difference?', answer: matchNumber(6), answerText: '6', hint: 'Subtract adjacent terms.', worked: '<span class="math">9−3 = 6</span> and <span class="math">15−9 = 6</span>. The constant first difference is <span class="math">6</span>, so this is linear.' }
  }
];

const q1Topics = [
  {
    id: 'estimation', title: 'Estimation & significant figures', short: 'Round sensibly and estimate calculations.', calculator: 'No calculator',
    skills: ['Round to the stated number of significant figures.', 'Use compatible rounded values to estimate.', 'State the requested degree of accuracy.'],
    base: { prompt: 'Write <span class="math">0.004376</span> correct to <span class="math">2</span> significant figures.', answer: matchNumber(.0044), answerText: '0.0044', hint: 'State the answer as a decimal.', worked: 'The first two significant figures are <span class="math">4</span> and <span class="math">3</span>. The next digit is <span class="math">7</span>, so round up: <span class="math">0.0044</span>.' },
    success: { prompt: 'Estimate <span class="math">31.7 × 2.94</span> by rounding each number to <span class="math">1</span> significant figure.', answer: matchNumber(90), answerText: '90', hint: 'Enter the estimated value.', worked: '<span class="math">31.7 ≈ 30</span> and <span class="math">2.94 ≈ 3</span>. Therefore <span class="math">30 × 3 = 90</span>.' },
    review: { prompt: 'Write <span class="math">5638</span> correct to <span class="math">2</span> significant figures.', answer: matchNumber(5600), answerText: '5600', hint: 'Use a whole number.', worked: 'The first two significant figures are <span class="math">5</span> and <span class="math">6</span>. The next digit is <span class="math">3</span>, so keep <span class="math">56</span>: <span class="math">5600</span>.' }
  },
  {
    id: 'hcf-lcm', title: 'HCF & LCM', short: 'Find highest common factors and lowest common multiples.', calculator: 'No calculator',
    skills: ['Use prime factors or factor lists accurately.', 'Identify factors shared by all numbers for HCF.', 'Use every required prime factor for LCM.'],
    base: { prompt: 'Find the highest common factor of <span class="math">42</span> and <span class="math">56</span>.', answer: matchNumber(14), answerText: '14', hint: 'Enter one number.', worked: '<span class="math">42 = 2 × 3 × 7</span> and <span class="math">56 = 2³ × 7</span>. The shared factors are <span class="math">2 × 7 = 14</span>.' },
    success: { prompt: 'Find the lowest common multiple of <span class="math">15</span> and <span class="math">24</span>.', answer: matchNumber(120), answerText: '120', hint: 'Enter one number.', worked: '<span class="math">15 = 3 × 5</span> and <span class="math">24 = 2³ × 3</span>. Use the greatest powers: <span class="math">2³ × 3 × 5 = 120</span>.' },
    review: { prompt: 'Which is larger for the pair <span class="math">9</span> and <span class="math">15</span>: their HCF or their LCM?', answer: matchAny('lcm', 'the lcm'), answerText: 'the LCM', hint: 'Enter HCF or LCM.', worked: 'The HCF is <span class="math">3</span>; the LCM is <span class="math">45</span>. Therefore the LCM is larger.' }
  },
  {
    id: 'indices', title: 'Indices', short: 'Use index laws, including zero, negative and fractional powers.', calculator: 'No calculator',
    skills: ['Add powers when multiplying like bases.', 'Use a negative index as a reciprocal.', 'Interpret fractional indices as roots and powers.'],
    base: { prompt: 'Simplify <span class="math">x⁴ × x³</span>.', answer: matchAny('x^7', 'x⁷'), answerText: 'x⁷', hint: 'Use ^ for a power if typing it.', worked: 'When multiplying powers with the same base, add the indices: <span class="math">x⁴ × x³ = x⁷</span>.' },
    success: { prompt: 'Evaluate <span class="math">81<sup>3/4</sup></span>.', answer: matchNumber(27), answerText: '27', hint: 'Enter one number.', worked: '<span class="math">81<sup>1/4</sup> = 3</span>, then <span class="math">3³ = 27</span>. Therefore <span class="math">81<sup>3/4</sup> = 27</span>.' },
    review: { prompt: 'Write <span class="math">4⁻³</span> as a fraction.', answer: matchAny('1/64'), answerText: '1/64', hint: 'Use / for a fraction.', worked: 'A negative power means reciprocal: <span class="math">4⁻³ = 1/4³ = 1/64</span>.' }
  },
  {
    id: 'standard-form', title: 'Standard form', short: 'Write and calculate using a × 10ⁿ.', calculator: 'Calculator allowed',
    skills: ['Use a coefficient at least 1 and less than 10.', 'Move the decimal point in the correct direction.', 'Use the correct integer power of 10.'],
    base: { prompt: 'Write <span class="math">7,230,000</span> in standard form.', answer: matchStandardForm(7.23, 6), answerText: '7.23 × 10⁶', hint: 'Use the format a×10^n, where a is at least 1 and less than 10.', worked: 'Move the decimal point <span class="math">6</span> places left: <span class="math">7,230,000 = 7.23 × 10⁶</span>.' },
    success: { prompt: 'Write <span class="math">2.6 × 10⁴ + 5.1 × 10⁴</span> in standard form.', answer: matchStandardForm(7.7, 4), answerText: '7.7 × 10⁴', hint: 'Use the format a×10^n, where a is at least 1 and less than 10.', worked: 'The powers match, so add the coefficients: <span class="math">(2.6 + 5.1) × 10⁴ = 7.7 × 10⁴</span>.' },
    review: { prompt: 'Write <span class="math">0.000092</span> in standard form.', answer: matchStandardForm(9.2, -5), answerText: '9.2 × 10⁻⁵', hint: 'Use the format a×10^n, where a is at least 1 and less than 10.', worked: 'Move the decimal point <span class="math">5</span> places right to get <span class="math">9.2</span>, so the power is negative: <span class="math">9.2 × 10⁻⁵</span>.' }
  },
  {
    id: 'expand-factorise', title: 'Expanding & factorising', short: 'Expand brackets and factorise common factors or simple quadratics.', calculator: 'No calculator',
    skills: ['Multiply every term when expanding brackets.', 'Factorise using the highest common factor.', 'Find two numbers with the correct product and sum.'],
    base: { prompt: 'Expand <span class="math">4(x − 3)</span>.', answer: matchAny('4x-12', '-12+4x'), answerText: '4x − 12', hint: 'Use x for multiplication by a variable.', worked: 'Multiply both terms by <span class="math">4</span>: <span class="math">4 × x − 4 × 3 = 4x − 12</span>.' },
    success: { prompt: 'Factorise <span class="math">x² + 9x + 20</span>.', answer: matchAny('(x+4)(x+5)', '(x+5)(x+4)'), answerText: '(x + 4)(x + 5)', hint: 'Use brackets and x.', worked: 'Find two numbers that multiply to <span class="math">20</span> and add to <span class="math">9</span>: <span class="math">4</span> and <span class="math">5</span>.' },
    review: { prompt: 'Factorise <span class="math">8x + 20</span>.', answer: matchAny('4(2x+5)', '(2x+5)4'), answerText: '4(2x + 5)', hint: 'Factor out the highest common factor.', worked: 'The highest common factor is <span class="math">4</span>: <span class="math">8x + 20 = 4(2x + 5)</span>.' }
  },
  {
    id: 'surds', title: 'Surds', short: 'Simplify and combine surds.', calculator: 'No calculator',
    skills: ['Extract square factors from a surd.', 'Combine only like surds.', 'Keep exact surd form rather than rounding.'],
    base: { prompt: 'Simplify <span class="math">√48</span>.', answer: matchAny('4√3', '4sqrt3', '4root3'), answerText: '4√3', hint: 'Use √ from the notation tools, or type sqrt.', worked: '<span class="math">48 = 16 × 3</span>, so <span class="math">√48 = √16 × √3 = 4√3</span>.' },
    success: { prompt: 'Simplify <span class="math">4√7 + 3√7</span>.', answer: matchAny('7√7', '7sqrt7', '7root7'), answerText: '7√7', hint: 'Use √ from the notation tools, or type sqrt.', worked: 'These are like surds, so add the coefficients: <span class="math">4√7 + 3√7 = 7√7</span>.' },
    review: { prompt: 'Simplify <span class="math">√75</span>.', answer: matchAny('5√3', '5sqrt3', '5root3'), answerText: '5√3', hint: 'Use √ from the notation tools, or type sqrt.', worked: '<span class="math">75 = 25 × 3</span>, so <span class="math">√75 = 5√3</span>.' }
  },
  {
    id: 'rationalising', title: 'Rationalising surds', short: 'Remove surds from a denominator.', calculator: 'No calculator',
    skills: ['Choose a factor that removes the denominator surd.', 'Multiply numerator and denominator by the same expression.', 'Simplify the resulting fraction.'],
    base: { prompt: 'Rationalise the denominator of <span class="math">4/√3</span>.', answer: matchAny('4√3/3', '(4√3)/3', '4sqrt3/3'), answerText: '4√3 / 3', hint: 'Use √ from the notation tools, or type sqrt.', worked: 'Multiply top and bottom by <span class="math">√3</span>: <span class="math">4√3 / 3</span>.' },
    success: { prompt: 'Rationalise the denominator of <span class="math">7/(3√2)</span>.', answer: matchAny('7√2/6', '(7√2)/6', '7sqrt2/6'), answerText: '7√2 / 6', hint: 'Use √ from the notation tools, or type sqrt.', worked: 'Multiply top and bottom by <span class="math">√2</span>: <span class="math">7√2 / (3 × 2) = 7√2/6</span>.' },
    review: { prompt: 'Complete: <span class="math">√11 × √11 =</span> ?', answer: matchNumber(11), answerText: '11', hint: 'Enter one number.', worked: '<span class="math">√11 × √11 = 11</span>. This is why multiplying by the denominator surd can remove it.' }
  },
  {
    id: 'ratio', title: 'Ratio', short: 'Simplify and share amounts in a ratio.', calculator: 'No calculator',
    skills: ['Simplify a ratio by a common factor.', 'Find the total number of parts.', 'Share a quantity in proportional parts.'],
    base: { prompt: 'Simplify the ratio <span class="math">21 : 35</span>.', answer: matchRatio(3, 5), answerText: '3 : 5', hint: 'Use a colon between the two parts.', worked: 'Divide both parts by their HCF, <span class="math">7</span>: <span class="math">21:35 = 3:5</span>.' },
    success: { prompt: 'Share £72 in the ratio <span class="math">5 : 7</span>. Enter the two amounts in the same order.', answer: matchRatio(5, 7), answerText: '£30 : £42', hint: 'Use a colon between the two amounts.', worked: 'There are <span class="math">12</span> parts. One part is <span class="math">£72 ÷ 12 = £6</span>. The shares are <span class="math">5 × £6 = £30</span> and <span class="math">7 × £6 = £42</span>.' },
    review: { prompt: 'Green and yellow counters are in the ratio <span class="math">4:3</span>. Which colour has more counters?', answer: matchAny('green', 'green counters'), answerText: 'green', hint: 'Enter green or yellow.', worked: 'The green part has <span class="math">4</span> equal shares, while yellow has <span class="math">3</span>, so green has more.' }
  },
  {
    id: 'percentages', title: 'Percentages', short: 'Calculate percentages of amounts and connect forms.', calculator: 'No calculator',
    skills: ['Convert a percentage to a fraction or decimal.', 'Find a percentage of an amount.', 'Use efficient percentage methods.'],
    base: { prompt: 'Find <span class="math">18%</span> of <span class="math">£150</span>.', answer: matchNumber(27), answerText: '£27', hint: 'Enter the amount in pounds.', worked: '<span class="math">10%</span> of £150 is £15 and <span class="math">8%</span> is £12, so <span class="math">18%</span> is <span class="math">£27</span>.' },
    success: { prompt: 'A club has 48 members. <span class="math">37.5%</span> are in Year 9. How many members are in Year 9?', answer: matchNumber(18), answerText: '18', hint: 'Enter one number.', worked: '<span class="math">37.5% = 3/8</span>. <span class="math">3/8 × 48 = 18</span>.' },
    review: { prompt: 'Write <span class="math">65%</span> as a decimal.', answer: matchNumber(.65), answerText: '0.65', hint: 'Enter a decimal.', worked: '<span class="math">65% = 65/100 = 0.65</span>.' }
  },
  {
    id: 'percentage-change', title: 'Percentage change & reverse percentages', short: 'Use multipliers for increase, decrease and reverse change.', calculator: 'Calculator allowed',
    skills: ['Use a multiplier for a percentage increase or decrease.', 'Distinguish an increase multiplier from a decrease multiplier.', 'Reverse a change by dividing by its multiplier.'],
    base: { prompt: 'Increase <span class="math">£320</span> by <span class="math">12%</span>.', answer: matchNumber(358.4), answerText: '£358.40', hint: 'Enter the new amount in pounds.', worked: 'An increase of <span class="math">12%</span> uses multiplier <span class="math">1.12</span>: <span class="math">320 × 1.12 = £358.40</span>.' },
    success: { prompt: 'After a <span class="math">25%</span> discount, a game costs £54. Find its original price.', answer: matchNumber(72), answerText: '£72', hint: 'Enter the original amount in pounds.', worked: 'A <span class="math">25%</span> discount leaves <span class="math">75%</span>, or multiplier <span class="math">0.75</span>. Original price <span class="math">= 54 ÷ 0.75 = £72</span>.' },
    review: { prompt: 'Which multiplier represents a <span class="math">18%</span> decrease?', answer: matchNumber(.82), answerText: '0.82', hint: 'Enter a decimal.', worked: 'After an <span class="math">18%</span> decrease, <span class="math">82%</span> remains. The multiplier is <span class="math">0.82</span>.' }
  },
  {
    id: 'simple-interest', title: 'Simple interest', short: 'Calculate interest using the original principal.', calculator: 'Calculator allowed',
    skills: ['Use interest = principal × rate × time.', 'Keep the rate as a decimal or percentage consistently.', 'Add interest to the principal for the final amount.'],
    base: { prompt: '£750 is invested at <span class="math">3%</span> simple interest per year for <span class="math">4</span> years. Find the total value.', answer: matchNumber(840), answerText: '£840', hint: 'Enter the total amount in pounds.', worked: 'Interest each year is <span class="math">3%</span> of £750, which is £22.50. Over 4 years: <span class="math">4 × £22.50 = £90</span>. Total: <span class="math">£750 + £90 = £840</span>.' },
    success: { prompt: 'Calculate the simple interest on £900 at <span class="math">5%</span> per year for <span class="math">3</span> years.', answer: matchNumber(135), answerText: '£135', hint: 'Enter the interest only, in pounds.', worked: '<span class="math">900 × 0.05 × 3 = £135</span>. This question asks for the interest, not the final total.' },
    review: { prompt: 'For simple interest, is each year’s interest based on the starting investment or the balance after earlier interest?', answer: matchAny('starting investment', 'starting', 'the starting investment', 'original amount', 'original', 'the original amount'), answerText: 'the starting investment', hint: 'Enter starting investment or balance.', worked: 'Simple interest is calculated from the original principal each year. Interest from earlier years does not change the amount used for the next calculation.' }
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
