import 'package:shared_preferences/shared_preferences.dart';
import '../models/task_model.dart';
import '../../domain/entities/task.dart';

abstract class LocalTaskDataSource {
  Future<List<Task>> getAllTasks();
  Future<Task?> getTaskById(String id);
  Future<void> saveTask(Task task);
  Future<void> deleteTask(String id);
  Future<void> clearAllTasks();
}

class LocalTaskDataSourceImpl implements LocalTaskDataSource {
  final SharedPreferences sharedPreferences;

  LocalTaskDataSourceImpl(this.sharedPreferences);

  @override
  Future<List<Task>> getAllTasks() async {
    final tasksJson = sharedPreferences.getStringList('tasks') ?? [];
    return tasksJson.map((taskJson) => Task.fromJson(taskJson)).toList();
  }

  @override
  Future<Task?> getTaskById(String id) async {
    final tasks = await getAllTasks();
    return tasks.firstWhere((task) => task.id == id, orElse: () => null);
  }

  @override
  Future<void> saveTask(Task task) async {
    final tasks = await getAllTasks();
    tasks.removeWhere((t) => t.id == task.id);
    tasks.add(task);
    final tasksJson = tasks.map((task) => task.toJson()).toList();
    await sharedPreferences.setStringList('tasks', tasksJson);
  }

  @override
  Future<void> deleteTask(String id) async {
    final tasks = await getAllTasks();
    tasks.removeWhere((task) => task.id == id);
    final tasksJson = tasks.map((task) => task.toJson()).toList();
    await sharedPreferences.setStringList('tasks', tasksJson);
  }

  @override
  Future<void> clearAllTasks() async {
    await sharedPreferences.remove('tasks');
  }
}
