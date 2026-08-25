import "package:flutter_riverpod/flutter_riverpod.dart";

import "../../data/datasources/local_task_data_source.dart";
import "../../data/repositories/task_repository_impl.dart";
import "../../domain/repositories/task_repository.dart";
import "../../domain/usecases/create_task.dart";
import "../../domain/usecases/delete_task.dart";
import "../../domain/usecases/get_tasks.dart";
import "../../domain/usecases/toggle_task_completion.dart";
import "../../domain/usecases/update_task.dart";
import "../../domain/entities/task.dart";

final localTaskDataSourceProvider = Provider<LocalTaskDataSource>((ref) {
  return LocalTaskDataSourceImpl();
});

final taskRepositoryProvider = Provider<TaskRepository>((ref) {
  return TaskRepositoryImpl(ref.watch(localTaskDataSourceProvider));
});

final getTasksProvider = Provider<GetTasks>((ref) {
  return GetTasks(ref.watch(taskRepositoryProvider));
});

final createTaskProvider = Provider<CreateTask>((ref) {
  return CreateTask(ref.watch(taskRepositoryProvider));
});

final updateTaskProvider = Provider<UpdateTask>((ref) {
  return UpdateTask(ref.watch(taskRepositoryProvider));
});

final deleteTaskProvider = Provider<DeleteTask>((ref) {
  return DeleteTask(ref.watch(taskRepositoryProvider));
});

final toggleTaskCompletionProvider = Provider<ToggleTaskCompletion>((ref) {
  return ToggleTaskCompletion(ref.watch(taskRepositoryProvider));
});

final taskListProvider = FutureProvider<List<Task>>((ref) async {
  return ref.watch(getTasksProvider)();
});

class TaskFilterState {
  final TaskCategory? category;
  final TaskPriority? priority;
  final String searchQuery;
  final bool showCompleted;

  const TaskFilterState({
    this.category,
    this.priority,
    this.searchQuery = "",
    this.showCompleted = true,
  });

  TaskFilterState copyWith({
    TaskCategory? category,
    TaskPriority? priority,
    String? searchQuery,
    bool? showCompleted,
  }) {
    return TaskFilterState(
      category: category ?? this.category,
      priority: priority ?? this.priority,
      searchQuery: searchQuery ?? this.searchQuery,
      showCompleted: showCompleted ?? this.showCompleted,
    );
  }
}

final taskFilterProvider = StateProvider<TaskFilterState>((ref) {
  return const TaskFilterState();
});