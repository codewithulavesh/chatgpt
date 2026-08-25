import 'package:get_it/get_it.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../features/todo/data/repositories/todo_repository_impl.dart';
import '../features/todo/data/datasources/todo_local_data_source.dart';
import '../features/todo/domain/repositories/todo_repository.dart';

final GetIt getIt = GetIt.instance;

Future<void> setup() async {
  final sharedPreferences = await SharedPreferences.getInstance();
  getIt.registerSingleton<SharedPreferences>(sharedPreferences);
  getIt.registerLazySingleton<TodoLocalDataSource>(() => TodoLocalDataSource(sharedPreferences));
  getIt.registerLazySingleton<TodoRepository>(() => TodoRepositoryImpl(getIt<TodoLocalDataSource>()));
}