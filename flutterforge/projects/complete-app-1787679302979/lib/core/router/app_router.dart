import 'package:go_router/go_router.dart';
import 'package:task_management_app/features/tasks/presentation/screens/task_list_screen.dart';
import 'package:task_management_app/features/tasks/presentation/screens/task_form_screen.dart';
import 'package:task_management_app/features/tasks/presentation/screens/task_detail_screen.dart';
import 'package:task_management_app/features/settings/presentation/screens/settings_screen.dart';

class AppRouter {
  static final router = GoRouter(
    routes: [
      GoRoute(
        path: '/',
        builder: (context, state) => const TaskListScreen(),
      ),
      GoRoute(
        path: '/add-task',
        builder: (context, state) => const TaskFormScreen(),
      ),
      GoRoute(
        path: '/task/:id',
        builder: (context, state) {
          final id = state.params['id'];
          return TaskDetailScreen(id: id!);
        },
      ),
      GoRoute(
        path: '/settings',
        builder: (context, state) => const SettingsScreen(),
      ),
    ],
  );
}
