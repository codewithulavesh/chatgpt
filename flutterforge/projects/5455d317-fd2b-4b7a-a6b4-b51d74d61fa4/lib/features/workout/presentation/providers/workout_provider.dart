import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:fitness_app/features/workout/domain/usecases/get_workouts.dart';
import '../repositories/workout_repository.dart';

final workoutProvider = StateNotifierProvider<WorkoutNotifier, AsyncValue<List<Workout>>>((ref) {
  final repository = ref.watch(workoutRepositoryProvider);
  return WorkoutNotifier(GetWorkouts(repository));
});

class WorkoutNotifier extends StateNotifier<AsyncValue<List<Workout>>> {
  final GetWorkouts getWorkouts;

  WorkoutNotifier(this.getWorkouts) : super(const AsyncValue.loading()) {
    _fetchWorkouts();
  }

  Future<void> _fetchWorkouts() async {
    try {
      final workouts = await getWorkouts();
      state = AsyncValue.data(workouts);
    } catch (e) {
      state = AsyncValue.error(e);
    }
  }
}