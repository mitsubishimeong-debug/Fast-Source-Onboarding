/* Editable settings. Replace placeholders only with official company material. */
window.ECOTEC = window.ECOTEC || {};

ECOTEC.config = {
  company: "ECOTEC DEVICES, INC.",
  storagePrefix: "ecotecPortal.v1.",

  /* id is used in the page address, for example index.html#/schedule */
  sections: [
    { id: "dashboard",     label: "Dashboard",     stage: 1, ready: true,  about: "Training overview and session setup." },
    { id: "schedule",      label: "Schedule",      stage: 2, ready: false, about: "Seven-day schedule and trainer controls." },
    { id: "presentation",  label: "Presentation",  stage: 3, ready: false, about: "16:9 slides, speaker notes and TV presentation." },
    { id: "parts",         label: "iPhone Parts",  stage: 4, ready: false, about: "iPhone 11 to 16 parts familiarization." },
    { id: "activities",    label: "Activities",    stage: 5, ready: false, about: "Games and brainstorming." },
    { id: "exams",         label: "Examinations",  stage: 6, ready: false, about: "Written and practical examination tools." },
    { id: "qualification", label: "Qualification", stage: 7, ready: false, about: "Monitoring, certification and deployment records." }
  ],

  /* PLACEHOLDERS: the official schedule is loaded in Stage 2. */
  days: [1, 2, 3, 4, 5, 6, 7].map(function (n) {
    return { day: n, title: "Official topic not yet provided" };
  }),

  /* null means "not yet provided". Do not guess these values. */
  passing: { written: null, practical: null }
};
