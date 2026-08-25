import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/entities/todo.dart';
import '../providers/todo_provider.dart';

class TodoInputWidget extends StatelessWidget {
  final TextEditingController controller;
  const TodoInputWidget({Key? key, required this.controller}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: TextField(
            controller: controller,
            decoration: const InputDecoration(labelText: 'Enter todo'),
          ),
        ),
        IconButton(
          icon: const Icon(Icons.add),
          onPressed: () {
            final todo = Todo(id: UniqueKey().toString(), title: controller.text);
            context.read(todoProvider.notifier).addTodo(todo);
            controller.clear();
          },
        ),
      ],
    );
  }
}