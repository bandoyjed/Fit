export type Exercise = {
  id: string;
  name: string;
  muscleGroup: "chest" | "back" | "legs" | "shoulders" | "arms" | "core" | "cardio";
  equipment?: string;
  instructions?: string;
};

export type WorkoutExercise = {
  exerciseId: string;
  sets: number;
  reps: number;
  restSeconds: number;
  weight?: number;
};

export type Workout = {
  id: string;
  name: string;
  description: string;
  duration: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  exercises: WorkoutExercise[];
  imageUrl?: string;
};

export type CompletedSet = {
  setNumber: number;
  reps: number;
  weight?: number;
  completedAt: Date;
};

export type CompletedExercise = {
  exerciseId: string;
  sets: CompletedSet[];
};

export type WorkoutSession = {
  id: string;
  workoutId: string;
  startTime: Date;
  endTime?: Date;
  exercises: CompletedExercise[];
  notes?: string;
};
