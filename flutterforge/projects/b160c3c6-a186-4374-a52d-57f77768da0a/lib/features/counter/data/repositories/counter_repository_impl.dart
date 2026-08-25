import 'dart:async';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/counter_model.dart';
import '../../domain/repositories/counter_repository.dart';

class CounterRepositoryImpl implements CounterRepository {
  static const String _counterKey = 'counter';

  @override
  Future<Counter> getCounter() async {
    final prefs = await SharedPreferences.getInstance();
    final value = prefs.getInt(_counterKey) ?? 0;
    return CounterModel(value);
  }

  @override
  Future<void> incrementCounter() async {
    final prefs = await SharedPreferences.getInstance();
    final currentCounter = await getCounter();
    await prefs.setInt(_counterKey, currentCounter.value + 1);
  }
}