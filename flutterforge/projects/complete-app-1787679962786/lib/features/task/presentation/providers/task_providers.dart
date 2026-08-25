import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/repositories/task_repository.dart';
import '../../data/datasources/local_task_data_source.dart';
import '../../data/repositories/task_repository_impl.dart';
import '../../domain/entities/task.dart';

final taskRepositoryProvider = Provider<TaskRepository>((ref) {
  final localDataSource = LocalTaskDataSourceImpl(ref.read(sharedPreferencesProvider));
  return TaskRepositoryImpl(localDataSource);
});

final taskListProvider = FutureProvider<List<Task>>((ref) async {
  final repository = ref.read(taskRepositoryProvider);
  return repository.getAllTasks();
});
