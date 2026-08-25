import 'package:go_router/go_router.dart';
import '../../features/todo/presentation/screens/todo_screen.dart';

class AppRouter {
  static final GoRouter router = GoRouter(
    routes: <RouteBase>[
      GoRoute(
        path: '/',
        builder: (context, state) => const TodoScreen(),
      ),
    ],
  );
}