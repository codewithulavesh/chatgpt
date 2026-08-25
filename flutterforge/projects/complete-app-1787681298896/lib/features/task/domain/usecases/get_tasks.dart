import '../repositories/task_repository.dart';
import '../entities/task.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class GetTasks {
  final TaskRepository repository;

  GetTasks(this.repository);

  Future<List<Task>> call() async {
    return await repository.getAllTasks();
  }
}
