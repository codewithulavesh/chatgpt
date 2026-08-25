import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/entities/task.dart';
import '../providers/task_providers.dart';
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
              items: const [
                'Low',
                'Medium',
                'High',
                'Urgent',
              ].map((String value) {
                return DropdownMenuItem<String>(
                  value: value,
                  child: Text(value),
                );
              }).toList(),
              onChanged: (value) {
                if (value != null) {
                  priority = value;
                }
              },
            ),
            DropdownButton<String>(
              value: category,
              items: const [
                'Personal',
                'Work',
                'Shopping',
                'Health',
              ].map((String value) {
                return DropdownMenuItem<String>(
                  value: value,
                  child: Text(value),
                );
              }).toList(),
              onChanged: (value) {
                if (value != null) {
                  category = value;
                }
              },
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
                await ref.read(taskRepositoryProvider.future).then((repository) => repository.saveTask(task));
                Navigator.pop(context);
              },
              child: const Text('Save Task'),
            ),
          ],
        ),
      ),
    );
  }
}