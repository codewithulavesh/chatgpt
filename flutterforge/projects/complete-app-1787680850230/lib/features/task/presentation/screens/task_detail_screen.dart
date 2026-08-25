import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/task_providers.dart';
import '../../domain/entities/task.dart';

class TaskDetailScreen extends ConsumerWidget {
  final String id;

  const TaskDetailScreen({Key? key, required this.id}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final taskAsyncValue = ref.watch(taskListProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Task Detail'),
      ),
      body: taskAsyncValue.when(
        data: (tasks) {
          final task = tasks.firstWhere((task) => task.id == id);
          return Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Title: ${task.title}', style: Theme.of(context).textTheme.headlineMedium),
                Text('Description: ${task.description}'),
                Text('Due Date: ${task.dueDate}'),
                Text('Priority: ${task.priority}'),
                Text('Category: ${task.category}'),
                ElevatedButton(
                  onPressed: () async {
                    await ref.read(taskRepositoryProvider).deleteTask(task.id);
                    Navigator.pop(context);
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
