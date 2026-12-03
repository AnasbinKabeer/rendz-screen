export const demoPrograms = [
  {
    id: "demo-1",
    order: 1,
    name: "Qur’an Recitation",
    category: "Junior",
    participantsData: [
      { id: "demo-p1", code: "A1", student: "Amina Hassan", campus: "Main Campus" },
      { id: "demo-p2", code: "A2", student: "Yusuf Kareem", campus: "North Campus" },
      { id: "demo-p3", code: "A3", student: "Maryam Ali", campus: "South Campus" },
    ],
  },
  {
    id: "demo-2",
    order: 2,
    name: "Nasheed",
    category: "Senior",
    participantsData: [
      { id: "demo-p4", code: "B1", student: "Ibrahim Noor", campus: "Main Campus" },
      { id: "demo-p5", code: "B2", student: "Safiya Rahman", campus: "West Campus" },
    ],
  },
  {
    id: "demo-3",
    order: 3,
    name: "Public Speaking",
    category: "Open",
    participantsData: [
      { id: "demo-p6", code: "C1", student: "Omar Farooq", campus: "East Campus" },
      { id: "demo-p7", code: "C2", student: "Aisha Saleem", campus: "Main Campus" },
    ],
  },
];

export const demoResultsByProgramId = {
  "demo-1": [
    { id: "demo-r1", rank: 1, code: "A2", student: "Yusuf Kareem", campus: "North Campus" },
    { id: "demo-r2", rank: 2, code: "A1", student: "Amina Hassan", campus: "Main Campus" },
    { id: "demo-r3", rank: 3, code: "A3", student: "Maryam Ali", campus: "South Campus" },
  ],
  "demo-2": [
    { id: "demo-r4", rank: 1, code: "B2", student: "Safiya Rahman", campus: "West Campus" },
    { id: "demo-r5", rank: 2, code: "B1", student: "Ibrahim Noor", campus: "Main Campus" },
  ],
  "demo-3": [
    { id: "demo-r6", rank: 1, code: "C1", student: "Omar Farooq", campus: "East Campus" },
    { id: "demo-r7", rank: 2, code: "C2", student: "Aisha Saleem", campus: "Main Campus" },
  ],
};
