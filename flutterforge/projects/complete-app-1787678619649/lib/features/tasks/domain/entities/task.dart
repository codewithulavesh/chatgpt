import "package:equatable/equatable.dart";

class Task extends Equatable {
  final String id;
  final String title;
  final String description;
  final DateTime? dueDate;
  final TaskPriority priority;
  final TaskCategory category;
  final bool completed;
  final DateTime createdAt;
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

  Map<String, dynamic> toJson() => {
        "id": id,
        "title": title,
        "description": description,
        "dueDate": dueDate?.toIso8601String(),
        "priority": priority.index,
        "category": category.index,
        "completed": completed,
        "createdAt": createdAt.toIso8601String(),
        "updatedAt": updatedAt.toIso8601String(),
      };

  factory Task.fromJson(Map<String, dynamic> json) => Task(
        id: json["id"] as String,
        title: json["title"] as String,
        description: json["description"] as String? ?? "",
        dueDate: json["dueDate"] != null ? DateTime.parse(json["dueDate"] as String) : null,
        priority: TaskPriority.values[json["priority"] as int],
        category: TaskCategory.values[json["category"] as int],
        completed: json["completed"] as bool,
        createdAt: DateTime.parse(json["createdAt"] as String),
        updatedAt: DateTime.parse(json["updatedAt"] as String),
      );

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

enum TaskCategory { personal, work, shopping, health }

enum TaskPriority { low, medium, high, urgent }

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
        return 0xFF2196F3;
      case TaskCategory.work:
        return 0xFFFF9800;
      case TaskCategory.shopping:
        return 0xFF4CAF50;
      case TaskCategory.health:
        return 0xFFF44336;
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
        return 0xFF9E9E9E;
      case TaskPriority.medium:
        return 0xFF2196F3;
      case TaskPriority.high:
        return 0xFFFF9800;
      case TaskPriority.urgent:
        return 0xFFF44336;
    }
  }
}