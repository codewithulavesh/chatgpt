import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/entities/task.dart';
import '../providers/task_providers.dart';

class TaskDetailScreen extends ConsumerWidget {
  final String id;

  const TaskDetailScreen({Key? key, required this.id}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final taskAsyncValue = ref.watch(taskRepositoryProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Task Detail')),
      body: taskAsyncValue.when(
        data: (tasks) {
          final task = tasks.firstWhere((task) => task.id == id);
          return Column(
            children: [
              Text(task.title),
              Text(task.description),
              Text('Due Date: ${task.dueDate}'),
              Text('Priority: ${task.priority}'),
              Text('Category: ${task.category}'),
              CheckboxListTile(
                title: const Text('Completed'),
                value: task.completed,
                onChanged: (value) async {
                  // Update task completion status
                },
              ),
            ],
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, stack) => Center(child: Text('Error: $error')), 
      ),
    );
  }
}
