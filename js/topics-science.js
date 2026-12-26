/* ConceptLens content: science topics and diagnostic questions. */
(function (root) {
  "use strict";
  var CL = (root.CL = root.CL || {});
  CL.topics = CL.topics || [];

  CL.topics.push(
    {
      id: "force",
      name: "Force and motion",
      icon: "force",
      grades: "Class 8-9",
      blurb: {
        en: "Balanced forces, friction and Newton's first law.",
        hi: "Balanced forces, friction aur Newton ka first law.",
      },
      misconceptions: ["force_continuous_force"],
      map: ["Push and pull (force)", "Speed and direction", "Friction and other forces", "Balanced vs unbalanced forces", "Newton's first law"],
      questions: [
        {
          id: "for_q1",
          prompt: "A ball rolls along a smooth, frictionless floor in a straight line. No force acts on it. What happens to the ball?",
          options: [
            { text: "It keeps moving with the same speed and direction", correct: true },
            { text: "It slows down and stops because no force pushes it", misconception: "force_continuous_force" },
            { text: "It stops at once because no force acts on it", misconception: "force_continuous_force" },
          ],
        },
        {
          id: "for_q2",
          prompt: "A book lies at rest on a table. Which statement is correct?",
          options: [
            { text: "The forces on the book are balanced, so it stays at rest", correct: true },
            { text: "No forces act on the book, because it is at rest", misconception: "force_continuous_force" },
            { text: "If the book were already sliding on a frictionless table, it would slow down and stop", misconception: "force_continuous_force" },
            { text: "Balanced forces always mean the object is at rest", misconception: "force_continuous_force" },
          ],
        },
        {
          id: "for_q3",
          prompt: "A rocket in deep space switches off its engines. What happens next?",
          options: [
            { text: "It keeps moving at the same velocity", correct: true },
            { text: "It slows down and stops because no force pushes it", misconception: "force_continuous_force" },
            { text: "It stops immediately because the engines are off", misconception: "force_continuous_force" },
          ],
        },
        {
          id: "for_q4",
          prompt: "Why does a cycle slow down when you stop pedalling on a normal road?",
          options: [
            { text: "Friction acts opposite to the motion, so the cycle slows down", correct: true },
            { text: "Because a force is needed to keep it moving, and the push has stopped", misconception: "force_continuous_force" },
            { text: "Because no forces act on the cycle once you stop pedalling", misconception: "force_continuous_force" },
            { text: "Because the force of the pedals gets used up", misconception: "force_continuous_force" },
          ],
        },
        {
          id: "for_q5",
          prompt: "A block moves at 2 m/s in a straight line with zero net force. What is its speed 5 seconds later?",
          options: [
            { text: "2 m/s", correct: true },
            { text: "0 m/s, because zero net force means no motion", misconception: "force_continuous_force" },
            { text: "Less than 2 m/s, because it slows down without a force", misconception: "force_continuous_force" },
          ],
        },
        {
          id: "for_q6",
          prompt: "A book is pushed with 5 N while friction acts on it with 5 N. The book is already sliding at 1 m/s. What happens?",
          options: [
            { text: "It keeps sliding at 1 m/s", correct: true },
            { text: "It stops at once because the forces balance", misconception: "force_continuous_force" },
            { text: "It slows down and stops because the net force is zero", misconception: "force_continuous_force" },
            { text: "It needs a bigger push to keep moving at 1 m/s", misconception: "force_continuous_force" },
          ],
        },
      ],
    },

    {
      id: "light",
      name: "Light",
      icon: "light",
      grades: "Class 6-8",
      blurb: {
        en: "How light travels and how we see.",
        hi: "Light kaise chalti hai aur hum kaise dekhte hain.",
      },
      misconceptions: ["light_eye_emission"],
      map: ["Light sources", "Light travels in straight lines", "Reflection from objects", "Light enters the eye, we see", "Shadows and images"],
      questions: [
        {
          id: "lig_q1",
          prompt: "Why can you see this page?",
          options: [
            { text: "Light from a lamp or the Sun reflects off the page and enters your eyes", correct: true },
            { text: "Your eyes send light to the page and it reflects back", misconception: "light_eye_emission" },
            { text: "Your eyes make the page bright by shining light on it", misconception: "light_eye_emission" },
          ],
        },
        {
          id: "lig_q2",
          prompt: "In a completely dark room with no light source at all, can you see a chair after a few minutes?",
          options: [
            { text: "No, because there is no light to reflect from the chair into your eyes", correct: true },
            { text: "Yes, because our eyes give out light", misconception: "light_eye_emission" },
            { text: "Yes, because our eyes adjust and start sending light", misconception: "light_eye_emission" },
            { text: "Yes, after some time the eyes produce light", misconception: "light_eye_emission" },
          ],
        },
        {
          id: "lig_q3",
          prompt: "We see the Moon at night because...",
          options: [
            { text: "Sunlight reflects from the Moon and enters our eyes", correct: true },
            { text: "Light from our eyes reaches the Moon and comes back", misconception: "light_eye_emission" },
            { text: "Our eyes shine light on the Moon at night", misconception: "light_eye_emission" },
          ],
        },
        {
          id: "lig_q4",
          prompt: "Which statement is correct?",
          options: [
            { text: "We see an object only when light from it enters our eyes", correct: true },
            { text: "We see an object when light from our eyes falls on it", misconception: "light_eye_emission" },
            { text: "Our eyes send light out and the object sends it back", misconception: "light_eye_emission" },
          ],
        },
        {
          id: "lig_q5",
          prompt: "A cat sees a mouse in a dark room because of a tiny lamp. Which path does the light take?",
          options: [
            { text: "lamp, then mouse, then cat's eyes", correct: true },
            { text: "cat's eyes, then mouse", misconception: "light_eye_emission" },
            { text: "cat's eyes, then mouse, then lamp", misconception: "light_eye_emission" },
          ],
        },
        {
          id: "lig_q6",
          prompt: "Why can't we see a mirror in a completely dark room?",
          options: [
            { text: "A mirror only reflects light. With no light, there is nothing to reflect", correct: true },
            { text: "Because our eyes cannot send light to the mirror in the dark", misconception: "light_eye_emission" },
            { text: "Because the mirror absorbs the light from our eyes", misconception: "light_eye_emission" },
          ],
        },
      ],
    },

    {
      id: "electricity",
      name: "Electricity",
      icon: "electricity",
      grades: "Class 8-10",
      blurb: {
        en: "Current in a circuit and energy transfer.",
        hi: "Circuit me current aur energy ka transfer.",
      },
      misconceptions: ["current_used_up"],
      map: ["Cell and closed circuit", "Current = flow of charge", "Charge is conserved in a loop", "Energy transfer in a bulb", "Current in series and parallel"],
      questions: [
        {
          id: "ele_q1",
          prompt: "A bulb is connected to a cell with wires. Compare the current in the wire near the positive terminal with the current near the negative terminal.",
          options: [
            { text: "They are the same", correct: true },
            { text: "The current near the negative terminal is smaller because the bulb used some", misconception: "current_used_up" },
            { text: "The current after the bulb is less than the current before the bulb", misconception: "current_used_up" },
            { text: "The current near the negative terminal is zero", misconception: "current_used_up" },
          ],
        },
        {
          id: "ele_q2",
          prompt: "Two identical bulbs are connected in series with one cell. Compare the current through the two bulbs.",
          options: [
            { text: "The current is the same in both bulbs", correct: true },
            { text: "The first bulb gets more current because it is nearer the cell", misconception: "current_used_up" },
            { text: "The second bulb gets more current", misconception: "current_used_up" },
            { text: "The second bulb gets no current because the first bulb used it all", misconception: "current_used_up" },
          ],
        },
        {
          id: "ele_q3",
          prompt: "Why does a bulb glow in a circuit?",
          options: [
            { text: "Electrical energy changes to light and heat; the current is not used up", correct: true },
            { text: "The bulb uses up the current to make light", misconception: "current_used_up" },
            { text: "The bulb consumes electrons from the current", misconception: "current_used_up" },
            { text: "The current decreases as the bulb glows", misconception: "current_used_up" },
          ],
        },
        {
          id: "ele_q4",
          prompt: "In a series circuit, as you go around the loop, what happens to the current?",
          options: [
            { text: "It is the same at every point", correct: true },
            { text: "It keeps decreasing as it passes each component", misconception: "current_used_up" },
            { text: "It decreases after each bulb and becomes zero at the end", misconception: "current_used_up" },
            { text: "It increases near the cell and decreases after the first bulb", misconception: "current_used_up" },
          ],
        },
        {
          id: "ele_q5",
          prompt: "Why does a cell become weak after being used for a long time?",
          options: [
            { text: "Its chemical energy is used up, but the current in the circuit is not used up", correct: true },
            { text: "The current inside the cell gets used up", misconception: "current_used_up" },
            { text: "The bulb consumes the current and the electrons", misconception: "current_used_up" },
          ],
        },
        {
          id: "ele_q6",
          prompt: "A current of 1 A enters a bulb. What current leaves the bulb?",
          options: [
            { text: "1 A", correct: true },
            { text: "Less than 1 A, because the bulb used some current", misconception: "current_used_up" },
            { text: "0 A, because the current changes into light", misconception: "current_used_up" },
          ],
        },
      ],
    },

    {
      id: "acids",
      name: "Acids and bases",
      icon: "acids",
      grades: "Class 7-10",
      blurb: {
        en: "Strength, concentration and ions.",
        hi: "Strength, concentration aur ions.",
      },
      misconceptions: ["acid_strong_concentrated"],
      map: ["Acids and bases", "Ionisation in water (H+ ions)", "Strong vs weak acid", "Concentration and dilution", "pH scale and uses"],
      questions: [
        {
          id: "aci_q1",
          prompt: "Hydrochloric acid (HCl) is added to a lot of water. What is the resulting solution?",
          options: [
            { text: "A strong acid that is dilute (less concentrated)", correct: true },
            { text: "A weak acid, because water has been added", misconception: "acid_strong_concentrated" },
            { text: "A weak acid, because there is more water than acid", misconception: "acid_strong_concentrated" },
            { text: "A strong acid only when it is concentrated", misconception: "acid_strong_concentrated" },
          ],
        },
        {
          id: "aci_q2",
          prompt: "Which statement about a dilute solution of a strong acid is correct?",
          options: [
            { text: "It is still a strong acid, but has fewer H+ ions per litre than the concentrated solution", correct: true },
            { text: "It is a weak acid because it has been diluted", misconception: "acid_strong_concentrated" },
            { text: "Its strength decreases when water is added", misconception: "acid_strong_concentrated" },
            { text: "It is both weak and concentrated", misconception: "acid_strong_concentrated" },
          ],
        },
        {
          id: "aci_q3",
          prompt: "Acetic acid (CH3COOH) is called a weak acid because...",
          options: [
            { text: "it ionises only partially in water", correct: true },
            { text: "it is always dilute in water", misconception: "acid_strong_concentrated" },
            { text: "it has less acid, so its strength is less", misconception: "acid_strong_concentrated" },
            { text: "it becomes strong when it is concentrated", misconception: "acid_strong_concentrated" },
          ],
        },
        {
          id: "aci_q4",
          prompt: "You have dilute HCl and concentrated HCl. Both are strong acids. Which is correct about the dilute one?",
          options: [
            { text: "It has a higher pH (less acidic per litre), but it is still a strong acid", correct: true },
            { text: "It has a higher pH because it has become a weak acid", misconception: "acid_strong_concentrated" },
            { text: "It has pH 7 because dilution makes it neutral", misconception: "acid_strong_concentrated" },
          ],
        },
        {
          id: "aci_q5",
          prompt: "A concentrated solution of acetic acid is...",
          options: [
            { text: "concentrated but still a weak acid, because it ionises only partly", correct: true },
            { text: "strong, because it is concentrated", misconception: "acid_strong_concentrated" },
            { text: "strong and concentrated", misconception: "acid_strong_concentrated" },
            { text: "dilute and weak", misconception: "acid_strong_concentrated" },
          ],
        },
        {
          id: "aci_q6",
          prompt: "Which statement is correct?",
          options: [
            { text: "Strength is how fully an acid ionises; concentration is how much acid is in a given volume", correct: true },
            { text: "A strong acid means a concentrated acid", misconception: "acid_strong_concentrated" },
            { text: "Diluting an acid makes it a weak acid", misconception: "acid_strong_concentrated" },
            { text: "A weak acid can never be concentrated", misconception: "acid_strong_concentrated" },
          ],
        },
      ],
    }
  );
})(typeof window !== "undefined" ? window : globalThis);
