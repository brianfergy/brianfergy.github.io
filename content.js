/* ============================================================
   EVERYTHING ON THE SITE COMES FROM THIS FILE.
   To add something new: copy an existing entry, paste it, and
   change the text. Put new pictures in the "images" folder and
   use the file name here. Save, then upload (see README.md).
   ============================================================ */

window.SITE = {
  name: "Brian Ferguson",
  tagline: "Mechanical engineering student at BYU. I model products down to the screw threads, build with student engineering teams, and edit video on the side.",
  school: "Brigham Young University · B.S. Mechanical Engineering · Expected Fall 2028",
  email: "Brian.fergy@icloud.com",
  linkedin: "",            // paste your LinkedIn URL here, e.g. "https://www.linkedin.com/in/yourname"
  resumeUrl: "https://docs.google.com/document/d/1eYZxa0PSRAmWLleFz4Qx0eoL1ji2gImmcFWtoRYGBm4/edit?usp=sharing",
  lastUpdated: "Nov 2026", // change this whenever you update the site
  heroImage: "images/nes-exploded.jpg",
  heroCaption: "NES controller, exploded assembly. Every part modeled from scratch in Onshape.",

  /* ---------- ENGINEERING PROJECTS ----------
     The first project is shown large as the featured case study. */
  projects: [
    {
      title: "NES controller, reverse-engineered",
      date: "Fall 2026",
      tools: ["Onshape", "Assemblies", "Engineering drawings", "Rendering"],
      summary: "I rebuilt a Nintendo NES controller in CAD working only from engineering drawings, then documented it the way a manufacturer would.",
      points: [
        "Modeled every part myself: the two-piece housing with screw bosses, D-pad, buttons, rubber contact membranes, faceplate, fasteners, cable and connector.",
        "Put it together as a full assembly with an exploded view and a section view that checks fastener engagement and circuit-board clearance.",
        "Made BYU-standard drawings with section and detail views, tolerances and a revision block, then rendered the finished controller in several finishes."
      ],
      images: [
        { src: "images/nes-render.jpg", caption: "Final render" },
        { src: "images/nes-exploded.jpg", caption: "Exploded assembly" },
        { src: "images/nes-section.jpg", caption: "Section view through a screw boss" },
        { src: "images/nes-xray.jpg", caption: "Transparent view of internal parts" },
        { src: "images/nes-housing.jpg", caption: "Lower housing with bosses and button guides" },
        { src: "images/nes-dpad.jpg", caption: "D-pad" },
        { src: "images/nes-membrane.jpg", caption: "Start/Select rubber membrane" },
        { src: "images/nes-screw.jpg", caption: "Modeled fastener with threads" },
        { src: "images/nes-blue.jpg", caption: "Finish study: blue" },
        { src: "images/nes-copper.jpg", caption: "Finish study: copper" },
        { src: "images/drawing-assembly.jpg", caption: "Drawing: Start/Select subassembly" }
      ],
      files: [
        { label: "Start/Select subassembly drawing (PDF)", href: "images/drawing-assembly.pdf" },
        { label: "Start/Select button drawing (PDF)", href: "images/drawing-button.pdf" }
      ]
    },
    {
      title: "Taylorsville Utah Temple model",
      date: "Fall 2026",
      tools: ["Brick-built design", "Architectural modeling"],
      summary: "An original brick-built model of the Taylorsville Utah Temple that I designed myself, turning its spire, roofs and windows into standard building elements.",
      images: [
        { src: "images/temple-1.jpg", caption: "Front three-quarter view" },
        { src: "images/temple-2.jpg", caption: "Side view" }
      ]
    },
    {
      title: "Combination square",
      date: "Fall 2026",
      tools: ["Onshape", "Part modeling", "Rendering"],
      summary: "A machinist's combination square with a sliding head, lock screw and graduated steel rule.",
      images: [
        { src: "images/square-1.jpg", caption: "Head locked on the rule" },
        { src: "images/square-2.jpg", caption: "Reverse side" }
      ]
    }
  ],

  /* ---------- CLUBS AND TEAMS ---------- */
  teams: [
    {
      title: "BYU Aeronautics Club",
      role: "Aircraft build team",
      text: "Building aircraft with a student engineering team.",
      images: []   // add photos like: { src: "images/plane-1.jpg", caption: "Wing assembly" }
    },
    {
      title: "BYU Themed Entertainment Club",
      role: "Engineering team, escape room",
      text: "Helped engineer and build a student-produced escape room.",
      images: []
    }
  ],

  /* ---------- CREATIVE WORK ---------- */
  creative: [
    {
      title: "Video editing",
      text: "Hundreds of vertical shorts for FAIR Latter-day Saints that consistently perform at twice the channel average or better, plus restored archival talks for YouTube.",
      tools: ["Premiere Pro", "Adobe Podcast", "Photoshop"],
      images: [],
      link: { label: "", href: "" }   // e.g. { label: "Watch on YouTube", href: "https://youtube.com/..." }
    },
    {
      title: "3D art",
      text: "Character and scene modeling in Blender and Maya.",
      tools: ["Blender", "Maya"],
      images: []
    },
    {
      title: "Music production",
      text: "Writing and producing my own music.",
      tools: [],
      images: []
    }
  ],

  /* ---------- EXPERIENCE (newest first) ---------- */
  experience: [
    { role: "Chief of Smooth Operations", org: "Faith Creators Alliance", dates: "Oct 2026 – Present",
      text: "Run operations for a small nonprofit creator program: teach video-editing workflows and plan community events." },
    { role: "Portuguese Teacher", org: "The Church of Jesus Christ of Latter-day Saints", dates: "Aug 2025 – Aug 2026",
      text: "Taught Portuguese to individuals, adapting lessons to each learner's pace and goals." },
    { role: "FSY Youth Counselor", org: "The Church of Jesus Christ of Latter-day Saints", dates: "Summer 2025",
      text: "Led and mentored youth groups in week-long programs across multiple states." },
    { role: "Video Editor & Content Specialist", org: "FAIR Latter-day Saints (previously Scripture Central)", dates: "Aug 2024 – Present",
      text: "Hundreds of shorts at 2x+ the channel average; restore archival talks through a repeatable edit, audio and publishing workflow." },
    { role: "Full-time Missionary", org: "Brazil São Paulo East Mission", dates: "Aug 2022 – Aug 2024",
      text: "Taught and supported families in Portuguese; fluent today." }
  ]
};
