import 'package:shared_preferences/shared_preferences.dart';
import '../models/workout_model.dart';

class WorkoutLocalDataSource {
  final SharedPreferences sharedPreferences;

  WorkoutLocalDataSource(this.sharedPreferences);

  Future<List<WorkoutModel>> getWorkouts() async {
    // Implementation for fetching workouts from local storage
  }

  Future<void> addWorkout(WorkoutModel workout) async {
    // Implementation for adding a workout to local storage
  }
}