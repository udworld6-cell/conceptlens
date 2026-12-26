/* ConceptLens - interface strings for English and Hinglish explanations. */
(function (root) {
  "use strict";
  var CL = (root.CL = root.CL || {});

  var STRINGS = {
    en: {
      whyTitle: "Why this wrong idea feels right",
      fixTitle: "2-minute fix-it lesson",
      exampleTitle: "Worked example",
      tipTitle: "Quick tip",
      recheckTitle: "Re-check question",
      recheckNote: "Answer one question to lock in the idea.",
      highlightNote: "These words in your reasoning point to this misconception:",
      noTriggerNote: "No exact trigger words were found in your text, but the diagnosis above still comes from the model reading your reasoning and from your answer choice.",
      yourReasoning: "Your reasoning",
      optionLinkedTo: "Your chosen option is usually linked to:",
      cmapCaption: "Red node and red arrow = the prerequisite that is missing or shaky. First repair it, then the target idea follows.",
      cmapHint: "Scroll sideways to see the whole map.",
      confidence: "Confidence",
      confidenceHelp: "Confidence is the model's probability for this misconception given your reasoning text.",
      diagnosisTitle: "Likely misconception",
      correctTitle: "Correct!",
      correctBody: "Your answer and reasoning match the right idea.",
      yourAnswer: "Your answer",
      correctAnswer: "Correct answer",
      modelRead: "Model read of your reasoning",
      basisBoth: "Your answer choice and the reasoning model agree.",
      basisReasoning: "Your written reasoning points here.",
      basisAnswer: "This comes mainly from your answer choice. The reasoning model is less sure.",
      modelAlso: "Your reasoning leans more towards",
      modelNone: "Model unavailable, so this diagnosis uses the tagged wrong option only.",
      next: "Next question",
      finish: "Finish and see results",
      recheckCorrect: "Correct. The idea is now linked properly.",
      recheckWrong: "Not yet. Read the explanation above once more.",
      explanationLabel: "Explanation",
      weakLink: "Weak link",
      planLabel: "Your plan",
      lessonColon: ": ",
      reviewSummary: "Review",
      langLabel: "Explanation language",
    },
    hi: {
      whyTitle: "Ye galat idea sahi kyun lagta hai",
      fixTitle: "2-minute ka fix-it lesson",
      exampleTitle: "Example",
      tipTitle: "Ek quick tip",
      recheckTitle: "Re-check sawal",
      recheckNote: "Idea pakki karne ke liye ab ek sawal try karo.",
      highlightNote: "Aapki reasoning me ye words is misconception ki taraf ishara karte hain:",
      noTriggerNote: "Aapke text me exact trigger words nahi mile, par upar ki diagnosis phir bhi model ki reading aur aapke answer option pe based hai.",
      yourReasoning: "Aapki reasoning",
      optionLinkedTo: "Aapka chuna hua option usually isse juda hota hai:",
      cmapCaption: "Laal node aur laal arrow = wo prerequisite jo missing ya kamzor hai. Pehle use theek karo, phir target idea samajh aayega.",
      cmapHint: "Poora map dekhne ke liye sideways scroll karo.",
      confidence: "Confidence",
      confidenceHelp: "Confidence = aapki reasoning text pe model ko is misconception ka kitna yakeen hai (probability).",
      diagnosisTitle: "Sambhavit misconception",
      correctTitle: "Sahi jawab!",
      correctBody: "Aapka answer aur reasoning dono sahi idea se match karte hain.",
      yourAnswer: "Aapka answer",
      correctAnswer: "Sahi answer",
      modelRead: "Aapki reasoning pe model ki reading",
      basisBoth: "Aapka option aur reasoning model dono isi taraf ishara karte hain.",
      basisReasoning: "Aapki likhi hui reasoning isi taraf ishara karti hai.",
      basisAnswer: "Ye mainly aapke answer option se pata chalta hai. Reasoning model kam sure hai.",
      modelAlso: "Aapki reasoning zyada jhukti hai",
      modelNone: "Model load nahi hua, isliye ye diagnosis sirf tagged wrong option pe based hai.",
      next: "Agla sawal",
      finish: "Finish karo aur result dekho",
      recheckCorrect: "Sahi! Ab ye idea sahi jagah pe jud gaya.",
      recheckWrong: "Abhi nahi. Upar wali explanation ek baar phir padho.",
      explanationLabel: "Explanation",
      weakLink: "Weak link",
      planLabel: "Aapka plan",
      lessonColon: ": ",
      reviewSummary: "Review",
      langLabel: "Explanation language",
    },
  };

  CL.strings = STRINGS;
  CL.t = function (lang, key) {
    var table = STRINGS[lang] || STRINGS.en;
    if (Object.prototype.hasOwnProperty.call(table, key)) return table[key];
    return STRINGS.en[key] || key;
  };
})(typeof window !== "undefined" ? window : globalThis);
