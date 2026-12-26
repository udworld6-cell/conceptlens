/* ConceptLens content: maths topics and diagnostic questions.
 * Option format: { text, correct: true } for the right option,
 *                { text, misconception: "<id>" } for each wrong option.
 */
(function (root) {
  "use strict";
  var CL = (root.CL = root.CL || {});
  CL.topics = CL.topics || [];

  CL.topics.push(
    {
      id: "fractions",
      name: "Fractions",
      icon: "fraction",
      grades: "Class 6-8",
      blurb: {
        en: "Parts of a whole: adding and comparing fractions.",
        hi: "Poore ke hisse: fractions ko jodna aur compare karna.",
      },
      misconceptions: ["frac_add_across", "frac_bigger_den"],
      map: ["Whole-number addition", "Fraction = equal parts", "Equivalent fractions", "Add unlike fractions", "Compare fractions"],
      questions: [
        {
          id: "frac_q1",
          prompt: "What is 1/2 + 1/3?",
          options: [
            { text: "2/5", misconception: "frac_add_across" },
            { text: "2/6", misconception: "frac_add_across" },
            { text: "5/6", correct: true },
            { text: "2/3", misconception: "frac_add_across" },
          ],
        },
        {
          id: "frac_q2",
          prompt: "Which fraction is greater: 3/4 or 3/8?",
          options: [
            { text: "3/8, because 8 is bigger than 4", misconception: "frac_bigger_den" },
            { text: "3/4", correct: true },
            { text: "They are equal because the numerators are the same", misconception: "frac_bigger_den" },
            { text: "It cannot be compared", misconception: "frac_bigger_den" },
          ],
        },
        {
          id: "frac_q3",
          prompt: "What is 1/4 + 2/8?",
          options: [
            { text: "3/12", misconception: "frac_add_across" },
            { text: "3/8", misconception: "frac_add_across" },
            { text: "1/2", correct: true },
          ],
        },
        {
          id: "frac_q4",
          prompt: "Which is the smallest fraction: 1/2, 1/5 or 1/3?",
          options: [
            { text: "1/2", misconception: "frac_bigger_den" },
            { text: "1/3", misconception: "frac_bigger_den" },
            { text: "1/5", correct: true },
            { text: "All three are equal", misconception: "frac_bigger_den" },
          ],
        },
        {
          id: "frac_q5",
          prompt: "A jug has 1/2 L of juice. Asha pours in 1/4 L more. How much juice is in the jug now?",
          options: [
            { text: "2/6 L", misconception: "frac_add_across" },
            { text: "3/4 L", correct: true },
            { text: "2/4 L", misconception: "frac_add_across" },
            { text: "1/6 L", misconception: "frac_add_across" },
          ],
        },
        {
          id: "frac_q6",
          prompt: "Ravi says 1/8 > 1/4 because 8 > 4. What is the best correction?",
          options: [
            { text: "Ravi is right: 8 is bigger than 4", misconception: "frac_bigger_den" },
            { text: "1/4 is bigger, because the whole is shared among fewer people", correct: true },
            { text: "They are equal", misconception: "frac_bigger_den" },
            { text: "1/8 is bigger because 8 is a bigger number", misconception: "frac_bigger_den" },
          ],
        },
      ],
    },

    {
      id: "integers",
      name: "Integers",
      icon: "integer",
      grades: "Class 6-7",
      blurb: {
        en: "Negative numbers and the rules for signs.",
        hi: "Negative numbers aur signs ke rules.",
      },
      misconceptions: ["integer_sign_rules"],
      map: ["Whole-number operations", "Negative numbers = direction", "Distance from zero (absolute value)", "Operations with signs", "Integer word problems"],
      questions: [
        {
          id: "int_q1",
          prompt: "What is 5 - (-3)?",
          options: [
            { text: "8", correct: true },
            { text: "2", misconception: "integer_sign_rules" },
            { text: "-8", misconception: "integer_sign_rules" },
            { text: "-2", misconception: "integer_sign_rules" },
          ],
        },
        {
          id: "int_q2",
          prompt: "What is -7 + 4?",
          options: [
            { text: "-3", correct: true },
            { text: "-11", misconception: "integer_sign_rules" },
            { text: "3", misconception: "integer_sign_rules" },
            { text: "11", misconception: "integer_sign_rules" },
          ],
        },
        {
          id: "int_q3",
          prompt: "Which calculation gives a NEGATIVE answer?",
          options: [
            { text: "3 x (-4)", correct: true },
            { text: "(-3) x (-4)", misconception: "integer_sign_rules" },
            { text: "(-3) - (-4)", misconception: "integer_sign_rules" },
            { text: "(-3) + 4", misconception: "integer_sign_rules" },
          ],
        },
        {
          id: "int_q4",
          prompt: "What is -3 - 4?",
          options: [
            { text: "-7", correct: true },
            { text: "1", misconception: "integer_sign_rules" },
            { text: "-1", misconception: "integer_sign_rules" },
            { text: "7", misconception: "integer_sign_rules" },
          ],
        },
        {
          id: "int_q5",
          prompt: "You are at -2 on a number line and move 5 steps to the right. Where do you land?",
          options: [
            { text: "3", correct: true },
            { text: "-7", misconception: "integer_sign_rules" },
            { text: "7", misconception: "integer_sign_rules" },
            { text: "-3", misconception: "integer_sign_rules" },
          ],
        },
        {
          id: "int_q6",
          prompt: "Which is greater: -8 or -3?",
          options: [
            { text: "-3", correct: true },
            { text: "-8, because 8 > 3", misconception: "integer_sign_rules" },
            { text: "They are equal", misconception: "integer_sign_rules" },
          ],
        },
      ],
    },

    {
      id: "algebra",
      name: "Algebraic expressions",
      icon: "algebra",
      grades: "Class 7-9",
      blurb: {
        en: "Like terms, brackets and minus signs.",
        hi: "Like terms, brackets aur minus signs.",
      },
      misconceptions: ["algebra_unlike_terms", "algebra_minus_distribution"],
      map: ["Arithmetic operations", "Letters as unknowns", "Terms, factors, coefficients", "Like and unlike terms", "Brackets and sign rules"],
      questions: [
        {
          id: "alg_q1",
          prompt: "Simplify 3x + 2.",
          options: [
            { text: "5x", misconception: "algebra_unlike_terms" },
            { text: "5", misconception: "algebra_unlike_terms" },
            { text: "3x + 2", correct: true },
            { text: "6x", misconception: "algebra_unlike_terms" },
          ],
        },
        {
          id: "alg_q2",
          prompt: "Simplify 2x + 3y.",
          options: [
            { text: "5xy", misconception: "algebra_unlike_terms" },
            { text: "5", misconception: "algebra_unlike_terms" },
            { text: "2x + 3y", correct: true },
            { text: "6xy", misconception: "algebra_unlike_terms" },
          ],
        },
        {
          id: "alg_q3",
          prompt: "Expand 3(x + 2).",
          options: [
            { text: "3x + 2", misconception: "algebra_minus_distribution" },
            { text: "3x + 5", misconception: "algebra_minus_distribution" },
            { text: "3x + 6", correct: true },
          ],
        },
        {
          id: "alg_q4",
          prompt: "Simplify -(x - 3).",
          options: [
            { text: "-x - 3", misconception: "algebra_minus_distribution" },
            { text: "-x + 3", correct: true },
            { text: "x - 3", misconception: "algebra_minus_distribution" },
            { text: "x + 3", misconception: "algebra_minus_distribution" },
          ],
        },
        {
          id: "alg_q5",
          prompt: "Expand -2(x - 5).",
          options: [
            { text: "-2x - 10", misconception: "algebra_minus_distribution" },
            { text: "-2x + 10", correct: true },
            { text: "-2x - 5", misconception: "algebra_minus_distribution" },
            { text: "2x - 10", misconception: "algebra_minus_distribution" },
          ],
        },
        {
          id: "alg_q6",
          prompt: "Simplify 5x + 3 + 2x.",
          options: [
            { text: "10x", misconception: "algebra_unlike_terms" },
            { text: "7x + 3", correct: true },
            { text: "7x", misconception: "algebra_unlike_terms" },
          ],
        },
      ],
    },

    {
      id: "ratio",
      name: "Ratio and proportion",
      icon: "ratio",
      grades: "Class 6-8",
      blurb: {
        en: "Equivalent ratios and sharing in a ratio.",
        hi: "Equivalent ratios aur ratio me baantna.",
      },
      misconceptions: ["ratio_additive"],
      map: ["Multiplication & division facts", "Equivalent fractions", "Ratio as multiplicative comparison", "Proportion & unitary method", "Sharing in a given ratio"],
      questions: [
        {
          id: "rat_q1",
          prompt: "Which ratio is equivalent to 2:3?",
          options: [
            { text: "4:6", correct: true },
            { text: "3:4", misconception: "ratio_additive" },
            { text: "4:5", misconception: "ratio_additive" },
            { text: "5:6", misconception: "ratio_additive" },
          ],
        },
        {
          id: "rat_q2",
          prompt: "A recipe uses flour and sugar in the ratio 2:5. If you use 4 cups of flour, how much sugar do you need?",
          options: [
            { text: "10 cups", correct: true },
            { text: "7 cups", misconception: "ratio_additive" },
            { text: "9 cups", misconception: "ratio_additive" },
          ],
        },
        {
          id: "rat_q3",
          prompt: "Ravi says 2:3 is the same as 3:4 because he added 1 to both numbers. Is Ravi right?",
          options: [
            { text: "No. Multiply both parts by the same number instead: 2:3 = 4:6, not 3:4", correct: true },
            { text: "Yes, adding the same number to both keeps the ratio equal", misconception: "ratio_additive" },
            { text: "Yes, because the difference is 1 in both pairs", misconception: "ratio_additive" },
          ],
        },
        {
          id: "rat_q4",
          prompt: "The ratio of boys to girls in a class is 3:4. There are 15 boys. How many girls are there?",
          options: [
            { text: "20", correct: true },
            { text: "16", misconception: "ratio_additive" },
            { text: "18", misconception: "ratio_additive" },
          ],
        },
        {
          id: "rat_q5",
          prompt: "In a school, the ratio of students who passed to those who failed is 4:1. 40 students passed. How many students are there in all?",
          options: [
            { text: "50", correct: true },
            { text: "41", misconception: "ratio_additive" },
            { text: "44", misconception: "ratio_additive" },
            { text: "45", misconception: "ratio_additive" },
          ],
        },
        {
          id: "rat_q6",
          prompt: "Which of these is equal to 5:10?",
          options: [
            { text: "1:2", correct: true },
            { text: "6:11", misconception: "ratio_additive" },
            { text: "10:15", misconception: "ratio_additive" },
            { text: "5:11", misconception: "ratio_additive" },
          ],
        },
      ],
    }
  );
})(typeof window !== "undefined" ? window : globalThis);
