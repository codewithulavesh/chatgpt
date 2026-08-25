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

class TaskListScreen extends ConsumerWidget {
  const TaskListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final tasksAsync = ref.watch(taskListProvider);
    final filter = ref.watch(taskFilterProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text("Tasks"),
        actions: [
          IconButton(
            icon: const Icon(Icons.filter_list),
            onPressed: () => _showFilterDialog(context, ref),
          ),
          IconButton(
            icon: const Icon(Icons.settings),
            onPressed: () => context.go("/settings"),
          ),
        ],
      ),
      body: tasksAsync.when(
        data: (tasks) {
          final filteredTasks = _applyFilter(tasks, filter);

          if (filteredTasks.isEmpty) {
            return _buildEmptyState(context, ref);
          }

          return RefreshIndicator(
            onRefresh: () => ref.refresh(taskListProvider.future),
            child: ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: filteredTasks.length,
              itemBuilder: (context, index) {
                final task = filteredTasks[index];
                return _TaskTile(task: task);
              },
            ),
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, stack) => Center(
          child: Text("Error: $error"),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => context.go("/tasks/new"),
        child: const Icon(Icons.add),
      ),
    );
  }

  List<Task> _applyFilter(List<Task> tasks, TaskFilterState filter) {
    return tasks.where((task) {
      if (!filter.showCompleted && task.completed) return false;
      if (filter.category != null && task.category != filter.category) return false;
      if (filter.priority != null && task.priority != filter.priority) return false;
      if (filter.searchQuery.isNotEmpty) {
        final query = filter.searchQuery.toLowerCase();
        if (!task.title.toLowerCase().contains(query) &&
            !task.description.toLowerCase().contains(query)) {
          return false;
        }
      }
      return true;
    }).toList();
  }

  Widget _buildEmptyState(BuildContext context, WidgetRef ref) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.task_alt,
            size: 80,
            color: Theme.of(context).colorScheme.outline,
          ),
          const SizedBox(height: 16),
          Text(
            "No tasks yet",
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                  color: Theme.of(context).colorScheme.outline,
                ),
          ),
          const SizedBox(height: 8),
          Text(
            "Tap the + button to create your first task",
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: Theme.of(context).colorScheme.outline,
                ),
          ),
          const SizedBox(height: 24),
          FilledButton.icon(
            onPressed: () => context.go("/tasks/new"),
            icon: const Icon(Icons.add),
            label: const Text("Create Task"),
          ),
        ],
      ),
    );
  }

  void _showFilterDialog(BuildContext context, WidgetRef ref) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text("Filter Tasks"),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            DropdownButtonFormField<TaskCategory?>(
              value: ref.read(taskFilterProvider).category,
              decoration: const InputDecoration(labelText: "Category"),
              items: [
                const DropdownMenuItem(value: null, child: Text("All Categories")),
                ...TaskCategory.values.map((c) => DropdownMenuItem(
                      value: c,
                      child: Row(
                        children: [
                          Icon(_getIconData(c.iconName), size: 20, color: Color(c.colorValue)),
                          const SizedBox(width: 8),
                          Text(c.label),
                        ],
                      ),
                    )),
              ],
              onChanged: (value) => ref.read(taskFilterProvider.notifier).state =
                  ref.read(taskFilterProvider.notifier).state.copyWith(category: value),
            ),
            const SizedBox(height: 16),
            DropdownButtonFormField<TaskPriority?>(
              value: ref.read(taskFilterProvider).priority,
              decoration: const InputDecoration(labelText: "Priority"),
              items: [
                const DropdownMenuItem(value: null, child: Text("All Priorities")),
                ...TaskPriority.values.map((p) => DropdownMenuItem(
                      value: p,
                      child: Row(
                        children: [
                          CircleAvatar(
                            radius: 8,
                            backgroundColor: Color(p.colorValue),
                          ),
                          const SizedBox(width: 8),
                          Text(p.label),
                        ],
                      ),
                    )),
              ],
              onChanged: (value) => ref.read(taskFilterProvider.notifier).state =
                  ref.read(taskFilterProvider.notifier).state.copyWith(priority: value),
            ),
            const SizedBox(height: 16),
            TextField(
              decoration: const InputDecoration(labelText: "Search"),
              onChanged: (value) => ref.read(taskFilterProvider.notifier).state =
                  ref.read(taskFilterProvider.notifier).state.copyWith(searchQuery: value),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => ref.read(taskFilterProvider.notifier).state = const TaskFilterState(),
            child: const Text("Clear"),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text("Done"),
          ),
        ],
      ),
    );
  }
}

