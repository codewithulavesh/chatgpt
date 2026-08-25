import 'package:flutter/material.dart';

class TaskDetailScreen extends StatelessWidget {
  final String id;

  const TaskDetailScreen({Key? key, required this.id}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Task Detail')), 
      body: Center(child: Text('Details for task $id')), 
    );
  }
}
