import 'package:go_router/go_router.dart';
import 'package:fitness_app/features/workout/presentation/screens/workout_screen.dart';

class AppRouter {
  final GoRouter router;

  AppRouter() : router = GoRouter(
    routes: [
      GoRoute(
        path: '/',
        builder: (context, state) => const WorkoutScreen(),
      ),
    ],
  );
}

final appRouter = AppRouter();