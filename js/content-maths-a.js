/* ConceptLens content: misconceptions (maths, part A: fractions, integers, ratio). */
(function (root) {
  "use strict";
  var CL = (root.CL = root.CL || {});
  CL.misconceptions = CL.misconceptions || {};

  Object.assign(CL.misconceptions, {
    frac_add_across: {
      id: "frac_add_across",
      topic: "fractions",
      name: "Adds numerators and denominators straight across",
      why: {
        en: "When you add whole numbers, you add number to number. A fraction looks like two numbers stacked together, so adding top to top and bottom to bottom feels like the same rule. Nothing in the way it is written tells you that the bottom number is a label (how many equal parts), not an amount.",
        hi: "Whole numbers me hum number ko number me jodte hain. Fraction do numbers ka stack lagta hai, isliye upar-upar aur neeche-neeche jodna same rule jaisa lagta hai. Likhne me kuch aisa nahi dikhta ki neeche wala number sirf ek label hai (kitne barabar hisse), koi amount nahi.",
      },
      triggerWords: ["add across", "top and bottom", "top to top", "bottom to bottom", "top numbers", "bottom numbers", "added the top", "added the bottom", "add the top", "add the bottom", "numerators and denominators", "add the numerators", "add the denominators", "denominators also get added", "upar upar", "upar wale", "neeche wale", "neeche neeche", "alag alag", "dono ko jod", "dono ko add", "jod diya", "add kar diya", "add karo", "2/5", "3/12"],
      fix: {
        title: { en: "Equal parts first, then add", hi: "Pehle barabar hisse, phir jodna" },
        minutes: 2,
        steps: {
          en: [
            "A fraction only makes sense when both fractions use the SAME size of part. 1/2 and 1/3 are parts of different sizes, so their tops cannot be added directly.",
            "That is why we need a common denominator: cut both into the same size. For 1/2 and 1/3, the smallest common size is sixths.",
            "Rewrite with equal parts: 1/2 = 3/6 and 1/3 = 2/6. Now add only the tops: 3 + 2 = 5 sixths = 5/6.",
            "Keep the bottom number unchanged when you add. The size of each part stays the same; only the number of parts changes.",
          ],
          hi: [
            "Fraction tabhi sense banata hai jab dono fractions me hisse BARABAR size ke hon. 1/2 aur 1/3 ke hisse alag size ke hain, isliye upar wale numbers ko seedha nahi jod sakte.",
            "Isliye common denominator chahiye: dono ko same size me kaat do. 1/2 aur 1/3 ke liye sabse chhota common size hai chhathe hisse (sixths).",
            "Barabar hisso me likho: 1/2 = 3/6 aur 1/3 = 2/6. Ab sirf upar wale jodo: 3 + 2 = 5 chhathe = 5/6.",
            "Jodte time neeche wala number waise hi rehta hai. Har hisse ka size wahi rehta hai, sirf hisso ki ginti badalti hai.",
          ],
        },
        example: {
          en: "Check it: 1/2 + 1/3. Wrong idea: 2/5. Right idea: 3/6 + 2/6 = 5/6. 5/6 is bigger than 1/2 and bigger than 1/3, which makes sense: the total must be bigger than each part.",
          hi: "Check karo: 1/2 + 1/3. Galat idea: 2/5. Sahi idea: 3/6 + 2/6 = 5/6. 5/6, 1/2 se bhi bada hai aur 1/3 se bhi, aur ye sahi lagta hai: total har hisse se bada hona chahiye.",
        },
        tip: {
          en: "Before you add, ask: are the parts the same size? If not, make them the same first. Then add the tops only.",
          hi: "Jodne se pehle poocho: hisse same size ke hain kya? Nahi to pehle unhe same size banao. Phir sirf upar wale jodo.",
        },
      },
      recheck: {
        prompt: "What is 1/4 + 1/2?",
        options: ["2/6", "3/4", "1/6"],
        answer: 1,
        explain: {
          en: "Use fourths: 1/2 = 2/4. Then 1/4 + 2/4 = 3/4. The bottoms stay 4; only the tops are added.",
          hi: "Chauthe hisse use karo: 1/2 = 2/4. Phir 1/4 + 2/4 = 3/4. Neeche 4 hi rehta hai, sirf upar wale jodte hain.",
        },
      },
      map: { weakNode: 3, weakEdge: [2, 3] },
    },

    frac_bigger_den: {
      id: "frac_bigger_den",
      topic: "fractions",
      name: "Thinks a bigger denominator means a bigger fraction",
      why: {
        en: "A bigger number usually means more. The denominator is a big, visible number, and the numerator stays the same, so comparing the bottom numbers feels natural. The idea that more parts makes each part smaller does not show up in the symbols.",
        hi: "Bada number dekh ke lagta hai zyada. Denominator ek bada, dikhne wala number hota hai aur upar wala same rehta hai, isliye neeche wale numbers ko compare karna natural lagta hai. Ye baat ki zyada hisse hone se har hissa chhota ho jata hai, symbols me turant nahi dikhti.",
      },
      triggerWords: ["bigger denominator", "larger denominator", "largest denominator", "biggest denominator", "denominator bada", "bada denominator", "denominator jitna bada", "bada number neeche", "compare the denominators", "bottom number", "neeche wala bada", "bada number hota hai", "bada hota hai", "bada hai", "bigger than", "greater than", "is bigger", "is greater", "bada", "badi", "bade"],
      fix: {
        title: { en: "More friends, smaller slice", hi: "Zyada dost, chhota hissa" },
        minutes: 2,
        steps: {
          en: [
            "Read 1/4 as one cake shared among 4 friends. Each friend gets a bigger piece than if the same cake is shared among 8 friends.",
            "So for unit fractions (numerator 1), a bigger denominator gives a SMALLER fraction: 1/4 > 1/8.",
            "If the numerators are the same, compare denominators in reverse: 3/8 > 3/10, because eighths are bigger pieces than tenths.",
            "If both top and bottom are different, make the denominators the same or convert to decimals before you compare.",
          ],
          hi: [
            "1/4 ko aise padho: ek cake 4 dosto me baanta. Wahi cake 8 dosto me baantne se har dost ko chhota hissa milega.",
            "Isliye unit fractions (upar 1) me bada denominator CHHOTA fraction deta hai: 1/4 > 1/8.",
            "Agar upar wale numbers same hain to denominator ko ulta compare karo: 3/8 > 3/10, kyunki aathwan hissa daswein hisse se bada hota hai.",
            "Agar upar aur neeche dono alag hain to pehle denominator same karo ya decimal me badal ke compare karo.",
          ],
        },
        example: {
          en: "Compare 1/4 and 1/3. Wrong idea: 1/4 is bigger because 4 > 3. Right idea: cut a strip into 4 equal parts and another into 3 equal parts. The third-parts are bigger, so 1/3 > 1/4. On a number line, 1/4 = 0.25 and 1/3 is about 0.33.",
          hi: "1/4 aur 1/3 compare karo. Galat idea: 1/4 bada hai kyunki 4 > 3. Sahi idea: ek patti ko 4 barabar hisso me kato aur doosri ko 3 me. Teen wale hisse bade hote hain, isliye 1/3 > 1/4. Number line pe 1/4 = 0.25 aur 1/3 lagbhag 0.33 hota hai.",
        },
        tip: {
          en: "When the tops are equal, the fraction with the smaller bottom is bigger. Test it with a pizza.",
          hi: "Jab upar wale barabar hon, to jiska neeche chhota ho wahi fraction bada hota hai. Pizza se test karo.",
        },
      },
      recheck: {
        prompt: "Which fraction is greater: 2/5 or 2/8?",
        options: ["2/8", "2/5", "They are equal"],
        answer: 1,
        explain: {
          en: "2/5 > 2/8 because fifths are bigger pieces than eighths. Check: 2/5 = 0.4 and 2/8 = 0.25.",
          hi: "2/5 > 2/8 kyunki panchwan hissa aathwein hisse se bada hota hai. Check karo: 2/5 = 0.4 aur 2/8 = 0.25.",
        },
      },
      map: { weakNode: 4, weakEdge: [2, 4] },
    },

    integer_sign_rules: {
      id: "integer_sign_rules",
      topic: "integers",
      name: "Treats minus as take away and ignores sign rules",
      why: {
        en: "For years, minus meant take away. A negative number puts a second minus in front of the first one, so 5 - (-3) looks like taking away twice. It feels safe to subtract, or to add the sizes and copy the sign of the bigger-looking number. A sign looks like a mark on a number, not a direction.",
        hi: "Saalon tak minus ka matlab hatao tha. Negative number pehle wale minus ke saamne ek aur minus le aata hai, isliye 5 - (-3) do baar hatao jaisa lagta hai. Subtract karna safe lagta hai, ya numbers ko jod ke bade number ka sign laga dena sahi lagta hai. Sign ko direction nahi, sirf number ke aage ka nishaan samajh liya jata hai.",
      },
      triggerWords: ["minus minus", "negative", "sign", "5 - (-3)", "minus lagana", "minus laga", "hata do", "minus ko minus", "add kar do", "add kar diya", "minus hota hai", "minus aayega", "subtract", "(-"],
      fix: {
        title: { en: "Minus is a direction on the number line", hi: "Minus number line pe direction hai" },
        minutes: 2,
        steps: {
          en: [
            "Draw a number line. Positive is to the right, negative is to the left. Subtracting a number means moving in the opposite direction to that number.",
            "So 5 - (-3) means: start at 5, then move 3 steps left of left, which is right. 5 to 6 to 7 to 8. Subtracting a negative is adding: 5 - (-3) = 8.",
            "When adding numbers with different signs, subtract the smaller size from the bigger size and keep the sign of the bigger size: -7 + 4 = -(7 - 4) = -3.",
            "For multiplication and division: same signs give plus, different signs give minus. (-2) x (-5) = +10 and (-2) x 5 = -10.",
          ],
          hi: [
            "Ek number line banao. Positive right me, negative left me. Kisi number ko subtract karna matlab us number ki ulit direction me chalna.",
            "To 5 - (-3) ka matlab: 5 pe shuru karo, phir left ke left me 3 step chalo, matlab right me. 5 se 6, 7, 8. Negative ko subtract karna adding hai: 5 - (-3) = 8.",
            "Alag signs wale numbers jodte time bade size me se chhota size minus karo aur bade size ka sign lagao: -7 + 4 = -(7 - 4) = -3.",
            "Multiply aur divide me: same signs se plus, alag signs se minus. (-2) x (-5) = +10 aur (-2) x 5 = -10.",
          ],
        },
        example: {
          en: "Start at -3 on the number line. Move 4 steps left to do -3 - 4: you land on -7. Now do -3 - (-4): moving left of left means 4 steps right, so you land on +1.",
          hi: "Number line pe -3 pe khade ho. -3 - 4 karne ke liye 4 step left chalo: -7 pe pahunchoge. Ab -3 - (-4) karo: left ke left me chalna matlab 4 step right, to +1 pe pahunchoge.",
        },
        tip: {
          en: "Never guess the sign. Say the rule out loud: minus a negative means move right; same signs multiply to plus.",
          hi: "Sign ka andaza mat lagao. Rule bol ke karo: minus negative matlab right chalo; same signs ka multiply plus hota hai.",
        },
      },
      recheck: {
        prompt: "What is -6 - (-2)?",
        options: ["-8", "-4", "8"],
        answer: 1,
        explain: {
          en: "-6 - (-2) = -6 + 2 = -4. Subtracting -2 is like adding 2: start at -6 and move 2 steps right to -4.",
          hi: "-6 - (-2) = -6 + 2 = -4. -2 ko subtract karna 2 add karne jaisa hai: -6 se 2 step right chalo, -4 pe pahunchoge.",
        },
      },
      map: { weakNode: 3, weakEdge: [2, 3] },
    },

    ratio_additive: {
      id: "ratio_additive",
      topic: "ratio",
      name: "Changes a ratio by adding the same number to both parts",
      why: {
        en: "Fairness says: if you give one more to one side, give one more to the other side too. Adding the same amount keeps the difference the same, and that feels like it keeps things in proportion. Doubling feels like changing the recipe, while adding feels harmless.",
        hi: "Fairness kehta hai: ek side ko ek zyada do to doosri ko bhi ek zyada do. Same number add karne se difference wahi rehta hai, aur wahi proportion me lagta hai. Double karna recipe badalne jaisa lagta hai, add karna harmless lagta hai.",
      },
      triggerWords: ["add", "added", "adding", "dono me", "same number", "add karne se", "add karo", "add kiya", "difference same", "farak same", "difference", "equal hain kyunki", "same ratio", "plus", "+"],
      fix: {
        title: { en: "A ratio grows by multiplying, not by adding", hi: "Ratio multiply karne se badhta hai, add se nahi" },
        minutes: 2,
        steps: {
          en: [
            "A ratio compares quantities by division: 2:3 means 2 parts to 3 parts, and every part has the same size.",
            "If you add 1 to both numbers, 2:3 becomes 3:4. Check: 2/3 is about 0.67 but 3/4 is 0.75, so the ratio changed.",
            "To keep a ratio the same, multiply BOTH parts by the same number: 2:3 = 4:6 = 6:9. Adding the same number works only when both numbers are equal, like 1:1.",
            "For sharing problems: find the value of one part. Boys : girls = 3:4 and 15 boys means 3 parts = 15, so 1 part = 5 and 4 parts = 20 girls.",
          ],
          hi: [
            "Ratio quantities ko divide karke compare karta hai: 2:3 matlab 2 hisse aur 3 hisse, aur har hissa barabar size ka hota hai.",
            "Dono numbers me 1 add karo to 2:3 ban jata hai 3:4. Check karo: 2/3 lagbhag 0.67 hai par 3/4 = 0.75 hai, matlab ratio badal gaya.",
            "Ratio same rakhne ke liye DONO parts ko same number se multiply karo: 2:3 = 4:6 = 6:9. Same number add tabhi chalega jab dono numbers barabar hon, jaise 1:1.",
            "Sharing wale sawal me: ek hisse ki value nikalo. Boys : girls = 3:4 aur 15 boys matlab 3 hisse = 15, to 1 hissa = 5 aur 4 hisse = 20 girls.",
          ],
        },
        example: {
          en: "Is 2:5 equal to 4:7? Add 2 to both: 4:7. Check by dividing: 2/5 = 0.4 but 4/7 is about 0.571. Not equal. Multiply both by 2 instead: 4:10, and 4/10 = 0.4. Equal.",
          hi: "Kya 2:5 aur 4:7 barabar hain? Dono me 2 add karo: 4:7. Divide karke check karo: 2/5 = 0.4 par 4/7 lagbhag 0.571. Barabar nahi. Iske bajaye dono ko 2 se multiply karo: 4:10, aur 4/10 = 0.4. Barabar hai.",
        },
        tip: {
          en: "Check any ratio by cross-multiplying: 2 x 7 = 14 and 5 x 4 = 20. Not equal, so 2:5 is not 4:7.",
          hi: "Kisi bhi ratio ko cross-multiply karke check karo: 2 x 7 = 14 aur 5 x 4 = 20. Barabar nahi, isliye 2:5, 4:7 ke barabar nahi hai.",
        },
      },
      recheck: {
        prompt: "Which ratio is equivalent to 3:4?",
        options: ["4:5", "6:8", "6:7"],
        answer: 1,
        explain: {
          en: "Multiply both parts by 2: 3:4 = 6:8. Adding 1 to both (4:5) changes the ratio.",
          hi: "Dono parts ko 2 se multiply karo: 3:4 = 6:8. Dono me 1 add karne se (4:5) ratio badal jata hai.",
        },
      },
      map: { weakNode: 2, weakEdge: [1, 2] },
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
