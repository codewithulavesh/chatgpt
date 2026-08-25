import 'package:fitness_app/features/workout/domain/entities/workout.dart';

class WorkoutModel extends Workout {
  WorkoutModel({required String id, required String name, required int caloriesBurned}) : super(id: id, name: name, caloriesBurned: caloriesBurned);

  factory WorkoutModel.fromJson(Map<String, dynamic> json) {
    return WorkoutModel(
      id: json['id'],
      name: json['name'],
      caloriesBurned: json['caloriesBurned'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'caloriesBurned': caloriesBurned,
    };
  }
}