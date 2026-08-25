import "package:flutter/material.dart";
import "package:go_router/go_router.dart";

import "../../features/tasks/presentation/screens/task_list_screen.dart";
import "../../features/tasks/presentation/screens/task_form_screen.dart";
import "../../features/tasks/presentation/screens/task_detail_screen.dart";
import "../../features/settings/presentation/screens/settings_screen.dart";

class AppRouter {
  static final GoRouter router = GoRouter(
    initialLocation: "/",
    routes: [
      GoRoute(
        path: "/",
        name: "home",
        builder: (context, state) => const TaskListScreen(),
      ),
      GoRoute(
        path: "/tasks/new",
        name: "new-task",
        builder: (context, state) => const TaskFormScreen(),
      ),
      GoRoute(
        path: "/tasks/:id",
        name: "task-detail",
        builder: (context, state) {
          final taskId = state.pathParameters["id"]!;
          return TaskDetailScreen(taskId: taskId);
        },
      ),
      GoRoute(
        path: "/tasks/:id/edit",
        name: "edit-task",
        builder: (context, state) {
          final taskId = state.pathParameters["id"]!;
          return TaskFormScreen(taskId: taskId);
        },
      ),
      GoRoute(
        path: "/settings",
        name: "settings",
        builder: (context, state) => const SettingsScreen(),
      ),
    ],
  );
}