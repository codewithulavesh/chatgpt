import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/task_providers.dart';
import '../../domain/entities/task.dart';
import 'package:go_router/go_router.dart';

class TaskFormScreen extends ConsumerWidget {
  const TaskFormScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final titleController = TextEditingController();
    final descriptionController = TextEditingController();
    String selectedPriority = 'Low';
    String selectedCategory = 'Personal';

    return Scaffold(
      appBar: AppBar(
        title: const Text('Add Task'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            TextField(
              controller: titleController,
              decoration: const InputDecoration(labelText: 'Title'),
            ),
            TextField(
              controller: descriptionController,
              decoration: const InputDecoration(labelText: 'Description'),
            ),
            DropdownButton<String>(
              value: selectedPriority,
              onChanged: (value) {
                if (value != null) {
                  selectedPriority = value;
                }
              },
              items: ['Low', 'Medium', 'High', 'Urgent']
                  .map((priority) => DropdownMenuItem(
                        value: priority,
                        child: Text(priority),
                      ))
                  .toList(),
            ),
            DropdownButton<String>(
              value: selectedCategory,
              onChanged: (value) {
                if (value != null) {
                  selectedCategory = value;
                }
              },
              items: ['Personal', 'Work', 'Shopping', 'Health']
                  .map((category) => DropdownMenuItem(
                        value: category,
                        child: Text(category),
                      ))
                  .toList(),
            ),
            ElevatedButton(
              onPressed: () {
                final task = Task(
                  title: titleController.text,
                  description: descriptionController.text,
                  dueDate: DateTime.now(),
                  priority: selectedPriority,
                  category: selectedCategory,
                );
                ref.read(taskRepositoryProvider).saveTask(task);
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
