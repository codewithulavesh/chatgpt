import '../repositories/workout_repository.dart';
import '../entities/workout.dart';

class GetWorkouts {
  final WorkoutRepository repository;

  GetWorkouts(this.repository);

  Future<List<Workout>> call() async {
    return await repository.getWorkouts();
  }
}