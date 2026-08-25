import 'package:shared_preferences/shared_preferences.dart';
import '../models/task_model.dart';
import '../repositories/task_repository.dart';
import '../../domain/entities/task.dart';

class LocalTaskDataSource implements TaskRepository {
  final SharedPreferences sharedPreferences;

  LocalTaskDataSource(this.sharedPreferences);

  @override
  Future<List<Task>> getTasks() async {
    // Implement fetching tasks from SharedPreferences
  }

  @override
  Future<void> addTask(Task task) async {
    // Implement adding task to SharedPreferences
  }

  @override
  Future<void> updateTask(Task task) async {
    // Implement updating task in SharedPreferences
  }

  @override
  Future<void> deleteTask(String id) async {
    // Implement deleting task from SharedPreferences
  }
}
