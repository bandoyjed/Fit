import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { useRouter, Stack } from "expo-router";
import { useState, useEffect } from "react";
import { Check, X } from "lucide-react-native";
import Colors from "@/constants/colors";
import { useWorkout } from "@/contexts/WorkoutContext";
import { WORKOUTS } from "@/data/workouts";
import { EXERCISES } from "@/data/exercises";
import { CompletedSet, WorkoutSession } from "@/types/workout";

type SetRowProps = {
  setNumber: number;
  completedSet: CompletedSet | undefined;
  defaultReps: number;
  exerciseId: string;
  onCompleteSet: (
    exerciseId: string,
    setNumber: number,
    reps: number,
    weight?: number
  ) => void;
};

function SetRow({
  setNumber,
  completedSet,
  defaultReps,
  exerciseId,
  onCompleteSet,
}: SetRowProps) {
  const [reps, setReps] = useState<string>(
    completedSet?.reps.toString() || defaultReps.toString()
  );
  const [weight, setWeight] = useState<string>(
    completedSet?.weight?.toString() || ""
  );

  return (
    <View style={[styles.setRow, completedSet && styles.setRowCompleted]}>
      <Text style={styles.setNumber}>{setNumber}</Text>

      <TextInput
        style={styles.input}
        value={reps}
        onChangeText={setReps}
        keyboardType="numeric"
        placeholder="Reps"
        placeholderTextColor={Colors.light.textSecondary}
      />

      <TextInput
        style={styles.input}
        value={weight}
        onChangeText={setWeight}
        keyboardType="numeric"
        placeholder="Weight"
        placeholderTextColor={Colors.light.textSecondary}
      />

      <TouchableOpacity
        style={[styles.checkButton, completedSet && styles.checkButtonCompleted]}
        onPress={() =>
          onCompleteSet(
            exerciseId,
            setNumber,
            parseInt(reps) || defaultReps,
            weight ? parseFloat(weight) : undefined
          )
        }
      >
        <Check
          size={20}
          color={completedSet ? "#FFF" : Colors.light.tint}
          strokeWidth={2.5}
        />
      </TouchableOpacity>
    </View>
  );
}

export default function ActiveWorkoutScreen() {
  const router = useRouter();
  const { activeSession, updateActiveSession, completeWorkout, cancelWorkout } =
    useWorkout();
  const [elapsedTime, setElapsedTime] = useState<number>(0);

  useEffect(() => {
    if (!activeSession) {
      router.back();
      return;
    }

    const interval = setInterval(() => {
      const elapsed = Math.floor(
        (Date.now() - activeSession.startTime.getTime()) / 1000
      );
      setElapsedTime(elapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [activeSession, router]);

  if (!activeSession) {
    return null;
  }

  const workout = WORKOUTS.find((w) => w.id === activeSession.workoutId);

  if (!workout) {
    return null;
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleCompleteSet = (
    exerciseId: string,
    setNumber: number,
    reps: number,
    weight?: number
  ) => {
    const updatedSession: WorkoutSession = { ...activeSession };
    let exerciseIndex = updatedSession.exercises.findIndex(
      (e) => e.exerciseId === exerciseId
    );

    if (exerciseIndex === -1) {
      updatedSession.exercises.push({
        exerciseId,
        sets: [],
      });
      exerciseIndex = updatedSession.exercises.length - 1;
    }

    const completedSet: CompletedSet = {
      setNumber,
      reps,
      weight,
      completedAt: new Date(),
    };

    const existingSetIndex = updatedSession.exercises[exerciseIndex].sets.findIndex(
      (s) => s.setNumber === setNumber
    );

    if (existingSetIndex >= 0) {
      updatedSession.exercises[exerciseIndex].sets[existingSetIndex] = completedSet;
    } else {
      updatedSession.exercises[exerciseIndex].sets.push(completedSet);
    }

    updateActiveSession(updatedSession);
  };

  const getCompletedSets = (exerciseId: string) => {
    const exercise = activeSession.exercises.find((e) => e.exerciseId === exerciseId);
    return exercise?.sets || [];
  };

  const handleFinish = () => {
    Alert.alert(
      "Complete Workout",
      "Are you sure you want to finish this workout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Finish",
          style: "default",
          onPress: () => {
            completeWorkout();
            router.replace("/(tabs)");
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    Alert.alert(
      "Cancel Workout",
      "Are you sure you want to cancel this workout? Progress will be lost.",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: () => {
            cancelWorkout();
            router.back();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: workout.name,
          headerLeft: () => (
            <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
              <X size={24} color={Colors.light.text} strokeWidth={2} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity onPress={handleFinish} style={styles.headerButton}>
              <Check size={24} color={Colors.light.success} strokeWidth={2.5} />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.timerContainer}>
        <Text style={styles.timerLabel}>Workout Time</Text>
        <Text style={styles.timerValue}>{formatTime(elapsedTime)}</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {workout.exercises.map((workoutExercise, exerciseIndex) => {
          const exercise = EXERCISES.find((e) => e.id === workoutExercise.exerciseId);
          if (!exercise) return null;

          const completedSets = getCompletedSets(exercise.id);

          return (
            <View key={exerciseIndex} style={styles.exerciseContainer}>
              <View style={styles.exerciseHeader}>
                <View>
                  <Text style={styles.exerciseName}>{exercise.name}</Text>
                  <Text style={styles.exerciseMeta}>
                    {workoutExercise.sets} sets × {workoutExercise.reps} reps •{" "}
                    {workoutExercise.restSeconds}s rest
                  </Text>
                </View>
              </View>

              <View style={styles.setsContainer}>
                {Array.from({ length: workoutExercise.sets }, (_, i) => i + 1).map(
                  (setNumber) => {
                    const completedSet = completedSets.find(
                      (s) => s.setNumber === setNumber
                    );

                    return (
                      <SetRow
                        key={setNumber}
                        setNumber={setNumber}
                        completedSet={completedSet}
                        defaultReps={workoutExercise.reps}
                        exerciseId={exercise.id}
                        onCompleteSet={handleCompleteSet}
                      />
                    );
                  }
                )}
              </View>
            </View>
          );
        })}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  headerButton: {
    padding: 8,
  },
  timerContainer: {
    backgroundColor: Colors.light.tint,
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  timerLabel: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#FFF",
    opacity: 0.9,
    marginBottom: 4,
  },
  timerValue: {
    fontSize: 40,
    fontWeight: "800" as const,
    color: "#FFF",
  },
  scrollView: {
    flex: 1,
  },
  exerciseContainer: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  exerciseHeader: {
    marginBottom: 16,
  },
  exerciseName: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: Colors.light.text,
    marginBottom: 4,
  },
  exerciseMeta: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    fontWeight: "500" as const,
  },
  setsContainer: {
    gap: 12,
  },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  setRowCompleted: {
    backgroundColor: Colors.light.success + "10",
    borderWidth: 1,
    borderColor: Colors.light.success + "30",
  },
  setNumber: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: Colors.light.text,
    width: 24,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.light.background,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: "600" as const,
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  checkButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.tint + "15",
    alignItems: "center",
    justifyContent: "center",
  },
  checkButtonCompleted: {
    backgroundColor: Colors.light.success,
  },
  bottomPadding: {
    height: 40,
  },
});
