import 'package:equatable/equatable.dart';

class Workout extends Equatable {
  final String id;
  final String name;
  final int caloriesBurned;

  const Workout({required this.id, required this.name, required this.caloriesBurned});

  @override
  List<Object?> get props => [id, name, caloriesBurned];
}