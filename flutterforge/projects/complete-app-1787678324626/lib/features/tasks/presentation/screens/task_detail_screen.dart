import "package:flutter/material.dart";
import "package:flutter_riverpod/flutter_riverpod.dart";
import "package:go_router/go_router.dart";
import "package:intl/intl.dart";

import "../../domain/entities/task.dart";
import "../providers/task_providers.dart";

IconData _getIconData(String iconName) {
  switch (iconName) {
    case "person_outline":
      return Icons.person_outline;
    case "work_outline":
      return Icons.work_outline;
    case "shopping_cart_outlined":
      return Icons.shopping_cart_outlined;
    case "favorite_outline":
      return Icons.favorite_outline;
    default:
      return Icons.help_outline;
  }
}

class TaskDetailScreen extends ConsumerWidget {
  final String taskId;

  const TaskDetailScreen({super.key, required this.taskId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final taskAsync = ref.watch(taskRepositoryProvider).getTaskById(taskId);

    return Scaffold(
      appBar: AppBar(
        title: const Text("Task Detail"),
        actions: [
          IconButton(
            icon: const Icon(Icons.edit),
            onPressed: () => context.go("/tasks/$taskId/edit"),
          ),
        ],
      ),
      body: FutureBuilder<Task?>(
        future: taskAsync,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Center(child: Text("Error: ${snapshot.error}"));
          }
          final task = snapshot.data;
          if (task == null) {
            return const Center(child: Text("Task not found"));
          }
          return _TaskDetailContent(task: task);
        },
      ),
    );
  }
}

class _TaskDetailContent extends ConsumerWidget {
  final Task task;

  const _TaskDetailContent({required this.task});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          task.title,
                          style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                                decoration: task.completed ? TextDecoration.lineThrough : null,
                              ),
                        ),
                      ),
                      Checkbox(
                        value: task.completed,
                        onChanged: (_) => ref.read(toggleTaskCompletionProvider.notifier).call(task.id),
                      ),
                    ],
                  ),
                  if (task.description.isNotEmpty) ...[
                    const SizedBox(height: 12),
                    Text(
                      task.description,
                      style: Theme.of(context).textTheme.bodyLarge,
                    ),
                  ],
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          _buildInfoSection(context, "Details", [
            _InfoRow(icon: Icons.category, label: "Category", value: task.category.label, color: Color(task.category.colorValue), iconData: _getIconData(task.category.iconName)),
            _InfoRow(icon: Icons.priority_high, label: "Priority", value: task.priority.label, color: Color(task.priority.colorValue)),
            if (task.dueDate != null)
              _InfoRow(
                icon: Icons.calendar_today,
                label: "Due Date",
                value: DateFormat("MMMM d, yyyy").format(task.dueDate!),
                color: task.dueDate!.isBefore(DateTime.now()) ? Colors.red : null,
              ),
            _InfoRow(
              icon: Icons.access_time,
              label: "Created",
              value: DateFormat("MMMM d, yyyy 'at' h:mm a").format(task.createdAt),
            ),
            _InfoRow(
              icon: Icons.update,
              label: "Updated",
              value: DateFormat("MMMM d, yyyy 'at' h:mm a").format(task.updatedAt),
            ),
          ]),
        ],
      ),
    );
  }

  Widget _buildInfoSection(BuildContext context, String title, List<_InfoRow> rows) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 12),
            ...rows.map((row) => Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Row(
                    children: [
                      Icon(row.icon, color: row.color ?? Theme.of(context).colorScheme.outline, size: 20),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              row.label,
                              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                                    color: Theme.of(context).colorScheme.outline,
                                  ),
                            ),
                            Text(
                              row.value,
                              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                    color: row.color,
                                    fontWeight: FontWeight.w500,
                                  ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                )),
          ],
        ),
      ),
    );
  }
}

class _InfoRow {
  final IconData icon;
  final String label;
  final String value;
  final Color? color;
  final IconData? iconData;

  _InfoRow({
    required this.icon,
    required this.label,
    required this.value,
    this.color,
    this.iconData,
  });
}