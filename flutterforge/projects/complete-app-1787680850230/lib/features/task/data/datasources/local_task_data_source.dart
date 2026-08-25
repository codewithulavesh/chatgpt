import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../../domain/entities/task.dart';
import '../../domain/repositories/task_repository.dart';

class LocalTaskDataSource implements TaskRepository {
  final SharedPreferences sharedPreferences;

  LocalTaskDataSource(this.sharedPreferences);

  @override
  Future<List<Task>> getAllTasks() async {
    final tasksJson = sharedPreferences.getString('tasks');
    if (tasksJson == null) return [];
    final List<dynamic> tasksList = jsonDecode(tasksJson);
    return tasksList.map((task) => Task.fromJson(task)).toList();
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
    await sharedPreferences.setString('tasks', jsonEncode(tasks));
  }

  @override
  Future<void> deleteTask(String id) async {
    final tasks = await getAllTasks();
    tasks.removeWhere((task) => task.id == id);
    await sharedPreferences.setString('tasks', jsonEncode(tasks));
  }

  @override
  Future<void> clearAllTasks() async {
    await sharedPreferences.remove('tasks');
  }
}
