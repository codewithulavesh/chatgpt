import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/usecases/get_tasks.dart';
import '../../domain/usecases/create_task.dart';
import '../../domain/usecases/update_task.dart';
import '../../domain/usecases/delete_task.dart';
import '../../data/repositories/task_repository_impl.dart';
import '../../data/datasources/local_task_data_source.dart';
import 'package:shared_preferences/shared_preferences.dart';

final sharedPreferencesProvider = FutureProvider<SharedPreferences>((ref) async {
  return await SharedPreferences.getInstance();
});

final taskRepositoryProvider = Provider<TaskRepository>((ref) {
  final sharedPreferences = ref.watch(sharedPreferencesProvider).value;
  return TaskRepositoryImpl(LocalTaskDataSource(sharedPreferences!));
});

final getTasksProvider = FutureProvider<List<Task>>((ref) {
  final repository = ref.watch(taskRepositoryProvider);
  return GetTasks(repository).call();
});

final createTaskProvider = Provider<CreateTask>((ref) {
  final repository = ref.watch(taskRepositoryProvider);
  return CreateTask(repository);
});

final updateTaskProvider = Provider<UpdateTask>((ref) {
  final repository = ref.watch(taskRepositoryProvider);
  return UpdateTask(repository);
});

final deleteTaskProvider = Provider<DeleteTask>((ref) {
  final repository = ref.watch(taskRepositoryProvider);
  return DeleteTask(repository);
});
