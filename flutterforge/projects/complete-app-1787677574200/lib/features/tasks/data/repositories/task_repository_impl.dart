import "../../domain/repositories/task_repository.dart";
import "../../domain/entities/task.dart";
import "../datasources/local_task_data_source.dart";

class TaskRepositoryImpl implements TaskRepository {
  final LocalTaskDataSource _localDataSource;

  TaskRepositoryImpl(this._localDataSource);

  @override
  Future<List<Task>> getAllTasks() async {
    return _localDataSource.getAllTasks();
  }

  @override
  Future<Task?> getTaskById(String id) async {
    return _localDataSource.getTaskById(id);
  }

  @override
  Future<void> createTask(Task task) async {
    await _localDataSource.saveTask(task);
  }

  @override
  Future<void> updateTask(Task task) async {
    await _localDataSource.saveTask(task);
  }

  @override
  Future<void> deleteTask(String id) async {
    await _localDataSource.deleteTask(id);
  }
}