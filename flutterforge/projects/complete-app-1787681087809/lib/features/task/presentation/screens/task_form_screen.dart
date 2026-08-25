import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/task_providers.dart';
import '../../domain/entities/task.dart';
import 'package:go_router/go_router.dart';

class TaskFormScreen extends ConsumerWidget {
  const TaskFormScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    String title = '';
    String description = '';
    String category = 'Personal';
    String priority = 'Low';

    return Scaffold(
      appBar: AppBar(
        title: const Text('Add Task'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            TextField(
              decoration: const InputDecoration(labelText: 'Title'),
              onChanged: (value) => title = value,
            ),
            TextField(
              decoration: const InputDecoration(labelText: 'Description'),
              onChanged: (value) => description = value,
            ),
            DropdownButton<String>(
              value: category,
              onChanged: (newValue) => category = newValue!,
              items: AppConstants.categories.map((String category) {
                return DropdownMenuItem<String>(
                  value: category,
                  child: Text(category),
                );
              }).toList(),
            ),
            DropdownButton<String>(
              value: priority,
              onChanged: (newValue) => priority = newValue!,
              items: AppConstants.priorities.map((String priority) {
                return DropdownMenuItem<String>(
                  value: priority,
                  child: Text(priority),
                );
              }).toList(),
            ),
            ElevatedButton(
              onPressed: () async {
                final task = Task(
                  id: Uuid().v4(),
                  title: title,
                  description: description,
                  dueDate: DateTime.now(),
                  priority: priority,
                  completed: false,
                  category: category,
                );
                await ref.read(taskRepositoryProvider).saveTask(task);
                context.go('/');
              },
              child: const Text('Save Task'),
            ),
          ],
        ),
      ),
    );
  }
}
