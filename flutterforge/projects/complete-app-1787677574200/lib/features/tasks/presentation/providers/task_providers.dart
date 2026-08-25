import "package:riverpod_annotation/riverpod_annotation.dart";

import "../../data/datasources/local_task_data_source.dart";
import "../../data/repositories/task_repository_impl.dart";
import "../../domain/repositories/task_repository.dart";
import "../../domain/usecases/get_tasks.dart";
import "../../domain/usecases/create_task.dart";
import "../../domain/usecases/update_task.dart";
import "../../domain/usecases/delete_task.dart";
import "../../domain/usecases/toggle_task_completion.dart";

part "task_providers.g.dart";

@riverpod
LocalTaskDataSource localTaskDataSource(LocalTaskDataSourceRef ref) {
  return LocalTaskDataSourceImpl();
}

@riverpod
TaskRepository taskRepository(TaskRepositoryRef ref) {
  return TaskRepositoryImpl(ref.watch(localTaskDataSourceProvider));
}

@riverpod
GetTasks getTasks(GetTasksRef ref) {
  return GetTasks(ref.watch(taskRepositoryProvider));
}

@riverpod
CreateTask createTask(CreateTaskRef ref) {
  return CreateTask(ref.watch(taskRepositoryProvider));
}

@riverpod
UpdateTask updateTask(UpdateTaskRef ref) {
  return UpdateTask(ref.watch(taskRepositoryProvider));
}

@riverpod
DeleteTask deleteTask(DeleteTaskRef ref) {
  return DeleteTask(ref.watch(taskRepositoryProvider));
}

@riverpod
ToggleTaskCompletion toggleTaskCompletion(ToggleTaskCompletionRef ref) {
  return ToggleTaskCompletion(ref.watch(taskRepositoryProvider));
}

@riverpod
class TaskList extends _$TaskList {
  @override
  Future<List<Task>> build() async {
    return ref.watch(getTasksProvider.future);
  }

  Future<void> refresh() async {
    ref.invalidateSelf();
  }
}

@riverpod
class TaskFilter extends _$TaskFilter {
  @override
  TaskFilterState build() {
    return const TaskFilterState();
  }

  void setCategory(TaskCategory? category) {
    state = state.copyWith(category: category);
  }

  void setPriority(TaskPriority? priority) {
    state = state.copyWith(priority: priority);
  }

  void setSearchQuery(String query) {
    state = state.copyWith(searchQuery: query);
  }

  void setShowCompleted(bool show) {
    state = state.copyWith(showCompleted: show);
  }

  void clear() {
    state = const TaskFilterState();
  }
}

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