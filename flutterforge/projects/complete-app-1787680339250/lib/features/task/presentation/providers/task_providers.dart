import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/repositories/task_repository.dart';
import '../../data/repositories/task_repository_impl.dart';
import '../../data/datasources/local_task_data_source.dart';
import 'package:shared_preferences/shared_preferences.dart';

final sharedPreferencesProvider = FutureProvider<SharedPreferences>((ref) async {
  return await SharedPreferences.getInstance();
});

final taskRepositoryProvider = FutureProvider<TaskRepository>((ref) async {
  final sharedPreferences = await ref.watch(sharedPreferencesProvider.future);
  return TaskRepositoryImpl(LocalTaskDataSource(sharedPreferences));
});

final taskListProvider = FutureProvider<List<Task>>((ref) async {
  final repository = await ref.watch(taskRepositoryProvider.future);
  return repository.getAllTasks();
});