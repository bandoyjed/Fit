import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Dumbbell, Clock, TrendingUp } from "lucide-react-native";
import Colors from "@/constants/colors";
import { WORKOUTS } from "@/data/workouts";

export default function WorkoutsScreen() {
  const router = useRouter();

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

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Workout Programs</Text>
          <Text style={styles.subtitle}>Choose your workout and get started</Text>
        </View>

        <View style={styles.workoutsList}>
          {WORKOUTS.map((workout) => (
            <TouchableOpacity
              key={workout.id}
              style={styles.workoutCard}
              onPress={() => router.push(`/workout/${workout.id}` as any)}
              activeOpacity={0.7}
            >
              <View style={styles.workoutHeader}>
                <View style={styles.workoutIconContainer}>
                  <Dumbbell size={28} color="#FFF" strokeWidth={2.5} />
                </View>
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
              </View>

              <Text style={styles.workoutName}>{workout.name}</Text>
              <Text style={styles.workoutDescription} numberOfLines={2}>
                {workout.description}
              </Text>

              <View style={styles.workoutFooter}>
                <View style={styles.workoutMeta}>
                  <Clock size={16} color={Colors.light.textSecondary} strokeWidth={2} />
                  <Text style={styles.workoutMetaText}>{workout.duration} min</Text>
                </View>
                <View style={styles.workoutMeta}>
                  <TrendingUp
                    size={16}
                    color={Colors.light.textSecondary}
                    strokeWidth={2}
                  />
                  <Text style={styles.workoutMetaText}>
                    {workout.exercises.length} exercises
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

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
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "800" as const,
    color: Colors.light.text,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    fontWeight: "400" as const,
  },
  workoutsList: {
    paddingHorizontal: 20,
    gap: 16,
  },
  workoutCard: {
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  workoutHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  workoutIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  difficultyBadge: {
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
    fontSize: 22,
    fontWeight: "700" as const,
    color: Colors.light.text,
    marginBottom: 8,
  },
  workoutDescription: {
    fontSize: 15,
    color: Colors.light.textSecondary,
    lineHeight: 22,
    marginBottom: 16,
  },
  workoutFooter: {
    flexDirection: "row",
    gap: 20,
  },
  workoutMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  workoutMetaText: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    fontWeight: "500" as const,
  },
  bottomPadding: {
    height: 20,
  },
});
