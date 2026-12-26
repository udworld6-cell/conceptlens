/* ConceptLens content: misconceptions (science, part A: force and motion, light). */
(function (root) {
  "use strict";
  var CL = (root.CL = root.CL || {});
  CL.misconceptions = CL.misconceptions || {};

  Object.assign(CL.misconceptions, {
    force_continuous_force: {
      id: "force_continuous_force",
      topic: "force",
      name: "Thinks motion always needs a continuous force",
      why: {
        en: "In daily life, things stop when you stop pushing them: a cycle, a ball, a toy car. Friction hides the real rule. Feet on the ground make no force look impossible, so no force means no motion feels like common sense.",
        hi: "Roz ki zindagi me jab dhakka dena band karte hain to cheez ruk jati hai: cycle, ball, toy car. Friction asli rule chhupa deta hai. Zameen pe friction hamesha hota hai, isliye force nahi to motion nahi common sense lagta hai.",
      },
      triggerWords: ["force", "ruk", "stop", "slows down", "constant", "balanced", "push", "lagatar", "khatam", "fuel", "no force", "without force", "velocity", "speed", "rest", "rukh", "chahiye"],
      fix: {
        title: { en: "No net force means no CHANGE in motion", hi: "Net force zero matlab motion me badlav nahi" },
        minutes: 2,
        steps: {
          en: [
            "Balanced forces add up to zero net force. Zero net force does not mean no motion. It means the velocity does not change.",
            "If an object is at rest with zero net force, it stays at rest. If it is already moving with zero net force, it keeps moving at the same speed in the same direction.",
            "For a moving object to slow down, speed up or turn, an UNBALANCED (net) force is needed. Friction supplies that force in daily life, which is why things stop on the ground.",
            "In space, with no friction and the engines off, a spacecraft keeps going at constant velocity. Force changes motion; force is not needed to keep motion.",
          ],
          hi: [
            "Balanced forces ka total zero net force hota hai. Zero net force ka matlab no motion nahi hai. Iska matlab hai velocity nahi badalti.",
            "Agar object rest me hai aur net force zero hai, to wo rest me hi rahega. Agar wo pehle se chal raha hai aur net force zero hai, to wahi speed, wahi direction me chalta rahega.",
            "Chalte hue object ko dheema, tez ya mudne ke liye UNBALANCED (net) force chahiye. Roz ki zindagi me friction wahi force deta hai, isliye zameen pe cheezein ruk jati hain.",
            "Space me friction nahi hota, to engine band hone ke baad bhi spacecraft constant velocity se chalta rehta hai. Force motion badalta hai; motion banaye rakhne ke liye force nahi chahiye.",
          ],
        },
        example: {
          en: "A ball rolls on a frictionless floor. Once kicked, no horizontal force acts on it, so it keeps rolling at the same speed forever. On a real floor, friction acts backwards, so the ball slows down.",
          hi: "Ek ball frictionless floor pe rolling karti hai. Ek baar kick hone ke baad uspe koi horizontal force nahi lagta, isliye wo hamesha same speed se rolling karti rahegi. Asli floor pe friction peeche ki taraf lagta hai, isliye ball dheemi hoti hai.",
        },
        tip: {
          en: "Say it like this: force causes acceleration, not motion. No net force means speed and direction stay the same.",
          hi: "Aise bolo: force acceleration deta hai, motion nahi. Net force zero matlab speed aur direction wahi rehti hai.",
        },
      },
      recheck: {
        prompt: "A block slides at 3 m/s on a frictionless surface with zero net force. What is its speed after 2 seconds?",
        options: ["0 m/s", "3 m/s", "6 m/s"],
        answer: 1,
        explain: {
          en: "Zero net force means no acceleration, so the velocity stays 3 m/s in the same direction.",
          hi: "Zero net force matlab koi acceleration nahi, isliye velocity wahi 3 m/s same direction me rahegi.",
        },
      },
      map: { weakNode: 3, weakEdge: [2, 3] },
    },

    light_eye_emission: {
      id: "light_eye_emission",
      topic: "light",
      name: "Thinks eyes send out light to see objects",
      why: {
        en: "Looking feels active, like touching something with your sight. We point our eyes at an object and it appears. Cartoons draw light beams coming out of eyes, and we say nazar pad gayi. So eyes as a source of light feels natural.",
        hi: "Dekhna ek active kaam lagta hai, jaise nazar se cheez ko chhu rahe hain. Hum aankh ko object pe point karte hain aur wo dikhne lagta hai. Cartoons me aankhon se rays nikalte dikhte hain. Isliye aankh ko light ka source samajh lena natural lagta hai.",
      },
      triggerWords: ["eyes", "eye", "aankh", "aankhon", "aankhein", "light from our eyes", "send light", "give out light", "emit light", "produce light", "torch", "ray from", "light goes", "light nikalti", "roshni", "nazar", "light falls on", "eye-light", "eye light"],
      fix: {
        title: { en: "Light comes FROM the object TO your eyes", hi: "Light object se aankh me aati hai" },
        minutes: 2,
        steps: {
          en: [
            "Objects are not visible by themselves. They become visible when light from a source (Sun, lamp, torch) falls on them and reflects from them.",
            "That reflected light travels in a straight line into your eyes. The eye detects the light; it does not send any light out.",
            "The path of light is: source, then object, then eye. With no light at all (a completely dark room), nothing reflects, so you cannot see the chair.",
            "Eyes can only adjust to dim light (the pupil opens wider). They cannot create light. Animals like cats also need at least some light from outside.",
          ],
          hi: [
            "Cheezein apne aap dikhti nahi. Jab kisi source (Sooraj, lamp, torch) ki light unpe padti hai aur reflect hoti hai, tab wo dikhti hain.",
            "Wo reflected light seedhi line me aankh me aati hai. Aankh light ko detect karti hai; wo koi light bahar nahi bhejti.",
            "Light ka rasta hai: source, phir object, phir aankh. Agar bilkul light nahi hai (poora andhera kamra), to kuch reflect nahi hoga, isliye chair dikhegi nahi.",
            "Aankhein sirf halki light ke saath adjust hoti hain (pupil chhota-bada hota hai). Wo light nahi bana sakti. Billi jaise janwar ko bhi bahar ki thodi light chahiye.",
          ],
        },
        example: {
          en: "Why can you read this page? Light from the lamp hits the page, the page reflects some light in all directions, and some of it enters your eyes. If you cover the lamp, the page goes dark at once.",
          hi: "Ye page kyun dikhta hai? Lamp ki light page pe padti hai, page har direction me kuch light reflect karta hai, aur usme se kuch aankh me aati hai. Lamp dhak do to page turant dark ho jata hai.",
        },
        tip: {
          en: "Draw the arrow from the light source to the object, then from the object to the eye. The eye is a detector, not a torch.",
          hi: "Arrow source se object tak banao, phir object se eye tak. Aankh ek detector hai, torch nahi.",
        },
      },
      recheck: {
        prompt: "In a fully dark room with no light source, can you see a chair after five minutes?",
        options: [
          "Yes, because eyes produce light after some time",
          "No, because there is no light to reflect from the chair into your eyes",
          "Yes, because eyes send out stronger light in the dark",
        ],
        answer: 1,
        explain: {
          en: "Seeing needs light from the object to enter the eye. With no light at all, nothing reflects, so the chair stays invisible. Eyes only adapt to dim light.",
          hi: "Dekhne ke liye object se light aankh me aani chahiye. Bilkul light na ho to kuch reflect nahi hota, isliye chair dikhti nahi. Aankhein sirf halki light me adjust hoti hain.",
        },
      },
      map: { weakNode: 3, weakEdge: [2, 3] },
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
