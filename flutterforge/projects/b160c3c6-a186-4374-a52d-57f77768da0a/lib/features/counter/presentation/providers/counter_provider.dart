import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/repositories/counter_repository.dart';
import '../../data/repositories/counter_repository_impl.dart';
import '../entities/counter.dart';

final counterProvider = StateNotifierProvider<CounterNotifier, AsyncValue<Counter>>((ref) {
  final repository = ref.watch(counterRepositoryProvider);
  return CounterNotifier(repository);
});

final counterRepositoryProvider = Provider<CounterRepository>((ref) {
  return CounterRepositoryImpl();
});

class CounterNotifier extends StateNotifier<AsyncValue<Counter>> {
  final CounterRepository _repository;

  CounterNotifier(this._repository) : super(const AsyncValue.loading()) {
    _loadCounter();
  }

  Future<void> _loadCounter() async {
    try {
      final counter = await _repository.getCounter();
      state = AsyncValue.data(counter);
    } catch (e) {
      state = AsyncValue.error(e);
    }
  }

  Future<void> increment() async {
    try {
      await _repository.incrementCounter();
      await _loadCounter();
    } catch (e) {
      state = AsyncValue.error(e);
    }
  }
}