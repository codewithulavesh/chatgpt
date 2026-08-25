import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/task_providers.dart';
import '../../domain/entities/task.dart';
import 'package:go_router/go_router.dart';

class TaskDetailScreen extends ConsumerWidget {
  final String id;

  const TaskDetailScreen({Key? key, required this.id}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final taskAsyncValue = ref.watch(taskRepositoryProvider).getTaskById(id);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Task Detail'),
      ),
      body: taskAsyncValue.when(
        data: (task) {
          if (task == null) return const Center(child: Text('Task not found'));
          return Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(task.title, style: Theme.of(context).textTheme.headlineMedium),
                const SizedBox(height: 8),
                Text(task.description),
                const SizedBox(height: 8),
                Text('Due Date: ${task.dueDate.toLocal()}'),
                const SizedBox(height: 8),
                Text('Priority: ${task.priority}'),
                const SizedBox(height: 8),
                Text('Category: ${task.category}'),
                const SizedBox(height: 8),
                ElevatedButton(
                  onPressed: () {
                    ref.read(taskRepositoryProvider).deleteTask(task.id);
                    context.go('/');
                  },
                  child: const Text('Delete Task'),
                ),
              ],
            ),
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, stack) => Center(child: Text('Error: $error')), 
      ),
    );
  }
}
