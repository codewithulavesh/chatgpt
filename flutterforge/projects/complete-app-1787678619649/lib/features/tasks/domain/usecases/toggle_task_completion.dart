import "../repositories/task_repository.dart";
import "../entities/task.dart";

class ToggleTaskCompletion {
  final TaskRepository repository;

  ToggleTaskCompletion(this.repository);

  Future<void> call(String id) async {
    final task = await repository.getTaskById(id);
    if (task != null) {
      await repository.updateTask(task.copyWith(completed: !task.completed));
    }
  }
}