import '../../domain/entities/task.dart';

class TaskModel extends Task {
  TaskModel({required String id, required String title, required String description, required DateTime dueDate, required String priority, required bool completed, required String category})
      : super(id: id, title: title, description: description, dueDate: dueDate, priority: priority, completed: completed, category: category);

  factory TaskModel.fromJson(Map<String, dynamic> json) {
    return TaskModel(
      id: json['id'],
      title: json['title'],
      description: json['description'],
      dueDate: DateTime.parse(json['dueDate']),
      priority: json['priority'],
      completed: json['completed'],
      category: json['category'],
    );
  }
}