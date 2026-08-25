import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:fitness_app/core/widgets/loading_widget.dart';
import 'package:fitness_app/core/widgets/error_widget.dart';
import '../providers/workout_provider.dart';

class WorkoutScreen extends ConsumerWidget {
  const WorkoutScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final workoutsAsync = ref.watch(workoutProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Workout Log')),
      body: workoutsAsync.when(
        data: (workouts) => ListView.builder(
          itemCount: workouts.length,
          itemBuilder: (context, index) {
            final workout = workouts[index];
            return ListTile(
              title: Text(workout.name),
              subtitle: Text('Calories Burned: ${workout.caloriesBurned}'),
            );
          },
        ),
        loading: () => const LoadingWidget(),
        error: (error, stack) => ErrorWidget(message: error.toString()),
      ),
    );
  }
}