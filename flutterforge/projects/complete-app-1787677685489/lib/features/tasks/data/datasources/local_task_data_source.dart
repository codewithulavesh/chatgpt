import "package:hive_flutter/hive_flutter.dart";
import "../../domain/entities/task.dart";

abstract class LocalTaskDataSource {
  Future<List<Task>> getAllTasks();
  Future<Task?> getTaskById(String id);
  Future<void> saveTask(Task task);
  Future<void> deleteTask(String id);
  Future<void> clearAllTasks();
}

class LocalTaskDataSourceImpl implements LocalTaskDataSource {
  static const String boxName = "tasks";

  Box<Task> get _box => Hive.box<Task>(boxName);

  @override
  Future<List<Task>> getAllTasks() async {
    return _box.values.toList()
      ..sort((a, b) {
        if (a.completed != b.completed) {
          return a.completed ? 1 : -1;
        }
        return b.priority.order.compareTo(a.priority.order);
      });
  }

  @override
  Future<Task?> getTaskById(String id) async {
    try {
      return _box.get(id);
    } catch (e) {
      return null;
    }
  }

  @override
  Future<void> saveTask(Task task) async {
    await _box.put(task.id, task);
  }

  @override
  Future<void> deleteTask(String id) async {
    await _box.delete(id);
  }

  @override
  Future<void> clearAllTasks() async {
    await _box.clear();
  }
}