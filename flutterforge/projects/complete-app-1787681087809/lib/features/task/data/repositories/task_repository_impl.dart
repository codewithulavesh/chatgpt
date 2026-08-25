import '../../domain/entities/task.dart';
import '../../domain/repositories/task_repository.dart';
import '../datasources/local_task_data_source.dart';

class TaskRepositoryImpl implements TaskRepository {
  final LocalTaskDataSource dataSource;

  TaskRepositoryImpl(this.dataSource);

  @override
  Future<List<Task>> getAllTasks() async {
    return await dataSource.getAllTasks();
  }

  @override
  Future<Task?> getTaskById(String id) async {
    return await dataSource.getTaskById(id);
  }

  @override
  Future<void> saveTask(Task task) async {
    await dataSource.saveTask(task);
  }

  @override
  Future<void> deleteTask(String id) async {
    await dataSource.deleteTask(id);
  }

  @override
  Future<void> clearAllTasks() async {
    await dataSource.clearAllTasks();
  }
}
