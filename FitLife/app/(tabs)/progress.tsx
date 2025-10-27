import { StyleSheet, Text, View, ScrollView } from "react-native";
import { Activity, TrendingUp, Award, Calendar } from "lucide-react-native";
import Colors from "@/constants/colors";
import { useWorkout } from "@/contexts/WorkoutContext";
import { WORKOUTS } from "@/data/workouts";

export default function ProgressScreen() {
  const { stats, sessions } = useWorkout();

  const completedSessions = sessions.filter((s) => s.endTime);

  const workoutCounts = completedSessions.reduce((acc, session) => {
    acc[session.workoutId] = (acc[session.workoutId] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topWorkouts = Object.entries(workoutCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date;
  });

  const dailyWorkouts = last7Days.map((date) => {
    const count = completedSessions.filter((session) => {
      const sessionDate = new Date(session.startTime);
      return sessionDate.toDateString() === date.toDateString();
    }).length;
    return { date, count };
  });

  const maxCount = Math.max(...dailyWorkouts.map((d) => d.count), 1);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Your Progress</Text>
          <Text style={styles.subtitle}>Track your fitness journey</Text>
        </View>

        <View style={styles.mainStats}>
          <View style={styles.mainStatCard}>
            <View style={styles.mainStatIconContainer}>
              <Activity size={32} color="#FFF" strokeWidth={2.5} />
            </View>
            <Text style={styles.mainStatValue}>{stats.totalWorkouts}</Text>
            <Text style={styles.mainStatLabel}>Total Workouts</Text>
          </View>

          <View style={styles.mainStatCard}>
            <View style={styles.mainStatIconContainer}>
              <TrendingUp size={32} color="#FFF" strokeWidth={2.5} />
            </View>
            <Text style={styles.mainStatValue}>{stats.weeklyWorkouts}</Text>
            <Text style={styles.mainStatLabel}>This Week</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Calendar size={20} color={Colors.light.text} strokeWidth={2.5} />
            <Text style={styles.sectionTitle}>Last 7 Days</Text>
          </View>
          <View style={styles.chartCard}>
            <View style={styles.chart}>
              {dailyWorkouts.map((day, index) => (
                <View key={index} style={styles.chartBar}>
                  <View style={styles.barContainer}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${(day.count / maxCount) * 100}%`,
                          backgroundColor:
                            day.count > 0 ? Colors.light.tint : Colors.light.border,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.chartLabel}>
                    {day.date.toLocaleDateString("en", { weekday: "short" })[0]}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Award size={20} color={Colors.light.text} strokeWidth={2.5} />
            <Text style={styles.sectionTitle}>Top Workouts</Text>
          </View>
          {topWorkouts.length > 0 ? (
            topWorkouts.map(([workoutId, count], index) => {
              const workout = WORKOUTS.find((w) => w.id === workoutId);
              if (!workout) return null;

              return (
                <View key={workoutId} style={styles.topWorkoutCard}>
                  <View style={styles.topWorkoutRank}>
                    <Text style={styles.topWorkoutRankText}>{index + 1}</Text>
                  </View>
                  <View style={styles.topWorkoutInfo}>
                    <Text style={styles.topWorkoutName}>{workout.name}</Text>
                    <Text style={styles.topWorkoutCount}>
                      {count} {count === 1 ? "workout" : "workouts"}
                    </Text>
                  </View>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>
                Complete your first workout to see stats!
              </Text>
            </View>
          )}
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
  mainStats: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 32,
  },
  mainStatCard: {
    flex: 1,
    backgroundColor: Colors.light.tint,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    shadowColor: Colors.light.tint,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 4,
  },
  mainStatIconContainer: {
    marginBottom: 12,
  },
  mainStatValue: {
    fontSize: 36,
    fontWeight: "800" as const,
    color: "#FFF",
    marginBottom: 4,
  },
  mainStatLabel: {
    fontSize: 14,
    color: "#FFF",
    opacity: 0.9,
    fontWeight: "600" as const,
    textAlign: "center",
  },
  section: {
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: Colors.light.text,
  },
  chartCard: {
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  chart: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 120,
  },
  chartBar: {
    flex: 1,
    alignItems: "center",
    gap: 8,
  },
  barContainer: {
    flex: 1,
    width: 24,
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  bar: {
    width: "100%",
    borderRadius: 12,
    minHeight: 4,
  },
  chartLabel: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: Colors.light.textSecondary,
  },
  topWorkoutCard: {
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
  topWorkoutRank: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.tint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  topWorkoutRankText: {
    fontSize: 18,
    fontWeight: "800" as const,
    color: "#FFF",
  },
  topWorkoutInfo: {
    flex: 1,
  },
  topWorkoutName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: Colors.light.text,
    marginBottom: 2,
  },
  topWorkoutCount: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    fontWeight: "400" as const,
  },
  emptyState: {
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyStateText: {
    fontSize: 15,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  bottomPadding: {
    height: 20,
  },
});
