import 'package:shared_preferences/shared_preferences.dart';
import '../../domain/entities/todo.dart';
import '../../domain/repositories/todo_repository.dart';

class TodoLocalDataSource {
  final SharedPreferences sharedPreferences;

  TodoLocalDataSource(this.sharedPreferences);

  Future<List<Todo>> getTodos() async {
    final todos = sharedPreferences.getStringList('todos') ?? [];
    return todos.map((e) {
      final parts = e.split('|');
      return Todo(id: parts[0], title: parts[1], isCompleted: parts[2] == 'true');
    }).toList();
  }

  Future<void> addTodo(Todo todo) async {
    final todos = sharedPreferences.getStringList('todos') ?? [];
    todos.add('\${todo.id}|\${todo.title}|\${todo.isCompleted}');
    await sharedPreferences.setStringList('todos', todos);
  }

  Future<void> deleteTodo(String id) async {
    final todos = sharedPreferences.getStringList('todos') ?? [];
    todos.removeWhere((e) => e.split('|')[0] == id);
    await sharedPreferences.setStringList('todos', todos);
  }
}