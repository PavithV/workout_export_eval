export const MUSCLES = {
  chest: 'Brust',
  back: 'Rücken',
  shoulders: 'Schultern',
  biceps: 'Bizeps',
  triceps: 'Trizeps',
  core: 'Rumpf',
  quads: 'Quadrizeps',
  hamstrings: 'Beinbeuger',
  glutes: 'Gesäß',
  calves: 'Waden',
} as const;

export type Muscle = keyof typeof MUSCLES;

/**
 * external: das Gewicht ist die Last. bodyweight: der Körper zählt mit, sein Gewicht fehlt im Export.
 * assisted: das Gewicht ist Hilfe, keine Last.
 */
export type LoadType = 'external' | 'bodyweight' | 'assisted';

export interface MuscleTargets {
  primary: Muscle[];
  secondary: Muscle[];
}

export interface ExerciseInfo {
  load: LoadType;
  /** undefined, wenn der Katalog die Übung nicht kennt. */
  muscles: MuscleTargets | undefined;
}

type Entry = [names: string[], load: 'external' | 'bodyweight', primary: Muscle[], secondary?: Muscle[]];

/** Hevy-Namen ohne das Gerät in Klammern, Englisch und Deutsch. */
export const CATALOG: Entry[] = [
  // Brust
  [['Bench Press', 'Bankdrücken', 'Chest Press', 'Brustpresse', 'Iso-Lateral Chest Press', 'Bench Press - Wide Grip', 'Floor Press'], 'external', ['chest'], ['triceps', 'shoulders']],
  [['Incline Bench Press', 'Incline Chest Press', 'Schrägbankdrücken', 'Schrägbankpresse'], 'external', ['chest'], ['shoulders', 'triceps']],
  [['Decline Bench Press', 'Decline Chest Press', 'Negativ-Bankdrücken', 'Negatives Bankdrücken'], 'external', ['chest'], ['triceps', 'shoulders']],
  [['Bench Press - Close Grip', 'Enges Bankdrücken', 'Bankdrücken - Enger Griff'], 'external', ['triceps'], ['chest', 'shoulders']],
  [['Chest Fly', 'Incline Chest Fly', 'Decline Chest Fly', 'Butterfly', 'Cable Fly Crossovers', 'Low Cable Fly Crossovers', 'Seated Chest Flys', 'Fliegende', 'Brust-Fly', 'Kabelzug-Crossover'], 'external', ['chest'], ['shoulders']],
  [['Push Up', 'Incline Push Ups', 'Decline Push Up', 'Liegestütz', 'Liegestütze'], 'bodyweight', ['chest'], ['triceps', 'shoulders']],
  [['Chest Dip', 'Brust-Dip'], 'bodyweight', ['chest'], ['triceps', 'shoulders']],
  [['Pullover', 'Überzüge'], 'external', ['chest'], ['back', 'triceps']],
  // An Maschine und Kabel ziehen die Arme gegen den Widerstand nach unten, wie beim Latziehen
  [['Pullover (Machine)', 'Pullover (Cable)', 'Überzüge (Maschine)', 'Überzüge (Kabelzug)'], 'external', ['back'], ['chest', 'triceps']],

  // Rücken
  [['Lat Pulldown', 'Latzug', 'Latziehen', 'Reverse Grip Lat Pulldown', 'Lat Pulldown - Close Grip', 'Single Arm Lat Pulldown', 'Iso-Lateral High Row'], 'external', ['back'], ['biceps']],
  [['Straight Arm Lat Pulldown', 'Rope Straight Arm Pulldown', 'Latziehen mit gestreckten Armen'], 'external', ['back'], []],
  [['Pull Up', 'Chin Up', 'Wide Pull Up', 'Neutral Grip Pull Up', 'Klimmzug', 'Klimmzüge'], 'bodyweight', ['back'], ['biceps']],
  [['Inverted Row', 'Umgekehrtes Rudern'], 'bodyweight', ['back'], ['biceps', 'shoulders']],
  [
    ['Bent Over Row', 'Pendlay Row', 'Dumbbell Row', 'Seated Row', 'Seated Cable Row', 'Seated Cable Row - V Grip', 'Seated Cable Row - Bar Grip', 'Seated Cable Row - Bar Wide Grip', 'T Bar Row', 'Iso-Lateral Row', 'Iso-Lateral Low Row', 'Chest Supported Incline Row', 'Single Arm Cable Row', 'Meadows Rows', 'Landmine Row', 'Rudern', 'Vorgebeugtes Rudern', 'Sitzendes Rudern', 'Rudern sitzend', 'T-Bar-Rudern'],
    'external', ['back'], ['biceps', 'shoulders'],
  ],
  [['Shrug', 'Schulterheben', 'Shrugs'], 'external', ['back'], []],
  [['Back Extension', 'Superman', 'Hyperextension', 'Rückenstrecker'], 'bodyweight', ['back'], ['glutes', 'hamstrings']],
  [['Deadlift', 'Rack Pull', 'Kreuzheben'], 'external', ['back', 'glutes'], ['hamstrings', 'quads']],

  // Schultern
  [['Overhead Press', 'Seated Overhead Press', 'Shoulder Press', 'Seated Shoulder Press', 'Standing Military Press', 'Arnold Press', 'Push Press', 'Schulterdrücken', 'Überkopfdrücken', 'Sitzendes Schulterdrücken', 'Arnold-Drücken'], 'external', ['shoulders'], ['triceps']],
  [['Lateral Raise', 'Seated Lateral Raise', 'Single Arm Lateral Raise', 'Seitheben', 'Front Raise', 'Plate Front Raise', 'Frontheben'], 'external', ['shoulders'], []],
  [['Rear Delt Reverse Fly', 'Chest Supported Reverse Fly', 'Face Pull', 'Band Pullaparts', 'Reverse Fly', 'Reverse Butterfly', 'Butterfly Reverse'], 'external', ['shoulders'], ['back']],
  [['Upright Row', 'Aufrechtes Rudern'], 'external', ['shoulders'], ['back', 'biceps']],
  [['Handstand Push Up', 'Pike Pushup', 'Handstand-Liegestütz'], 'bodyweight', ['shoulders'], ['triceps']],

  // Arme
  [
    ['Bicep Curl', 'EZ Bar Biceps Curl', 'Hammer Curl', 'Preacher Curl', 'Concentration Curl', 'Spider Curl', 'Drag Curl', 'Seated Incline Curl', 'Seated Incline Hammer Curl', 'Cross Body Hammer Curl', 'Single Arm Curl', 'Rope Cable Curl', 'Behind the Back Curl', 'Reverse Curl', 'Waiter Curl', 'Zottman Curl', 'Bizepscurl', 'Bizeps-Curl', 'Bizepscurls', 'Hammercurl', 'Hammer-Curl', 'Scottcurl', 'Scott-Curl', 'Konzentrationscurl'],
    'external', ['biceps'], [],
  ],
  [
    ['Triceps Pushdown', 'Triceps Rope Pushdown', 'Single Arm Triceps Pushdown', 'Triceps Extension', 'Single Arm Tricep Extension', 'Overhead Triceps Extension', 'Skullcrusher', 'Triceps Kickback', 'Trizepsdrücken', 'Trizeps-Pushdown', 'Trizepsstrecken', 'Trizepsstreckung', 'Trizeps-Kickback'],
    'external', ['triceps'], [],
  ],
  [['JM Press', 'Seated Dip Machine', 'Dip-Maschine sitzend'], 'external', ['triceps'], ['chest', 'shoulders']],
  [['Triceps Dip', 'Bench Dip', 'Ring Dips', 'Trizeps-Dip', 'Dips', 'Push Up - Close Grip', 'Diamond Push Up'], 'bodyweight', ['triceps'], ['chest', 'shoulders']],

  // Rumpf
  [
    ['Crunch', 'Cable Crunch', 'Oblique Crunch', 'Bicycle Crunch', 'Bicycle Crunch Raised Legs', 'Reverse Crunch', 'Decline Crunch', 'Sit Up', 'Leg Raise Parallel Bars', 'Knee Raise Parallel Bars', 'Hanging Leg Raise', 'Hanging Knee Raise', 'Lying Leg Raise', 'Lying Knee Raise', 'Russian Twist', 'Plank', 'Side Plank', 'Ab Wheel', 'Dead Bug', 'Hollow Rock', 'V Up', 'Toes to Bar', 'Mountain Climber', 'Flutter Kicks', 'Side Bend', 'Bauchpresse', 'Beinheben', 'Beinheben hängend', 'Unterarmstütz', 'Seitstütz', 'Seitlicher Unterarmstütz'],
    'bodyweight', ['core'], [],
  ],
  [['Torso Rotation', 'Cable Twist', 'Cable Core Palloff Press', 'Rumpfrotation'], 'external', ['core'], []],

  // Beine
  [['Squat', 'Front Squat', 'Zercher Squat', 'Pause Squat', 'Goblet Squat', 'Hack Squat', 'Pendulum Squat', 'Belt Squat', 'Box Squat', 'Kniebeuge', 'Kniebeugen', 'Frontkniebeuge', 'Hackenschmidt-Kniebeuge'], 'external', ['quads'], ['glutes']],
  [['Leg Press', 'Leg Press Horizontal', 'Single Leg Press', 'Beinpresse', 'Beinpresse horizontal'], 'external', ['quads'], ['glutes']],
  [['Lunge', 'Walking Lunge', 'Reverse Lunge', 'Bulgarian Split Squat', 'Split Squat', 'Step Up', 'Dumbbell Step Up', 'Ausfallschritt', 'Ausfallschritte', 'Bulgarische Kniebeuge', 'Bulgarischer Split Squat'], 'external', ['quads'], ['glutes']],
  [['Pistol Squat', 'Jump Squat', 'Wall Sit', 'Box Jump', 'Wandsitz'], 'bodyweight', ['quads'], ['glutes']],
  [['Leg Extension', 'Single Leg Extensions', 'Beinstrecker', 'Beinstrecken'], 'external', ['quads'], []],
  [['Lying Leg Curl', 'Seated Leg Curl', 'Standing Leg Curls', 'Leg Curl', 'Beinbeuger', 'Beinbeugen', 'Beinbeuger liegend', 'Beinbeuger sitzend', 'Liegender Beinbeuger', 'Sitzender Beinbeuger'], 'external', ['hamstrings'], []],
  [['Nordic Hamstrings Curls', 'Glute Ham Raise', 'Nordic Curl'], 'bodyweight', ['hamstrings'], ['glutes']],
  [['Romanian Deadlift', 'Single Leg Romanian Deadlift', 'Straight Leg Deadlift', 'Good Morning', 'Rumänisches Kreuzheben', 'Kreuzheben mit gestreckten Beinen'], 'external', ['hamstrings', 'glutes'], ['back']],
  [['Sumo Deadlift', 'Sumo-Kreuzheben'], 'external', ['glutes'], ['quads', 'hamstrings', 'back']],
  [['Hip Thrust', 'Cable Pull Through', 'Kettlebell Swing', 'Glute Bridge', 'Single Leg Glute Bridge', 'Glute Kickback', 'Glute Kickback on Floor', 'Rear Kick', 'Standing Cable Glute Kickbacks', 'Hüftstoß', 'Beckenheben'], 'external', ['glutes'], ['hamstrings']],
  [['Hip Abduction', 'Hüftabduktion', 'Abduktoren'], 'external', ['glutes'], []],
  // Adduktoren gehören zu keiner der zehn Gruppen
  [['Hip Adduction', 'Hüftadduktion', 'Adduktoren'], 'external', [], []],
  [['Standing Calf Raise', 'Seated Calf Raise', 'Calf Press', 'Calf Extension', 'Single Leg Standing Calf Raise', 'Single Leg Calf Raise', 'Wadenheben', 'Wadenheben stehend', 'Wadenheben sitzend', 'Stehendes Wadenheben', 'Sitzendes Wadenheben'], 'external', ['calves'], []],

  // Cardio trainiert hier bewusst keinen Muskel
  [
    ['Running', 'Treadmill', 'Walking', 'Hiking', 'Cycling', 'Spinning', 'Air Bike', 'Elliptical Trainer', 'Rowing Machine', 'Stair Machine', 'Stair Machine Steps', 'Stair Machine Floors', 'Swimming', 'Jump Rope', 'HIIT', 'Skiing', 'Laufen', 'Laufband', 'Gehen', 'Wandern', 'Radfahren', 'Crosstrainer', 'Rudergerät', 'Treppensteiger', 'Schwimmen', 'Seilspringen'],
    'bodyweight', [], [],
  ],
];

const byName = new Map(
  CATALOG.flatMap(([names, load, primary, secondary = []]) =>
    names.map((name) => [name.toLowerCase(), { load, muscles: { primary, secondary } }] as const),
  ),
);

/** Sucht erst den vollen Namen, dann den ohne Gerät: "Bench Press (Barbell)" findet "Bench Press". */
export function describeExercise(name: string): ExerciseInfo {
  const full = name.trim().toLowerCase();
  const [, base = full, equipment = ''] = /^(.*?)\s*\(([^()]*)\)$/.exec(full) ?? [];
  const entry = byName.get(full) ?? byName.get(base);
  if (/assist|unterstützt/.test(equipment)) return { load: 'assisted', muscles: entry?.muscles };
  if (!entry) return { load: 'external', muscles: undefined };
  // Crunch an der Maschine oder am Kabel: dort ist das Gewicht die Last.
  const usesStack = /machine|cable|maschine|kabel/.test(equipment);
  return { load: usesStack ? 'external' : entry.load, muscles: entry.muscles };
}
