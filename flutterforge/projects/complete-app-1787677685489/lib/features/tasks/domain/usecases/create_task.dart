import "../repositories/task_repository.dart";
import "../entities/task.dart";

class CreateTask {
  final TaskRepository repository;

  CreateTask(this.repository);

  Future<void> call(Task task) async {
    return repository.createTask(task);
  }
}