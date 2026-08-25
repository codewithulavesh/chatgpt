import 'package:shared_preferences/shared_preferences.dart';
import '../../domain/repositories/task_repository.dart';
import '../../domain/entities/task.dart';
import '../datasources/local_task_data_source.dart';

class TaskRepositoryImpl implements TaskRepository {
  final LocalTaskDataSource localDataSource;

  TaskRepositoryImpl(this.localDataSource);

  @override
  Future<List<Task>> getTasks() async {
    return await localDataSource.getTasks();
  }

  @override
  Future<void> addTask(Task task) async {
    await localDataSource.addTask(task);
  }

  @override
  Future<void> updateTask(Task task) async {
    await localDataSource.updateTask(task);
  }

  @override
  Future<void> deleteTask(String id) async {
    await localDataSource.deleteTask(id);
  }
}
