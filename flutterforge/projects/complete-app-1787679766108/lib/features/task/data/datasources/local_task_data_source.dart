import 'package:shared_preferences/shared_preferences.dart';
import '../../domain/entities/task.dart';
import 'dart:convert';

abstract class LocalTaskDataSource {
  Future<List<Task>> getTasks();
  Future<void> saveTask(Task task);
  Future<void> deleteTask(String id);
}

class LocalTaskDataSourceImpl implements LocalTaskDataSource {
  final SharedPreferences sharedPreferences;

  LocalTaskDataSourceImpl(this.sharedPreferences);

  @override
  Future<List<Task>> getTasks() async {
    final tasksJson = sharedPreferences.getStringList('tasks') ?? [];
    return tasksJson.map((task) => Task.fromJson(json.decode(task))).toList();
  }

  @override
  Future<void> saveTask(Task task) async {
    final tasks = await getTasks();
    tasks.add(task);
    final tasksJson = tasks.map((task) => json.encode(task.toJson())).toList();
    await sharedPreferences.setStringList('tasks', tasksJson);
  }

  @override
  Future<void> deleteTask(String id) async {
    final tasks = await getTasks();
    tasks.removeWhere((task) => task.id == id);
    final tasksJson = tasks.map((task) => json.encode(task.toJson())).toList();
    await sharedPreferences.setStringList('tasks', tasksJson);
  }
}
