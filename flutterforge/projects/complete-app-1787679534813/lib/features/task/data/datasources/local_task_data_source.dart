import 'package:shared_preferences/shared_preferences.dart';
import '../models/task_model.dart';
import '../../domain/entities/task.dart';

class LocalTaskDataSource {
  final SharedPreferences sharedPreferences;

  LocalTaskDataSource(this.sharedPreferences);

  Future<List<Task>> getTasks() async {
    // Implement retrieval logic
  }

  Future<void> addTask(Task task) async {
    // Implement add logic
  }

  Future<void> updateTask(Task task) async {
    // Implement update logic
  }

  Future<void> deleteTask(String id) async {
    // Implement delete logic
  }
}