class _TaskTile extends ConsumerWidget {
  final Task task;

  const _TaskTile({required this.task});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: ListTile(
        leading: Checkbox(
          value: task.completed,
          onChanged: (_) => ref.read(toggleTaskCompletionProvider)(task.id),
        ),
        title: Text(
          task.title,
          style: TextStyle(
            decoration: task.completed ? TextDecoration.lineThrough : null,
            color: task.completed ? Theme.of(context).colorScheme.outline : null,
          ),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (task.description.isNotEmpty)
              Text(
                task.description,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
            const SizedBox(height: 4),
            Row(
              children: [
                _PriorityChip(priority: task.priority),
                const SizedBox(width: 8),
                _CategoryChip(category: task.category),
                if (task.dueDate != null) ...[
                  const SizedBox(width: 8),
                  _DueDateChip(dueDate: task.dueDate!),
                ],
              ],
            ),
          ],
        ),
        trailing: IconButton(
          icon: const Icon(Icons.more_vert),
          onPressed: () => _showTaskMenu(context, ref, task),
        ),
        onTap: () => context.go("/tasks/${task.id}"),
      ),
    );
  }

  void _showTaskMenu(BuildContext context, WidgetRef ref, Task task) {
    showModalBottomSheet(
      context: context,
      builder: (context) => Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          ListTile(
            leading: const Icon(Icons.edit),
            title: const Text("Edit"),
            onTap: () {
              Navigator.pop(context);
              context.go("/tasks/${task.id}/edit");
            },
          ),
          ListTile(
            leading: Icon(
              task.completed ? Icons.undo : Icons.check_circle,
              color: task.completed ? Colors.orange : Colors.green,
            ),
            title: Text(task.completed ? "Mark Incomplete" : "Mark Complete"),
            onTap: () {
              Navigator.pop(context);
              ref.read(toggleTaskCompletionProvider)(task.id);
            },
          ),
          ListTile(
            leading: const Icon(Icons.delete, color: Colors.red),
            title: const Text("Delete", style: TextStyle(color: Colors.red)),
            onTap: () {
              Navigator.pop(context);
              _confirmDelete(context, ref, task);
            },
          ),
        ],
      ),
    );
  }

  void _confirmDelete(BuildContext context, WidgetRef ref, Task task) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text("Delete Task"),
        content: Text("Are you sure you want to delete '${task.title}'?"),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text("Cancel"),
          ),
          FilledButton(
            onPressed: () {
              Navigator.pop(context);
              ref.read(deleteTaskProvider)(task.id);
            },
            style: FilledButton.styleFrom(backgroundColor: Colors.red),
            child: const Text("Delete"),
          ),
        ],
      ),
    );
  }
}

class _PriorityChip extends StatelessWidget {
  final TaskPriority priority;

  const _PriorityChip({required this.priority});

  @override
  Widget build(BuildContext context) {
    return Chip(
      label: Text(priority.label, style: const TextStyle(fontSize: 11)),
      avatar: CircleAvatar(radius: 4, backgroundColor: Color(priority.colorValue)),
      backgroundColor: Color(priority.colorValue).withValues(alpha: 0.1),
      visualDensity: VisualDensity.compact,
    );
  }
}

class _CategoryChip extends StatelessWidget {
  final TaskCategory category;

  const _CategoryChip({required this.category});

  @override
  Widget build(BuildContext context) {
    return Chip(
      label: Text(category.label, style: const TextStyle(fontSize: 11)),
      avatar: Icon(_getIconData(category.iconName), size: 12, color: Color(category.colorValue)),
      backgroundColor: Color(category.colorValue).withValues(alpha: 0.1),
      visualDensity: VisualDensity.compact,
    );
  }
}

class _DueDateChip extends StatelessWidget {
  final DateTime dueDate;

  const _DueDateChip({required this.dueDate});

  @override
  Widget build(BuildContext context) {
    final isOverdue = dueDate.isBefore(DateTime.now()) && !dueDate.isAfter(DateTime.now().add(const Duration(days: 1)));
    return Chip(
      label: Text(
        DateFormat("MMM d").format(dueDate),
        style: TextStyle(fontSize: 11, color: isOverdue ? Colors.red : null),
      ),
      avatar: Icon(
        Icons.calendar_today,
        size: 12,
        color: isOverdue ? Colors.red : null,
      ),
      backgroundColor: (isOverdue ? Colors.red : Theme.of(context).colorScheme.primary).withValues(alpha: 0.1),
      visualDensity: VisualDensity.compact,
    );
  }
}