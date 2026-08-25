import 'package:equatable/equatable.dart';
import 'package:uuid/uuid.dart';

class Task extends Equatable {
  final String id;
  final String title;
  final String description;
  final DateTime dueDate;
  final String priority;
  final bool completed;
  final String category;

  Task({
    String? id,
    required this.title,
    required this.description,
    required this.dueDate,
    required this.priority,
    this.completed = false,
    required this.category,
  }) : id = id ?? Uuid().v4();

  Task copyWith({
    String? id,
    String? title,
    String? description,
    DateTime? dueDate,
    String? priority,
    bool? completed,
    String? category,
  }) {
    return Task(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      dueDate: dueDate ?? this.dueDate,
      priority: priority ?? this.priority,
      completed: completed ?? this.completed,
      category: category ?? this.category,
    );
  }

  @override
  List<Object?> get props => [id, title, description, dueDate, priority, completed, category];
}
