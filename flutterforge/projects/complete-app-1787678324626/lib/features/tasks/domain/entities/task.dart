import "package:equatable/equatable.dart";
import "package:hive/hive.dart";

part "task.g.dart";

@HiveType(typeId: 0)
class Task extends Equatable {
  @HiveField(0)
  final String id;

  @HiveField(1)
  final String title;

  @HiveField(2)
  final String description;

  @HiveField(3)
  final DateTime? dueDate;

  @HiveField(4)
  final TaskPriority priority;

  @HiveField(5)
  final TaskCategory category;

  @HiveField(6)
  final bool completed;

  @HiveField(7)
  final DateTime createdAt;

  @HiveField(8)
  final DateTime updatedAt;

  const Task({
    required this.id,
    required this.title,
    this.description = "",
    this.dueDate,
    this.priority = TaskPriority.medium,
    this.category = TaskCategory.personal,
    this.completed = false,
    required this.createdAt,
    required this.updatedAt,
  });

  Task copyWith({
    String? id,
    String? title,
    String? description,
    DateTime? dueDate,
    TaskPriority? priority,
    TaskCategory? category,
    bool? completed,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Task(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      dueDate: dueDate ?? this.dueDate,
      priority: priority ?? this.priority,
      category: category ?? this.category,
      completed: completed ?? this.completed,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? DateTime.now(),
    );
  }

  @override
  List<Object?> get props => [
        id,
        title,
        description,
        dueDate,
        priority,
        category,
        completed,
        createdAt,
        updatedAt,
      ];
}

@HiveType(typeId: 1)
enum TaskCategory {
  @HiveField(0)
  personal,
  @HiveField(1)
  work,
  @HiveField(2)
  shopping,
  @HiveField(3)
  health,
}

@HiveType(typeId: 2)
enum TaskPriority {
  @HiveField(0)
  low,
  @HiveField(1)
  medium,
  @HiveField(2)
  high,
  @HiveField(3)
  urgent,
}

extension TaskCategoryExtension on TaskCategory {
  String get label {
    switch (this) {
      case TaskCategory.personal:
        return "Personal";
      case TaskCategory.work:
        return "Work";
      case TaskCategory.shopping:
        return "Shopping";
      case TaskCategory.health:
        return "Health";
    }
  }

  String get iconName {
    switch (this) {
      case TaskCategory.personal:
        return "person_outline";
      case TaskCategory.work:
        return "work_outline";
      case TaskCategory.shopping:
        return "shopping_cart_outlined";
      case TaskCategory.health:
        return "favorite_outline";
    }
  }

  int get colorValue {
    switch (this) {
      case TaskCategory.personal:
        return 0xFF2196F3; // blue
      case TaskCategory.work:
        return 0xFFFF9800; // orange
      case TaskCategory.shopping:
        return 0xFF4CAF50; // green
      case TaskCategory.health:
        return 0xFFF44336; // red
    }
  }
}

extension TaskPriorityExtension on TaskPriority {
  String get label {
    switch (this) {
      case TaskPriority.low:
        return "Low";
      case TaskPriority.medium:
        return "Medium";
      case TaskPriority.high:
        return "High";
      case TaskPriority.urgent:
        return "Urgent";
    }
  }

  int get order {
    switch (this) {
      case TaskPriority.low:
        return 0;
      case TaskPriority.medium:
        return 1;
      case TaskPriority.high:
        return 2;
      case TaskPriority.urgent:
        return 3;
    }
  }

  int get colorValue {
    switch (this) {
      case TaskPriority.low:
        return 0xFF9E9E9E; // grey
      case TaskPriority.medium:
        return 0xFF2196F3; // blue
      case TaskPriority.high:
        return 0xFFFF9800; // orange
      case TaskPriority.urgent:
        return 0xFFF44336; // red
    }
  }
}