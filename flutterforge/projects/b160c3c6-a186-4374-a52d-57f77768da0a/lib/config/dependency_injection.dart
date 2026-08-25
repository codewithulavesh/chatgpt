import 'package:get_it/get_it.dart';
import 'features/counter/data/repositories/counter_repository_impl.dart';
import 'features/counter/domain/repositories/counter_repository.dart';

final GetIt getIt = GetIt.instance;

void setup() {
  getIt.registerLazySingleton<CounterRepository>(() => CounterRepositoryImpl());
}