import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/entities/task.dart';
import '../../domain/repositories/task_repository.dart';
import '../data/datasources/local_task_data_source.dart';
import '../data/repositories/task_repository_impl.dart';
import 'package:shared_preferences/shared_preferences.dart';

final sharedPreferencesProvider = FutureProvider<SharedPreferences>((ref) async {
  return await SharedPreferences.getInstance();
});

final taskRepositoryProvider = Provider<TaskRepository>((ref) {
  final sharedPreferences = ref.watch(sharedPreferencesProvider).value;
  return TaskRepositoryImpl(LocalTaskDataSource(sharedPreferences!));
});

final tasksProvider = FutureProvider<List<Task>>((ref) async {
  final repository = ref.watch(taskRepositoryProvider);
  return await repository.getAllTasks();
});
