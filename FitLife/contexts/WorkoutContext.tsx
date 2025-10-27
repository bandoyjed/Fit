import createContextHook from "@nkzw/create-context-hook";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState, useEffect, useMemo, useCallback } from "react";
import { WorkoutSession } from "@/types/workout";

const STORAGE_KEY = "workout-sessions";

export const [WorkoutProvider, useWorkout] = createContextHook(() => {
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);

  const sessionsQuery = useQuery({
    queryKey: ["workout-sessions"],
    queryFn: async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          return parsed.map((s: any) => ({
            ...s,
            startTime: new Date(s.startTime),
            endTime: s.endTime ? new Date(s.endTime) : undefined,
            exercises: s.exercises.map((e: any) => ({
              ...e,
              sets: e.sets.map((set: any) => ({
                ...set,
                completedAt: new Date(set.completedAt),
              })),
            })),
          }));
        }
        return [];
      } catch (error) {
        console.error("Failed to load workout sessions:", error);
        return [];
      }
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (newSessions: WorkoutSession[]) => {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSessions));
      return newSessions;
    },
  });

  const { mutate: saveSessions } = saveMutation;

  useEffect(() => {
    if (sessionsQuery.data) {
      setSessions(sessionsQuery.data);
    }
  }, [sessionsQuery.data]);

  const startWorkout = useCallback((workoutId: string) => {
    const newSession: WorkoutSession = {
      id: Date.now().toString(),
      workoutId,
      startTime: new Date(),
      exercises: [],
    };
    setActiveSession(newSession);
  }, []);

  const completeWorkout = useCallback(() => {
    if (!activeSession) return;

    const completedSession: WorkoutSession = {
      ...activeSession,
      endTime: new Date(),
    };

    const updatedSessions = [...sessions, completedSession];
    setSessions(updatedSessions);
    saveSessions(updatedSessions);
    setActiveSession(null);
  }, [activeSession, sessions, saveSessions]);

  const cancelWorkout = useCallback(() => {
    setActiveSession(null);
  }, []);

  const updateActiveSession = useCallback((session: WorkoutSession) => {
    setActiveSession(session);
  }, []);

  const stats = useMemo(() => {
    const completedSessions = sessions.filter((s) => s.endTime);
    const totalWorkouts = completedSessions.length;
    const totalMinutes = completedSessions.reduce((acc, session) => {
      if (session.endTime) {
        return (
          acc +
          (session.endTime.getTime() - session.startTime.getTime()) / 60000
        );
      }
      return acc;
    }, 0);

    const thisWeekSessions = completedSessions.filter((session) => {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return session.startTime >= weekAgo;
    });

    return {
      totalWorkouts,
      totalMinutes: Math.round(totalMinutes),
      weeklyWorkouts: thisWeekSessions.length,
    };
  }, [sessions]);

  return useMemo(
    () => ({
      sessions,
      activeSession,
      startWorkout,
      completeWorkout,
      cancelWorkout,
      updateActiveSession,
      stats,
      isLoading: sessionsQuery.isLoading,
    }),
    [
      sessions,
      activeSession,
      startWorkout,
      completeWorkout,
      cancelWorkout,
      updateActiveSession,
      stats,
      sessionsQuery.isLoading,
    ]
  );
});
