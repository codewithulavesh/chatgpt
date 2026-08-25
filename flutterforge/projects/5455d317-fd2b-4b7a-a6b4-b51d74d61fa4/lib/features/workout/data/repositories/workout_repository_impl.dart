import 'package:fitness_app/features/workout/domain/repositories/workout_repository.dart';
import '../datasources/workout_local_data_source.dart';
import '../models/workout_model.dart';

class WorkoutRepositoryImpl implements WorkoutRepository {
  final WorkoutLocalDataSource localDataSource;

  WorkoutRepositoryImpl(this.localDataSource);

  @override
  Future<List<Workout>> getWorkouts() async {
    final workouts = await localDataSource.getWorkouts();
    return workouts;
  }

  @override
  Future<void> addWorkout(Workout workout) async {
    await localDataSource.addWorkout(WorkoutModel(
      id: workout.id,
      name: workout.name,
      caloriesBurned: workout.caloriesBurned,
    ));
  }
}