import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/todo_provider.dart';
import '../../domain/entities/todo.dart';
import '../../../core/widgets/loading_widget.dart';
import '../../../core/widgets/error_widget.dart';
import '../../../core/widgets/app_scaffold.dart';
import '../widgets/todo_input_widget.dart';
import 'package:flutter_animate/flutter_animate.dart';

class TodoScreen extends ConsumerWidget {
  const TodoScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final todosAsync = ref.watch(todoProvider);

    return AppScaffold(
      body: Column(
        children: [
          TodoInputWidget(controller: TextEditingController()),
          Expanded(
            child: todosAsync.when(
              data: (todos) {
                return ListView.builder(
                  itemCount: todos.length,
                  itemBuilder: (context, index) {
                    final todo = todos[index];
                    return ListTile(
                      title: Text(todo.title),
                      trailing: IconButton(
                        icon: const Icon(Icons.delete),
                        onPressed: () {
                          ref.read(todoProvider.notifier).deleteTodo(todo.id);
                        },
                      ),
                    ).animate().fadeIn();
                  },
                );
              },
              loading: () => const LoadingWidget(),
              error: (error, stack) => ErrorWidget(message: error.toString()),
            ),
          ),
        ],
      ),
    );
  }
}