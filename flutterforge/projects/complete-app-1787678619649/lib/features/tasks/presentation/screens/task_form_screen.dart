import "package:flutter/material.dart";
import "package:flutter_riverpod/flutter_riverpod.dart";
import "package:go_router/go_router.dart";
import "package:intl/intl.dart";
import "package:uuid/uuid.dart";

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

class TaskFormScreen extends ConsumerStatefulWidget {
  final String? taskId;

  const TaskFormScreen({super.key, this.taskId});

  @override
  ConsumerState<TaskFormScreen> createState() => _TaskFormScreenState();
}

class _TaskFormScreenState extends ConsumerState<TaskFormScreen> {
  final _formKey = GlobalKey<FormState>();
  final _titleController = TextEditingController();
  final _descriptionController = TextEditingController();

  TaskCategory _selectedCategory = TaskCategory.personal;
  TaskPriority _selectedPriority = TaskPriority.medium;
  DateTime? _selectedDueDate;
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    if (widget.taskId != null) {
      _loadTask();
    }
  }

  Future<void> _loadTask() async {
    final task = await ref.read(taskRepositoryProvider).getTaskById(widget.taskId!);
    if (task != null && mounted) {
      _titleController.text = task.title;
      _descriptionController.text = task.description;
      _selectedCategory = task.category;
      _selectedPriority = task.priority;
      _selectedDueDate = task.dueDate;
    }
  }

  @override
  void dispose() {
    _titleController.dispose();
    _descriptionController.dispose();
    super.dispose();
  }

  Future<void> _saveTask() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isLoading = true);

    try {
      final now = DateTime.now();
      final task = Task(
        id: widget.taskId ?? const Uuid().v4(),
        title: _titleController.text.trim(),
        description: _descriptionController.text.trim(),
        dueDate: _selectedDueDate,
        priority: _selectedPriority,
        category: _selectedCategory,
        createdAt: widget.taskId != null
            ? (await ref.read(taskRepositoryProvider).getTaskById(widget.taskId!))?.createdAt ?? now
            : now,
        updatedAt: now,
      );

      if (widget.taskId != null) {
        await ref.read(updateTaskProvider)(task);
      } else {
        await ref.read(createTaskProvider)(task);
      }

      if (mounted) {
        context.go("/");
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text("Error saving task: $e")),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  Future<void> _pickDueDate() async {
    final date = await showDatePicker(
      context: context,
      initialDate: _selectedDueDate ?? DateTime.now(),
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365 * 5)),
    );
    if (date != null && mounted) {
      setState(() => _selectedDueDate = date);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isEditing = widget.taskId != null;

    return Scaffold(
      appBar: AppBar(
        title: Text(isEditing ? "Edit Task" : "New Task"),
        actions: [
          if (isEditing)
            IconButton(
              icon: const Icon(Icons.delete, color: Colors.red),
              onPressed: () => _confirmDelete(context),
            ),
        ],
      ),
      body: Form(
        key: _formKey,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              TextFormField(
                controller: _titleController,
                decoration: const InputDecoration(
                  labelText: "Title",
                  hintText: "Enter task title",
                  prefixIcon: Icon(Icons.title),
                ),
                validator: (value) {
                  if (value == null || value.trim().isEmpty) {
                    return "Title is required";
                  }
                  return null,
                },
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _descriptionController,
                decoration: const InputDecoration(
                  labelText: "Description",
                  hintText: "Enter task description (optional)",
                  prefixIcon: Icon(Icons.description),
                ),
                maxLines: 3,
              ),
              const SizedBox(height: 24),
              Text("Category", style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                children: TaskCategory.values.map((category) {
                  final selected = _selectedCategory == category;
                  return FilterChip(
                    selected: selected,
                    label: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(_getIconData(category.iconName), size: 18, color: selected ? Colors.white : Color(category.colorValue)),
                        const SizedBox(width: 6),
                        Text(category.label),
                      ],
                    ),
                    selectedColor: Color(category.colorValue),
                    onSelected: (_) => setState(() => _selectedCategory = category),
                  );
                }).toList(),
              ),
              const SizedBox(height: 24),
              Text("Priority", style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                children: TaskPriority.values.map((priority) {
                  final selected = _selectedPriority == priority;
                  return FilterChip(
                    selected: selected,
                    label: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        CircleAvatar(radius: 8, backgroundColor: selected ? Colors.white : Color(priority.colorValue)),
                        const SizedBox(width: 6),
                        Text(priority.label),
                      ],
                    ),
                    selectedColor: Color(priority.colorValue),
                    onSelected: (_) => setState(() => _selectedPriority = priority),
                  );
                }).toList(),
              ),
              const SizedBox(height: 24),
              Text("Due Date (Optional)", style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              InkWell(
                onTap: _pickDueDate,
                child: InputDecorator(
                  decoration: InputDecoration(
                    labelText: _selectedDueDate == null
                        ? "Select due date"
                        : "Due: ${DateFormat("MMMM d, yyyy").format(_selectedDueDate!)}",
                    prefixIcon: const Icon(Icons.calendar_today),
                    suffixIcon: _selectedDueDate != null
                        ? IconButton(
                            icon: const Icon(Icons.clear),
                            onPressed: () => setState(() => _selectedDueDate = null),
                          )
                        : null,
                  ),
                  child: const Text(""),
                ),
              ),
              const SizedBox(height: 32),
              SizedBox(
                width: double.infinity,
                child: FilledButton(
                  onPressed: _isLoading ? null : _saveTask,
                  child: _isLoading
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : Text(isEditing ? "Update Task" : "Create Task"),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _confirmDelete(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text("Delete Task"),
        content: const Text("Are you sure you want to delete this task?"),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text("Cancel"),
          ),
          FilledButton(
            onPressed: () async {
              Navigator.pop(context);
              await ref.read(deleteTaskProvider)(widget.taskId!);
              if (mounted) context.go("/");
            },
            style: FilledButton.styleFrom(backgroundColor: Colors.red),
            child: const Text("Delete"),
          ),
        ],
      ),
    );
  }
}