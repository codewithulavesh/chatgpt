import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/task_providers.dart';
import '../../domain/entities/task.dart';
import 'package:uuid/uuid.dart';

class TaskFormScreen extends ConsumerWidget {
  const TaskFormScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    String title = '';
    String description = '';
    String priority = 'Low';
    String category = 'Personal';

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
              value: priority,
              items: ['Low', 'Medium', 'High', 'Urgent']
                  .map((priority) => DropdownMenuItem<String>(
                        value: priority,
                        child: Text(priority),
                      ))
                  .toList(),
              onChanged: (value) => priority = value!,
            ),
            DropdownButton<String>(
              value: category,
              items: ['Personal', 'Work', 'Shopping', 'Health']
                  .map((category) => DropdownMenuItem<String>(
                        value: category,
                        child: Text(category),
                      ))
                  .toList(),
              onChanged: (value) => category = value!,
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
