import '../../domain/entities/task.dart';
import '../../domain/repositories/task_repository.dart';
import '../datasources/local_task_data_source.dart';

class TaskRepositoryImpl implements TaskRepository {
  final LocalTaskDataSource dataSource;

  TaskRepositoryImpl(this.dataSource);

  @override
  Future<List<Task>> getAllTasks() => dataSource.getAllTasks();

  @override
  Future<Task> getTaskById(String id) => dataSource.getTaskById(id);

  @override
  Future<void> saveTask(Task task) => dataSource.saveTask(task);

  @override
  Future<void> deleteTask(String id) => dataSource.deleteTask(id);

  @override
  Future<void> clearAllTasks() => dataSource.clearAllTasks();
}
