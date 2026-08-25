import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/usecases/get_todos.dart';
import '../../domain/usecases/add_todo.dart';
import '../../domain/usecases/delete_todo.dart';
import '../../domain/entities/todo.dart';
import 'package:get_it/get_it.dart';

final todoProvider = StateNotifierProvider<TodoNotifier, AsyncValue<List<Todo>>>((ref) {
  final getTodos = GetTodos(GetIt.I<TodoRepository>());
  return TodoNotifier(getTodos);
});

class TodoNotifier extends StateNotifier<AsyncValue<List<Todo>>> {
  final GetTodos getTodos;

  TodoNotifier(this.getTodos) : super(const AsyncValue.loading()) {
    _loadTodos();
  }

  Future<void> _loadTodos() async {
    try {
      final todos = await getTodos();
      state = AsyncValue.data(todos);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }

  Future<void> addTodo(Todo todo) async {
    try {
      await AddTodo(GetIt.I<TodoRepository>())(todo);
      _loadTodos();
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }

  Future<void> deleteTodo(String id) async {
    try {
      await DeleteTodo(GetIt.I<TodoRepository>())(id);
      _loadTodos();
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }
}