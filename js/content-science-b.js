/* ConceptLens content: misconceptions (science, part B: electricity, acids and bases). */
(function (root) {
  "use strict";
  var CL = (root.CL = root.CL || {});
  CL.misconceptions = CL.misconceptions || {};

  Object.assign(CL.misconceptions, {
    current_used_up: {
      id: "current_used_up",
      topic: "electricity",
      name: "Thinks current is used up as it flows through a circuit",
      why: {
        en: "A bulb glows, and then the battery runs down, so something is clearly being used. We pay for units of electricity. It feels like the current is the thing getting finished and the bulb takes some of it. A closed loop does not make it obvious that the same charge comes back.",
        hi: "Bulb jalta hai aur phir battery down ho jati hai, to kuch na kuch use ho raha hai. Hum bijli ke units ke paise dete hain. Lagta hai current hi khatam ho raha hai aur bulb usme se kuch le leta hai. Loop band hai, par ye saaf nahi dikhta ki wahi charge wapas aata hai.",
      },
      triggerWords: ["current", "used up", "use", "khatam", "consume", "consumed", "kam ho", "kam hota", "less current", "decreases", "lost", "bulb", "absorb", "finish", "weak", "returns", "wapas", "bachta", "light me", "heat me", "convert"],
      fix: {
        title: { en: "Current is a flow that comes back unchanged", hi: "Current flow hai, jo wapas wahi aata hai" },
        minutes: 2,
        steps: {
          en: [
            "Electric current is the flow of charge around a closed loop. A cell does not create charge; it pushes the charge that is already in the wires.",
            "Charge is conserved. In a simple series circuit the same current flows through every part of the loop: before the bulb, inside the bulb, and back to the cell.",
            "What the bulb uses is ENERGY, not current. Electrical energy changes to light and heat, while the current that leaves the bulb equals the current that entered it.",
            "A cell goes weak because its chemical energy is used up, not because current is used up. More bulbs in series make each one dimmer because the total resistance rises, which lowers the current everywhere in the loop.",
          ],
          hi: [
            "Electric current charge ka flow hai, ek band loop me. Cell charge banata nahi; wo wires me pehle se maujood charge ko dhakka deta hai.",
            "Charge conserve hota hai. Simple series circuit me har jagah same current hota hai: bulb se pehle, bulb ke andar, aur wapas cell tak.",
            "Bulb ENERGY use karta hai, current nahi. Electrical energy light aur heat me badalti hai, par bulb se jo current nikalta hai wo utna hi hota hai jitna andar gaya tha.",
            "Cell isliye weak hoti hai kyunki uski chemical energy khatam hoti hai, current nahi. Series me zyada bulbs se har bulb dheema hota hai kyunki total resistance badh jata hai, jisse poore loop me current kam ho jata hai.",
          ],
        },
        example: {
          en: "A 1 A current enters a bulb. What leaves? The same 1 A. The bulb changes energy: it might give 2 V times 1 A = 2 W of light and heat, but the charge keeps moving around the circuit.",
          hi: "Bulb me 1 A current andar gaya. Bahar kya niklega? Wahi 1 A. Bulb energy badalta hai: jaise 2 V guna 1 A = 2 W light aur heat, par charge circuit me chalta rehta hai.",
        },
        tip: {
          en: "Say: bulbs use energy, not current. A series ammeter reads the same on both sides of a bulb.",
          hi: "Yaad rakho: bulb energy use karta hai, current nahi. Series me bulb ke dono taraf ammeter same reading deta hai.",
        },
      },
      recheck: {
        prompt: "Two identical bulbs are connected in series with one cell. Compare the current in bulb 1 and bulb 2.",
        options: [
          "Bulb 1 gets more current because it comes first",
          "Both get the same current",
          "Bulb 2 gets less current because bulb 1 used some",
        ],
        answer: 1,
        explain: {
          en: "In series there is one path, so the same current flows through both bulbs. The first bulb does not use up any current.",
          hi: "Series me ek hi rasta hota hai, isliye dono bulbs me same current hota hai. Pehla bulb koi current use nahi karta.",
        },
      },
      map: { weakNode: 2, weakEdge: [1, 2] },
    },

    acid_strong_concentrated: {
      id: "acid_strong_concentrated",
      topic: "acids",
      name: "Confuses a strong acid with a concentrated acid",
      why: {
        en: "In everyday English, strong and concentrated both mean there is a lot of it. Strong tea is concentrated tea. Only chemistry separates them: strength is about how completely an acid ionises, concentration is about how much acid is present in a volume of solution.",
        hi: "Roz ki bhasha me strong aur concentrated dono ka matlab hota hai bahut zyada hai. Strong chai concentrated chai hoti hai. Sirf chemistry in dono ko alag karti hai: strength batati hai acid kitna ionise hota hai, concentration batati hai ek volume me kitna acid hai.",
      },
      triggerWords: ["strong", "concentrated", "dilute", "dilution", "weak", "paani", "water", "H+", "ionise", "ions", "pH", "acidity", "strength", "concentration"],
      fix: {
        title: { en: "Strength is about ions; concentration is about amount", hi: "Strength ions se hai, concentration amount se" },
        minutes: 2,
        steps: {
          en: [
            "Strong or weak tells how much an acid ionises (splits to give H+ ions) in water. HCl ionises almost completely, so it is a strong acid. Acetic acid ionises only partly, so it is a weak acid.",
            "Concentrated or dilute tells how much acid is present per litre of solution. Concentrated means a lot of acid; dilute means little acid, with more water.",
            "These are two independent scales. Dilute HCl is still a strong acid (it ionises completely), just with fewer H+ ions per litre than concentrated HCl. Concentrated acetic acid is still a weak acid, just with more acid molecules per litre.",
            "Dilution lowers concentration and raises pH, but it does not change whether the acid is strong or weak. Adding water does not make HCl a weak acid.",
          ],
          hi: [
            "Strong ya weak batata hai ki acid paani me kitna ionise hota hai (H+ ions dene ke liye kitna tootta hai). HCl lagbhag poora ionise hota hai, isliye strong acid hai. Acetic acid sirf thoda ionise hota hai, isliye weak acid hai.",
            "Concentrated ya dilute batata hai ki ek litre solution me kitna acid hai. Concentrated matlab bahut acid; dilute matlab thoda acid, zyada paani.",
            "Ye do alag scales hain. Dilute HCl bhi strong acid hai (wo poora ionise hota hai), bas concentrated HCl se kam H+ ions per litre hain. Concentrated acetic acid bhi weak acid hai, bas usme per litre zyada acid molecules hain.",
            "Dilution se concentration girti hai aur pH thoda badhta hai, par acid strong hai ya weak wo nahi badalta. Paani daalne se HCl weak nahi banta.",
          ],
        },
        example: {
          en: "Compare concentrated and dilute HCl. Both are strong acids. Dilute HCl has a higher pH (less acidic per litre) because it has fewer H+ ions per litre, not because it became weak.",
          hi: "Concentrated aur dilute HCl compare karo. Dono strong acids hain. Dilute HCl ka pH zyada hota hai (per litre kam acidic) kyunki usme per litre kam H+ ions hain, isliye nahi ki wo weak ban gaya.",
        },
        tip: {
          en: "Ask two separate questions: how completely does it ionise (strength), and how much acid per litre (concentration)?",
          hi: "Do alag sawal poocho: ye kitna poora ionise hota hai (strength), aur ek litre me kitna acid hai (concentration)?",
        },
      },
      recheck: {
        prompt: "Dilute hydrochloric acid is placed in a beaker. Which statement is true?",
        options: [
          "It is a weak acid because it is dilute",
          "It is a strong acid, but less concentrated than concentrated HCl",
          "It is neutral because water has been added",
        ],
        answer: 1,
        explain: {
          en: "HCl ionises completely even when diluted, so it stays a strong acid. Dilution lowers concentration and raises pH, but it does not make the acid weak.",
          hi: "HCl dilute hone par bhi poora ionise hota hai, isliye strong acid hi rehta hai. Dilution se concentration girti hai aur pH badhta hai, par acid weak nahi hota.",
        },
      },
      map: { weakNode: 3, weakEdge: [2, 3] },
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
