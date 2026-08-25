import "package:flutter/material.dart";
import "package:flutter_riverpod/flutter_riverpod.dart";
import "package:go_router/go_router.dart";
import "package:hive_flutter/hive_flutter.dart";
import "package:uuid/uuid.dart";

import "core/theme/app_theme.dart";
import "core/router/app_router.dart";
import "features/tasks/presentation/screens/task_list_screen.dart";
import "features/tasks/presentation/screens/task_form_screen.dart";
import "features/tasks/presentation/screens/task_detail_screen.dart";
import "features/settings/presentation/screens/settings_screen.dart";
import "features/tasks/data/datasources/local_task_data_source.dart";
import "features/tasks/domain/repositories/task_repository.dart";
import "features/tasks/data/repositories/task_repository_impl.dart";
import "features/tasks/domain/usecases/get_tasks.dart";
import "features/tasks/domain/usecases/create_task.dart";
import "features/tasks/domain/usecases/update_task.dart";
import "features/tasks/domain/usecases/delete_task.dart";
import "features/tasks/domain/usecases/toggle_task_completion.dart";
import "features/tasks/presentation/providers/task_providers.dart";

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  await Hive.initFlutter();
  Hive.registerAdapter(TaskAdapter());
  Hive.registerAdapter(TaskCategoryAdapter());
  Hive.registerAdapter(TaskPriorityAdapter());
  await Hive.openBox<Task>("tasks");

  runApp(const ProviderScope(child: MyApp()));
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: "TaskMaster",
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.system,
      routerConfig: AppRouter.router,
      debugShowCheckedModeBanner: false,
    );
  }
}