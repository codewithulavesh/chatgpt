import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/repositories/task_repository.dart';
import '../../data/datasources/local_task_data_source.dart';
import '../../domain/entities/task.dart';
import 'package:shared_preferences/shared_preferences.dart';

final sharedPreferencesProvider = FutureProvider<SharedPreferences>((ref) async {
  return await SharedPreferences.getInstance();
});

final localTaskDataSourceProvider = FutureProvider.family<LocalTaskDataSource, SharedPreferences>((ref, sharedPreferences) async {
  return LocalTaskDataSourceImpl(sharedPreferences);
});

final taskRepositoryProvider = Provider<TaskRepository>((ref) {
  final localDataSource = ref.watch(localTaskDataSourceProvider);
  return TaskRepositoryImpl(localDataSource);
});
