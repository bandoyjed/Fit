import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { Clock, TrendingUp, Dumbbell, Play } from "lucide-react-native";
import Colors from "@/constants/colors";
import { WORKOUTS } from "@/data/workouts";
import { EXERCISES } from "@/data/exercises";
import { useWorkout } from "@/contexts/WorkoutContext";

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { startWorkout } = useWorkout();

  const workout = WORKOUTS.find((w) => w.id === id);

  if (!workout) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: true, title: "Workout" }} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Workout not found</Text>
        </View>
      </View>
    );
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return Colors.light.success;
      case "intermediate":
        return Colors.light.warning;
      case "advanced":
        return Colors.light.error;
      default:
        return Colors.light.textSecondary;
    }
  };

  const handleStartWorkout = () => {
    startWorkout(workout.id);
    router.push("/workout/active");
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerTransparent: true,
          headerTintColor: Colors.light.text,
        }}
      />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.heroContainer}>
          <View style={styles.heroContent}>
            <View
              style={[
                styles.difficultyBadge,
                { backgroundColor: getDifficultyColor(workout.difficulty) + "20" },
              ]}
            >
              <Text
                style={[
                  styles.difficultyText,
                  { color: getDifficultyColor(workout.difficulty) },
                ]}
              >
                {workout.difficulty.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.workoutName}>{workout.name}</Text>
            <Text style={styles.workoutDescription}>{workout.description}</Text>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Clock size={20} color={Colors.light.text} strokeWidth={2} />
                <Text style={styles.statText}>{workout.duration} min</Text>
              </View>
              <View style={styles.statItem}>
                <TrendingUp size={20} color={Colors.light.text} strokeWidth={2} />
                <Text style={styles.statText}>{workout.exercises.length} exercises</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.exercisesSection}>
          <Text style={styles.sectionTitle}>Exercises</Text>
          {workout.exercises.map((workoutExercise, index) => {
            const exercise = EXERCISES.find((e) => e.id === workoutExercise.exerciseId);
            if (!exercise) return null;

            return (
              <View key={index} style={styles.exerciseCard}>
                <View style={styles.exerciseNumber}>
                  <Text style={styles.exerciseNumberText}>{index + 1}</Text>
                </View>
                <View style={styles.exerciseInfo}>
                  <Text style={styles.exerciseName}>{exercise.name}</Text>
                  <View style={styles.exerciseMeta}>
                    <Text style={styles.exerciseMetaText}>
                      {workoutExercise.sets} sets × {workoutExercise.reps} reps
                    </Text>
                    <Text style={styles.exerciseMetaSeparator}>•</Text>
                    <Text style={styles.exerciseMetaText}>
                      {workoutExercise.restSeconds}s rest
                    </Text>
                  </View>
                  {exercise.equipment && (
                    <Text style={styles.exerciseEquipment}>{exercise.equipment}</Text>
                  )}
                </View>
                <View style={styles.exerciseIconContainer}>
                  <Dumbbell size={20} color={Colors.light.tint} strokeWidth={2} />
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.startButton}
          onPress={handleStartWorkout}
          activeOpacity={0.8}
        >
          <Play size={24} color="#FFF" fill="#FFF" strokeWidth={2} />
          <Text style={styles.startButtonText}>Start Workout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollView: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    fontSize: 16,
    color: Colors.light.textSecondary,
  },
  heroContainer: {
    paddingTop: 100,
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  heroContent: {
    gap: 12,
  },
  difficultyBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: "700" as const,
    letterSpacing: 0.5,
  },
  workoutName: {
    fontSize: 36,
    fontWeight: "800" as const,
    color: Colors.light.text,
  },
  workoutDescription: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    lineHeight: 24,
  },
  statsRow: {
    flexDirection: "row",
    gap: 24,
    marginTop: 8,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statText: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: Colors.light.text,
  },
  exercisesSection: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: Colors.light.text,
    marginBottom: 16,
  },
  exerciseCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  exerciseNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.tint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  exerciseNumberText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#FFF",
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: Colors.light.text,
    marginBottom: 4,
  },
  exerciseMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  exerciseMetaText: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    fontWeight: "500" as const,
  },
  exerciseMetaSeparator: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  exerciseEquipment: {
    fontSize: 13,
    color: Colors.light.tint,
    fontWeight: "500" as const,
  },
  exerciseIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.tint + "15",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  bottomPadding: {
    height: 100,
  },
  footer: {
    backgroundColor: Colors.light.cardBackground,
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  startButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.light.tint,
    borderRadius: 16,
    paddingVertical: 18,
    gap: 12,
    shadowColor: Colors.light.tint,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 4,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#FFF",
  },
});
