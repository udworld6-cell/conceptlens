/* ConceptLens content: misconceptions (maths, part B: algebraic expressions). */
(function (root) {
  "use strict";
  var CL = (root.CL = root.CL || {});
  CL.misconceptions = CL.misconceptions || {};

  Object.assign(CL.misconceptions, {
    algebra_unlike_terms: {
      id: "algebra_unlike_terms",
      topic: "algebra",
      name: "Combines unlike terms as if they were like terms",
      why: {
        en: "In arithmetic, 3 + 2 is always 5. So 3x + 2 looks like 3 + 2 with an x attached. The x feels like a label or a unit, not a number with its own size. Combining everything into one term also makes the answer look finished and tidy.",
        hi: "Arithmetic me 3 + 2 hamesha 5 hota hai. Isliye 3x + 2, 3 + 2 ke aage x jaisa lagta hai. x ko number nahi, ek label ya unit samajh liya jata hai. Sab kuch ek term me jod dene se answer finished aur saaf lagta hai.",
      },
      triggerWords: ["3x + 2", "5x", "5xy", "7xy", "xy", "sabko add", "sabko jod", "add the numbers", "letters together", "x aur y", "numbers ko add", "like normal numbers", "ko add karke", "ek saath", "constant", "add karke", "jod diya", "add kar diya"],
      fix: {
        title: { en: "Only like terms can be added", hi: "Sirf like terms add hote hain" },
        minutes: 2,
        steps: {
          en: [
            "3x means 3 times x, where x is an unknown number. 3x + 2 means three x's plus 2. The 2 has no x, so it cannot join the x group.",
            "Like terms have exactly the same variable part: 3x and 2x are like terms (both have x), but 3x and 2 are not. 2x and 3y are not like terms either.",
            "Add only like terms by adding their coefficients: 3x + 2x = (3 + 2)x = 5x. Leave unlike terms separate: 3x + 2 stays 3x + 2, and 2x + 3y stays 2x + 3y.",
            "Test with a number: if x = 10, then 3x + 2 = 32, but 5x = 50. They are not equal, so 3x + 2 is not 5x.",
          ],
          hi: [
            "3x ka matlab 3 baar x, jahan x ek unknown number hai. 3x + 2 matlab teen x plus 2. 2 ke paas x nahi hai, isliye wo x wale group me nahi ja sakta.",
            "Like terms ka variable part bilkul same hota hai: 3x aur 2x like terms hain (dono me x hai), par 3x aur 2 nahi. 2x aur 3y bhi like terms nahi hain.",
            "Sirf like terms jodo, coefficients (aage wale numbers) jod ke: 3x + 2x = (3 + 2)x = 5x. Unlike terms alag hi rehte hain: 3x + 2 waise hi, aur 2x + 3y waise hi.",
            "Number daal ke test karo: agar x = 10, to 3x + 2 = 32, par 5x = 50. Barabar nahi hain, isliye 3x + 2, 5x nahi hai.",
          ],
        },
        example: {
          en: "Simplify 3x + 2 + 4x. Group the x terms: 3x + 4x = 7x. The 2 has no partner, so the answer is 7x + 2. Check with x = 5: 3(5) + 2 + 4(5) = 37, and 7(5) + 2 = 37. It matches.",
          hi: "3x + 2 + 4x simplify karo. x wale terms group karo: 3x + 4x = 7x. 2 ka koi partner nahi hai, isliye answer 7x + 2. x = 5 rakh ke check karo: 3(5) + 2 + 4(5) = 37, aur 7(5) + 2 = 37. Match ho gaya.",
        },
        tip: {
          en: "Think of x as apples and plain numbers as rupees. 3 apples + 2 apples = 5 apples, but 3 apples + 2 rupees stays separate. It cannot become 5 apples or 5 rupees.",
          hi: "x ko seb samjho aur plain numbers ko rupaye. 3 seb + 2 seb = 5 seb, par 3 seb + 2 rupaye alag hi rehte hain. Wo 5 seb ya 5 rupaye nahi ban sakte.",
        },
      },
      recheck: {
        prompt: "Simplify 2a + 5 + 3a.",
        options: ["10a", "5a + 5", "7a"],
        answer: 1,
        explain: {
          en: "2a + 3a = 5a, and the 5 stays separate: 5a + 5. Check with a = 2: 4 + 5 + 6 = 15 and 5(2) + 5 = 15.",
          hi: "2a + 3a = 5a, aur 5 alag hi rehta hai: 5a + 5. a = 2 rakh ke check karo: 4 + 5 + 6 = 15 aur 5(2) + 5 = 15.",
        },
      },
      map: { weakNode: 3, weakEdge: [2, 3] },
    },

    algebra_minus_distribution: {
      id: "algebra_minus_distribution",
      topic: "algebra",
      name: "Multiplies only the first term, or drops the minus sign",
      why: {
        en: "In 3(x + 2), the 3 sits next to the x, so the eye pairs them. The bracket looks like it is only holding x + 2 together, not like a number that multiplies everything inside. With a minus outside, the minus feels like a mark on the first term instead of -1 times the whole bracket.",
        hi: "3(x + 2) me 3, x ke bilkul paas hai, isliye nazar dono ko jod deti hai. Bracket sirf x + 2 ko pakde hue lagta hai, poore bracket ko multiply karta hua nahi lagta. Bahar minus ho to minus pehle term ka nishaan lagta hai, poore bracket ka -1 nahi.",
      },
      triggerWords: ["3(x + 2)", "3(x+2)", "3x + 2", "3x+2", "-(x", "-2(x", "minus", "bracket", "sirf x", "only the x", "only x term", "constant", "multiply nahi", "multiply hota hai", "minus laga", "minus nahi", "bracket me", "dono pe", "bahar"],
      fix: {
        title: { en: "The number outside touches everything inside", hi: "Bahar wala number andar sab pe lagta hai" },
        minutes: 2,
        steps: {
          en: [
            "A bracket next to a number means multiply. 3(x + 2) = 3 times (x + 2) = 3 times x + 3 times 2.",
            "Draw arrows from the 3 to BOTH terms inside: 3 times x = 3x and 3 times 2 = 6. So 3(x + 2) = 3x + 6. Check with x = 1: 3(1 + 2) = 9 and 3(1) + 6 = 9.",
            "A minus in front of a bracket is a multiplication by -1: -(x - 3) = -1 times x - 1 times (-3) = -x + 3. The sign of EVERY term inside flips.",
            "With a negative number outside: -2(x - 5) = -2 times x + (-2) times (-5) = -2x + 10. Multiply the number first, then use the sign rule.",
          ],
          hi: [
            "Number ke saath bracket ka matlab multiply hai. 3(x + 2) = 3 baar (x + 2) = 3 baar x + 3 baar 2.",
            "3 se ANDAR ke DONO terms pe arrow banao: 3 baar x = 3x aur 3 baar 2 = 6. To 3(x + 2) = 3x + 6. x = 1 rakh ke check karo: 3(1 + 2) = 9 aur 3(1) + 6 = 9.",
            "Bracket ke aage minus ka matlab -1 se multiply hai: -(x - 3) = -1 baar x - 1 baar (-3) = -x + 3. Andar ke HAR term ka sign badalta hai.",
            "Bahar negative number ho to: -2(x - 5) = -2 baar x + (-2) baar (-5) = -2x + 10. Pehle number multiply karo, phir sign rule lagao.",
          ],
        },
        example: {
          en: "Expand -(x - 3). Wrong idea: -x - 3. Right idea: -x + 3. Check with x = 10: -(10 - 3) = -7 and -10 + 3 = -7.",
          hi: "-(x - 3) kholo. Galat idea: -x - 3. Sahi idea: -x + 3. x = 10 rakh ke check karo: -(10 - 3) = -7 aur -10 + 3 = -7.",
        },
        tip: {
          en: "Use arrows from the outside number to every term inside the bracket. If a term has no arrow, you are not done.",
          hi: "Bahar wale number se bracket ke har term pe arrow banao. Jis term pe arrow nahi hai, wahan kaam adhoora hai.",
        },
      },
      recheck: {
        prompt: "Expand -2(x - 4).",
        options: ["-2x - 8", "-2x + 8", "-2x - 4"],
        answer: 1,
        explain: {
          en: "-2(x - 4) = -2 times x + (-2) times (-4) = -2x + 8. Check with x = 6: -2(6 - 4) = -4 and -12 + 8 = -4.",
          hi: "-2(x - 4) = -2 baar x + (-2) baar (-4) = -2x + 8. x = 6 rakh ke check karo: -2(6 - 4) = -4 aur -12 + 8 = -4.",
        },
      },
      map: { weakNode: 4, weakEdge: [2, 4] },
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
