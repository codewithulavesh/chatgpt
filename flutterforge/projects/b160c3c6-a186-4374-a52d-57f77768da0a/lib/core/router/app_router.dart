import 'package:go_router/go_router.dart';
import 'package:counter_app/features/counter/presentation/screens/counter_screen.dart';

class AppRouter {
  final GoRouter router;

  AppRouter() : router = GoRouter(
    routes: [
      GoRoute(
        path: '/',
        builder: (context, state) => const CounterScreen(),
      ),
    ],
  );
}

final appRouter = AppRouter();