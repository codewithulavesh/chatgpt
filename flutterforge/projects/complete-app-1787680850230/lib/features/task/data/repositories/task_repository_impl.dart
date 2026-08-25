import '../../domain/entities/task.dart';
import '../../domain/repositories/task_repository.dart';
import '../datasources/local_task_data_source.dart';

class TaskRepositoryImpl implements TaskRepository {
  final LocalTaskDataSource localDataSource;

  TaskRepositoryImpl(this.localDataSource);

  @override
  Future<List<Task>> getAllTasks() => localDataSource.getAllTasks();

  @override
  Future<Task?> getTaskById(String id) => localDataSource.getTaskById(id);

  @override
  Future<void> saveTask(Task task) => localDataSource.saveTask(task);

  @override
  Future<void> deleteTask(String id) => localDataSource.deleteTask(id);

  @override
  Future<void> clearAllTasks() => localDataSource.clearAllTasks();
}
