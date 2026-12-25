/* ============================================================
   EDIT THIS FILE TO ADD THINGS TO THE SITE.
   Copy an entry, paste it, change the words. Put pictures in
   the images folder and use the file name here.
   ============================================================ */
window.SITE = {

  /* Cards in the "More work" section. img is optional, and so is link. */
  more: [
    { title: "Emission Testing On The Spot", kind: "Business website, built with AI coding tools",
      browser: "images/emissions-home.webp", link: "https://emissionsonthespot.com/", linkText: "Visit emissionsonthespot.com",
      text: "I built this site from start to finish for a mobile emissions-testing business in Cache Valley, Utah, and it's live today.",
      list: ["Online booking with a calendar of open days", "Map where customers tap their town", "Sign-up for text reminders when a test is due", "Tool that checks if a car needs a test", "English and Spanish versions"],
      shots: [
        { img: "images/emissions-booking.webp", name: "Booking calendar" },
        { img: "images/emissions-map.webp", name: "Service area map" }
      ] },
    { title: "Combination square", kind: "Onshape · part modeling", img: "images/square-1.jpg",
      text: "A machinist's combination square with a sliding head, lock screw and graduated steel rule." },
    { title: "Surfboard assembly", kind: "Onshape · assembly", img: "images/surfboard.jpg",
      text: "A cork core inside an outer shell, with two fin plates and the screws that hold them on." },
    { title: "BYU Themed Entertainment Club", kind: "Engineering team, escape room",
      text: "Helped engineer and build a student-produced escape room." },
    { title: "Video editing", kind: "FAIR Latter-day Saints", stat: "2×",
      text: "Hundreds of vertical shorts that consistently perform at twice the channel average or better, plus restored archival talks for YouTube." }
  ],

  /* Experience, newest first. */
  experience: [
    { role: "Chief of Smooth Operations", org: "Faith Creators Alliance", dates: "Oct 2026 – Present",
      text: "Plan and run creator events end to end, from programs to attendee follow-up, including a February 2027 event. Onboard creators to the FCA web platform and teach video-editing workflows." },
    { role: "Portuguese Teacher", org: "The Church of Jesus Christ of Latter-day Saints", dates: "Aug 2025 – Aug 2026",
      text: "Taught Portuguese to individuals, adapting lessons to each learner's pace and goals." },
    { role: "FSY Youth Counselor", org: "The Church of Jesus Christ of Latter-day Saints", dates: "Summer 2025",
      text: "Led and mentored youth groups in week-long programs across multiple states." },
    { role: "Video Editor & Content Specialist", org: "FAIR Latter-day Saints and Scripture Central", dates: "Aug 2024 – Present",
      text: "Hundreds of shorts at 2× or more the channel average; restore archival talks through a repeatable edit, audio and publishing workflow." },
    { role: "Full-time Missionary", org: "Brazil São Paulo East Mission", dates: "Aug 2022 – Aug 2024",
      text: "Taught and supported families in Portuguese; fluent today." }
  ],

  /* NES parts grid */
  parts: [
    { img: "images/part-housing.jpg", name: "Top housing" },
    { img: "images/part-dpad.jpg", name: "D-pad" },
    { img: "images/part-startselect.jpg", name: "Start/Select button" },
    { img: "images/part-decal.jpg", name: "Decal" },
    { img: "images/part-screw.jpg", name: "Screw, with threads" },
    { img: "images/part-ab.jpg", name: "A/B button" }
  ],

  /* Nerf Jolt changes. at is the spot on the 3D model in millimetres;
     x and y place the dot on the flat picture, for browsers without 3D. */
  joltChanges: [
    { x: 53, y: 5, at: [100, 72, 6], part: "Muzzle and sight", text: "Added a sight for aiming" },
    { x: 38, y: 16, at: [40, 54, 11], part: "Shell, right half", text: "Fewer colors and rounder edges" },
    { x: 17, y: 50, at: [-16, 4, 25], part: "Shell, right half", text: "Rounder lofted grip that fits the palm" },
    { x: 10, y: 72, at: [-43, -57, 20], part: "Base plate", text: "Screws instead of glue, so it can be opened" },
    { x: 14, y: 92, at: [-47, -92, 6], part: "Plunger and priming handle", text: "Narrower priming handle that doesn't dig into your hand" }
  ],

  /* Nerf Jolt process strip, in order */
  process: [
    { img: "images/jolt-original.jpg", title: "The original", text: "Testing the stock Jolt and reading customer reviews.", dark: true },
    { img: "images/jolt-sketch-2.jpg", title: "Thumbnail sketches", text: "Fast ideas for the grip, barrel and priming handle." },
    { img: "images/jolt-sketch-1.jpg", title: "Final concept sketch", text: "Nerf Jolt 2.0, the direction I took into CAD." },
    { img: "images/jolt-sketch-3.jpg", title: "Modeling plan", text: "Which Onshape features build each part: sketch, revolve, extrude." },
    { img: "images/jolt-exploded.jpg", title: "Exploded assembly", text: "Every part modeled and fitted together.", dark: true },
    { img: "images/jolt-side.png", title: "Final design", text: "Rendered in fewer colors with rounder edges.", dark: true }
  ]
};
