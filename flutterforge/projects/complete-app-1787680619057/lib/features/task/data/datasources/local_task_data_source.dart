import 'package:shared_preferences/shared_preferences.dart';
import '../../domain/entities/task.dart';
import '../../domain/repositories/task_repository.dart';

class LocalTaskDataSource implements TaskRepository {
  final SharedPreferences sharedPreferences;

  LocalTaskDataSource(this.sharedPreferences);

  @override
  Future<List<Task>> getAllTasks() async {
    final tasksJson = sharedPreferences.getStringList('tasks') ?? [];
    return tasksJson.map((task) => Task.fromJson(json.decode(task))).toList();
  }

  @override
  Future<Task> getTaskById(String id) async {
    final tasks = await getAllTasks();
    return tasks.firstWhere((task) => task.id == id);
  }

  @override
  Future<void> saveTask(Task task) async {
    final tasks = await getAllTasks();
    tasks.removeWhere((t) => t.id == task.id);
    tasks.add(task);
    final tasksJson = tasks.map((task) => json.encode(task.toJson())).toList();
    await sharedPreferences.setStringList('tasks', tasksJson);
  }

  @override
  Future<void> deleteTask(String id) async {
    final tasks = await getAllTasks();
    tasks.removeWhere((task) => task.id == id);
    final tasksJson = tasks.map((task) => json.encode(task.toJson())).toList();
    await sharedPreferences.setStringList('tasks', tasksJson);
  }

  @override
  Future<void> clearAllTasks() async {
    await sharedPreferences.remove('tasks');
  }
}
