import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/counter_provider.dart';
import '../../../core/widgets/loading_widget.dart';
import '../../../core/widgets/error_widget.dart';
import '../../../core/widgets/app_scaffold.dart';

class CounterScreen extends ConsumerWidget {
  const CounterScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final counterState = ref.watch(counterProvider);

    return AppScaffold(
      body: counterState.when(
        loading: () => const LoadingWidget(),
        error: (error, stack) => ErrorWidget(message: error.toString()),
        data: (counter) => Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text('Counter: ${counter.value}', style: Theme.of(context).textTheme.headline4),
              const SizedBox(height: 20),
              ElevatedButton(
                onPressed: () => ref.read(counterProvider.notifier).increment(),
                child: const Text('Increment'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}