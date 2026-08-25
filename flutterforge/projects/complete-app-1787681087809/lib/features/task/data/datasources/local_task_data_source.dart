import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../../domain/entities/task.dart';

class LocalTaskDataSource {
  final SharedPreferences sharedPreferences;

  LocalTaskDataSource(this.sharedPreferences);

  Future<List<Task>> getAllTasks() async {
    final tasksJson = sharedPreferences.getString('tasks') ?? '[]';
    final List<dynamic> tasksList = jsonDecode(tasksJson);
    return tasksList.map((task) => Task.fromJson(task)).toList();
  }

  Future<Task?> getTaskById(String id) async {
    final tasks = await getAllTasks();
    return tasks.firstWhere((task) => task.id == id, orElse: () => null);
  }

  Future<void> saveTask(Task task) async {
    final tasks = await getAllTasks();
    tasks.removeWhere((t) => t.id == task.id);
    tasks.add(task);
    await sharedPreferences.setString('tasks', jsonEncode(tasks));
  }

  Future<void> deleteTask(String id) async {
    final tasks = await getAllTasks();
    tasks.removeWhere((task) => task.id == id);
    await sharedPreferences.setString('tasks', jsonEncode(tasks));
  }

  Future<void> clearAllTasks() async {
    await sharedPreferences.remove('tasks');
  }
}
