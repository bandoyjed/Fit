import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Dumbbell, TrendingUp, Calendar } from "lucide-react-native";
import Colors from "@/constants/colors";
import { useWorkout } from "@/contexts/WorkoutContext";
import { WORKOUTS } from "@/data/workouts";

export default function HomeScreen() {
  const router = useRouter();
  const { stats, sessions } = useWorkout();

  const recentWorkouts = sessions
    .filter((s) => s.endTime)
    .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())
    .slice(0, 3);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Ready to</Text>
          <Text style={styles.greetingBold}>Get Stronger?</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Dumbbell size={24} color={Colors.light.tint} strokeWidth={2.5} />
            </View>
            <Text style={styles.statValue}>{stats.totalWorkouts}</Text>
            <Text style={styles.statLabel}>Total Workouts</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <TrendingUp size={24} color={Colors.light.tint} strokeWidth={2.5} />
            </View>
            <Text style={styles.statValue}>{stats.weeklyWorkouts}</Text>
            <Text style={styles.statLabel}>This Week</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Calendar size={24} color={Colors.light.tint} strokeWidth={2.5} />
            </View>
            <Text style={styles.statValue}>{stats.totalMinutes}</Text>
            <Text style={styles.statLabel}>Minutes</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Start</Text>
          <View style={styles.quickStartGrid}>
            {WORKOUTS.slice(0, 4).map((workout) => (
              <TouchableOpacity
                key={workout.id}
                style={styles.quickStartCard}
                onPress={() => router.push(`/workout/${workout.id}`)}
                activeOpacity={0.7}
              >
                <View style={styles.quickStartIconBg}>
                  <Dumbbell size={20} color="#FFF" strokeWidth={2.5} />
                </View>
                <Text style={styles.quickStartName} numberOfLines={1}>
                  {workout.name}
                </Text>
                <Text style={styles.quickStartDuration}>{workout.duration} min</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {recentWorkouts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            {recentWorkouts.map((session) => {
              const workout = WORKOUTS.find((w) => w.id === session.workoutId);
              if (!workout) return null;

              const duration = session.endTime
                ? Math.round(
                    (session.endTime.getTime() - session.startTime.getTime()) / 60000
                  )
                : 0;

              return (
                <View key={session.id} style={styles.recentCard}>
                  <View style={styles.recentIconContainer}>
                    <Dumbbell size={20} color={Colors.light.tint} strokeWidth={2.5} />
                  </View>
                  <View style={styles.recentInfo}>
                    <Text style={styles.recentName}>{workout.name}</Text>
                    <Text style={styles.recentDate}>
                      {session.startTime.toLocaleDateString()} · {duration} min
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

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
  greeting: {
    fontSize: 28,
    color: Colors.light.textSecondary,
    fontWeight: "400" as const,
  },
  greetingBold: {
    fontSize: 36,
    color: Colors.light.text,
    fontWeight: "800" as const,
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.light.tint + "15",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: Colors.light.text,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    textAlign: "center",
    fontWeight: "500" as const,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: Colors.light.text,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  quickStartGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 12,
  },
  quickStartCard: {
    width: "48%",
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  quickStartIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.light.tint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  quickStartName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: Colors.light.text,
    marginBottom: 4,
  },
  quickStartDuration: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    fontWeight: "500" as const,
  },
  recentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  recentIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.tint + "15",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  recentInfo: {
    flex: 1,
  },
  recentName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: Colors.light.text,
    marginBottom: 2,
  },
  recentDate: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    fontWeight: "400" as const,
  },
  bottomPadding: {
    height: 20,
  },
});
