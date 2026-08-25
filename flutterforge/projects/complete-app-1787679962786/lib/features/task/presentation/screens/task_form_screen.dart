import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/task_providers.dart';
import '../../domain/entities/task.dart';

class TaskFormScreen extends ConsumerWidget {
  const TaskFormScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final task = Task(title: '', description: '', dueDate: DateTime.now(), priority: 'Low', category: 'Personal');

    return Scaffold(
      appBar: AppBar(title: const Text('Add Task')), 
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            TextField(
              decoration: const InputDecoration(labelText: 'Title'),
              onChanged: (value) => task.title = value,
            ),
            TextField(
              decoration: const InputDecoration(labelText: 'Description'),
              onChanged: (value) => task.description = value,
            ),
            ElevatedButton(
              onPressed: () async {
                await ref.read(taskRepositoryProvider).saveTask(task);
                context.go('/');
              },
              child: const Text('Save'),
            ),
          ],
        ),
      ),
    );
  }
}
